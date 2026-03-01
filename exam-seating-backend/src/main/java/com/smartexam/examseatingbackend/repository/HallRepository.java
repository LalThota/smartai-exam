package com.smartexam.examseatingbackend.repository;

import com.smartexam.examseatingbackend.core.DatabaseUtil;
import com.smartexam.examseatingbackend.entity.Hall;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class HallRepository {

    private Hall mapResultSetToHall(ResultSet rs) throws SQLException {
        return new Hall(
                rs.getLong("id"),
                rs.getString("name"),
                rs.getInt("rows_count"),
                rs.getInt("columns_count"),
                rs.getInt("capacity"));
    }

    public List<Hall> findAll() {
        List<Hall> halls = new ArrayList<>();
        String sql = "SELECT * FROM halls";
        try (Connection conn = DatabaseUtil.getConnection();
                Statement stmt = conn.createStatement();
                ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                halls.add(mapResultSetToHall(rs));
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return halls;
    }

    public Optional<Hall> findById(Long id) {
        String sql = "SELECT * FROM halls WHERE id = ?";
        try (Connection conn = DatabaseUtil.getConnection();
                PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setLong(1, id);
            try (ResultSet rs = pstmt.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapResultSetToHall(rs));
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return Optional.empty();
    }

    public Hall save(Hall hall) {
        if (hall.getId() == null) {
            String sql = "INSERT INTO halls (name, rows_count, columns_count, capacity) VALUES (?, ?, ?, ?)";
            try (Connection conn = DatabaseUtil.getConnection();
                    PreparedStatement pstmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
                pstmt.setString(1, hall.getName());
                pstmt.setInt(2, hall.getRowsCount());
                pstmt.setInt(3, hall.getColumnsCount());
                pstmt.setInt(4, hall.getCapacity());
                pstmt.executeUpdate();
                try (ResultSet rs = pstmt.getGeneratedKeys()) {
                    if (rs.next()) {
                        hall.setId(rs.getLong(1));
                    }
                }
            } catch (SQLException e) {
                e.printStackTrace();
            }
        } else {
            String sql = "UPDATE halls SET name=?, rows_count=?, columns_count=?, capacity=? WHERE id=?";
            try (Connection conn = DatabaseUtil.getConnection();
                    PreparedStatement pstmt = conn.prepareStatement(sql)) {
                pstmt.setString(1, hall.getName());
                pstmt.setInt(2, hall.getRowsCount());
                pstmt.setInt(3, hall.getColumnsCount());
                pstmt.setInt(4, hall.getCapacity());
                pstmt.setLong(5, hall.getId());
                pstmt.executeUpdate();
            } catch (SQLException e) {
                e.printStackTrace();
            }
        }
        return hall;
    }

    public void deleteById(Long id) {
        String sql = "DELETE FROM halls WHERE id = ?";
        try (Connection conn = DatabaseUtil.getConnection();
                PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setLong(1, id);
            pstmt.executeUpdate();
        } catch (SQLException e) {
            e.printStackTrace();
        }
    }

    public long count() {
        String sql = "SELECT COUNT(*) FROM halls";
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
