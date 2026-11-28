# Orbyntra

**Engineering software and AI for a connected world.**

Orbyntra is a premium black-and-gold company website built with Angular and Java Spring Boot.

## Project layout
- `frontend/` — Angular standalone app, responsive landing page, animated globe, service explorer and enquiry form.
- `backend/` — Spring Boot REST API for contact enquiries.
- `frontend/public/assets/animations/` — optional locally hosted DotLottie files.

## Requirements
- Node.js 22+
- Java 21+
- Maven 3.9+

## Run locally
```bash
cd backend && mvn spring-boot:run
```
In another terminal:
```bash
cd frontend && npm install && npm start
```
Open http://localhost:4200.

## Configuration
Edit `frontend/src/app/company.config.ts` to change company details, destinations, and contact endpoint. Set SMTP values through environment variables; never commit credentials.

## Build
```bash
cd frontend && npm run build
cd ../backend && mvn clean package
```

## Lottie animations
Add verified, appropriately licensed `.lottie` files to `frontend/public/assets/animations/`. Missing files are represented by lightweight labelled placeholders.

## Before production
Set real contact details and domain URLs, configure SMTP and CORS, replace draft privacy/terms copy, add licensed animation files, and run browser, accessibility, security and performance audits. No client logos, testimonials, awards or performance statistics are fabricated.
