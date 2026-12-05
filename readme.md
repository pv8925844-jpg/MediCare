# MediCare — Healthcare & Hospital Management System

A full-stack MERN (MongoDB, Express.js, React, Node.js) Healthcare & Hospital Management System designed to streamline outpatient doctor consultations, diagnostic service bookings, appointment management, and hospital administration.

---

## Live Demo

- **Frontend (Vercel):** [MediCare Web App](https://medi-care-hwqeodt20-nothing-204c.vercel.app)
- **Backend API (Render):** [MediCare API](https://medicare-ggt6.onrender.com)

## Key Features

### Patient Portal
- **Browse & Search Specialists:** Filter doctors by name, medical specialization, and real-time availability.
- **Diagnostic & Healthcare Services:** View detailed service overviews, preparation instructions, and pricing.
- **Slot-Based Appointment Booking:** Select available dates and time slots with built-in double-booking protection and choice of **Cash at Clinic** or **Online Payment**.
- **Appointment Management:** Filter bookings by patient email or status (`Pending`, `Confirmed`, `Completed`, `Cancelled`), reschedule slots, or cancel upcoming visits.
- **Contact & Clinic Info:** Interactive inquiry form alongside emergency contact details and working hours.

### Doctor Portal (`/doctor-panel`)
- **Authenticated Access:** JWT-based login for registered doctors.
- **Consultation Dashboard:** Track total, completed, and cancelled appointments along with earnings.
- **Status & Schedule Controls:** Confirm, complete, or cancel patient bookings, toggle availability, and manage consultation time slots.

### Hospital Admin Panel (`/admin`)
- **Hospital-Wide Analytics:** Overview of total doctors, services, appointments, revenue, and completion metrics.
- **Resource Management:** Add new doctors or diagnostic services, toggle doctor availability, and remove outdated listings.
- **Centralized Booking Oversight:** Monitor and update statuses across all doctor and service appointments.

---

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, React Router DOM, Axios, Lucide React, React Hot Toast
- **Backend:** Node.js, Express.js, Mongoose, JSON Web Tokens (JWT), bcryptjs, CORS, dotenv
- **Database:** MongoDB Atlas

---

## Project Structure

```text
BD_main/
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB connection setup
│   ├── controllers/            # Route handlers for doctors, services, appointments
│   ├── models/                 # Mongoose schemas (Doctor, Service, Appointment)
│   ├── routes/                 # Express API routes (/api/doctors, /api/services, /api/appointments)
│   ├── seed.js                 # Database seeder for sample doctors, services, and appointments
│   ├── server.js               # Express server entry point
│   ├── .env.example            # Backend environment variable template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/                # Centralized Axios client
│   │   ├── components/         # Shared Navbar and Footer
│   │   ├── pages/              # Home, Doctors, Services, Appointments, Contact, DoctorPanel, Admin
│   │   ├── App.jsx             # Application routing
│   │   └── main.jsx            # React DOM entry point
│   ├── .env.example            # Frontend environment variable template
│   └── package.json
└── README.md
```

---

## Local Setup & Installation

### 1. Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- A **MongoDB Atlas** cluster (or local MongoDB instance)

### 2. Backend Configuration
1. Navigate to the `backend` folder and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create a `.env` file in `backend/` (based on `backend/.env.example`):
   ```env
   PORT=4000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key
   ```
3. Seed sample data (6 doctors, 6 services, and 3 appointments):
   ```bash
   npm run seed
   ```
4. Start the backend server:
   ```bash
   npm run dev
   ```
   The API will run at `http://localhost:4000`.

### 3. Frontend Configuration
1. Open a **second terminal**, navigate to `frontend`, and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Create a `.env` file in `frontend/` (based on `frontend/.env.example`):
   ```env
   VITE_API_URL=http://localhost:4000
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## API Endpoints Overview

| Resource | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Doctors** | `GET` | `/api/doctors` | List/filter all doctors |
| | `GET` | `/api/doctors/:id` | Get single doctor details & slots |
| | `POST` | `/api/doctors` | Create a new doctor |
| | `PUT` / `PATCH` | `/api/doctors/:id` | Update profile, slots, or availability |
| | `POST` | `/api/doctors/login` | Authenticate doctor and return JWT |
| **Services** | `GET` | `/api/services` | List all diagnostic/healthcare services |
| | `GET` | `/api/services/:id` | Get single service details & slots |
| | `POST` / `DELETE` | `/api/services` | Add or remove a service |
| **Appointments** | `POST` | `/api/appointments` | Book a doctor or service slot |
| | `GET` | `/api/appointments` | List appointments (supports query filters) |
| | `PATCH` | `/api/appointments/:id/status` | Update appointment status |
| | `PATCH` | `/api/appointments/:id/reschedule` | Reschedule appointment date/time |