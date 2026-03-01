package com.smartexam.examseatingbackend.security;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

import java.io.IOException;
import java.io.OutputStream;

public class AuthFilter implements HttpHandler {

    private final HttpHandler next;
    private final JwtUtil jwtUtil;

    public AuthFilter(HttpHandler next, JwtUtil jwtUtil) {
        this.next = next;
        this.jwtUtil = jwtUtil;
    }

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        String path = exchange.getRequestURI().getPath();
        String method = exchange.getRequestMethod();

        // Skip auth for login, setup, and OPTIONS (CORS preflight)
        if (method.equalsIgnoreCase("OPTIONS") ||
                path.startsWith("/api/auth/login") ||
                path.startsWith("/api/auth/setup")) {
            next.handle(exchange);
            return;
        }

        String authHeader = exchange.getRequestHeaders().getFirst("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            try {
                String username = jwtUtil.extractUsername(token);
                if (username != null && jwtUtil.validateToken(token, username)) {
                    // Valid token, proceed
                    next.handle(exchange);
                    return;
                }
            } catch (Exception e) {
                // Token parsing failed or expired
            }
        }

        // Unauthorized
        String response = "{\"error\":\"Unauthorized\"}";
        exchange.getResponseHeaders().add("Content-Type", "application/json");
        exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
        exchange.sendResponseHeaders(401, response.length());
        OutputStream os = exchange.getResponseBody();
        os.write(response.getBytes());
        os.close();
    }
}
