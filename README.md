# Ezhilarasi P — Interactive 3D Circular Portfolio

A full-stack personal portfolio where the eight sections of the site live as **real
miniature websites arranged on a 3D circular orbit**. The frame nearest the front
enlarges and becomes the readable page; the rest recede, overlap and stay clickable.

Portfolio content is maintained in `shared/content.js`. Nothing is
invented: no fake employers, no made-up proficiency percentages, no project links
that do not exist.

---

## What is in the box

| Part | Stack |
| --- | --- |
| Frontend | React 18, Vite 5, Framer Motion, Three.js, Lucide icons, hand-written CSS |
| Backend | Node.js, Express 4, REST API, JWT auth, bcrypt |
| Database | MySQL 8 (via `mysql2`) with an automatic JSON-file fallback for local dev |

```
.
├── client/                 React + Vite frontend
│   └── src/
│       ├── components/
│       │   ├── Orbit.jsx       ← the 3D circular frame navigation
│       │   ├── Background.jsx  ← three.js ambient point field
│       │   ├── Reveal.jsx      ← scroll reveal inside a frame
│       │   └── frames/         ← the eight mini-websites
│       ├── pages/
│       │   ├── Experience.jsx  ← the portfolio itself
│       │   └── Admin.jsx       ← admin dashboard
│       ├── lib/{api,sound}.js  ← REST client + synthesised UI sounds
│       └── styles.css
├── server/                 Express API
│   ├── src/{index,routes,store,db,validate,seed}.js
│   └── data/store.json     (created at runtime, git-ignored)
├── shared/content.js       single source of truth for portfolio content
└── db/schema.sql           MySQL DDL
```

---

## Run it locally

```bash
npm install          # installs client + server (npm workspaces)
cp .env.example .env # optional — sensible defaults exist
npm run dev          # API on :4000, frontend on :5173
```

Open <http://localhost:5173>.

`npm run dev` starts both processes. If you prefer two terminals:

```bash
npm run dev:server   # http://localhost:4000
npm run dev:client   # http://localhost:5173  (proxies /api to :4000)
```

Production build:

```bash
npm run build        # -> client/dist
npm start            # Express serves the API *and* client/dist on :4000
```

### Storage selection

The API picks its storage automatically at boot:

* **`DB_HOST` / `MYSQL_URL` set and reachable** → MySQL. Tables are created and
  seeded on first boot (`server/src/db.js`).
* **No MySQL configured** → `server/data/store.json`. Same API, same behaviour,
  zero setup. Perfect for local work and demos.

The boot log tells you which one is active:

```
[api] listening on http://localhost:4000 (storage: json)
```

### Admin dashboard

<http://localhost:5173/admin>

Default credentials come from `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`). If you
never set them: `admin@ezhil.dev` / `admin1234`. **Change these before deploying.**

From the dashboard you can create, edit and delete projects and read contact-form
submissions. Signed in with an 8-hour JWT kept in `sessionStorage`.

---

## API

| Method | Route | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | – | status + active storage driver |
| GET | `/api/portfolio` | – | everything the site renders |
| GET | `/api/projects` | – | published projects |
| GET | `/api/projects/:slug` | – | one project |
| POST | `/api/contact` | – | store a contact message (validated, rate limited) |
| POST | `/api/admin/login` | – | email + password → JWT |
| GET | `/api/admin/me` | JWT | current admin |
| GET/POST | `/api/admin/projects` | JWT | list / create |
| PUT/DELETE | `/api/admin/projects/:id` | JWT | update / delete |
| GET | `/api/admin/messages` | JWT | inbox |
| PATCH | `/api/admin/messages/:id` | JWT | mark `new` / `read` |

Validation is server-side (`server/src/validate.js`), including slug format, URL
schemes, length limits and a 6-messages-per-10-minutes limit per IP on contact.

---

## The circular navigation, concretely

* Eight frames sit on a ring at `rotateY(i × 45°) translateZ(radius)`, inside a
  `translateZ(-radius) rotateY(rotation)` group with `perspective: 2200px`.
* Rotation is a spring integrated in a single `requestAnimationFrame` loop
  (`Orbit.jsx`); frames are painted by writing transforms directly to the DOM so
  React never re-renders during the animation.
