# MVP Plan: CleanBook - Home Cleaning Marketplace

## Description
A two-sided marketplace MVP where homeowners browse and book local cleaners, and cleaners manage bookings and accept payments.

## Tech Stack
- **frontend**: React + Vite + Tailwind CSS
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Playwright

## Features
1. Auth — homeowner & cleaner role-based signup/login with JWT
2. Cleaner discovery — browse cleaners with price, rating, availability filters
3. Booking flow — homeowner selects date/time slot and submits booking request
4. Booking management — cleaner dashboard to approve or reject incoming requests
5. Payment simulation — mock Stripe checkout on booking confirmation with receipt

## Pages
- Home / Browse Cleaners
- Cleaner Profile
- Book Appointment
- Homeowner Dashboard
- Cleaner Dashboard

## API Endpoints
- POST /api/auth/register
- POST /api/auth/login
- GET /api/cleaners
- GET /api/cleaners/:id
- GET /api/cleaners/:id/availability
- POST /api/bookings
- GET /api/bookings
- PATCH /api/bookings/:id/status
- POST /api/payments/checkout

## Data Models
### User
Fields: id, name, email, passwordHash, role, createdAt

### CleanerProfile
Fields: id, userId, bio, hourlyRate, rating, suburb, avatarUrl, createdAt

### Review
Fields: id, cleanerId, homeownerId, rating, comment, createdAt

### Availability
Fields: id, cleanerId, dayOfWeek, startTime, endTime

### Booking
Fields: id, homeownerId, cleanerId, scheduledAt, durationHours, status, totalAmount, paymentStatus, createdAt
