package com.smartexam.examseatingbackend.dto;

import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
public class SeatingGenerationRequest {
    private Long examId;
    private Long hallId;
    private List<Long> studentIds;
    private Map<Long, String> departmentSubjects;
}
