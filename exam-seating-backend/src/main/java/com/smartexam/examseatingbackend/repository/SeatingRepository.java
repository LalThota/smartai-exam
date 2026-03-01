package com.smartexam.examseatingbackend.repository;

import com.smartexam.examseatingbackend.core.DatabaseUtil;
import com.smartexam.examseatingbackend.entity.Seating;
import com.smartexam.examseatingbackend.entity.Exam;
import com.smartexam.examseatingbackend.entity.Hall;
import com.smartexam.examseatingbackend.entity.Student;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class SeatingRepository {

    private final ExamRepository examRepository = new ExamRepository();
    private final HallRepository hallRepository = new HallRepository();
    private final StudentRepository studentRepository = new StudentRepository();

    private Seating mapResultSetToSeating(ResultSet rs) throws SQLException {
        Exam exam = examRepository.findById(rs.getLong("exam_id")).orElse(null);
        Hall hall = hallRepository.findById(rs.getLong("hall_id")).orElse(null);
        Student student = studentRepository.findById(rs.getLong("student_id")).orElse(null);

        return new Seating(rs.getLong("id"), exam, hall, student, rs.getString("subject"), rs.getInt("row_no"),
                rs.getInt("column_no"));
    }

    public List<Seating> findByExamId(Long examId) {
        List<Seating> seatings = new ArrayList<>();
        String sql = "SELECT * FROM seating WHERE exam_id = ?";
        try (Connection conn = DatabaseUtil.getConnection();
                PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setLong(1, examId);
            try (ResultSet rs = pstmt.executeQuery()) {
                while (rs.next()) {
                    seatings.add(mapResultSetToSeating(rs));
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return seatings;
    }

    public List<Seating> findByExamIdAndHallId(Long examId, Long hallId) {
        List<Seating> seatings = new ArrayList<>();
        String sql = "SELECT * FROM seating WHERE exam_id = ? AND hall_id = ?";
        try (Connection conn = DatabaseUtil.getConnection();
                PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setLong(1, examId);
            pstmt.setLong(2, hallId);
            try (ResultSet rs = pstmt.executeQuery()) {
                while (rs.next()) {
                    seatings.add(mapResultSetToSeating(rs));
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return seatings;
    }

    public void save(Seating seating) {
        if (seating.getId() == null) {
            String sql = "INSERT INTO seating (exam_id, hall_id, student_id, subject, row_no, column_no) VALUES (?, ?, ?, ?, ?, ?)";
            try (Connection conn = DatabaseUtil.getConnection();
                    PreparedStatement pstmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
                pstmt.setLong(1, seating.getExam().getId());
                pstmt.setLong(2, seating.getHall().getId());
                pstmt.setLong(3, seating.getStudent().getId());
                pstmt.setString(4, seating.getSubject());
                pstmt.setInt(5, seating.getRowNo());
                pstmt.setInt(6, seating.getColumnNo());
                pstmt.executeUpdate();
                try (ResultSet rs = pstmt.getGeneratedKeys()) {
                    if (rs.next()) {
                        seating.setId(rs.getLong(1));
                    }
                }
            } catch (SQLException e) {
                e.printStackTrace();
            }
        } else {
            String sql = "UPDATE seating SET exam_id=?, hall_id=?, student_id=?, subject=?, row_no=?, column_no=? WHERE id=?";
            try (Connection conn = DatabaseUtil.getConnection();
                    PreparedStatement pstmt = conn.prepareStatement(sql)) {
                pstmt.setLong(1, seating.getExam().getId());
                pstmt.setLong(2, seating.getHall().getId());
                pstmt.setLong(3, seating.getStudent().getId());
                pstmt.setString(4, seating.getSubject());
                pstmt.setInt(5, seating.getRowNo());
                pstmt.setInt(6, seating.getColumnNo());
                pstmt.setLong(7, seating.getId());
                pstmt.executeUpdate();
            } catch (SQLException e) {
                e.printStackTrace();
            }
        }
    }

    public void saveAll(List<Seating> seatings) {
        for (Seating s : seatings) {
            save(s);
        }
    }

    public void deleteByExamId(Long examId) {
        String sql = "DELETE FROM seating WHERE exam_id = ?";
        try (Connection conn = DatabaseUtil.getConnection();
                PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setLong(1, examId);
            pstmt.executeUpdate();
        } catch (SQLException e) {
            e.printStackTrace();
        }
    }
}
