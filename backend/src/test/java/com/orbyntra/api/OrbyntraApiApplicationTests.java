package com.orbyntra.api;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class OrbyntraApiApplicationTests {
    @Test
    void contextLoadsWithoutMailCredentials() {
        // The API should start before SMTP is configured.
    }
}