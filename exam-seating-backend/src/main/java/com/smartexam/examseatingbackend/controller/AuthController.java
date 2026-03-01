package com.smartexam.examseatingbackend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.smartexam.examseatingbackend.dto.AuthResponse;
import com.smartexam.examseatingbackend.dto.LoginRequest;
import com.smartexam.examseatingbackend.entity.User;
import com.smartexam.examseatingbackend.repository.UserRepository;
import com.smartexam.examseatingbackend.security.JwtUtil;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.Optional;

public class AuthController implements HttpHandler {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final ObjectMapper mapper;

    public AuthController(UserRepository userRepository, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
        this.mapper = new ObjectMapper();
    }

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        String method = exchange.getRequestMethod();
        String path = exchange.getRequestURI().getPath();

        try {
            // CORS preflight handled globally by Dispatcher, but handle actual auth logic
            // here
            if ("POST".equalsIgnoreCase(method)) {
                if (path.endsWith("/login")) {
                    InputStream is = exchange.getRequestBody();
                    LoginRequest loginRequest = mapper.readValue(is, LoginRequest.class);

                    Optional<User> optUser = userRepository.findByEmail(loginRequest.getEmail());
                    if (optUser.isPresent()) {
                        User user = optUser.get();
                        // Plain text check or standard hashing. Since we removed BCrypt, using simple
                        // equals.
                        // In production, you would hash loginRequest.getPassword() and compare.
                        if (user.getPassword().equals(loginRequest.getPassword()) ||
                                user.getPassword().equals(hash(loginRequest.getPassword()))) {

                            String jwt = jwtUtil.generateToken(user.getEmail(), user.getRole());
                            sendResponse(exchange, 200,
                                    new AuthResponse(jwt, user.getEmail(), user.getName(), user.getRole()));
                        } else {
                            sendResponse(exchange, 401, Map.of("message", "Invalid email or password"));
                        }
                    } else {
                        sendResponse(exchange, 401, Map.of("message", "Invalid email or password"));
                    }
                } else if (path.endsWith("/setup")) {
                    if (userRepository.findAll().isEmpty()) {
                        User admin = new User();
                        admin.setName("System Admin");
                        admin.setEmail("admin@smartexam.com");
                        admin.setPassword("admin123"); // plain for pure java demo without bcrypt
                        admin.setRole("ADMIN");
                        userRepository.save(admin);
                        sendResponse(exchange, 200, Map.of("message", "Admin user created successfully"));
                    } else {
                        sendResponse(exchange, 400, Map.of("message", "Users already exist"));
                    }
                } else {
                    sendResponse(exchange, 404, "{\"error\": \"Not Found\"}");
                }
            } else {
                sendResponse(exchange, 405, "{\"error\": \"Method Not Allowed\"}");
            }
        } catch (Exception e) {
            e.printStackTrace();
            sendResponse(exchange, 500, "{\"error\":\"" + e.getMessage() + "\"}");
        }
    }

    // Fallback simple hash string representation if the database has it
    private String hash(String value) {
        return value; // Simplification for pure java port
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
