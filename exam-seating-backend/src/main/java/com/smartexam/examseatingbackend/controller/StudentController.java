package com.smartexam.examseatingbackend.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.smartexam.examseatingbackend.entity.Student;
import com.smartexam.examseatingbackend.repository.StudentRepository;
import com.smartexam.examseatingbackend.service.StudentService;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

public class StudentController implements HttpHandler {

    private final StudentRepository studentRepository;
    private final StudentService studentService;
    private final ObjectMapper mapper;

    public StudentController(StudentRepository studentRepository, StudentService studentService) {
        this.studentRepository = studentRepository;
        this.studentService = studentService;
        this.mapper = new ObjectMapper();
        this.mapper.registerModule(new JavaTimeModule());
    }

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        String method = exchange.getRequestMethod();
        String path = exchange.getRequestURI().getPath();

        try {
            if ("GET".equalsIgnoreCase(method)) {
                List<Student> students = studentRepository.findAll();
                sendResponse(exchange, 200, students);
            } else if ("POST".equalsIgnoreCase(method)) {
                if (path.endsWith("/upload-csv")) {
                    InputStream is = exchange.getRequestBody();
                    JsonNode jsonNode = mapper.readTree(is);
                    String csvData = jsonNode.get("csvData").asText();

                    try {
                        List<Student> saved = studentService.saveStudentsFromCsv(csvData);
                        sendResponse(exchange, 200, Map.of(
                                "message", "Successfully uploaded " + saved.size() + " new students.",
                                "count", saved.size()));
                    } catch (Exception e) {
                        e.printStackTrace();
                        sendResponse(exchange, 500, Map.of("message", "Failed to upload CSV: " + e.getMessage()));
                    }
                } else {
                    InputStream is = exchange.getRequestBody();
                    Student student = mapper.readValue(is, Student.class);
                    if (studentRepository.existsByRegNo(student.getRegNo())) {
                        sendResponse(exchange, 400, "{\"error\":\"Student already exists\"}");
                    } else {
                        Student saved = studentRepository.save(student);
                        sendResponse(exchange, 200, saved);
                    }
                }
            } else if ("DELETE".equalsIgnoreCase(method)) {
                String[] segments = path.split("/");
                if (segments.length > 3) {
                    Long id = Long.parseLong(segments[3]);
                    studentRepository.deleteById(id);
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
        byte[] bytes = response.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().add("Content-Type", "application/json");
        exchange.sendResponseHeaders(statusCode, bytes.length);
        OutputStream os = exchange.getResponseBody();
        os.write(bytes);
        os.close();
    }
}
