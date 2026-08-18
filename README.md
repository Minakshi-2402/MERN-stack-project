# PrivaPass — Private Event Management & Ticketing Platform (MERN Stack)

An exclusive, invitation-only private event management and ticketing platform. Built with **React 19 + Vite**, **Tailwind CSS v4**, **Node.js + Express**, **MongoDB (Mongoose)**, and **AI Assistants**.

---

## Key Features

### 1. 🔒 100% Private Event Model (Zero Public Discovery)
- Events are **only accessible via unguessable unique private URLs** (e.g. `https://yourapp.com/event/EVT-8X72K`).
- There is no public catalog or browsing index, ensuring absolute privacy for invitation-only fests, private workshops, and VIP gatherings.

### 2. 👥 Dual Role Authentication
- **Organiser**:
  - Creates and manages private events.
  - Generates instant private invite links.
  - Monitors real-time seat occupancy and live ticket velocity.
  - Accesses detailed sales breakdowns, revenue metrics, and attendee rosters.
  - Uses AI tools to generate event descriptions and FAQs.
- **User / Attendee**:
  - Accesses events via invitation link.
  - Selects ticket quantities and books passes.
  - Obtains digital boarding passes with QR codes.
  - Manages booking history in "My Bookings".

### 3. ⚡ Atomic Seat Management
- Dynamic real-time seat decrementing using atomic database operations prevents overbooking.
- Real-time subtotal calculations and capacity percentage visualization.

### 4. 🤖 AI-Powered Intelligence Suite
- **AI Event Description Generator**: Generates captivating, high-converting event copy from basic keywords, themes, and tone preferences.
- **AI Event FAQ Generator**: Constructs logistics FAQs (venue, timing, entry guidelines, pricing) directly from event parameters.
- **Grounded AI Event Assistant**: In-page interactive Q&A chatbot widget that answers attendee queries strictly based on the event's factual data with zero hallucinations.
- *Supports Google Gemini API via `.env` with a built-in context-grounded heuristic fallback.*

### 5. 🎟️ Digital Ticket Passes
- Perforated digital pass with status indicators, attendee information, booking reference ID, barcode, QR code visualizer, and 1-click print/PDF support.

---

## 🛠️ Tech Stack & Directory Structure

- **Frontend**: React 19, Vite, React Router, Tailwind CSS v4, Lucide Icons, Recharts, Canvas-Confetti, Axios.
- **Backend**: Node.js, Express, JWT, bcryptjs, Mongoose, dotenv, CORS.
- **Database**: MongoDB with automatic in-memory fallback (`mongodb-memory-server`) for zero-setup execution.

```
private-event-platform/
├── server/
│   ├── config/db.js                 # Database connection with auto-memory fallback
│   ├── models/                      # User, Event, Booking schemas
│   ├── controllers/                 # Auth, Event, Booking, and AI controllers
│   ├── routes/                      # Express route endpoints
│   ├── middleware/                  # JWT auth and role guards
│   ├── seed.js                      # DB Seeder with demo accounts & events
│   ├── test_e2e.js                  # 11-step End-to-End integration test suite
│   ├── package.json
│   └── .env
│
└── client/
    ├── src/
    │   ├── components/              # Navbar, EventCard, TicketCard, AI Modals, SalesChart
    │   ├── context/                 # AuthContext
    │   ├── pages/                   # Home, Login, Register, EventPage, CreateEvent, Dashboard, etc.
    │   ├── services/api.js          # Axios client with JWT interceptors
    │   ├── App.jsx
    │   └── index.css                # Dark mode styling & ticket aesthetics
    ├── vite.config.js
    └── package.json
```

---

## 🚀 Quick Start Guide

### 1. Start Backend Server
```bash
cd server
npm install
npm run start
# Server runs on http://localhost:5001
```

### 2. Seed Demo Accounts & Events (Optional)
```bash
cd server
node seed.js
```
*Pre-configured Demo Accounts:*
- **Organiser**: `organiser@demo.com` / `demo123456`
- **Attendee**: `attendee@demo.com` / `demo123456`
- **Demo Event Links**: `/event/EVT-8X72K` and `/event/EVT-3M9WP`

### 3. Start Frontend Client
```bash
cd client
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

---

## 🧪 Running Automated E2E Tests
To run the automated 11-step integration test suite covering registration, event creation, private URL resolution, AI tools, booking, seat decrementing, and sales analytics:
```bash
cd server
node test_e2e.js
```
