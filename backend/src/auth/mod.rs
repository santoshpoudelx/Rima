mod cookies;
mod error;
mod firebase;
mod google;
mod handlers;

use self::error::{AuthResult, failure};
use self::google::{google_callback, google_signin};
use self::handlers::{anonymous_login, login, password_reset, session, signout, signup};
use axum::Router;
use axum::http::{HeaderMap, HeaderValue, Method, StatusCode, header};
use axum::routing::{get, post};
use std::env;
use std::net::IpAddr;
use std::time::Duration;
use tower_http::cors::CorsLayer;

const ALLOWED_ORIGINS: [&str; 6] = [
    "https://rima.com.np",
    "https://www.rima.com.np",
    "https://app.rima.com.np",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://[::1]:3000",
];

#[derive(Clone)]
struct AuthState {
    client: reqwest::Client,
}

pub fn router() -> Result<Router, reqwest::Error> {
    let state = AuthState {
        client: reqwest::Client::builder()
            .timeout(Duration::from_secs(15))
            .build()?,
    };
    let cors = CorsLayer::new()
        .allow_origin(ALLOWED_ORIGINS.map(HeaderValue::from_static))
        .allow_credentials(true)
        .allow_methods([Method::GET, Method::POST])
        .allow_headers([header::CONTENT_TYPE]);

    Ok(Router::new()
        .route("/rima/auth/signup", post(signup))
        .route("/rima/auth/login", post(login))
        .route("/rima/auth/anonymous", post(anonymous_login))
        .route("/rima/auth/password-reset", post(password_reset))
        .route("/rima/auth/session", get(session))
        .route("/rima/auth/signout", post(signout))
        .route("/rima/auth/google", get(google_signin))
        .route("/rima/auth/google/callback", get(google_callback))
        .with_state(state)
        .layer(cors))
}

fn required_env(name: &str) -> AuthResult<String> {
    env::var(name)
        .ok()
        .filter(|value| !value.trim().is_empty())
        .ok_or_else(|| {
            failure(
                StatusCode::SERVICE_UNAVAILABLE,
                "Authentication is not configured on the backend.",
            )
        })
}

fn ensure_origin(headers: &HeaderMap) -> AuthResult<()> {
    let origin = headers
        .get(header::ORIGIN)
        .and_then(|value| value.to_str().ok())
        .ok_or_else(|| failure(StatusCode::FORBIDDEN, "Request origin is not allowed."))?;
    if ALLOWED_ORIGINS.contains(&origin) {
        Ok(())
    } else {
        Err(failure(
            StatusCode::FORBIDDEN,
            "Request origin is not allowed.",
        ))
    }
}

fn request_ip(headers: &HeaderMap, peer_ip: IpAddr) -> String {
    headers
        .get("x-forwarded-for")
        .and_then(|value| value.to_str().ok())
        .and_then(|value| value.split(',').next_back())
        .and_then(|value| value.trim().parse::<IpAddr>().ok())
        .or_else(|| {
            headers
                .get("x-real-ip")
                .and_then(|value| value.to_str().ok())
                .and_then(|value| value.parse::<IpAddr>().ok())
        })
        .unwrap_or(peer_ip)
        .to_string()
}

fn frontend_url() -> AuthResult<String> {
    let url = env::var("RIMA_FRONTEND_URL").unwrap_or_else(|_| "https://rima.com.np".to_owned());
    let url = url.trim_end_matches('/');
    if !(url.starts_with("https://")
        || url.starts_with("http://localhost")
        || url.starts_with("http://127.0.0.1"))
    {
        return Err(failure(
            StatusCode::SERVICE_UNAVAILABLE,
            "The frontend URL is not configured correctly.",
        ));
    }
    Ok(url.to_owned())
}

fn now_ms() -> AuthResult<u64> {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|duration| duration.as_millis() as u64)
        .map_err(|_| {
            failure(
                StatusCode::INTERNAL_SERVER_ERROR,
                "Could not determine the account creation time.",
            )
        })
}

#[cfg(test)]
mod tests {
    use axum::http::{HeaderMap, HeaderValue, header};

    use super::{cookies::cookie_value, ensure_origin, google::random_token, request_ip};
    use crate::validation::is_valid_email;

    #[test]
    fn cookies_are_found_without_confusing_similar_names() {
        let mut headers = HeaderMap::new();
        headers.insert(
            header::COOKIE,
            HeaderValue::from_static("other=x; rima_refresh_token=abc_123"),
        );
        assert_eq!(
            cookie_value(&headers, "rima_refresh_token"),
            Some("abc_123")
        );
        assert_eq!(cookie_value(&headers, "rima_refresh"), None);
    }

    #[test]
    fn only_configured_frontend_origins_can_mutate_auth() {
        let mut headers = HeaderMap::new();
        headers.insert(
            header::ORIGIN,
            HeaderValue::from_static("https://rima.com.np"),
        );
        assert!(ensure_origin(&headers).is_ok());
        headers.insert(
            header::ORIGIN,
            HeaderValue::from_static("https://app.rima.com.np"),
        );
        assert!(ensure_origin(&headers).is_ok());
        headers.insert(
            header::ORIGIN,
            HeaderValue::from_static("https://attacker.example"),
        );
        assert!(ensure_origin(&headers).is_err());
    }

    #[test]
    fn requests_without_an_origin_are_rejected() {
        assert!(ensure_origin(&HeaderMap::new()).is_err());
    }

    #[test]
    fn oauth_tokens_are_url_safe_and_email_validation_is_bounded() {
        let token = random_token().expect("secure random token");
        assert!(
            token
                .bytes()
                .all(|byte| { byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_') })
        );
        assert!(is_valid_email("person+test@example.com"));
        assert!(!is_valid_email("person@localhost"));
    }

    #[test]
    fn password_reset_uses_forwarded_client_ip_or_peer_ip() {
        let mut headers = HeaderMap::new();
        headers.insert(
            "x-forwarded-for",
            HeaderValue::from_static("198.51.100.7, 203.0.113.9"),
        );
        assert_eq!(
            request_ip(&headers, "127.0.0.1".parse().expect("valid peer IP")),
            "203.0.113.9"
        );
        assert_eq!(
            request_ip(
                &HeaderMap::new(),
                "127.0.0.1".parse().expect("valid peer IP")
            ),
            "127.0.0.1"
        );
    }

    #[test]
    fn invalid_forwarded_ip_falls_back_to_real_ip_then_peer() {
        let mut headers = HeaderMap::new();
        headers.insert("x-forwarded-for", HeaderValue::from_static("invalid"));
        headers.insert("x-real-ip", HeaderValue::from_static("198.51.100.7"));
        assert_eq!(
            request_ip(&headers, "127.0.0.1".parse().expect("valid peer IP")),
            "198.51.100.7"
        );

        headers.insert("x-real-ip", HeaderValue::from_static("also-invalid"));
        assert_eq!(
            request_ip(&headers, "127.0.0.1".parse().expect("valid peer IP")),
            "127.0.0.1"
        );
    }
}
