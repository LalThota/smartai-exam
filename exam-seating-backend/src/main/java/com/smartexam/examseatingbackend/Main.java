package com.smartexam.examseatingbackend;

import com.sun.net.httpserver.HttpServer;
import com.smartexam.examseatingbackend.core.DatabaseUtil;
import com.smartexam.examseatingbackend.repository.*;
import com.smartexam.examseatingbackend.service.*;
import com.smartexam.examseatingbackend.controller.*;
import com.smartexam.examseatingbackend.security.JwtUtil;
import com.smartexam.examseatingbackend.security.AuthFilter;
import com.smartexam.examseatingbackend.web.DispatcherHandler;

import java.io.IOException;
import java.net.InetSocketAddress;

public class Main {
    private static final int PORT = 8080;

    public static void main(String[] args) throws IOException {
        System.out.println("Starting SmartExam Backend (Pure Java)...");

        // Initialize Database
        try {
            DatabaseUtil.initDatabase();
        } catch (Exception e) {
            System.err.println("Failed to initialize database: " + e.getMessage());
            e.printStackTrace();
            System.exit(1);
        }

        // --- DAOs ---
        UserRepository userRepository = new UserRepository();
        DepartmentRepository departmentRepository = new DepartmentRepository();
        HallRepository hallRepository = new HallRepository();
        ExamRepository examRepository = new ExamRepository();
        StudentRepository studentRepository = new StudentRepository();
        SeatingRepository seatingRepository = new SeatingRepository();

        // --- Services ---
        StudentService studentService = new StudentService(studentRepository, departmentRepository);
        SeatingService seatingService = new SeatingService(seatingRepository, hallRepository, examRepository,
                studentRepository);
        PdfExportService pdfExportService = new PdfExportService(seatingRepository, examRepository);

        // --- Security ---
        JwtUtil jwtUtil = new JwtUtil("9a4f2c8d3b7a1e6f45c8a0b3f267d8b1d4e6f3c8a9d2b5f8e3a9c8b5f6v8a3d9", 86400000);

        // --- Controllers ---
        AuthController authController = new AuthController(userRepository, jwtUtil);
        DepartmentController departmentController = new DepartmentController(departmentRepository);
        HallController hallController = new HallController(hallRepository);
        ExamController examController = new ExamController(examRepository);
        StudentController studentController = new StudentController(studentRepository, studentService);
        SeatingController seatingController = new SeatingController(seatingService, seatingRepository,
                pdfExportService);
        AdminStatsController adminStatsController = new AdminStatsController(studentRepository, departmentRepository,
                hallRepository, examRepository);

        // --- Dispatcher Router ---
        DispatcherHandler dispatcher = new DispatcherHandler();
        dispatcher.register("/api/auth", authController);
        dispatcher.register("/api/departments", departmentController);
        dispatcher.register("/api/halls", hallController);
        dispatcher.register("/api/exams", examController);
        dispatcher.register("/api/students", studentController);
        dispatcher.register("/api/seating", seatingController);
        dispatcher.register("/api/admin/stats", adminStatsController);

        // Apply JWT Auth Filter entirely to dispatcher
        AuthFilter authFilter = new AuthFilter(dispatcher, jwtUtil);

        // Start HTTP Server
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);
        server.createContext("/api", authFilter);
        server.setExecutor(java.util.concurrent.Executors.newFixedThreadPool(10));
        server.start();

        System.out.println("Server started successfully on port " + PORT);
    }
}
