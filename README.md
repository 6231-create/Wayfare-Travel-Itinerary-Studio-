# Wayfare — Travel Planning & Booking Platform (Capstone Project 7)

A full-stack **Travel Planning & Booking Platform** built with the MERN stack (**MongoDB, Express.js, React, Node.js, Tailwind CSS**) featuring curated destination guides, an interactive day-by-day trip itinerary builder, tour package & boutique stay management, sandbox checkout simulation, reviews, and role-based dashboards (`traveller`, `provider`, `admin`).

---

## Core Features

- **Authentication & Travel Profiles:** JWT auth with bcrypt password hashing, Traveller / Travel Partner registration, saved companions (`savedTravellers`), saved destinations/packages wishlists, and password reset.
- **Destination Discovery & Packages:** Search and filter destinations by category (`Coastal`, `Mountains`, `Heritage`, `Adventure`, `Wellness`) and browse packages with budget slider, category counts, inclusions, and verified booking reviews.
- **Interactive Trip Planner & Day-Wise Itinerary:** Create trips with dates & traveller counts, add day-by-day activities (`ItineraryItem`), reorder activities (`PATCH /api/trips/:id/items/reorder`), and persist schedules in MongoDB.
- **Booking Flow & Mock Payment Simulation:** Book packages with capacity checks, unique booking references (`WF-XXXXXX`), clearly labelled **Sandbox Payment** (`paid_test` — zero real card data stored), cancellations with test refunds, and automatic trip creation.
- **Partner & Admin Consoles:** Travel Partners publish/edit packages and confirm/complete/reject bookings; Admins add/manage destinations, monitor all bookings, and toggle user accounts.

---

## Tech Stack

- **Frontend:** React 19, Vite, React Router 7, Tailwind CSS v4, Axios, Lucide Icons, React Hot Toast
- **Backend:** Node.js, Express.js, Express Validator, Helmet, Morgan, CORS
- **Database & Auth:** MongoDB + Mongoose ODM, JWT (`jsonwebtoken`), `bcryptjs`

---

## Local Setup

1. **Install dependencies:**
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
2. **Environment (`server/.env`):**
   - `PORT=5000`
   - `MONGODB_URI=mongodb://127.0.0.1:27017/wayfare`
   - `JWT_SECRET=<your_secret>`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=http://localhost:5173`
3. **Seed demo data:**
   ```bash
   cd server && npm run seed
   ```
4. **Run servers:**
   - `cd server && npm run dev`
   - `cd client && npm run dev`

---

## Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@wayfare.dev` | `Admin@123` |
| **Travel Partner 1** | `partner@horizonstays.dev` | `Partner@123` |
| **Travel Partner 2** | `host@kyototrails.dev` | `Partner@123` |
| **Traveller 1** | `ananya@travel.dev` | `Traveller@123` |
| **Traveller 2** | `devansh@travel.dev` | `Traveller@123` |

---

## Database Models & Key API Routes

- **Models:** `User`, `Destination`, `Package`, `Trip`, `ItineraryItem`, `Booking`, `Review`, `Notification`
- **Auth (`/api/auth`):** `POST /register`, `POST /login`, `GET /me`, `PUT /profile`, `POST /saved-destinations/:id`, `POST /saved-packages/:id`
- **Destinations (`/api/destinations`):** `GET /`, `GET /:id`, `POST /` *(Admin)*, `PUT /:id` *(Admin)*, `DELETE /:id` *(Admin)*
- **Packages (`/api/packages`):** `GET /`, `GET /provider/my`, `GET /:id`, `POST /` *(Partner/Admin)*, `PUT /:id`, `DELETE /:id`
- **Trips & Itineraries (`/api/trips`):** `GET /`, `POST /`, `GET /:id`, `POST /:id/items`, `PATCH /:id/items/reorder`, `DELETE /:id/items/:itemId`
- **Bookings & Reviews (`/api/bookings`, `/api/reviews`):** `POST /bookings`, `GET /bookings/my`, `PATCH /bookings/:id/cancel`, `GET /bookings/provider`, `PATCH /bookings/:id/status`, `POST /reviews`
