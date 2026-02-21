# Eros Ramazzotti - Battito Infinito World Tour | Ticket Reservation

A full-stack Single Page Application for reserving concert tickets. Built with React, Express, TypeScript, and Supabase.

## Features

- Concert information landing page with seating zones and pricing
- Ticket reservation with buyer form and real-time order summary
- Discount system: every 5th ticket 50% off, early bird 10%, promo codes 5%
- Unique reservation tokens for managing bookings
- Promo code sharing between buyers (friend gets 5%, you earn a gift)
- Reservation modification (add/remove tickets with recalculated pricing)
- Reservation cancellation with seat release

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7
- **Backend**: Node.js, Express, TypeScript, Zod validation
- **Database**: Supabase (PostgreSQL)
- **Monorepo**: npm workspaces (`shared/`, `server/`, `client/`)

## Prerequisites

- Node.js 18+
- npm 9+
- A Supabase project (free tier works)

## Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd concert-ramazzotti
npm install
```

### 2. Supabase setup

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase/migrations/001_initial_schema.sql`
3. Copy your project URL and anon key from **Settings > API**

### 3. Environment variables

Create a `.env` file in the project root:

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
PORT=3001
```

### 4. Run development servers

```bash
npm run dev
```

This starts both:
- **Backend**: http://localhost:3001
- **Frontend**: http://localhost:5173 (proxies `/api` to backend)

Or run them separately:
```bash
npm run dev:server   # Backend only
npm run dev:client   # Frontend only
```

### 5. Seed the database (alternative)

If you didn't run the SQL migration (which includes seed data), you can seed via:

```bash
npm run seed
```

## Project Structure

```
/shared     — Shared TypeScript types
/server     — Express API (routes, services, middleware)
/client     — React SPA (pages, components, utils)
/supabase   — SQL migrations
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/concerts` | List concerts |
| GET | `/api/concerts/:id` | Concert detail with zones |
| POST | `/api/reservations` | Create reservation |
| POST | `/api/reservations/lookup` | Look up by token + email |
| PATCH | `/api/reservations/:token` | Modify tickets |
| DELETE | `/api/reservations/:token` | Cancel reservation |
| POST | `/api/promo-codes/validate` | Validate a promo code |

## Discount Logic

Applied in order (each reduces the base for the next):
1. **Quantity**: Every 5th ticket per zone is 50% off
2. **Early Bird**: 10% off total if before the deadline
3. **Promo Code**: 5% off total when using a friend's code
