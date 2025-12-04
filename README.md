# 📧 Email-Driven Interview Tracking System

## Overview

This project is an **Email Based Interview Tracking System** built to simulate how real companies track interview progress from email notifications.

Instead of asking the user to manually add interview details, this system automatically reads interview related emails sent to the candidate and updates the dashboard.

The focus of this assignment is **backend engineering** – not UI or CRUD forms.

The frontend only displays data.
The backend controls everything.

---

## Why this project?

In real life:

* Candidates do not manually update interview progress.
* Companies send updates via email.
* Systems automatically process emails and update candidate records.

This project simulates that real-world behavior using a backend pipeline:

```
Email → Backend → Database → Dashboard
```

---

## Tech Stack

### Backend

* Node.js
* Express.js
* PostgreSQL
* JWT Authentication

### Frontend

* React (Vite)
* Axios

---

## Project Flow (Simple Explanation)

Let’s understand how the system works from start to end.

---

### Step 1: User Registration and Login

User creates an account using:

```
POST /api/auth/register
POST /api/auth/login
```

After login, user receives a JWT token.

All dashboard and interview APIs are protected using this token.

---

### Step 2: Email is sent to backend

Interview emails are sent to the backend through this API:

```
POST /api/email/ingest
```

Example email payload:

```json
{
  "to": "test@gmail.com",
  "from": "hr@amazon.com",
  "subject": "Congratulations! You cleared Round 2 at [Amazon]",
  "body": "You passed round 2 for SDE role at Amazon."
}
```

This simulates an email coming from Gmail or any job platform.

---

### Step 3: Email parsing and processing

This happens inside:

`emailController.js`

The system:

1. Finds the user using the `to` email.
2. Extracts company name from subject or body.
3. Detects round number using regex.
4. Detects interview status using keywords:

   * "final offer" → selected
   * "rejected" → rejected
   * "cleared round" → roundX
   * "scheduled" → in progress
5. Creates or updates interview record in database.
6. Inserts round record if round number is found.
7. Saves everything inside PostgreSQL.

Frontend does not send interview data.
Only email endpoint writes to DB.

---

### Step 4: Dashboard Metrics

Dashboard loads data from:

```
GET /api/dashboard
```

Backend calculates:

* Total interviews
* Selected count
* Rejected count
* In progress interviews
* Total rounds
* Average rounds per interview

All calculations are done using SQL queries.

Frontend only displays values.

---

### Step 5: Interview List

To display detailed interviews:

```
GET /api/interviews
```

This API returns all interviews of logged-in user.

---

## Database Design

Three core tables:

### users

Stores user login data.

---

### interviews

Each row represents one company interview.

---

### interview_rounds

Each row represents a round result.

One interview can have multiple rounds.

---

This allows storing.

✅ History
✅ Flexibility
✅ Expandability

---

## API List

### Authentication

| Method | Endpoint           | Purpose       |
| ------ | ------------------ | ------------- |
| POST   | /api/auth/register | Register user |
| POST   | /api/auth/login    | Login user    |

---

### Email Processing

| Method | Endpoint          | Purpose                   |
| ------ | ----------------- | ------------------------- |
| POST   | /api/email/ingest | Receives interview emails |

---

### Dashboard

| Method | Endpoint       | Purpose                     |
| ------ | -------------- | --------------------------- |
| GET    | /api/dashboard | Returns dashboard analytics |

---

### Interviews

| Method | Endpoint        | Purpose                    |
| ------ | --------------- | -------------------------- |
| GET    | /api/interviews | Returns list of interviews |

---

## Security

All APIs except email ingestion are protected using JWT authentication.

User cannot view another user’s data.

---

## Folder Structure (Backend)

```txt
src/
  controllers/
    authController.js
    emailController.js
    dashboardController.js
    interviewController.js
  routes/
    authRoutes.js
    emailRoutes.js
    dashboardRoutes.js
    interviewRoutes.js
  middlewares/
    authMiddleware.js
  config/
    db.js
  app.js
  server.js
```

---

## What this project demonstrates

* Backend-heavy system
* Email automation design
* Parsing and classification logic
* Database modeling
* API architecture
* Authentication
* Query aggregation
* Real-world approach

---

## Assumptions

Since this is an assessment project:

* Real email providers are not integrated.
* Emails are sent as JSON (simulated).
* Frontend is minimal on purpose.
* Backend is the main focus.

---

## Future Improvements

If extended further, this system can include:

* Gmail OAuth integration
* NLP based parsing
* Interview timeline visualization
* Notification system
* Admin panel for companies

---

## Final Note

This project is designed to show backend system thinking, not just CRUD operations.

Backend handles:

* Parsing
* Logic
* Decisions
* Database updates
* Security
* Metrics

Frontend only displays.

---

## Author

Aniket Singh
Backend Developer Assignment