* Proximity to the front drives the extra `translateZ`, scale, depth dimming and
  pointer interactivity, so the "active" emphasis happens continuously as you drag.
* Navigation: prev/next buttons, click any visible frame, drag the ring (with
  momentum + snap), horizontal trackpad scroll, `←`/`→`, `Home`, number keys `1–8`,
  and the numbered overview dots.
* Only the front frame is interactive; the rest are `inert` and click-to-select.

### Sound

All sounds are **original**, synthesised at runtime with the Web Audio API
(`client/src/lib/sound.js`) — no audio files, no licensing. A sharp mechanical
click on selection, a quiet tick on hover/keyboard, a filtered sweep while
rotating, a confirmation tone for successful form/admin actions and a low error
tone. Nothing plays before the first user gesture, and the mute preference is
remembered for the session.

---

## Accessibility & performance

* Full keyboard operation of the orbit and of the contact form; visible focus rings.
* `prefers-reduced-motion`: the spring snaps instantly and reveals/transitions are
  disabled (CSS + `useReducedMotion`).
* Inactive frames are `inert` so screen readers and tab order only see the
  current page.
* Three.js renderer is capped at 1.6× pixel ratio, pauses when the tab is hidden,
  and the whole canvas layer is decorative (`aria-hidden`) with a silent fallback
  if WebGL is unavailable.

---

## Deployment (free tiers)

Two services, both free-tier friendly.

**1. Database — managed MySQL**

Free/cheap MySQL options that work with this schema: **Aiven** (free MySQL tier),
**TiDB Cloud Serverless** (MySQL-compatible), **Railway**, or **Clever Cloud**.
Create a database, then note host, port, user, password, database name. If the
provider requires TLS, set `DB_SSL=true`.

The schema creates itself on first boot; `db/schema.sql` is there if you prefer to
provision manually.

**2. Backend — Render (or Railway/Fly)**

* Root directory: `server` · Build: `npm install` · Start: `npm start`
* Environment variables:

```
PORT=10000
DB_HOST=...
DB_PORT=...
DB_USER=...
DB_PASSWORD=...
DB_NAME=...
DB_SSL=true
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=a-strong-password
JWT_SECRET=a-long-random-string
CLIENT_ORIGIN=https://your-frontend.vercel.app
```

**3. Frontend — Vercel**

* Root directory: `client` · Framework: Vite · Build: `npm run build` · Output: `dist`
* Environment variable:

```
VITE_API_URL=https://your-api.onrender.com/api
```

Note: because `client/vite.config.js` imports `../shared`, deploy from the repo root
(Vercel handles this when `client` is the root directory and the repo is linked) or
use the single-service option below.

**Single-service alternative (simplest, one free dyno)**

Deploy the whole repo to Render: build command `npm install && npm run build`,
start command `npm start`. Express serves `client/dist` and the API from the same
origin, so no `VITE_API_URL` and no CORS configuration are needed.

---

## Put it on GitHub

The repository is already laid out as a monorepo and `.gitignore` keeps
`node_modules/`, `dist/`, `.env` and the runtime data file out of git, so the
history stays small and no secret can be committed by accident.

```bash
cd ezhilarasi-portfolio

git init                     # skip if you cloned/unzipped an existing repo
git add .
git commit -m "Portfolio: 3D circular frame navigation, Express API, MySQL schema"

git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

Create the empty repository on GitHub first (no README, no .gitignore — this
project already has both). After pushing, connect it to Vercel/Render as
described above.

**What is versioned:** `client/`, `server/`, `shared/`, `db/`, `package.json`,
`package-lock.json`, `.env.example`, and `README.md`.

**What is never versioned:** `node_modules/`, `client/dist/`, `.env`,
`server/data/store.json` (rebuilt on first boot), logs, and the original
reference files in `files/`.

---

## Content notes (please read)

* **Smart Notes AI** was mentioned in the brief but is **not** in the resume, so it
  is not on the site. Add it from the admin dashboard once it exists.
* The resume lists **no internships**, so the Experience frame says so explicitly
  and presents the documented practical experience (independent LLM projects and
  100+ LeetCode problems) instead of inventing employment.
* Per-project GitHub/demo links are not in the resume; each project links to the
  profile GitHub and shows "No public demo yet" rather than a fabricated URL.
* The phone number and any address are deliberately excluded.
