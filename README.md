# Concert Ticket Reservation: Eros Ramazzotti, Battito Infinito World Tour

A full-stack, TypeScript ticket reservation app for a single concert. Buyers pick seats by zone and get a live price with stacked discounts. Each reservation comes with a token for managing the booking later and a referral promo code to share with a friend.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![React Router](https://img.shields.io/badge/React_Router_7-CA4245?style=flat-square&logo=reactrouter&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=flat-square&logo=zod&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)

<!-- TODO: add screenshot -->

## Overview

The app covers the full reservation lifecycle for one event. The seed data is the Eros Ramazzotti concert at Stark Arena, Belgrade, with four seating zones priced in RSD. A visitor reads the concert details and picks tickets per zone. They fill in buyer details and confirm. Later they can come back with their token and email to change or cancel the booking. The pricing rules are fairly involved: quantity, early-bird and referral discounts stack, and a referral can be undone if the friend cancels. The project is an npm-workspaces monorepo with a React SPA, an Express API and shared TypeScript types.

## Key Features

- **Concert landing page** showing seating zones, prices and how many seats are left in each zone.
- **Reservation flow**: choose a ticket count per zone, fill in a validated buyer form (with email confirmation), and watch the order summary update as you go.
- **Stacked discounts**:
  1. Every 5th ticket in a zone is 50% off.
  2. 10% early-bird discount before the concert's deadline.
  3. 5% off with a friend's promo code.
- **Referral promo codes**: every reservation gets a unique 8-character code. When a friend redeems it, the friend saves 5% and the original buyer's reservation is marked `gift_earned`.
- **Manage your booking**: look up a reservation with token + email, then add or remove tickets (the price is recalculated) or cancel it.
- **Seats are restored on cancel or change**: removed tickets go back to their zone. If a cancelled booking had used someone's promo code, that code becomes usable again and the referrer's gift is revoked.
- **Confirmation page** with buttons to copy the reservation token and the shareable promo code.

## Tech Stack

| Area | Tools |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7 |
| Backend | Node.js, Express 4, TypeScript, Zod request validation |
| Database | Supabase (PostgreSQL) via `@supabase/supabase-js` |
| Monorepo | npm workspaces (`shared/`, `server/`, `client/`), `concurrently` for dev |
| Utilities | `nanoid` (promo codes), `uuid` (reservation tokens) |

## Technical Highlights

- **Shared type contracts.** `@concert/shared` defines the domain and API types once: `Concert`, `SeatingZone`, `CreateReservationRequest`, `PriceBreakdown`, and others. Both the server and the client import them, so a change to the API shape is caught by the compiler on both sides.
- **Layered API.** Routes only validate input and delegate. Services hold the business logic: reservations, discounts, promo codes and concerts. A central error handler turns typed `AppError`s into consistent JSON responses with status codes.
- **Validation at the edge.** A generic `validate(schema)` middleware parses every request body with Zod before it reaches a handler. That covers UUID checks, required fields and cross-field rules such as `email === confirmEmail`.
- **Server is the source of truth for prices.** The client runs the same discount algorithm so the order summary updates instantly. The server recalculates the price and stores the full breakdown (subtotal, each discount, total) on the reservation.
- **Seat bookkeeping.** Availability is checked before seats are decremented, using a conditional update keyed on the previously read `available_seats` value. Changing a reservation computes a per-zone diff, so only the difference is reserved or released.
- **Data integrity in the schema.** `CHECK` constraints keep seat counts non-negative and never above capacity. Foreign keys and indexes cover token, email and promo-code lookups.
- **Collision-safe promo codes.** Codes come from a 32-character alphabet without ambiguous characters (no `0/O`, `1/I`). A `UNIQUE` constraint backs them, and generation retries on a collision.

## Getting Started

### Prerequisites

- Node.js 18+ and npm 9+
- A Supabase project (the free tier works)

### 1. Install

```bash
git clone https://github.com/lakygosh/concert-ramazzotti.git
cd concert-ramazzotti
npm install
```

### 2. Set up the database

In the Supabase **SQL Editor**, run `supabase/migrations/001_initial_schema.sql`. It creates the tables and seeds the concert and its zones.

### 3. Configure environment

Copy `.env.example` to `.env` in the project root and set:

| Variable | Description |
| --- | --- |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Your Supabase anon key (Settings > API) |
| `PORT` | API port (defaults to `3001`) |

### 4. Run

```bash
npm run dev          # API on http://localhost:3001 + client on http://localhost:5173
npm run dev:server   # API only
npm run dev:client   # client only (proxies /api to the API)
npm run build        # build shared, server and client
npm run seed         # seed via script instead of the SQL migration
```

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/concerts` | List concerts |
| GET | `/api/concerts/:id` | Concert detail with zones |
| POST | `/api/reservations` | Create reservation |
| POST | `/api/reservations/lookup` | Look up by token + email |
| PATCH | `/api/reservations/:token` | Modify tickets |
| DELETE | `/api/reservations/:token` | Cancel reservation |
| POST | `/api/promo-codes/validate` | Validate a promo code |

## Project Structure

```
shared/src/              # Shared domain + API types
server/src/
  routes/                # concerts, reservations, promoCodes (Zod schemas)
  services/              # Reservation, discount, promo code, concert logic
  middleware/            # validate(), errorHandler
  seed.ts                # Optional seeding script
client/src/
  pages/                 # Landing, Reservation, Confirmation, ManageReservation, NotFound
  components/            # ZoneSelector, CustomerForm, OrderSummary, PromoCodeInput, ...
  utils/discountCalc.ts  # Client-side price preview
supabase/migrations/     # Schema + seed data
```

## Author

Lazar Gošić, GitHub [@lakygosh](https://github.com/lakygosh)
