package com.orbyntra.api.contact;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/contact")
public class ContactController {
    private final ContactService service;

    public ContactController(ContactService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<ContactResponse> submit(@Valid @RequestBody ContactRequest request) {
        if (request.website() != null && !request.website().isBlank()) {
            return ResponseEntity.ok(new ContactResponse("accepted", "Thank you. Your request has been recorded."));
        }
        service.send(request);
        return ResponseEntity.ok(new ContactResponse("sent", "Your enquiry was submitted successfully."));
    }

    public record ContactResponse(String status, String message) {}
}