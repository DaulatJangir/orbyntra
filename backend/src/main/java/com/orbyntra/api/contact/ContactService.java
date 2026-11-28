package com.orbyntra.api.contact;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class ContactService {
    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @Value("${app.mail.from:}")
    private String from;

    @Value("${app.mail.to:}")
    private String to;

    public ContactService(ObjectProvider<JavaMailSender> mailSenderProvider) {
        this.mailSenderProvider = mailSenderProvider;
    }

    public void send(ContactRequest request) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null || from.isBlank() || to.isBlank()) {
            throw new IllegalStateException("Contact email delivery is not configured.");
        }
        SimpleMailMessage mail = new SimpleMailMessage();
        mail.setFrom(from);
        mail.setTo(to);
        mail.setReplyTo(request.email());
        mail.setSubject("New Orbyntra project enquiry — " +
            (request.service() == null || request.service().isBlank() ? "General" : request.service()));
        mail.setText("Name: " + request.name() +
            "\nEmail: " + request.email() +
            "\nCompany: " + request.company() +
            "\nCountry: " + request.country() +
            "\nService: " + request.service() +
            "\nBudget: " + request.budget() +
            "\n\n" + request.message());
        mailSender.send(mail);
    }
}