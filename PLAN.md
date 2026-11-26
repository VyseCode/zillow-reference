# PLAN — Zillow-style real estate reference implementation

Dir `/home/abhilash/codespace/agentwork/zillow-reference` · port **3216** · DB `zillow_ref` · repo `VyseCode/zillow-reference`.
Stack: Next.js 16.4.6 App Router, React 19, Tailwind 4, TypeScript, MongoDB/Mongoose, bcryptjs, jose JWT in HTTP-only cookie, zod.

## Models & indexes
- **User**: name, email (unique, lowercase), password (`select:false`, bcrypt), role `buyer|agent`, phone, agency, bio, avatarUrl, timestamps. Index: unique email. Password never serialized.
- **Property**: title, description, address, city, state, zip, price, beds, baths, sqft, type `house|apartment|condo`, status `for-sale|for-rent|sold`, imageUrls[], latitude?, longitude?, agent ref, viewsCount. Indexes: `{status:1,price:1}`, `{city:1,status:1}`, `{type:1,status:1}`, `{agent:1,createdAt:-1}`, `{price:-1}`, `{createdAt:-1}`, text `{title,address,city,description}`.
- **Favorite**: user, property, timestamps. Unique compound `{user:1,property:1}`; index `{user:1,createdAt:-1}`.
- **SavedSearch**: user, name, filters (city, minPrice, maxPrice, beds, baths, type, status, sort), timestamps. Index `{user:1,createdAt:-1}`.
- **Inquiry**: property, buyer, agent, message, reply, status `new|replied|closed`, active bool, timestamps. Indexes: `{property:1,status:1}`, `{agent:1,status:1}`, `{buyer:1,createdAt:-1}`, partial-unique `{property:1,buyer:1}` where `active:true` (spam invariant).
- `.lean()` + projections everywhere; atomic `$inc` for views; bounded pagination (limit 1..50).

## Endpoints
- Auth: `POST /api/auth/register` (role selectable), `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`.
- Properties: `GET/POST /api/properties` (list+filters+sort+page; create agent-only), `GET/PATCH/DELETE /api/properties/[id]` (PATCH/DELETE agent-owner only).
- Agents: `GET /api/agents`, `GET /api/agents/[id]` (agent profile + listings).
- Favorites: `GET/POST /api/favorites`, `DELETE /api/favorites/[propertyId]`.
- Saved searches: `GET/POST /api/saved-searches`, `DELETE /api/saved-searches/[id]`.
- Inquiries: `GET/POST /api/inquiries`, `GET/PATCH /api/inquiries/[id]` (agent replies/closes; buyer closes own).
- Dashboard: `GET /api/dashboard` (role-aware counts + recents).

## Pages
Public: `/` landing + featured listings, `/login`, `/register`, `/properties` (filter bar, sort, pagination), `/properties/[id]` (gallery, facts table, map placeholder, inquiry form, favorite), `/agents`, `/agents/[id]`, `not-found`.
Protected `(app)` group (redirects anonymous → `/login`): `/favorites`, `/saved-searches`, `/inquiries`, `/dashboard`, `/sell` (create listing), `/properties/[id]/edit` (owner only).

## Ordered feature slices
1. Auth: cookie session, register/login/logout/me, guarded group, auth pages.
2. Primary CRUD: Property model → zod → list/detail/create/update/delete → cards/detail/sell/edit → seed.
3. Discovery: search/filter/sort/pagination on list endpoint + `/properties` filter UI + agent directory.
4. Core workflow: Inquiries model/API → buyer sends on detail page → `/inquiries` → agent reply/close; sold + duplicate guards.
5. Engagement: Favorites + saved searches models/APIs → `/favorites`, `/saved-searches`, favorite buttons.
6. Dashboards: `/api/dashboard` → `/dashboard` with role-aware stats.

## Edge cases
Invalid price range (`min>max` → 400), agent editing another's listing (403), duplicate active inquiry (409 via partial unique index), sold property inquiry (409), empty results (empty state, total 0), missing coordinates (no map, no crash), invalid ObjectId (400), out-of-range page (empty list), password never serialized, anonymous protected page (307), cross-user favorite/saved-search deletion (403), non-buyer inquiry (403).

## Seed dataset
2 agents (`agent@example.com`, `agent2@example.com`), 3 buyers (`buyer@example.com`, `buyer2@example.com`, `buyer3@example.com`), all `password123`. ~12 properties across Austin/Denver/Seattle/Portland with mixed house/apartment/condo, for-sale/for-rent/sold, one with missing coordinates, local SVG placeholder images. Inquiries in all 3 statuses, favorites, saved searches. Wipes only `zillow_ref`; re-runnable.

## UI design tokens
Accent `#2563a8`, deep navy `#12334a`, highlight `#f4b740`, bg `#f5f7fa`, surface `#fff`, text `#162434`, muted `#5b6b7b`, border `#e2e8f0`, success `#16856b`, danger `#c0392b`. Radius 12px cards / 6px inputs / pill buttons. Spacing 4-8-12-16-24-32-48. System font stack. Mobile-first 1→2→3 column grids. Every page: loading, empty, error states, labels, focus rings, responsive layout.
