package com.smartexam.examseatingbackend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.smartexam.examseatingbackend.entity.Hall;
import com.smartexam.examseatingbackend.repository.HallRepository;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.List;

public class HallController implements HttpHandler {

    private final HallRepository hallRepository;
    private final ObjectMapper mapper;

    public HallController(HallRepository hallRepository) {
        this.hallRepository = hallRepository;
        this.mapper = new ObjectMapper();
        this.mapper.registerModule(new JavaTimeModule());
    }

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        String method = exchange.getRequestMethod();
        String path = exchange.getRequestURI().getPath();

        try {
            if ("GET".equalsIgnoreCase(method)) {
                List<Hall> halls = hallRepository.findAll();
                sendResponse(exchange, 200, halls);
            } else if ("POST".equalsIgnoreCase(method)) {
                InputStream is = exchange.getRequestBody();
                Hall hall = mapper.readValue(is, Hall.class);
                hall.setCapacity(hall.getRowsCount() * hall.getColumnsCount());
                Hall saved = hallRepository.save(hall);
                sendResponse(exchange, 200, saved);
            } else if ("DELETE".equalsIgnoreCase(method)) {
                String[] segments = path.split("/");
                if (segments.length > 3) {
                    Long id = Long.parseLong(segments[3]);
                    hallRepository.deleteById(id);
                    sendResponse(exchange, 200, "{\"status\":\"ok\"}");
                } else {
                    sendResponse(exchange, 400, "{\"error\":\"Missing ID\"}");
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
        byte[] bytes = response.getBytes();
        exchange.getResponseHeaders().add("Content-Type", "application/json");
        exchange.sendResponseHeaders(statusCode, bytes.length);
        OutputStream os = exchange.getResponseBody();
        os.write(bytes);
        os.close();
    }
}
