package com.smartexam.examseatingbackend.service;

import com.smartexam.examseatingbackend.entity.Department;
import com.smartexam.examseatingbackend.entity.Student;
import com.smartexam.examseatingbackend.repository.DepartmentRepository;
import com.smartexam.examseatingbackend.repository.StudentRepository;
import java.io.BufferedReader;
import java.io.StringReader;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class StudentService {

    private final StudentRepository studentRepository;
    private final DepartmentRepository departmentRepository;

    public StudentService(StudentRepository studentRepository, DepartmentRepository departmentRepository) {
        this.studentRepository = studentRepository;
        this.departmentRepository = departmentRepository;
    }

    public List<Student> saveStudentsFromCsv(String csvData) throws Exception {
        List<Student> savedStudents = new ArrayList<>();

        try (BufferedReader br = new BufferedReader(new StringReader(csvData))) {

            // Basic manual parsing instead of opencsv beans to handle relations easier
            String line;
            boolean isFirstRow = true;

            while ((line = br.readLine()) != null) {
                if (isFirstRow) {
                    isFirstRow = false;
                    continue; // skip header
                }

                String[] data = line.split(",");
                if (data.length >= 3) {
                    String regNo = data[0].trim();
                    String name = data[1].trim();
                    String deptIdStr = data[2].trim();

                    if (!studentRepository.existsByRegNo(regNo)) {
                        try {
                            Long deptId = Long.parseLong(deptIdStr);
                            Optional<Department> dept = departmentRepository.findById(deptId);
                            if (dept.isPresent()) {
                                Student student = new Student();
                                student.setRegNo(regNo);
                                student.setName(name);
                                student.setDepartment(dept.get());
                                savedStudents.add(studentRepository.save(student));
                            }
                        } catch (NumberFormatException e) {
                            // skip invalid dept id
                        }
                    }
                }
            }
        }
        return savedStudents;
    }
}
