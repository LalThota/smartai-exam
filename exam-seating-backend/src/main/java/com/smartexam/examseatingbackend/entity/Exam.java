package com.smartexam.examseatingbackend.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Exam {
    private Long id;
    private String name;
    private LocalDate date;
}
