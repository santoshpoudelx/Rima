# Rima Backend

An async HTTP API built with Axum and Tokio.

## Requirements

- Rust stable (edition 2024)

## Run

```powershell
cd backend
cargo run
```

The server listens on `127.0.0.1:8080` by default. Override the address with
`RIMA_BACKEND_ADDR`, for example:

```powershell
$env:RIMA_BACKEND_ADDR = "127.0.0.1:8081"
cargo run
```

The local `.env` file is loaded automatically when present. Copy `.env.example`
for a fresh checkout. `RIMA_BACKEND_URL` records the public API URL; configure
your DNS and HTTPS reverse proxy to route `https://api.rima.com.np` to the
backend listener.

## Routes

- `GET /` immediately redirects visitors to the frontend at
  `https://rima.com.np` with a permanent, cacheable HTTP 308 response. The
  frontend handles its own loader.
- `GET /rima/healthz` returns `{"status":"ok"}`. The existing `/health` route
  remains available.
- `/rima/auth/*` provides email/password signup and login, anonymous login,
  Google OAuth, session refresh, signout, and password-reset email routes.

Firebase authentication calls and the Resend welcome-email integration run
server-side. The session refresh token is stored in an HttpOnly cookie. The
welcome template and sender integration are kept together in `src/emails/`.

## Firebase and welcome email setup

Set `FIREBASE_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and
`RESEND_API_KEY` in the backend environment. Keep these values out of frontend
environment variables. Enable Email/Password, Google, and Anonymous providers
in Firebase Authentication. Configure the Google OAuth web client with the
callback URI `https://api.rima.com.np/rima/auth/google/callback`, and use that
client's ID and secret in the backend environment. For local development, set
`RIMA_BACKEND_URL=http://localhost:8080`,
`RIMA_FRONTEND_URL=http://localhost:3000`, and register
`http://localhost:8080/rima/auth/google/callback` as an additional authorized
redirect URI. Set `RIMA_FRONTEND_URL` to the deployed frontend origin.
The Firebase web config fields may remain in the backend environment; the
server-side REST auth flow reads `FIREBASE_API_KEY` only. Google OAuth also
requires the web client's ID and secret.

The welcome email is sent from `Rima <noreply@rima.com.np>` to newly created
email/password and Google accounts. Anonymous accounts receive no welcome
email. Make sure the sender domain is verified in Resend.

## Health check

```powershell
Invoke-RestMethod 

http://127.0.0.1:8080/rima/healthz


```

Returns:

```json
{"status":"ok"}
```

## CI

GitHub Actions checks formatting, Clippy, tests, and Rust dependency advisories
on pushes, pull requests, and a weekly schedule. Render handles deployment
separately.


TESTING 
```
cargo run         --TO RUN THE PROJECT

cargo run --release         --TO RUN & BUILD FOR RELEASE

http://127.0.0.1:8080/rima/healthz              --TO CHECK HEALTH 


cargo clean                     --TO CLEAN UP THE FILES 




```