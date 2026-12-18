# Chat with Gaurav — operations notes

Live at **https://chatwithgaurav.maysanlabs.com** (Let's Encrypt via Traefik).

## What it is

A realtime chat application — React (Vite) frontend + Express / Socket.IO API + MongoDB — forked from
`gaurav-8877/chatwithgaurav` into `maysan-labs/chatwithgaurav`. One container serves both the API and the
built frontend on the same origin, so no CORS or build-time API URL configuration is needed.

## Infrastructure

| Thing | Value |
|---|---|
| GitHub repo | `maysan-labs/chatwithgaurav`, branch `main` (fork of `gaurav-8877/chatwithgaurav`) |
| Dokploy project | Maysan ecosytem (`B9wwFwH3hflqejIrH9lgC`), environment `production` (`EPidD41etL2mzSckvws6c`) |
| Compose record | `chatwithgaurav` — `composeId` `MnLxp09ph3k62LWHahl95` |
| Dokploy appName | `compose-input-wireless-sensor-d9tkf7` |
| Compose path | `./dokploy-compose.yml` (git source, `autoDeploy: true`) |
| Domain row | `chatwithgaurav.maysanlabs.com` → service `chat-app`, port 3000 (`domainId` `5c4M8N8kg9PUljxmH4XOo`) |
| DNS | Cloudflare zone `maysanlabs.com`: `A chatwithgaurav 169.58.86.74`, DNS-only (`proxied: false`) |
| Containers | `compose-input-wireless-sensor-d9tkf7-chat-app-1` (node 22, port 3000), `…-chat-mongo-1` (mongo:7.0.50) |
| Volume | `chat-mongo-data` → `/data/db` |
| Network | compose default, pinned subnet `10.201.2.0/24` (host pool exhaustion — see dokploy-ops pitfalls 53/54) |

## Credentials

Runtime secrets live in the **Dokploy env block** for the `chatwithgaurav` compose (set with
`compose.saveEnvironment`) and are copied at `/opt/data/state/chatwithgaurav/env` (0600) on the ops box:

- `MONGO_USER` (default `chatify`), `MONGO_PASSWORD` — MongoDB root/app user (`authSource=admin`).
  `MONGO_INITDB_ROOT_PASSWORD` is only honoured when the data volume is first initialised. To rotate:
  `db.changeUserPassword("chatify", ...)` inside `chat-mongo`, then update both env vars and redeploy.
- `JWT_SECRET` — signs the `jwt` httpOnly session cookie. Rotating it logs every user out.
- `CLIENT_URL=https://chatwithgaurav.maysanlabs.com` — CORS allow-list for HTTP and Socket.IO.

## Integrations — supplied by the owner (Gaurav's app config), enabled 2026-12-18

| Variable | State | Notes |
|---|---|---|
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | **ON**, verified | Profile-picture upload through `PUT /api/auth/update-profile` returned a `res.cloudinary.com/dvw2rx6q1/...` URL. Also used for chat images and group avatars. |
| `ARCJET_KEY` (`ARCJET_ENV=production`) | **ON**, verified for external traffic | Rate limit 100/min + bot detection + shield on `/api/auth/*`. Node adapter reads the client IP from Traefik's `X-Forwarded-For`; requests originating on this host (QA probes, curl) carry a private source IP so Arcjet logs `Client IP address is missing` and the middleware fails open — that is expected, external requests (checked via an outside fetcher) do not produce the warning. |
| `RESEND_API_KEY`, `EMAIL_FROM=onboarding@resend.dev`, `EMAIL_FROM_NAME=Gaurav` | **key valid, delivery limited** | Resend's test sender can only deliver to the Resend account owner (`gv88877@gmail.com`); signup welcome mail to any other address fails with 403 `validation_error` and is caught (`.catch`) so signup still returns 201. A verified sending domain is needed for real recipients. |
| `MONGO_URI` (owner's Atlas `cluster0.01zjnqa.mongodb.net`) | **NOT used** | `querySrv ENOTFOUND _mongodb._tcp.cluster0.01zjnqa.mongodb.net` from this host — the cluster does not exist / does not resolve. The stack keeps its own `chat-mongo`. |
| `JWT_SECRET` | **kept ours** | The supplied value (`hello`) is guessable and the site is public — a forged cookie would be account takeover. The generated 48-byte secret stays. |
| `CLIENT_URL`, `NODE_ENV` | **kept ours** | `https://chatwithgaurav.maysanlabs.com` and `production`; `http://localhost:5173` / `development` would break CORS and cookies on the live site. |
| `ANTHROPIC_API_KEY` | OFF | `/api/messages/ai` uses the built-in rule-based reply generator. |
| `FIREBASE_WEB_API_KEY` + `VITE_FIREBASE_*` | OFF | Phone OTP login disabled; its link is hidden on the login page. |

All applied secrets are in the Dokploy env block, mirrored at `/opt/data/state/chatwithgaurav/env`
(0600) and in the Maysan OS vault (Cloudinary, Resend, Arcjet rows added; verify: 3/3 match).

## Health and verification

- `GET /api/health` → `{"status":"ok","db":true,"builtAt":"<image build time>","gitSha":…}`; returns 503
  while MongoDB is not connected. Used by the container healthcheck (Traefik refuses to route an
  unhealthy container).
- `builtAt` is baked into the image at build time — compare it with the deployment's `finishedAt` to prove
  the running artifact is the new build.
- Smoke test: signup → `GET /api/auth/check` → duplicate signup returns 400 → protected routes return 200;
  Socket.IO handshake with the `jwt` cookie receives `getOnlineUsers`.

## What differs from upstream (all in this fork)

- `Dockerfile`, `.dockerignore`, `dokploy-compose.yml` — added.
- `GET /api/health` in `backend/src/server.js`.
- Missing optional keys no longer crash boot: `lib/resend.js` (no client without key),
  `lib/arcjet.js` (no client without key) + pass-through middleware, `frontend/src/lib/firebase.js`
  (`auth = null` without a config) and `LoginPage.jsx` hides the phone link then.

## Known gaps

- No admin/seed account — anyone can sign up at `/signup`; there is no email verification or invite gate.
- Image uploads and welcome emails are off until Cloudinary/Resend keys are supplied.
- No `GIT_SHA` is pinned on manual deploys; pass `GIT_SHA` through the Dokploy env block or deploy via
  `deploy_compose.py` if the commit identity is needed in `/api/health`.
