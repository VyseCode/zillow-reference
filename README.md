# Nestwell — Zillow-style real estate reference implementation

A reference implementation inspired by **Zillow**. Built with Next.js 16.4.6 (App Router), React 19, Tailwind CSS 4, TypeScript, MongoDB/Mongoose, bcryptjs, signed JWT sessions in HTTP-only cookies (jose), and zod.

## Features

- **Roles**: buyer/renter and real-estate agent accounts with role-aware navigation and dashboards
- **Properties**: address, city, state, ZIP, price, beds, baths, sqft, type (house/apartment/condo), status (for sale/for rent/sold), description, image gallery, optional geo coordinates, agent owner
- **Discovery**: keyword search, city/price/beds/baths/type/status filters, price and newest sorting, bounded pagination
- **Property detail**: photo gallery, facts table, map placeholder, agent card, inquiry form, favorite toggle
- **Inquiries**: buyers send messages, agents reply and close, statuses `new`/`replied`/`closed`
- **Engagement**: favorite homes and reusable saved searches with one-click re-run
- **Dashboards**: agent listing/inquiry stats and buyer saved-home/inquiry stats
- **UI**: responsive real-estate cards and filter bar, loading/empty/error states, accessible labels and focus rings

## Local setup

1. Install dependencies: `npm install`
2. Start MongoDB locally (`127.0.0.1:27017`) or provide a different `MONGODB_URI`
3. Copy `.env.example` to `.env.local` and set a real `JWT_SECRET`
4. Seed demo data: `npm run seed`
5. Start the app: `npm run dev`, or build and run production: `npm run build && npm start`

The verification port used for this reference is **3216**: `npm run start -- -p 3216`.
Open <http://localhost:3216>.

## Environment variables

| Variable | Default | Description |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/zillow_ref` | MongoDB connection string; seed wipes **only** the `zillow_ref` database |
| `JWT_SECRET` | development fallback | Secret used to sign session JWTs; set a long random value in production |

## Seed

`npm run seed` creates indexes, clears this app's collections, and inserts 5 users, 12 properties, 6 favorites, 2 saved searches, and 7 inquiries. It is re-runnable.

### Demo accounts

All passwords are `password123`.

| Role | Email |
| --- | --- |
| Agent | `agent@example.com` |
| Agent | `agent2@example.com` |
| Buyer | `buyer@example.com` |
| Buyer | `buyer2@example.com` |
| Buyer | `buyer3@example.com` |

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create account (buyer or agent) |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Sign out |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/properties` | Search listings / create listing (agent) |
| GET/PATCH/DELETE | `/api/properties/[id]` | Detail (+view counter) / edit / delete (owner agent) |
| GET | `/api/agents` | Agent directory |
| GET | `/api/agents/[id]` | Agent profile and listings |
| GET/POST | `/api/favorites` | Saved homes / add favorite |
| DELETE | `/api/favorites/[propertyId]` | Remove favorite |
| GET/POST | `/api/saved-searches` | Saved searches / create |
| DELETE | `/api/saved-searches/[id]` | Delete own saved search |
| GET/POST | `/api/inquiries` | Buyer/agent inbox / buyer sends inquiry |
| GET/PATCH | `/api/inquiries/[id]` | Inquiry detail / agent reply or close |
| GET | `/api/dashboard` | Role-aware dashboard data |

Query parameters for `GET /api/properties`: `q`, `city`, `minPrice`, `maxPrice`, `beds`, `baths`, `type`, `status`, `sort` (`newest`, `price-asc`, `price-desc`), `page` (≥1), `limit` (1–50).

## Checks

```bash
npm run lint
npm run typecheck
npm run build
npm run seed
```

## Known limitations

- Map is a coordinate/address placeholder; no external maps provider is integrated.
- Listing photos are bundled local SVG illustrations; there is no upload pipeline.
- Saved searches store filter criteria and re-run via a link; they do not send notifications.
- Inquiry spam protection allows a new inquiry only after the previous one is closed; there is no time-window throttling.
- Roles are assigned at registration; there is no role-promotion or admin flow.
- No email/SMS delivery, payments, or MLS integration.

## Deployment

Standard Node deployment: set `MONGODB_URI` and `JWT_SECRET`, run `npm ci`, then `npm run build && npm start`. Use HTTPS in production so the session cookie's `secure` flag is honored.
