package com.smartexam.examseatingbackend.core;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

public class DatabaseUtil {

    // Same URL as application.properties for H2
    private static final String DB_URL = "jdbc:h2:mem:smartexam_db;DB_CLOSE_DELAY=-1";
    private static final String USER = "sa";
    private static final String PASS = "";

    static {
        try {
            Class.forName("org.h2.Driver");
        } catch (ClassNotFoundException e) {
            throw new RuntimeException("H2 driver not found", e);
        }
    }

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(DB_URL, USER, PASS);
    }

    public static void initDatabase() throws Exception {
        System.out.println("Initializing Database tables from init.sql...");
        try (Connection conn = getConnection();
                Statement stmt = conn.createStatement()) {

            InputStream is = DatabaseUtil.class.getResourceAsStream("/init.sql");
            if (is == null) {
                is = Thread.currentThread().getContextClassLoader().getResourceAsStream("init.sql");
            }
            if (is == null) {
                System.out.println("WARNING: init.sql not found in resources. Skipping table creation.");
                return;
            }

            String sql = new String(is.readAllBytes(), StandardCharsets.UTF_8);
            String[] statements = sql.split(";");

            for (String s : statements) {
                if (!s.trim().isEmpty()) {
                    stmt.execute(s.trim());
                }
            }
            conn.commit();
            System.out.println("Database successfully initialized.");
        } catch (Exception e) {
            System.err.println("Database init error: " + e.getMessage());
            throw e;
        }
    }
}
