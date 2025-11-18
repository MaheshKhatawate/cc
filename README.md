# CloudMarket Demo (MERN)

A lightweight demo marketplace where users can:
- Register / Login and receive an initial wallet balance
- List a cloud-like resource with a per-minute rate (earn credits when rented)
- Browse all listed resources
- Rent a resource and get billed by time (minutes, with at least 1 minute billed)

## Stack
- MongoDB + Mongoose (models: User, Resource, RentalSession)
- Express REST API
- React (Vite) + React Router + Axios
- TailwindCSS for quick modern UI styling
- JWT auth (bearer tokens)

## Quick Start

### 1. Backend
Copy `server/.env.example` to `server/.env` and adjust if needed.

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/cloudmarket
JWT_SECRET=devsecretchangeme
```

Install deps & run:
```bash
cd server
npm install
npm run dev
```

### 2. Frontend
Create `client/.env` from example if you run backend on another port.
```
VITE_API_URL=http://localhost:5000
```

Install and run:
```bash
cd client
npm install
npm run dev
```

Open the printed local URL (e.g. http://localhost:5173).

## Usage Flow
1. Register (or login if you already have an account). Wallet starts at 100 credits.
2. List a resource (name + optional description + price per minute).
3. Go to Resources, click Rent. Start Session starts timer.
4. End Session calculates billed minutes (ceil) * pricePerMinute.
5. Wallet deducted for renter, fully credited to owner.

## API Endpoints (Summary)
- `POST /api/auth/register` { name, email, password }
- `POST /api/auth/login` { email, password }
- `GET /api/user/me` (auth)
- `GET /api/resources`
- `POST /api/resources` (auth) { name, description, pricePerMinute }
- `POST /api/rent/start` (auth) { resourceId }
- `POST /api/rent/end` (auth) { sessionId }

## Notes
- This is a demo; do not use as-is for production.
- Minimal validation & error handling.
- JWT secret should be stronger & rotated in real systems.

## Ideas to Extend
- Add pagination & search.
- Add owner revenue history.
- Add adjustable billing granularity (seconds vs minutes).
- Real resource integration (e.g., ephemeral containers or VM mock).

Enjoy exploring the demo! 🚀
