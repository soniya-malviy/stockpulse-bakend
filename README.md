# StockPulse

A personal stock watchlist and alert system with Node.js/Express, MongoDB, and a Python microservice.

## Architecture

```
StockPulse/
├── node-backend/          # Express API (port 5002)
│   ├── src/
│   │   ├── routes/        # Route definitions
│   │   ├── controllers/   # Request handlers
│   │   ├── models/        # Mongoose schemas
│   │   ├── middleware/     # Auth, admin, error handler
│   │   ├── services/      # External API clients
│   │   └── jobs/          # Cron jobs (price alerts)
│   ├── tests/             # Jest tests
│   ├── .env.example
│   └── Dockerfile
├── python-microservice/   # Flask API (port 5001)
│   ├── app.py
│   ├── requirements.txt
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Quick Start

### Prerequisites
- Node.js 20+
- MongoDB 7+ (or Docker)
- Python 3.12+

### 1. MongoDB

```bash
# Install via Homebrew (macOS)
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0
```

Or use Docker:
```bash
docker run -d -p 27017:27017 --name mongo mongo:7
```

### 2. Node.js Backend

```bash
cd node-backend
cp .env.example .env
# Edit .env with your values (JWT_SECRET, ALPHA_VANTAGE_KEY)
npm install
npm run dev
```

### 3. Python Microservice

```bash
cd python-microservice
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py
```

### 4. Docker (all-in-one)

```bash
docker-compose up --build
```

## API Endpoints

### Health
```
GET /api/health
```
Response: `{ "status": "ok", "service": "StockPulse API" }`

---

### Auth

**Register**
```
POST /api/auth/register
Rate limited: 20 req / 15 min
Body: { "name": "John", "email": "john@example.com", "password": "secret123" }
Response: { "token": "jwt...", "user": { ... } }
```

**Login**
```
POST /api/auth/login
Rate limited: 20 req / 15 min
Body: { "email": "john@example.com", "password": "secret123" }
Response: { "token": "jwt...", "user": { ... } }
```

**Get Current User** (Auth required)
```
GET /api/auth/me
Headers: Authorization: Bearer <token>
Response: { "user": { ... } }
```

---

### Watchlist (Auth required)

**List all**
```
GET /api/watchlist
```

**Add stock**
```
POST /api/watchlist
Body: { "symbol": "AAPL", "targetPrice": 200.00, "notes": "Buy if dips" }
```
Auto-creates a price alert for this stock.

**Update**
```
PUT /api/watchlist/:id
Body: { "targetPrice": 210.00, "notes": "Updated note" }
```
Resets the associated price alert trigger.

**Remove**
```
DELETE /api/watchlist/:id
```
Deletes the watchlist item and its associated alert.

---

### Alerts (Auth required)

**List all alerts**
```
GET /api/alerts
```

**List triggered alerts only**
```
GET /api/alerts/triggered
```

---

### Stock Stats (Auth required)

```
GET /api/stocks/:symbol
```
Fetches stats from the Python microservice (yfinance). Returns:

```json
{
  "symbol": "AAPL",
  "stats": {
    "symbol": "AAPL",
    "currentPrice": 198.50,
    "high52Week": 220.00,
    "low52Week": 165.00,
    "averagePrice": 190.25,
    "trend": "up"
  }
}
```

---

### Admin (Admin role required)

```
GET /api/admin/users
```
Returns all users with their watchlist item count:

```json
{
  "users": [
    { "_id": "...", "name": "John", "email": "john@example.com", "role": "user", "createdAt": "...", "watchlistCount": 5 }
  ]
}
```

---

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | API port | `5002` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/stockpulse` |
| `JWT_SECRET` | JWT signing secret | (required) |
| `JWT_EXPIRES_IN` | Token expiry | `7d` |
| `ALPHA_VANTAGE_KEY` | Alpha Vantage API key for price data | (optional — alerts work without it but won't fetch prices) |
| `PYTHON_MICROSERVICE_URL` | Python microservice URL | `http://localhost:5001` |

## Roles

- **user** — default role, can manage own watchlist and alerts
- **admin** — can access admin routes. To make a user admin, update their role in MongoDB:
  ```js
  db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
  ```

## Price Alerts

A background job (`node-cron`) runs **every hour** and checks all active (non-triggered) alerts:

1. Fetches current price via Alpha Vantage API
2. If `currentPrice >= targetPrice`, marks the alert as `triggered`
3. Stores `triggeredAt` timestamp and `currentPrice`

When you update a watchlist item's target price, the associated alert is reset (re-armed).

## Python Microservice

The Python Flask microservice (`python-microservice/`) provides stock statistics:

- Uses **yfinance** to fetch 1 year of historical data
- Returns: current price, 52-week high/low, average price, simple trend (up/down)
- The Node.js backend proxies requests to it via `/api/stocks/:symbol`

## Docker Compose

```bash
docker-compose up --build
```

This starts:
- `stockpulse-mongo` — MongoDB 7 on port 27017
- `stockpulse-api` — Node.js backend on port 5002
- `stockpulse-python` — Python microservice on port 5001

The Node backend connects to MongoDB and the Python service using Docker's internal networking.

## Testing

```bash
cd node-backend
npm test
```

Tests use Jest + supertest with mocked models.

## Rate Limiting

Auth routes (`/api/auth/login`, `/api/auth/register`) are rate-limited to 20 requests per 15-minute window.

## Tech Stack

- **Node.js** + **Express** — API server
- **MongoDB** + **Mongoose** — Database
- **JWT** + **bcrypt** — Authentication
- **express-validator** — Input validation
- **node-cron** — Scheduled price checks
- **Alpha Vantage** — Stock price API
- **Flask** + **yfinance** — Python microservice
- **Docker** / **docker-compose** — Containerization
- **Jest** + **supertest** — Testing
