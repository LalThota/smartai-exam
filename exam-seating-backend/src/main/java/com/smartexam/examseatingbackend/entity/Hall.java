package com.smartexam.examseatingbackend.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Hall {
    private Long id;
    private String name;
    private Integer rowsCount;
    private Integer columnsCount;
    private Integer capacity;
}
