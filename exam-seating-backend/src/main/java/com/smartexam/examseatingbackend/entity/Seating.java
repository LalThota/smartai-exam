package com.smartexam.examseatingbackend.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Seating {
    private Long id;
    private Exam exam;
    private Hall hall;
    private Student student;
    private String subject;
    private Integer rowNo;
    private Integer columnNo;
}
