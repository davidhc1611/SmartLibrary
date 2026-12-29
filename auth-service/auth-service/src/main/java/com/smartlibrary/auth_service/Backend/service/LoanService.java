package com.smartlibrary.auth_service.Backend.service;

import com.smartlibrary.auth_service.Backend.entity.Book;
import com.smartlibrary.auth_service.Backend.entity.Loan;
import com.smartlibrary.auth_service.Backend.entity.User;
import com.smartlibrary.auth_service.Backend.repository.LoanRepository;
import com.smartlibrary.auth_service.Backend.repository.UserRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class LoanService {
    private final LoanRepository loans;
    private final UserRepository users;
    private final BookService books;
    private final EmailService email;

    public LoanService(LoanRepository loans, UserRepository users, BookService books, EmailService email) {
        this.loans = loans;
        this.users = users;
        this.books = books;
        this.email = email;
    }

    public List<Loan> findAll() { return loans.findAll(); }
    public Loan findById(Long id) { return loans.findById(id).orElse(null); }
    public Loan save(Loan loan) { return loans.save(loan); }
    public void delete(Long id) { loans.deleteById(id); }
    public List<Loan> findByUserId(Long id) { return loans.findByUserId(id); }

    public List<Loan> findByUsername(String username) {
        return users.findByUsername(username).map(u -> loans.findByUserId(u.getId())).orElse(List.of());
    }

    public Loan createForUsername(Loan loan, String username) {
        User user = users.findByUsername(username).orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
        Book book = books.findById(loan.getBookId()).orElseThrow(() -> new IllegalArgumentException("Libro no encontrado"));
        if (book.getAvailableCopies() < 1) throw new IllegalArgumentException("No hay ejemplares disponibles");
        boolean duplicate = loans.findByUserId(user.getId()).stream().anyMatch(existing ->
                loan.getBookId().equals(existing.getBookId()) && isActiveRequest(existing.getStatus()));
        if (duplicate) throw new IllegalArgumentException("Ya tienes una solicitud activa para este libro");
        loan.setUserId(user.getId());
        loan.setLoanDate(LocalDate.now().toString());
        loan.setStatus("PENDIENTE");
        loan.setApprovalDate(null);
        loan.setDueDate(null);
        loan.setReturnDate(null);
        loan.setLateDays(null);
        Loan saved = loans.save(loan);
        email.sendLoanNotification(user, saved, "Tu solicitud de préstamo fue registrada.");
        return saved;
    }

    @Transactional
    public Loan approve(Long id) {
        Loan loan = requirePending(id);
        Book book = books.findById(loan.getBookId()).orElseThrow(() -> new IllegalArgumentException("Libro no encontrado"));
        if (book.getAvailableCopies() < 1) throw new IllegalArgumentException("No hay ejemplares disponibles");
        book.setAvailableCopies(book.getAvailableCopies() - 1);
        books.save(book);
        loan.setStatus("APROBADO");
        loan.setApprovalDate(LocalDate.now().toString());
        loan.setDueDate(LocalDate.now().plusDays(7).toString());
        Loan saved = loans.save(loan);
        email.sendLoanNotification(users.findById(saved.getUserId()).orElse(null), saved, "Tu solicitud fue aprobada.");
        return saved;
    }

    public Loan reject(Long id, String reason) {
        Loan loan = requirePending(id);
        loan.setStatus("RECHAZADO");
        loan.setNotes(reason);
        Loan saved = loans.save(loan);
        email.sendLoanNotification(users.findById(saved.getUserId()).orElse(null), saved,
                "Tu solicitud fue rechazada." + (reason == null || reason.isBlank() ? "" : " Motivo: " + reason));
        return saved;
    }

    @Transactional
    public Loan returnBook(Long id) {
        Loan loan = findById(id);
        if (loan == null) return null;
        if (!"APROBADO".equals(loan.getStatus()) && !"VENCIDO".equals(loan.getStatus()))
            throw new IllegalArgumentException("Solo se reciben préstamos aprobados o vencidos");
        Book book = books.findById(loan.getBookId()).orElseThrow(() -> new IllegalArgumentException("Libro no encontrado"));
        book.setAvailableCopies(Math.min(book.getTotalCopies(), book.getAvailableCopies() + 1));
        books.save(book);
        LocalDate returned = LocalDate.now();
        loan.setStatus("DEVUELTO");
        loan.setReturnDate(returned.toString());
        loan.setLateDays(loan.getDueDate() == null ? 0 : (int) Math.max(0, ChronoUnit.DAYS.between(LocalDate.parse(loan.getDueDate()), returned)));
        Loan saved = loans.save(loan);
        email.sendLoanNotification(users.findById(saved.getUserId()).orElse(null), saved, "El libro fue marcado como devuelto.");
        return saved;
    }

    public Loan cancel(Long id, String username) {
        Loan loan = findById(id);
        if (loan == null) return null;
        User user = users.findByUsername(username).orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
        if (!user.getId().equals(loan.getUserId()) || !"PENDIENTE".equals(loan.getStatus()))
            throw new IllegalArgumentException("Solo puedes cancelar tus solicitudes pendientes");
        loan.setStatus("CANCELADO");
        Loan saved = loans.save(loan);
        email.sendLoanNotification(user, saved, "Cancelaste la solicitud de préstamo.");
        return saved;
    }

    @Scheduled(cron = "0 0 8 * * *", zone = "${app.scheduler-zone:America/Lima}")
    public void markOverdueLoans() {
        for (Loan loan : loans.findByStatusAndDueDateBefore("APROBADO", LocalDate.now().toString())) {
            loan.setStatus("VENCIDO");
            Loan saved = loans.save(loan);
            email.sendLoanNotification(users.findById(saved.getUserId()).orElse(null), saved,
                    "Tu préstamo está vencido. Por favor coordina la devolución.");
        }
    }

    @Scheduled(cron = "0 5 8 * * *", zone = "${app.scheduler-zone:America/Lima}")
    public void notifyDueTomorrow() {
        String tomorrow = LocalDate.now().plusDays(1).toString();
        for (Loan loan : loans.findAll()) {
            if ("APROBADO".equals(loan.getStatus()) && tomorrow.equals(loan.getDueDate())) {
                users.findById(loan.getUserId()).ifPresent(user -> email.sendDueSoonNotification(user, loan));
            }
        }
    }

    private Loan requirePending(Long id) {
        Loan loan = findById(id);
        if (loan == null) throw new IllegalArgumentException("Préstamo no encontrado");
        if (!"PENDIENTE".equals(loan.getStatus())) throw new IllegalArgumentException("La solicitud ya no está pendiente");
        return loan;
    }

    private boolean isActiveRequest(String status) {
        return "PENDIENTE".equals(status) || "APROBADO".equals(status) || "VENCIDO".equals(status);
    }
}
