use std::{env, net::SocketAddr};

use axum::{Json, Router, response::Redirect, routing::get};
use serde::Serialize;
use tokio::net::TcpListener;
use tower_http::trace::TraceLayer;
use tracing_subscriber::FmtSubscriber;

mod auth;
mod emails;

#[derive(Serialize)]
struct HealthResponse {
    status: &'static str,
}

async fn home() -> Redirect {
    Redirect::permanent("https://rima.com.np")
}

async fn health() -> Json<HealthResponse> {
    Json(HealthResponse { status: "ok" })
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    match dotenvy::dotenv() {
        Ok(_) => {}
        Err(dotenvy::Error::Io(error)) if error.kind() == std::io::ErrorKind::NotFound => {}
        Err(error) => return Err(error.into()),
    }

    FmtSubscriber::builder()
        .with_max_level(tracing::Level::INFO)
        .with_target(false)
        .init();

    if let Ok(public_url) = env::var("RIMA_BACKEND_URL") {
        tracing::info!(%public_url, "Public API URL configured");
    }

    let address = env::var("RIMA_BACKEND_ADDR")
        .unwrap_or_else(|_| "127.0.0.1:8080".to_owned())
        .parse::<SocketAddr>()?;
    let listener = TcpListener::bind(address).await?;
    let app = Router::new()
        .route("/", get(home))
        .route("/health", get(health))
        .route("/rima/healthz", get(health))
        .merge(auth::router()?)
        .layer(TraceLayer::new_for_http());

    tracing::info!(%address, "Rima backend listening");

    axum::serve(
        listener,
        app.into_make_service_with_connect_info::<SocketAddr>(),
    )
    .with_graceful_shutdown(shutdown_signal())
    .await?;

    Ok(())
}

async fn shutdown_signal() {
    tokio::signal::ctrl_c()
        .await
        .expect("failed to install Ctrl+C handler");
    tracing::info!("shutdown signal received");
}
