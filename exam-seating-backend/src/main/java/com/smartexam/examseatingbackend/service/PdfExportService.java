package com.smartexam.examseatingbackend.service;

import com.itextpdf.text.*;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import com.smartexam.examseatingbackend.entity.Exam;
import com.smartexam.examseatingbackend.entity.Hall;
import com.smartexam.examseatingbackend.entity.Seating;
import com.smartexam.examseatingbackend.repository.ExamRepository;
import com.smartexam.examseatingbackend.repository.SeatingRepository;

import java.io.ByteArrayOutputStream;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class PdfExportService {

    private final SeatingRepository seatingRepository;
    private final ExamRepository examRepository;

    public PdfExportService(SeatingRepository seatingRepository, ExamRepository examRepository) {
        this.seatingRepository = seatingRepository;
        this.examRepository = examRepository;
    }

    public byte[] generateExamSeatingPdf(Long examId) throws DocumentException {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new IllegalArgumentException("Exam not found"));

        List<Seating> allSeatings = seatingRepository.findByExamId(examId);

        // Group seatings by Hall
        Map<Hall, List<Seating>> seatingByHall = allSeatings.stream()
                .collect(Collectors.groupingBy(Seating::getHall));

        Document document = new Document(PageSize.A4);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        PdfWriter.getInstance(document, out);

        document.open();

        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20, BaseColor.BLACK);
        Font subtitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, BaseColor.DARK_GRAY);
        Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 10, BaseColor.BLACK);
        Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, BaseColor.BLACK);

        Paragraph mainTitle = new Paragraph("SmartExam Seating Plan", titleFont);
        mainTitle.setAlignment(Element.ALIGN_CENTER);
        document.add(mainTitle);

        Paragraph examDetails = new Paragraph("Exam: " + exam.getName() + " | Date: " + exam.getDate(), subtitleFont);
        examDetails.setAlignment(Element.ALIGN_CENTER);
        examDetails.setSpacingAfter(20);
        document.add(examDetails);

        for (Map.Entry<Hall, List<Seating>> entry : seatingByHall.entrySet()) {
            Hall hall = entry.getKey();
            List<Seating> seatings = entry.getValue();

            Paragraph hallTitle = new Paragraph("Hall: " + hall.getName(), subtitleFont);
            hallTitle.setSpacingBefore(10);
            hallTitle.setSpacingAfter(10);
            document.add(hallTitle);

            // Create table based on columns
            PdfPTable table = new PdfPTable(hall.getColumnsCount());
            table.setWidthPercentage(100);

            // Build grid matrix to fill table row by row
            Seating[][] grid = new Seating[hall.getRowsCount()][hall.getColumnsCount()];
            for (Seating s : seatings) {
                grid[s.getRowNo() - 1][s.getColumnNo() - 1] = s;
            }

            for (int r = 0; r < hall.getRowsCount(); r++) {
                for (int c = 0; c < hall.getColumnsCount(); c++) {
                    PdfPCell cell = new PdfPCell();
                    cell.setPadding(5);
                    cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                    cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
                    cell.setMinimumHeight(40f);

                    Seating s = grid[r][c];
                    if (s != null) {
                        cell.addElement(new Paragraph(s.getStudent().getRegNo(), boldFont));
                        cell.addElement(new Paragraph(s.getStudent().getDepartment().getName(), normalFont));
                        // Convert hex to AWT color could go here, omitting for simplicity
                    } else {
                        cell.addElement(new Paragraph("EMPTY", normalFont));
                        cell.setBackgroundColor(BaseColor.LIGHT_GRAY);
                    }
                    table.addCell(cell);
                }
            }
            document.add(table);
            document.add(new Paragraph(" ")); // spacing
        }

        document.close();
        return out.toByteArray();
    }
}
