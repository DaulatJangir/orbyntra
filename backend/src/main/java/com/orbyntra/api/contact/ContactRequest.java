package com.orbyntra.api.contact;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ContactRequest(
    @NotBlank @Size(max = 120) String name,
    @NotBlank @Email @Size(max = 254) String email,
    @Size(max = 160) String company,
    @Size(max = 100) String country,
    @Size(max = 120) String service,
    @Size(max = 80) String budget,
    @NotBlank @Size(max = 5000) String message,
    @Size(max = 300) String website
) {}