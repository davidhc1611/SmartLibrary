package com.smartlibrary.auth_service.Backend.controller;

import com.lowagie.text.Document;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.smartlibrary.auth_service.Backend.entity.Loan;
import com.smartlibrary.auth_service.Backend.repository.LoanRepository;
import com.smartlibrary.auth_service.Backend.repository.UserRepository;
import com.smartlibrary.auth_service.Backend.service.BookService;
import com.smartlibrary.auth_service.Backend.service.LoanService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
public class DashboardController {
    private final UserRepository users;
    private final LoanRepository loans;
    private final BookService books;
    private final LoanService loanService;

    public DashboardController(UserRepository users, LoanRepository loans, BookService books, LoanService loanService) {
        this.users = users;
        this.loans = loans;
        this.books = books;
        this.loanService = loanService;
    }

    @GetMapping("/api/admin/metrics")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> adminMetrics() {
        List<Loan> all = loans.findAll();
        Map<String, Long> statusCounts = all.stream().collect(Collectors.groupingBy(
                l -> l.getStatus() == null ? "SIN_ESTADO" : l.getStatus(), Collectors.counting()));
        Map<String, Long> byMonth = all.stream().filter(l -> l.getLoanDate() != null && l.getLoanDate().length() >= 7)
                .collect(Collectors.groupingBy(l -> l.getLoanDate().substring(0, 7), Collectors.counting()));
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("users", users.count());
        result.put("books", books.countActive());
        result.put("loans", all.size());
        result.put("activeLoans", statusCounts.getOrDefault("APROBADO", 0L) + statusCounts.getOrDefault("VENCIDO", 0L));
        result.put("pending", statusCounts.getOrDefault("PENDIENTE", 0L));
        result.put("overdue", statusCounts.getOrDefault("VENCIDO", 0L));
        result.put("byStatus", statusCounts);
        result.put("loansByMonth", byMonth);
        result.put("loansByCategory", books.findAll().stream().collect(Collectors.groupingBy(
                b -> b.getCategory() == null || b.getCategory().isBlank() ? "Sin categoría" : b.getCategory(),
                Collectors.summingLong(b -> all.stream().filter(l -> b.getId().equals(l.getBookId())).count()))));
        return result;
    }

    @GetMapping("/api/public/metrics")
    public Map<String, Object> publicMetrics() {
        List<Loan> all = loans.findAll();
        long active = all.stream().filter(l -> "APROBADO".equals(l.getStatus()) || "VENCIDO".equals(l.getStatus())).count();
        long pending = all.stream().filter(l -> "PENDIENTE".equals(l.getStatus())).count();
        List<Loan> returned = all.stream().filter(l -> "DEVUELTO".equals(l.getStatus())).toList();
        long onTime = returned.stream().filter(l -> l.getLateDays() == null || l.getLateDays() == 0).count();
        double onTimeRate = returned.isEmpty() ? 100.0 : Math.round(1000.0 * onTime / returned.size()) / 10.0;
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("books", books.countActive());
        result.put("activeLoans", active);
        result.put("pending", pending);
        result.put("users", users.count());
        result.put("onTimeRate", onTimeRate);
        result.put("loansByMonth", all.stream().filter(l -> l.getLoanDate() != null && l.getLoanDate().length() >= 7)
                .collect(Collectors.groupingBy(l -> l.getLoanDate().substring(0, 7), Collectors.counting())));
        return result;
    }

    @GetMapping("/api/user/metrics")
    @PreAuthorize("hasRole('USER')")
    public Map<String, Object> userMetrics(Authentication authentication) {
        List<Loan> mine = loanService.findByUsername(authentication.getName());
        LocalDate today = LocalDate.now();
        List<Loan> upcoming = mine.stream().filter(l -> "APROBADO".equals(l.getStatus()) && l.getDueDate() != null)
                .filter(l -> !LocalDate.parse(l.getDueDate()).isBefore(today)
                        && !LocalDate.parse(l.getDueDate()).isAfter(today.plusDays(7))).toList();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("activeLoans", mine.stream().filter(l -> "APROBADO".equals(l.getStatus()) || "VENCIDO".equals(l.getStatus())).count());
        result.put("pendingRequests", mine.stream().filter(l -> "PENDIENTE".equals(l.getStatus())).count());
        result.put("upcomingDueDates", upcoming);
        result.put("history", mine);
        return result;
    }

    @GetMapping("/api/admin/loans/export")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<byte[]> exportLoans(@RequestParam(defaultValue = "csv") String format) throws Exception {
        List<Loan> all = loans.findAll();
        if ("csv".equalsIgnoreCase(format)) {
            StringBuilder csv = new StringBuilder("id,userId,bookId,status,requestDate,approvalDate,dueDate,returnDate,lateDays,notes\r\n");
            for (Loan l : all) csv.append(List.of(l.getId(), nullToEmpty(l.getUserId()), nullToEmpty(l.getBookId()),
                    nullToEmpty(l.getStatus()), nullToEmpty(l.getLoanDate()), nullToEmpty(l.getApprovalDate()),
                    nullToEmpty(l.getDueDate()), nullToEmpty(l.getReturnDate()), nullToEmpty(l.getLateDays()),
                    csvCell(l.getNotes())).stream().map(String::valueOf).collect(Collectors.joining(","))).append("\r\n");
            return file(csv.toString().getBytes(StandardCharsets.UTF_8), "loans.csv", "text/csv; charset=UTF-8");
        }
        if ("pdf".equalsIgnoreCase(format)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            Document doc = new Document();
            PdfWriter.getInstance(doc, out);
            doc.open();
            doc.add(new Paragraph("SmartLibrary - Reporte de préstamos"));
            doc.add(new Paragraph("Generado: " + LocalDate.now()));
            PdfPTable table = new PdfPTable(6);
            for (String header : List.of("ID", "Usuario", "Libro", "Estado", "Solicitud", "Vence")) table.addCell(header);
            for (Loan l : all) {
                table.addCell(String.valueOf(l.getId())); table.addCell(String.valueOf(l.getUserId()));
                table.addCell(String.valueOf(l.getBookId())); table.addCell(String.valueOf(l.getStatus()));
                table.addCell(String.valueOf(l.getLoanDate())); table.addCell(String.valueOf(l.getDueDate()));
            }
            doc.add(table); doc.close();
            return file(out.toByteArray(), "loans.pdf", MediaType.APPLICATION_PDF_VALUE);
        }
        return ResponseEntity.badRequest().build();
    }

    private ResponseEntity<byte[]> file(byte[] bytes, String name, String type) {
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(type))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + name + "\"").body(bytes);
    }
    private String nullToEmpty(Object value) { return value == null ? "" : String.valueOf(value); }
    private String csvCell(String value) {
        if (value == null) return "";
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }
}
