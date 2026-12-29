package com.smartlibrary.auth_service.Backend.service;

import com.smartlibrary.auth_service.Backend.entity.Loan;
import com.smartlibrary.auth_service.Backend.entity.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {
    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);
    private final JavaMailSender mailSender;
    @Value("${app.mail-from:}") private String fromAddress;

    public EmailService(JavaMailSender mailSender) { this.mailSender = mailSender; }

    public void sendEmail(String email, String message) {
        sendEmail(email, "Verifica tu cuenta SmartLibrary", message);
    }

    public void sendEmail(String email, String subject, String message) {
        SimpleMailMessage mail = new SimpleMailMessage();
        mail.setTo(email);
        if (fromAddress != null && !fromAddress.isBlank()) mail.setFrom(fromAddress.trim());
        mail.setSubject(subject);
        mail.setText(message);
        try {
            mailSender.send(mail);
        } catch (MailException exception) {
            logger.error("No se pudo enviar correo OTP. Revisa MAIL_HOST, MAIL_PORT y las credenciales SMTP.", exception);
            throw exception;
        }
    }

    public void sendLoanNotification(User user, Loan loan, String message) {
        if (user == null || user.getEmail() == null || !user.isNotifyApprovals()) return;
        SimpleMailMessage mail = new SimpleMailMessage();
        mail.setTo(user.getEmail());
        if (fromAddress != null && !fromAddress.isBlank()) mail.setFrom(fromAddress.trim());
        mail.setSubject("Actualización de préstamo SmartLibrary");
        mail.setText(message + "\n\nEstado: " + loan.getStatus()
                + (loan.getDueDate() == null ? "" : "\nFecha límite: " + loan.getDueDate()));
        try {
            mailSender.send(mail);
        } catch (MailException ignored) {
            // The loan transition is persisted even if the optional notification cannot be delivered.
        }
    }

    public void sendDueSoonNotification(User user, Loan loan) {
        if (user == null || user.getEmail() == null || !user.isNotifyDueSoon()) return;
        SimpleMailMessage mail = new SimpleMailMessage();
        mail.setTo(user.getEmail());
        if (fromAddress != null && !fromAddress.isBlank()) mail.setFrom(fromAddress.trim());
        mail.setSubject("Tu préstamo vence mañana · SmartLibrary");
        mail.setText("Recuerda devolver mañana el libro asociado al préstamo #" + loan.getId()
                + (loan.getDueDate() == null ? "." : ". Fecha límite: " + loan.getDueDate() + "."));
        try {
            mailSender.send(mail);
        } catch (MailException ignored) {
            // No se cambia el préstamo si falla el servicio de correo.
        }
    }
}
