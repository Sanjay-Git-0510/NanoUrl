# 🔗 NanoUrl — URL Shortener

A full-stack URL shortener built with the MERN stack (MongoDB, Express, React, Node.js).

## Features

- ⚡ Instant URL shortening
- 📊 Click analytics (device, browser, referrer tracking)
- 📱 QR code generation for every link
- 🔒 Password-protected links
- ⏰ Link expiration dates
- ✏️ Custom short aliases
- 🗑️ Edit & delete links from dashboard
- 🛡️ Rate limiting & URL validation

## Tech Stack

| Layer     | Tech                                |
|-----------|-------------------------------------|
| Frontend  | React + Vite, React Router, Axios   |
| Backend   | Node.js, Express.js, nodemon        |
| Database  | MongoDB + Mongoose                  |
| Styling   | CSS Modules                         |
| Extras    | QRCode, bcryptjs, nanoid, ua-parser |

## Prerequisites

- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm

## Quick Start

### 1. Clone & install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure environment

Edit `backend/.env`:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/nanourl
BASE_URL=http://localhost:5000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.

### 3. Start MongoDB

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

### 4. Run the app

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

### 5. Open the app

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api/health

## Folder Structure

```
NanoUrl/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── middleware/
│   │   ├── rateLimiter.js     # Rate limiting
│   │   └── validateUrl.js     # URL validation
│   ├── models/
│   │   └── Url.js             # Mongoose schema
│   ├── routes/
│   │   ├── urlRoutes.js       # CRUD API routes
│   │   └── redirectRoutes.js  # Short link redirect
│   ├── utils/
│   │   └── helpers.js         # QR, nanoid, UA parser
│   ├── .env                   # Environment variables
│   ├── package.json
│   └── server.js              # Express entry point
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── UrlForm.jsx        # Main shortener form
    │   │   ├── ResultCard.jsx     # Shows new short URL
    │   │   ├── StatsBar.jsx       # Global stats
    │   │   └── UrlTableRow.jsx    # Dashboard table row
    │   ├── pages/
    │   │   ├── HomePage.jsx       # Hero + form
    │   │   ├── DashboardPage.jsx  # All links management
    │   │   ├── AnalyticsPage.jsx  # Per-link analytics
    │   │   └── RedirectPage.jsx   # Redirect handler
    │   ├── utils/
    │   │   └── api.js             # Axios API client
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css             # Global styles
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## API Endpoints

| Method | Path                          | Description                  |
|--------|-------------------------------|------------------------------|
| POST   | /api/urls                     | Create short URL             |
| GET    | /api/urls                     | List all URLs (paginated)    |
| GET    | /api/urls/stats               | Global stats                 |
| GET    | /api/urls/:id                 | Get URL + analytics          |
| PUT    | /api/urls/:id                 | Update URL                   |
| DELETE | /api/urls/:id                 | Delete URL                   |
| POST   | /api/urls/:id/verify-password | Verify password              |
| GET    | /:shortCode                   | Redirect / resolve link      |

## How Short Links Work

When you access `http://localhost:5000/abc1234`, the backend:
1. Looks up the short code in MongoDB
2. Checks if active, not expired
3. Returns the original URL + tracks analytics
4. The frontend React app then does `window.location.href = originalUrl`

> **Note:** Short links are resolved via the frontend at `/r/:shortCode`.  
> In production, configure your web server to redirect `/:shortCode` directly to the backend.