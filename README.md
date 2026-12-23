# FoodiHub 🍔

A modern, production-ready **Food Delivery Platform** built with the **MERN Stack** — featuring glassmorphism UI, real-time order tracking, Razorpay payments, and role-based dashboards for Customers, Restaurant Owners, Delivery Partners, and Admins.

![FoodiHub](https://img.shields.io/badge/Stack-MERN-FF5A5F?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb)

## Features

### Customer Panel
- Browse restaurants & trending foods
- AI-powered food recommendations
- Cart, checkout & Razorpay payments
- Live order tracking with Socket.IO
- Wishlist, coupons & loyalty points
- Dark/Light mode & multi-language support

### Restaurant Owner Panel
- Analytics dashboard with Recharts
- Order management & status updates
- Menu CRUD with image upload
- Revenue reports

### Delivery Partner Panel
- Accept available deliveries
- Real-time location tracking
- Earnings & delivery history
- Online/offline toggle

### Admin Panel
- Platform analytics & revenue monitoring
- User, restaurant & delivery partner management
- Restaurant & partner approval workflow
- Order oversight & reports

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 18, Vite, Redux Toolkit, Tailwind CSS, Framer Motion, Recharts, Radix UI |
| Backend | Node.js, Express.js, MongoDB, Mongoose, JWT, Socket.IO |
| Payments | Razorpay (UPI, Cards, Net Banking) |
| Storage | Cloudinary (images) |
| Real-time | Socket.IO |
| Maps | Google Maps API (live tracking) |

## Project Structure

```
FoodieHub/
├── backend/
│   ├── config/          # DB, Cloudinary config
│   ├── controllers/     # Route controllers (MVC)
│   ├── middleware/      # Auth, upload, error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # REST API routes
│   ├── socket/          # Socket.IO setup
│   ├── utils/           # Helpers, seed script
│   └── server.js        # Entry point
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios instance
│   │   ├── components/  # UI & shared components
│   │   ├── hooks/       # Custom hooks (socket, theme)
│   │   ├── layouts/     # Dashboard layouts
│   │   ├── pages/       # All panel pages
│   │   ├── store/       # Redux slices
│   │   └── lib/         # Utilities
│   └── public/          # Static assets, PWA
└── package.json         # Root scripts
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Razorpay account (for payments)
- Cloudinary account (optional, for image uploads)
- Google OAuth & Maps API keys (optional)

### Installation

```bash
# Clone and install dependencies
cd FoodieHub
npm run install:all

# Configure environment
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Edit both .env files with your credentials

# Seed the database with demo data
npm run seed

# Start backend (port 5000)
npm run dev:backend

# Start frontend (port 5173) — in a new terminal
npm run dev:frontend
```

Open [http://localhost:5173](http://localhost:5173)

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@foodiehub.com | admin123 |
| Customer | customer@foodiehub.com | customer123 |
| Restaurant | restaurant@foodiehub.com | restaurant123 |
| Delivery | delivery@foodiehub.com | delivery123 |

### Demo Coupons
- `FOODIE50` — 50% off (max ₹150, min order ₹199)
- `FLAT100` — Flat ₹100 off (min order ₹499)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/google` | Google OAuth |
| GET | `/api/restaurants` | List restaurants |
| GET | `/api/foods` | List foods |
| POST | `/api/orders` | Create order |
| POST | `/api/payments/create-order` | Razorpay order |
| POST | `/api/payments/verify` | Verify payment |
| GET | `/api/dashboard` | Admin stats (admin only) |

## Design System

- **Primary:** `#FF5A5F` (Zomato Red)
- **Secondary:** `#FF914D` (Orange)
- **Accent:** `#6C63FF` (Purple)
- **Typography:** Poppins + Inter
- **Effects:** Glassmorphism, neumorphism, Framer Motion animations

## Environment Variables

### Backend (`backend/.env`)
```
MONGODB_URI, JWT_SECRET, CLIENT_URL
CLOUDINARY_*, RAZORPAY_*, GOOGLE_CLIENT_ID
SMTP_* (for OTP emails)
```

### Frontend (`frontend/.env`)
```
VITE_API_URL, VITE_SOCKET_URL
VITE_RAZORPAY_KEY_ID, VITE_GOOGLE_MAPS_API_KEY
```

## Production Build

```bash
npm run build          # Builds frontend to frontend/dist
npm start --prefix backend  # Start production server
```

Serve the frontend `dist` folder via Nginx or configure Express static serving.

## License

MIT © 2026 FoodiHub
