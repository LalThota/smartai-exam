package com.smartexam.examseatingbackend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.smartexam.examseatingbackend.dto.SeatingGenerationRequest;
import com.smartexam.examseatingbackend.entity.Seating;
import com.smartexam.examseatingbackend.repository.SeatingRepository;
import com.smartexam.examseatingbackend.service.SeatingService;
import com.smartexam.examseatingbackend.service.PdfExportService;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

public class SeatingController implements HttpHandler {

    private final SeatingService seatingService;
    private final SeatingRepository seatingRepository;
    private final PdfExportService pdfExportService;
    private final ObjectMapper mapper;

    public SeatingController(SeatingService seatingService, SeatingRepository seatingRepository,
            PdfExportService pdfExportService) {
        this.seatingService = seatingService;
        this.seatingRepository = seatingRepository;
        this.pdfExportService = pdfExportService;
        this.mapper = new ObjectMapper();
        this.mapper.registerModule(new JavaTimeModule());
    }

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        String method = exchange.getRequestMethod();
        String path = exchange.getRequestURI().getPath();

        try {
            if ("POST".equalsIgnoreCase(method)) {
                if (path.endsWith("/generate")) {
                    InputStream is = exchange.getRequestBody();
                    SeatingGenerationRequest request = mapper.readValue(is, SeatingGenerationRequest.class);
                    try {
                        List<Seating> seatings = seatingService.generateSeating(request.getExamId(),
                                request.getHallId(),
                                request.getStudentIds(),
                                request.getDepartmentSubjects());
                        sendResponse(exchange, 200, Map.of(
                                "message", "Seating generated successfully",
                                "count", seatings.size()));
                    } catch (IllegalArgumentException e) {
                        sendResponse(exchange, 400, Map.of("error", e.getMessage()));
                    } catch (Exception e) {
                        e.printStackTrace();
                        sendResponse(exchange, 500, Map.of("error", e.getMessage()));
                    }
                } else {
                    sendResponse(exchange, 404, "{\"error\":\"Not Found\"}");
                }
            } else if ("GET".equalsIgnoreCase(method)) {
                if (path.contains("/export/pdf/")) {
                    String[] segments = path.split("/");
                    Long examId = Long.parseLong(segments[segments.length - 1]);
                    try {
                        byte[] pdfBytes = pdfExportService.generateExamSeatingPdf(examId);
                        exchange.getResponseHeaders().add("Content-Type", "application/pdf");
                        exchange.getResponseHeaders().add("Content-Disposition",
                                "attachment; filename=\"seating_plan_" + examId + ".pdf\"");
                        exchange.sendResponseHeaders(200, pdfBytes.length);
                        OutputStream os = exchange.getResponseBody();
                        os.write(pdfBytes);
                        os.close();
                    } catch (Exception e) {
                        e.printStackTrace();
                        sendResponse(exchange, 500, "{\"error\":\"PDF generation failed\"}");
                    }
                } else {
                    String[] segments = path.split("/");
                    // /api/seating/{examId}/hall/{hallId}
                    if (path.contains("/hall/")) {
                        Long examId = Long.parseLong(segments[3]);
                        Long hallId = Long.parseLong(segments[5]);
                        List<Seating> seatings = seatingRepository.findByExamIdAndHallId(examId, hallId);
                        sendResponse(exchange, 200, seatings);
                    } else if (segments.length > 3) {
                        // /api/seating/{examId}
                        Long examId = Long.parseLong(segments[3]);
                        List<Seating> seatings = seatingRepository.findByExamId(examId);
                        sendResponse(exchange, 200, seatings);
                    } else {
                        sendResponse(exchange, 400, "{\"error\":\"Missing Path Parameter\"}");
                    }
                }
            } else {
                sendResponse(exchange, 405, "{\"error\":\"Method Not Allowed\"}");
            }
        } catch (Exception e) {
            e.printStackTrace();
            sendResponse(exchange, 500, "{\"error\":\"" + e.getMessage() + "\"}");
        }
    }

    private void sendResponse(HttpExchange exchange, int statusCode, Object responseObj) throws IOException {
        String response = responseObj instanceof String && ((String) responseObj).startsWith("{") ? (String) responseObj
                : mapper.writeValueAsString(responseObj);
        byte[] bytes = response.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().add("Content-Type", "application/json");
        exchange.sendResponseHeaders(statusCode, bytes.length);
        OutputStream os = exchange.getResponseBody();
        os.write(bytes);
        os.close();
    }
}
