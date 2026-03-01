package com.smartexam.examseatingbackend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.smartexam.examseatingbackend.repository.DepartmentRepository;
import com.smartexam.examseatingbackend.repository.ExamRepository;
import com.smartexam.examseatingbackend.repository.HallRepository;
import com.smartexam.examseatingbackend.repository.StudentRepository;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

public class AdminStatsController implements HttpHandler {

    private final StudentRepository studentRepository;
    private final DepartmentRepository departmentRepository;
    private final HallRepository hallRepository;
    private final ExamRepository examRepository;
    private final ObjectMapper mapper;

    public AdminStatsController(StudentRepository studentRepository, DepartmentRepository departmentRepository,
            HallRepository hallRepository, ExamRepository examRepository) {
        this.studentRepository = studentRepository;
        this.departmentRepository = departmentRepository;
        this.hallRepository = hallRepository;
        this.examRepository = examRepository;
        this.mapper = new ObjectMapper();
    }

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        String method = exchange.getRequestMethod();

        try {
            if ("GET".equalsIgnoreCase(method)) {
                Map<String, Long> stats = new HashMap<>();
                stats.put("totalStudents", studentRepository.count());
                stats.put("totalDepartments", departmentRepository.count());
                stats.put("totalHalls", hallRepository.count());
                stats.put("totalExams", examRepository.count());

                String response = mapper.writeValueAsString(stats);
                byte[] bytes = response.getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().add("Content-Type", "application/json");
                exchange.sendResponseHeaders(200, bytes.length);
                OutputStream os = exchange.getResponseBody();
                os.write(bytes);
                os.close();
            } else {
                String response = "{\"error\":\"Method Not Allowed\"}";
                exchange.getResponseHeaders().add("Content-Type", "application/json");
                exchange.sendResponseHeaders(405, response.length());
                OutputStream os = exchange.getResponseBody();
                os.write(response.getBytes());
                os.close();
            }
        } catch (Exception e) {
            e.printStackTrace();
            String response = "{\"error\":\"Internal Server Error\"}";
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(500, response.length());
            OutputStream os = exchange.getResponseBody();
            os.write(response.getBytes());
            os.close();
        }
    }
}
