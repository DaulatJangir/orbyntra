# Orbyntra

**Engineering software and AI for a connected world.**

Orbyntra is a premium black-and-gold company website built with Angular and Java Spring Boot.

## Project layout
- `frontend/` — Angular standalone application, responsive landing page, interactive Three.js globe, seven service cards, scripted AI explorer, process timeline, technology filters, live world clocks, project planner, FAQ and enquiry form.
- `backend/` — Spring Boot REST API for contact enquiries.
- `frontend/public/assets/animations/` — optional locally hosted DotLottie files.

## Requirements
- Node.js 22+
- Java 21
- Maven 3.9+

## Run locally

Terminal 1 — API:
```bash
cd backend
mvn spring-boot:run
```

Terminal 2 — website:
```bash
cd frontend
npm install
npm start
```

Open http://localhost:4200. API health: http://localhost:8080/actuator/health.

The API starts without SMTP credentials. The local Angular configuration points to `http://localhost:8080/api/contact`; successful delivery requires SMTP settings. The contact form posts the full enquiry to the API and displays the API's success message. On the GitHub Pages site, the production API endpoint must be configured after the backend is hosted; until then, the form clearly reports that the enquiry service is not connected rather than pretending an email was sent.

## Configuration

The contact recipient is currently set to `jangirdaulat20@gmail.com` in the frontend company config and as the backend's default `MAIL_TO`. Edit `frontend/src/app/company.config.ts` to change the company name, tagline, headquarters, contact email, contact endpoint and destination labels. The production `contactEndpoint` must be set to the publicly hosted Spring Boot API URL.

For Spring Boot email delivery, set these environment variables in the backend runtime:
- `MAIL_HOST`
- `MAIL_PORT` (usually 587)
- `MAIL_USERNAME`
- `MAIL_PASSWORD`
- `MAIL_FROM`
- `MAIL_TO`
- `FRONTEND_ORIGIN` (the deployed website origin for CORS)

Never commit credentials. Configure `contactEndpoint` to the deployed API URL only after the backend and mail settings are ready.

## Build and test

Frontend:
```bash
cd frontend
npm install
npm run build
```

Backend:
```bash
cd backend
mvn clean test
mvn package
```

## Lottie animations

Add verified, appropriately licensed `.lottie` files to `frontend/public/assets/animations/` using the filenames documented in that folder's README. The player lazy-loads local assets and displays a labelled placeholder when an asset is absent.

## Before production

1. Confirm that `jangirdaulat20@gmail.com` is the monitored enquiry inbox.
2. Deploy the Spring Boot API, configure SMTP, set the production API endpoint and configure CORS.
3. Replace example domain entries in sitemap/robots metadata with the real domain.
4. Replace draft privacy and terms pages with reviewed legal copy.
5. Add only animations whose licence and source are verified.
6. Test mobile and desktop browsers, keyboard navigation, screen readers, security headers, performance and accessibility.
7. Verify deployment, backups, logging and error monitoring.

No client logos, testimonials, awards, certifications, offices or performance statistics are fabricated. The AI explorer is a scripted demonstration, not a live AI endpoint.
