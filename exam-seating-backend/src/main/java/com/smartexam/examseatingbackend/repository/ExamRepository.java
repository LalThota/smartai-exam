package com.smartexam.examseatingbackend.repository;

import com.smartexam.examseatingbackend.core.DatabaseUtil;
import com.smartexam.examseatingbackend.entity.Exam;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class ExamRepository {

    private Exam mapResultSetToExam(ResultSet rs) throws SQLException {
        return new Exam(
                rs.getLong("id"),
                rs.getString("name"),
                rs.getDate("date").toLocalDate());
    }

    public List<Exam> findAll() {
        List<Exam> exams = new ArrayList<>();
        String sql = "SELECT * FROM exams";
        try (Connection conn = DatabaseUtil.getConnection();
                Statement stmt = conn.createStatement();
                ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                exams.add(mapResultSetToExam(rs));
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return exams;
    }

    public Optional<Exam> findById(Long id) {
        String sql = "SELECT * FROM exams WHERE id = ?";
        try (Connection conn = DatabaseUtil.getConnection();
                PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setLong(1, id);
            try (ResultSet rs = pstmt.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapResultSetToExam(rs));
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return Optional.empty();
    }

    public Exam save(Exam exam) {
        if (exam.getId() == null) {
            String sql = "INSERT INTO exams (name, date) VALUES (?, ?)";
            try (Connection conn = DatabaseUtil.getConnection();
                    PreparedStatement pstmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
                pstmt.setString(1, exam.getName());
                pstmt.setDate(2, Date.valueOf(exam.getDate()));
                pstmt.executeUpdate();
                try (ResultSet rs = pstmt.getGeneratedKeys()) {
                    if (rs.next()) {
                        exam.setId(rs.getLong(1));
                    }
                }
            } catch (SQLException e) {
                e.printStackTrace();
            }
        } else {
            String sql = "UPDATE exams SET name=?, date=? WHERE id=?";
            try (Connection conn = DatabaseUtil.getConnection();
                    PreparedStatement pstmt = conn.prepareStatement(sql)) {
                pstmt.setString(1, exam.getName());
                pstmt.setDate(2, Date.valueOf(exam.getDate()));
                pstmt.setLong(3, exam.getId());
                pstmt.executeUpdate();
            } catch (SQLException e) {
                e.printStackTrace();
            }
        }
        return exam;
    }

    public void deleteById(Long id) {
        String sql = "DELETE FROM exams WHERE id = ?";
        try (Connection conn = DatabaseUtil.getConnection();
                PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setLong(1, id);
            pstmt.executeUpdate();
        } catch (SQLException e) {
            e.printStackTrace();
        }
    }

    public long count() {
        String sql = "SELECT COUNT(*) FROM exams";
        try (Connection conn = DatabaseUtil.getConnection();
                Statement stmt = conn.createStatement();
                ResultSet rs = stmt.executeQuery(sql)) {
            if (rs.next()) {
                return rs.getLong(1);
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return 0;
    }
}
