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