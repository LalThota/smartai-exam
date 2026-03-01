package com.smartexam.examseatingbackend.service;

import com.smartexam.examseatingbackend.entity.Exam;
import com.smartexam.examseatingbackend.entity.Hall;
import com.smartexam.examseatingbackend.entity.Seating;
import com.smartexam.examseatingbackend.entity.Student;
import com.smartexam.examseatingbackend.repository.ExamRepository;
import com.smartexam.examseatingbackend.repository.HallRepository;
import com.smartexam.examseatingbackend.repository.SeatingRepository;
import com.smartexam.examseatingbackend.repository.StudentRepository;
import java.util.*;

public class SeatingService {

    private final SeatingRepository seatingRepository;
    private final HallRepository hallRepository;
    private final ExamRepository examRepository;
    private final StudentRepository studentRepository;

    public SeatingService(SeatingRepository seatingRepository, HallRepository hallRepository,
            ExamRepository examRepository, StudentRepository studentRepository) {
        this.seatingRepository = seatingRepository;
        this.hallRepository = hallRepository;
        this.examRepository = examRepository;
        this.studentRepository = studentRepository;
    }

    public List<Seating> generateSeating(Long examId, Long hallId, List<Long> studentIds,
            Map<Long, String> departmentSubjects) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("Exam not found"));
        Hall hall = hallRepository.findById(hallId)
                .orElseThrow(() -> new IllegalArgumentException("Hall not found"));

        List<Student> students = new ArrayList<>();
        for (Long id : studentIds) {
            studentRepository.findById(id).ifPresent(students::add);
        }

        if (students.size() > hall.getCapacity()) {
            throw new IllegalArgumentException("Number of students exceeds hall capacity!");
        }

        // Clean previous seating for this exam and hall
        List<Seating> existing = seatingRepository.findByExamIdAndHallId(examId, hallId);
        if (!existing.isEmpty()) {
            seatingRepository.deleteByExamId(examId); // Simplification, delete all for exam for now
        }

        int rows = hall.getRowsCount();
        int cols = hall.getColumnsCount();

        Student[][] grid = new Student[rows][cols];
        List<Seating> newSeatings = new ArrayList<>();

        Map<String, List<Student>> groupMap = new HashMap<>();

        // Shuffle the students first so that the order within same group is randomized
        Collections.shuffle(students);

        // Group by both Department ID and Subject
        for (Student s : students) {
            String subject = departmentSubjects != null && departmentSubjects.containsKey(s.getDepartment().getId())
                    ? departmentSubjects.get(s.getDepartment().getId())
                    : "General";
            String groupKey = s.getDepartment().getId() + "_" + subject.toLowerCase();
            groupMap.computeIfAbsent(groupKey, k -> new ArrayList<>()).add(s);
        }

        List<List<Student>> groupedStudents = new ArrayList<>(groupMap.values());

        List<Student> denseQueue = new ArrayList<>();
        boolean added;
        do {
            added = false;

            // Shuffle groups of the same size to introduce more randomness
            Collections.shuffle(groupedStudents);
            groupedStudents.sort((a, b) -> Integer.compare(b.size(), a.size())); // Descending

            for (List<Student> group : groupedStudents) {
                if (!group.isEmpty()) {
                    denseQueue.add(group.remove(0));
                    added = true;
                }
            }
        } while (added);

        // Spread students evenly across the available seats to leave gaps automatically
        List<Student> placementQueue = new ArrayList<>(Collections.nCopies(rows * cols, null));
        if (!denseQueue.isEmpty()) {
            double step = (double) (rows * cols) / denseQueue.size();
            for (int i = 0; i < denseQueue.size(); i++) {
                int pos = (int) (i * step);
                if (pos >= rows * cols)
                    pos = (rows * cols) - 1;
                placementQueue.set(pos, denseQueue.get(i));
            }
        }

        // Greedy placement
        int idx = 0;
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (idx < placementQueue.size()) {
                    Student toPlace = placementQueue.get(idx);

                    // Auto Reshuffle: If conflict, swap with next non-conflicting in queue
                    if (hasConflict(grid, r, c, toPlace, rows, cols, departmentSubjects)) {
                        int swapIdx = findNonConflicting(grid, placementQueue, idx, r, c, rows, cols,
                                departmentSubjects);
                        if (swapIdx != -1) {
                            Collections.swap(placementQueue, idx, swapIdx);
                            toPlace = placementQueue.get(idx);
                        }
                    }

                    grid[r][c] = toPlace;
                    idx++;
                }
            }
        }

        // Post-placement verification / Full Reshuffle (Swap loop) to fix remaining
        // conflicts
        fixConflicts(grid, rows, cols, departmentSubjects);

        // Convert grid to Seating entities
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (grid[r][c] != null) {
                    Seating s = new Seating();
                    s.setExam(exam);
                    s.setHall(hall);
                    s.setStudent(grid[r][c]);
                    String subj = departmentSubjects != null
                            && departmentSubjects.containsKey(grid[r][c].getDepartment().getId())
                                    ? departmentSubjects.get(grid[r][c].getDepartment().getId())
                                    : "General";
                    s.setSubject(subj);
                    s.setRowNo(r + 1); // 1-indexed for DB/UI reference
                    s.setColumnNo(c + 1);
                    newSeatings.add(s);
                }
            }
        }

        seatingRepository.saveAll(newSeatings);
        return newSeatings;
    }

    private boolean hasConflict(Student[][] grid, int r, int c, Student student, int maxR, int maxC,
            Map<Long, String> deptSubjects) {
        if (student == null)
            return false;
        Long deptId = student.getDepartment().getId();
        String subject = deptSubjects != null && deptSubjects.containsKey(deptId) ? deptSubjects.get(deptId)
                : "General";

        // Check top
        if (r > 0 && grid[r - 1][c] != null) {
            String neighborSubject = deptSubjects != null
                    && deptSubjects.containsKey(grid[r - 1][c].getDepartment().getId())
                            ? deptSubjects.get(grid[r - 1][c].getDepartment().getId())
                            : "General";
            if (grid[r - 1][c].getDepartment().getId().equals(deptId) || neighborSubject.equalsIgnoreCase(subject))
                return true;
        }
        // Check left
        if (c > 0 && grid[r][c - 1] != null) {
            String neighborSubject = deptSubjects != null
                    && deptSubjects.containsKey(grid[r][c - 1].getDepartment().getId())
                            ? deptSubjects.get(grid[r][c - 1].getDepartment().getId())
                            : "General";
            if (grid[r][c - 1].getDepartment().getId().equals(deptId) || neighborSubject.equalsIgnoreCase(subject))
                return true;
        }

        return false;
    }

    private boolean hasConflictAnyDirection(Student[][] grid, int r, int c, Student student, int maxR, int maxC,
            Map<Long, String> deptSubjects) {
        if (student == null)
            return false;
        Long deptId = student.getDepartment().getId();
        String subject = deptSubjects != null && deptSubjects.containsKey(deptId) ? deptSubjects.get(deptId)
                : "General";

        if (r > 0 && grid[r - 1][c] != null) {
            String nSubj = deptSubjects != null && deptSubjects.containsKey(grid[r - 1][c].getDepartment().getId())
                    ? deptSubjects.get(grid[r - 1][c].getDepartment().getId())
                    : "General";
            if (grid[r - 1][c].getDepartment().getId().equals(deptId) || nSubj.equalsIgnoreCase(subject))
                return true;
        }
        if (r < maxR - 1 && grid[r + 1][c] != null) {
            String nSubj = deptSubjects != null && deptSubjects.containsKey(grid[r + 1][c].getDepartment().getId())
                    ? deptSubjects.get(grid[r + 1][c].getDepartment().getId())
                    : "General";
            if (grid[r + 1][c].getDepartment().getId().equals(deptId) || nSubj.equalsIgnoreCase(subject))
                return true;
        }
        if (c > 0 && grid[r][c - 1] != null) {
            String nSubj = deptSubjects != null && deptSubjects.containsKey(grid[r][c - 1].getDepartment().getId())
                    ? deptSubjects.get(grid[r][c - 1].getDepartment().getId())
                    : "General";
            if (grid[r][c - 1].getDepartment().getId().equals(deptId) || nSubj.equalsIgnoreCase(subject))
                return true;
        }
        if (c < maxC - 1 && grid[r][c + 1] != null) {
            String nSubj = deptSubjects != null && deptSubjects.containsKey(grid[r][c + 1].getDepartment().getId())
                    ? deptSubjects.get(grid[r][c + 1].getDepartment().getId())
                    : "General";
            if (grid[r][c + 1].getDepartment().getId().equals(deptId) || nSubj.equalsIgnoreCase(subject))
                return true;
        }

        return false;
    }

    private int findNonConflicting(Student[][] grid, List<Student> queue, int startIdx, int r, int c, int maxR,
            int maxC, Map<Long, String> deptSubjects) {
        for (int i = startIdx + 1; i < queue.size(); i++) {
            if (!hasConflict(grid, r, c, queue.get(i), maxR, maxC, deptSubjects)) {
                return i;
            }
        }
        return -1; // No non-conflicting student found
    }

    private void fixConflicts(Student[][] grid, int rows, int cols, Map<Long, String> deptSubjects) {
        Random rand = new Random(); // Non-deterministic to ensure unique seating plans every time
        int attemptLimit = 2000;
        int attempts = 0;

        boolean hasConflicts = true;
        while (hasConflicts && attempts < attemptLimit) {
            hasConflicts = false;
            attempts++;

            for (int r = 0; r < rows; r++) {
                for (int c = 0; c < cols; c++) {
                    if (grid[r][c] != null
                            && hasConflictAnyDirection(grid, r, c, grid[r][c], rows, cols, deptSubjects)) {
                        hasConflicts = true;
                        // Find a random cell to swap with that reduces conflicts
                        int swapR = rand.nextInt(rows);
                        int swapC = rand.nextInt(cols);
                        if (r != swapR || c != swapC) {
                            // Check if swapping helps
                            Student temp = grid[r][c];
                            Student other = grid[swapR][swapC];

                            // Temporarily remove to check conflicts cleanly
                            grid[r][c] = null;
                            grid[swapR][swapC] = null;

                            boolean localStillConflict = hasConflictAnyDirection(grid, r, c, other, rows, cols,
                                    deptSubjects) ||
                                    hasConflictAnyDirection(grid, swapR, swapC, temp, rows, cols, deptSubjects);

                            if (!localStillConflict) {
                                // Swap
                                grid[r][c] = other;
                                grid[swapR][swapC] = temp;
                            } else {
                                // Revert
                                grid[r][c] = temp;
                                grid[swapR][swapC] = other;
                            }
                        }
                    }
                }
            }
        }
    }
}
