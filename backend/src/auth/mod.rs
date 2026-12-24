use std::{
    env,
    net::{IpAddr, SocketAddr},
    time::Duration,
};

use axum::{
    Json, Router,
    extract::{ConnectInfo, Query, State},
    http::{HeaderMap, HeaderValue, Method, StatusCode, header},
    response::{IntoResponse, Redirect, Response},
    routing::{get, post},
};
use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD};
use rand::Rng;
use serde::{Deserialize, Serialize, de::DeserializeOwned};
use sha2::{Digest, Sha256};
use tower_http::cors::CorsLayer;

use crate::emails;

const SESSION_COOKIE: &str = "rima_refresh_token";
const OAUTH_STATE_COOKIE: &str = "rima_google_state";
const OAUTH_VERIFIER_COOKIE: &str = "rima_google_verifier";
const SESSION_MAX_AGE_SECONDS: u64 = 30 * 24 * 60 * 60;

#[derive(Clone)]
struct AuthState {
    client: reqwest::Client,
}

#[derive(Deserialize)]
struct Credentials {
    email: String,
    password: String,
}

#[derive(Serialize)]
struct AuthUser {
    uid: String,
    email: Option<String>,
    email_verified: bool,
    anonymous: bool,
}

#[derive(Serialize)]
struct SignupResponse {
    account_created: bool,
    verification_email_sent: bool,
    welcome_email_sent: bool,
    message: String,
}

#[derive(Serialize)]
struct ApiError {
    error: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    verification_email_sent: Option<bool>,
}

#[derive(Debug)]
struct AuthFailure {
    status: StatusCode,
    code: Option<String>,
    message: String,
    verification_email_sent: Option<bool>,
}

impl IntoResponse for AuthFailure {
    fn into_response(self) -> Response {
        (
            self.status,
            Json(ApiError {
                error: self.message,
                verification_email_sent: self.verification_email_sent,
            }),
        )
            .into_response()
    }
}

type AuthResult<T> = Result<T, AuthFailure>;

#[derive(Serialize)]
struct EmailPasswordRequest<'a> {
    email: &'a str,
    password: &'a str,
    #[serde(rename = "returnSecureToken")]
    return_secure_token: bool,
}

#[derive(Serialize)]
struct AnonymousRequest {
    #[serde(rename = "returnSecureToken")]
    return_secure_token: bool,
}

#[derive(Deserialize)]
struct FirebaseTokenResponse {
    #[serde(rename = "localId")]
    local_id: String,
    #[serde(rename = "idToken")]
    id_token: String,
    #[serde(rename = "refreshToken")]
    refresh_token: String,
    #[serde(default)]
    email: Option<String>,
    #[serde(default, rename = "emailVerified")]
    email_verified: bool,
    #[serde(default, rename = "isNewUser")]
    is_new_user: bool,
}

#[derive(Serialize)]
struct SendOobRequest<'a> {
    #[serde(rename = "requestType")]
    request_type: &'a str,
    #[serde(skip_serializing_if = "Option::is_none")]
    email: Option<&'a str>,
    #[serde(skip_serializing_if = "Option::is_none", rename = "idToken")]
    id_token: Option<&'a str>,
    #[serde(skip_serializing_if = "Option::is_none", rename = "userIp")]
    user_ip: Option<&'a str>,
    #[serde(rename = "continueUrl")]
    continue_url: String,
}

#[derive(Deserialize)]
struct FirebaseOobResponse {
    #[serde(default, rename = "email")]
    _email: Option<String>,
}

#[derive(Deserialize)]
struct FirebaseErrorResponse {
    error: FirebaseError,
}

#[derive(Deserialize)]
struct FirebaseError {
    message: String,
}

#[derive(Serialize)]
struct PasswordResetResponse {
    message: &'static str,
}

#[derive(Serialize)]
struct EmptyResponse {
    message: &'static str,
}

#[derive(Deserialize)]
struct RefreshTokenResponse {
    id_token: String,
    refresh_token: String,
}

#[derive(Serialize)]
struct RefreshTokenRequest<'a> {
    grant_type: &'static str,
    refresh_token: &'a str,
}

#[derive(Serialize)]
struct FirebaseLookupRequest<'a> {
    #[serde(rename = "idToken")]
    id_token: &'a str,
}

#[derive(Deserialize)]
struct FirebaseLookupResponse {
    users: Vec<FirebaseAccount>,
}

#[derive(Deserialize)]
struct FirebaseAccount {
    #[serde(rename = "localId")]
    local_id: String,
    #[serde(default)]
    email: Option<String>,
    #[serde(default, rename = "emailVerified")]
    email_verified: bool,
    #[serde(default, rename = "providerUserInfo")]
    provider_user_info: Vec<ProviderUserInfo>,
}

#[derive(Deserialize)]
struct ProviderUserInfo {
    #[serde(rename = "providerId")]
    provider_id: String,
}

#[derive(Serialize)]
struct GoogleIdpRequest {
    #[serde(rename = "requestUri")]
    request_uri: String,
    #[serde(rename = "postBody")]
    post_body: String,
    #[serde(rename = "returnSecureToken")]
    return_secure_token: bool,
}

#[derive(Serialize)]
struct GoogleTokenRequest<'a> {
    code: &'a str,
    client_id: &'a str,
    client_secret: &'a str,
    redirect_uri: &'a str,
    grant_type: &'static str,
    code_verifier: &'a str,
}

#[derive(Deserialize)]
struct GoogleTokenResponse {
    id_token: Option<String>,
}

#[derive(Deserialize)]
struct GoogleCallbackQuery {
    code: Option<String>,
    state: Option<String>,
    error: Option<String>,
}

pub fn router() -> Result<Router, reqwest::Error> {
    let state = AuthState {
        client: reqwest::Client::builder()
            .timeout(Duration::from_secs(15))
            .build()?,
    };
    let cors = CorsLayer::new()
        .allow_origin([
            HeaderValue::from_static("https://rima.com.np"),
            HeaderValue::from_static("https://www.rima.com.np"),
            HeaderValue::from_static("http://localhost:3000"),
            HeaderValue::from_static("http://127.0.0.1:3000"),
            HeaderValue::from_static("http://[::1]:3000"),
        ])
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

async fn signup(
    State(state): State<AuthState>,
    headers: HeaderMap,
    Json(credentials): Json<Credentials>,
) -> AuthResult<(StatusCode, Json<SignupResponse>)> {
    ensure_origin(&headers)?;
    let email = credentials.email.trim();
    if !is_valid_email(email) || credentials.password.len() < 6 {
        return Err(failure(
            StatusCode::BAD_REQUEST,
            "Enter a valid email and a password with at least 6 characters.",
        ));
    }
    if credentials.password.len() > 4096 {
        return Err(failure(
            StatusCode::BAD_REQUEST,
            "The password is too long.",
        ));
    }

    let api_key = firebase_api_key()?;
    let created_user: FirebaseTokenResponse = firebase_post(
        &state.client,
        "accounts:signUp",
        &api_key,
        &EmailPasswordRequest {
            email,
            password: &credentials.password,
            return_secure_token: true,
        },
    )
    .await?;

    let verification_email_sent = match send_oob_code(
        &state.client,
        &api_key,
        "VERIFY_EMAIL",
        created_user.email.as_deref().or(Some(email)),
        Some(&created_user.id_token),
        None,
    )
    .await
    {
        Ok(_) => true,
        Err(error) => {
            tracing::error!(error = %error.message, "Could not send Firebase verification email");
            false
        }
    };
    let welcome_email_sent = match emails::send_welcome_email(
        &state.client,
        created_user.email.as_deref().unwrap_or(email),
        &created_user.local_id,
        now_ms()?,
    )
    .await
    {
        Ok(()) => true,
        Err(error) => {
            tracing::error!(%error, "Could not send new-account welcome email");
            false
        }
    };

    let message = match (verification_email_sent, welcome_email_sent) {
        (true, true) => {
            "Account created. Check your inbox for the verification link and welcome email."
        }
        (false, true) => {
            "Account created and welcome email sent, but the verification email could not be sent."
        }
        (true, false) => {
            "Account created and verification email sent, but the welcome email could not be sent."
        }
        (false, false) => {
            "Account created, but email delivery failed. Sign in to request verification again."
        }
    };

    Ok((
        StatusCode::CREATED,
        Json(SignupResponse {
            account_created: true,
            verification_email_sent,
            welcome_email_sent,
            message: message.to_owned(),
        }),
    ))
}

async fn login(
    State(state): State<AuthState>,
    headers: HeaderMap,
    Json(credentials): Json<Credentials>,
) -> AuthResult<Response> {
    ensure_origin(&headers)?;
    let email = credentials.email.trim();
    if !is_valid_email(email) {
        return Err(failure(
            StatusCode::BAD_REQUEST,
            "Enter a valid email address.",
        ));
    }

    let api_key = firebase_api_key()?;
    let token: FirebaseTokenResponse = firebase_post(
        &state.client,
        "accounts:signInWithPassword",
        &api_key,
        &EmailPasswordRequest {
            email,
            password: &credentials.password,
            return_secure_token: true,
        },
    )
    .await?;

    if !token.email_verified {
        let verification_email_sent = send_oob_code(
            &state.client,
            &api_key,
            "VERIFY_EMAIL",
            token.email.as_deref().or(Some(email)),
            Some(&token.id_token),
            None,
        )
        .await
        .is_ok();
        let mut error = failure(
            StatusCode::FORBIDDEN,
            if verification_email_sent {
                "Verify your email before signing in. We sent a fresh verification link."
            } else {
                "Verify your email before signing in. We could not send another verification link."
            },
        );
        error.verification_email_sent = Some(verification_email_sent);
        return Err(error);
    }

    let user = AuthUser {
        uid: token.local_id,
        email: token.email,
        email_verified: token.email_verified,
        anonymous: false,
    };
    response_with_session(Json(user).into_response(), &token.refresh_token)
}

async fn anonymous_login(
    State(state): State<AuthState>,
    headers: HeaderMap,
) -> AuthResult<Response> {
    ensure_origin(&headers)?;
    let api_key = firebase_api_key()?;
    let token: FirebaseTokenResponse = firebase_post(
        &state.client,
        "accounts:signUp",
        &api_key,
        &AnonymousRequest {
            return_secure_token: true,
        },
    )
    .await?;
    let user = AuthUser {
        uid: token.local_id,
        email: None,
        email_verified: false,
        anonymous: true,
    };
    response_with_session(Json(user).into_response(), &token.refresh_token)
}

async fn password_reset(
    State(state): State<AuthState>,
    headers: HeaderMap,
    ConnectInfo(peer): ConnectInfo<SocketAddr>,
    Json(request): Json<PasswordResetRequest>,
) -> AuthResult<Json<PasswordResetResponse>> {
    ensure_origin(&headers)?;
    let email = request.email.trim();
    if !is_valid_email(email) {
        return Err(failure(
            StatusCode::BAD_REQUEST,
            "Enter a valid email address.",
        ));
    }
    let api_key = firebase_api_key()?;
    let user_ip = request_ip(&headers, peer.ip());
    match send_oob_code(
        &state.client,
        &api_key,
        "PASSWORD_RESET",
        Some(email),
        None,
        Some(&user_ip),
    )
    .await
    {
        Ok(_) => {}
        Err(error)
            if matches!(
                error.code.as_deref(),
                Some("EMAIL_NOT_FOUND" | "USER_NOT_FOUND")
            ) => {}
        Err(error) => return Err(error),
    }

    Ok(Json(PasswordResetResponse {
        message: "If an account exists for that email, a password reset link is on its way.",
    }))
}

#[derive(Deserialize)]
struct PasswordResetRequest {
    email: String,
}

async fn session(State(state): State<AuthState>, headers: HeaderMap) -> AuthResult<Response> {
    let refresh_token = cookie_value(&headers, SESSION_COOKIE)
        .ok_or_else(|| failure(StatusCode::UNAUTHORIZED, "No signed-in session."))?;
    let api_key = firebase_api_key()?;
    let refreshed = match refresh_firebase_token(&state.client, &api_key, refresh_token).await {
        Ok(result) => result,
        Err(error) if error.status == StatusCode::UNAUTHORIZED => {
            return response_with_cleared_session(
                (
                    StatusCode::UNAUTHORIZED,
                    Json(ApiError {
                        error: "Your session has expired. Please sign in again.".to_owned(),
                        verification_email_sent: None,
                    }),
                )
                    .into_response(),
            );
        }
        Err(error) => return Err(error),
    };
    let lookup: FirebaseLookupResponse = firebase_post(
        &state.client,
        "accounts:lookup",
        &api_key,
        &FirebaseLookupRequest {
            id_token: &refreshed.id_token,
        },
    )
    .await?;
    let account = lookup
        .users
        .into_iter()
        .next()
        .ok_or_else(|| failure(StatusCode::UNAUTHORIZED, "Your session is invalid."))?;
    let email = account.email.filter(|email| !email.is_empty());
    let anonymous = account
        .provider_user_info
        .iter()
        .all(|provider| provider.provider_id == "anonymous")
        && email.is_none();
    if !anonymous && email.is_some() && !account.email_verified {
        return response_with_cleared_session(
            failure(
                StatusCode::FORBIDDEN,
                "Verify your email before signing in.",
            )
            .into_response(),
        );
    }
    let user = AuthUser {
        uid: account.local_id,
        email,
        email_verified: account.email_verified,
        anonymous,
    };
    response_with_session(Json(user).into_response(), &refreshed.refresh_token)
}

async fn signout(headers: HeaderMap) -> AuthResult<Response> {
    ensure_origin(&headers)?;
    response_with_cleared_session(
        Json(EmptyResponse {
            message: "Signed out.",
        })
        .into_response(),
    )
}

async fn google_signin(State(_state): State<AuthState>) -> AuthResult<Response> {
    let client_id = required_env("GOOGLE_CLIENT_ID")?;
    let redirect_uri = google_callback_uri()?;
    let state = random_token()?;
    let verifier = random_token()?;
    let challenge = URL_SAFE_NO_PAD.encode(Sha256::digest(verifier.as_bytes()));
    let mut url =
        reqwest::Url::parse("https://accounts.google.com/o/oauth2/v2/auth").map_err(|_| {
            failure(
                StatusCode::INTERNAL_SERVER_ERROR,
                "Could not start Google sign-in.",
            )
        })?;
    url.query_pairs_mut()
        .append_pair("client_id", &client_id)
        .append_pair("redirect_uri", &redirect_uri)
        .append_pair("response_type", "code")
        .append_pair("scope", "openid email profile")
        .append_pair("state", &state)
        .append_pair("code_challenge", &challenge)
        .append_pair("code_challenge_method", "S256")
        .append_pair("prompt", "select_account");

    let mut response = Redirect::temporary(url.as_str()).into_response();
    append_cookie(
        &mut response,
        OAUTH_STATE_COOKIE,
        &state,
        "/rima/auth/google/callback",
        600,
    )?;
    append_cookie(
        &mut response,
        OAUTH_VERIFIER_COOKIE,
        &verifier,
        "/rima/auth/google/callback",
        600,
    )?;
    Ok(response)
}

async fn google_callback(
    State(auth_state): State<AuthState>,
    headers: HeaderMap,
    Query(query): Query<GoogleCallbackQuery>,
) -> AuthResult<Response> {
    let frontend_url = frontend_url()?;
    if query.error.is_some() || query.code.is_none() {
        return redirect_to_frontend(&frontend_url, "google-error", None);
    }
    let expected_state = cookie_value(&headers, OAUTH_STATE_COOKIE);
    let verifier = cookie_value(&headers, OAUTH_VERIFIER_COOKIE);
    if expected_state != query.state.as_deref() || verifier.is_none() {
        return redirect_to_frontend(&frontend_url, "google-error", None);
    }

    let client_id = required_env("GOOGLE_CLIENT_ID")?;
    let client_secret = required_env("GOOGLE_CLIENT_SECRET")?;
    let redirect_uri = google_callback_uri()?;
    let code = query.code.as_deref().unwrap_or_default();
    let google_token = auth_state
        .client
        .post("https://oauth2.googleapis.com/token")
        .form(&GoogleTokenRequest {
            code,
            client_id: &client_id,
            client_secret: &client_secret,
            redirect_uri: &redirect_uri,
            grant_type: "authorization_code",
            code_verifier: verifier.unwrap_or_default(),
        })
        .send()
        .await
        .map_err(|error| {
            tracing::error!(error = %error.without_url(), "Could not exchange Google OAuth code");
            failure(
                StatusCode::BAD_GATEWAY,
                "Google sign-in could not be completed.",
            )
        })?;
    if !google_token.status().is_success() {
        tracing::error!(status = %google_token.status(), "Google rejected the OAuth code");
        return redirect_to_frontend(&frontend_url, "google-error", None);
    }
    let google_token = google_token
        .json::<GoogleTokenResponse>()
        .await
        .map_err(|error| {
            tracing::error!(%error, "Could not read Google's OAuth response");
            failure(
                StatusCode::BAD_GATEWAY,
                "Google sign-in could not be completed.",
            )
        })?;
    let google_id_token = google_token.id_token.ok_or_else(|| {
        failure(
            StatusCode::BAD_GATEWAY,
            "Google did not return an ID token.",
        )
    })?;

    let mut credential_url = reqwest::Url::parse("https://rima.com.np").map_err(|_| {
        failure(
            StatusCode::INTERNAL_SERVER_ERROR,
            "Could not complete sign-in.",
        )
    })?;
    credential_url
        .query_pairs_mut()
        .append_pair("id_token", &google_id_token)
        .append_pair("providerId", "google.com");
    let post_body = credential_url.query().unwrap_or_default().to_owned();
    let api_key = firebase_api_key()?;
    let firebase_user: FirebaseTokenResponse = firebase_post(
        &auth_state.client,
        "accounts:signInWithIdp",
        &api_key,
        &GoogleIdpRequest {
            request_uri: frontend_url.clone(),
            post_body,
            return_secure_token: true,
        },
    )
    .await?;

    let welcome_email_failed = if firebase_user.is_new_user {
        match firebase_user.email.as_deref() {
            Some(email) => emails::send_welcome_email(
                &auth_state.client,
                email,
                &firebase_user.local_id,
                now_ms()?,
            )
            .await
            .is_err(),
            None => true,
        }
    } else {
        false
    };
    let outcome = if welcome_email_failed {
        "google-welcome-error"
    } else {
        "google-success"
    };
    let mut response =
        Redirect::to(&format!("{frontend_url}/login?auth={outcome}")).into_response();
    append_cookie(
        &mut response,
        SESSION_COOKIE,
        &firebase_user.refresh_token,
        "/",
        SESSION_MAX_AGE_SECONDS,
    )?;
    clear_oauth_cookies(&mut response)?;
    Ok(response)
}

async fn send_oob_code(
    client: &reqwest::Client,
    api_key: &str,
    request_type: &str,
    email: Option<&str>,
    id_token: Option<&str>,
    user_ip: Option<&str>,
) -> AuthResult<FirebaseOobResponse> {
    firebase_post(
        client,
        "accounts:sendOobCode",
        api_key,
        &SendOobRequest {
            request_type,
            email,
            id_token,
            user_ip,
            continue_url: format!("{}/login", frontend_url()?),
        },
    )
    .await
}

async fn firebase_post<T, B>(
    client: &reqwest::Client,
    operation: &str,
    api_key: &str,
    body: &B,
) -> AuthResult<T>
where
    T: DeserializeOwned,
    B: Serialize + ?Sized,
{
    let response = client
        .post(format!(
            "https://identitytoolkit.googleapis.com/v1/{operation}"
        ))
        .query(&[("key", api_key)])
        .json(body)
        .send()
        .await
        .map_err(|error| {
            tracing::error!(
                error = %error.without_url(),
                "Could not contact Firebase Authentication"
            );
            failure(
                StatusCode::BAD_GATEWAY,
                "Could not contact Firebase Authentication.",
            )
        })?;
    if !response.status().is_success() {
        let status = response.status();
        let firebase_error = response
            .json::<FirebaseErrorResponse>()
            .await
            .map_err(|error| {
                tracing::error!(
                    %status,
                    error = %error.without_url(),
                    "Could not read Firebase Authentication error"
                );
                failure(
                    StatusCode::BAD_GATEWAY,
                    "Firebase Authentication returned an unreadable response.",
                )
            })?;
        tracing::warn!(
            operation,
            firebase_error = %firebase_error.error.message,
            "Firebase Authentication request rejected"
        );
        return Err(firebase_failure(status, firebase_error.error.message));
    }

    response.json::<T>().await.map_err(|error| {
        tracing::error!(%error, operation, "Could not read Firebase Authentication response");
        failure(
            StatusCode::BAD_GATEWAY,
            "Firebase Authentication returned an invalid response.",
        )
    })
}

async fn refresh_firebase_token(
    client: &reqwest::Client,
    api_key: &str,
    refresh_token: &str,
) -> AuthResult<RefreshTokenResponse> {
    let response = client
        .post("https://securetoken.googleapis.com/v1/token")
        .query(&[("key", api_key)])
        .form(&RefreshTokenRequest {
            grant_type: "refresh_token",
            refresh_token,
        })
        .send()
        .await
        .map_err(|error| {
            tracing::error!(
                error = %error.without_url(),
                "Could not refresh Firebase session"
            );
            failure(StatusCode::BAD_GATEWAY, "Could not refresh the session.")
        })?;
    if !response.status().is_success() {
        let status = response.status();
        let firebase_error = response
            .json::<FirebaseErrorResponse>()
            .await
            .map_err(|error| {
                tracing::error!(%status, %error, "Could not read Firebase token refresh error");
                failure(
                    StatusCode::BAD_GATEWAY,
                    "Firebase returned an invalid response.",
                )
            })?;
        return Err(firebase_failure(status, firebase_error.error.message));
    }
    response
        .json::<RefreshTokenResponse>()
        .await
        .map_err(|error| {
            tracing::error!(%error, "Could not read Firebase token refresh response");
            failure(
                StatusCode::BAD_GATEWAY,
                "Firebase returned an invalid response.",
            )
        })
}

fn firebase_api_key() -> AuthResult<String> {
    required_env("FIREBASE_API_KEY")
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

fn firebase_failure(status: StatusCode, code: String) -> AuthFailure {
    let (status, message) = match code.as_str() {
        "EMAIL_EXISTS" => (
            StatusCode::CONFLICT,
            "An account already exists for this email. Try signing in instead.",
        ),
        "WEAK_PASSWORD" => (
            StatusCode::BAD_REQUEST,
            "Choose a password with at least 6 characters.",
        ),
        "INVALID_EMAIL" => (StatusCode::BAD_REQUEST, "Enter a valid email address."),
        "EMAIL_NOT_FOUND"
        | "USER_NOT_FOUND"
        | "INVALID_PASSWORD"
        | "INVALID_LOGIN_CREDENTIALS"
        | "INVALID_ID_TOKEN"
        | "TOKEN_EXPIRED"
        | "INVALID_REFRESH_TOKEN" => (StatusCode::UNAUTHORIZED, "Email or password is incorrect."),
        "TOO_MANY_ATTEMPTS_TRY_LATER" => (
            StatusCode::TOO_MANY_REQUESTS,
            "Too many attempts. Please wait a little and try again.",
        ),
        "OPERATION_NOT_ALLOWED" => (
            StatusCode::SERVICE_UNAVAILABLE,
            "This sign-in method is not enabled in Firebase Authentication.",
        ),
        "API_KEY_INVALID" | "PROJECT_NOT_FOUND" => (
            StatusCode::SERVICE_UNAVAILABLE,
            "Firebase Authentication is misconfigured on the backend.",
        ),
        _ if status.is_client_error() => (
            StatusCode::BAD_REQUEST,
            "Firebase Authentication rejected the request.",
        ),
        _ => (
            StatusCode::BAD_GATEWAY,
            "Firebase Authentication could not complete the request.",
        ),
    };
    AuthFailure {
        status,
        code: Some(code),
        message: message.to_owned(),
        verification_email_sent: None,
    }
}

fn failure(status: StatusCode, message: &str) -> AuthFailure {
    AuthFailure {
        status,
        code: None,
        message: message.to_owned(),
        verification_email_sent: None,
    }
}

fn ensure_origin(headers: &HeaderMap) -> AuthResult<()> {
    const ALLOWED_ORIGINS: [&str; 5] = [
        "https://rima.com.np",
        "https://www.rima.com.np",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://[::1]:3000",
    ];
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

fn cookie_value<'a>(headers: &'a HeaderMap, name: &str) -> Option<&'a str> {
    headers
        .get(header::COOKIE)?
        .to_str()
        .ok()?
        .split(';')
        .find_map(|cookie| {
            let (cookie_name, value) = cookie.trim().split_once('=')?;
            (cookie_name == name).then_some(value)
        })
}

fn response_with_session(mut response: Response, refresh_token: &str) -> AuthResult<Response> {
    append_cookie(
        &mut response,
        SESSION_COOKIE,
        refresh_token,
        "/",
        SESSION_MAX_AGE_SECONDS,
    )?;
    Ok(response)
}

fn response_with_cleared_session(mut response: Response) -> AuthResult<Response> {
    append_clear_cookie(&mut response, SESSION_COOKIE, "/")?;
    Ok(response)
}

fn append_cookie(
    response: &mut Response,
    name: &str,
    value: &str,
    path: &str,
    max_age: u64,
) -> AuthResult<()> {
    if value.is_empty()
        || value.len() > 4096
        || !value
            .bytes()
            .all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_' | b'.' | b'~'))
    {
        return Err(failure(
            StatusCode::BAD_GATEWAY,
            "Authentication returned an invalid session token.",
        ));
    }
    let secure = if cookies_are_secure() { "; Secure" } else { "" };
    let cookie = HeaderValue::from_str(&format!(
        "{name}={value}; Path={path}; HttpOnly; SameSite=Lax; Max-Age={max_age}{secure}"
    ))
    .map_err(|_| {
        failure(
            StatusCode::INTERNAL_SERVER_ERROR,
            "Could not set the session cookie.",
        )
    })?;
    response.headers_mut().append(header::SET_COOKIE, cookie);
    Ok(())
}

fn append_clear_cookie(response: &mut Response, name: &str, path: &str) -> AuthResult<()> {
    let secure = if cookies_are_secure() { "; Secure" } else { "" };
    let cookie = HeaderValue::from_str(&format!(
        "{name}=; Path={path}; HttpOnly; SameSite=Lax; Max-Age=0{secure}"
    ))
    .map_err(|_| {
        failure(
            StatusCode::INTERNAL_SERVER_ERROR,
            "Could not clear the session cookie.",
        )
    })?;
    response.headers_mut().append(header::SET_COOKIE, cookie);
    Ok(())
}

fn clear_oauth_cookies(response: &mut Response) -> AuthResult<()> {
    append_clear_cookie(response, OAUTH_STATE_COOKIE, "/rima/auth/google/callback")?;
    append_clear_cookie(
        response,
        OAUTH_VERIFIER_COOKIE,
        "/rima/auth/google/callback",
    )
}

fn redirect_to_frontend(
    frontend: &str,
    outcome: &str,
    refresh_token: Option<&str>,
) -> AuthResult<Response> {
    let mut response = Redirect::to(&format!("{frontend}/login?auth={outcome}")).into_response();
    if let Some(token) = refresh_token {
        append_cookie(
            &mut response,
            SESSION_COOKIE,
            token,
            "/",
            SESSION_MAX_AGE_SECONDS,
        )?;
    }
    clear_oauth_cookies(&mut response)?;
    Ok(response)
}

fn google_callback_uri() -> AuthResult<String> {
    let backend =
        env::var("RIMA_BACKEND_URL").unwrap_or_else(|_| "http://localhost:8080".to_owned());
    let backend = backend.trim_end_matches('/');
    if !(backend.starts_with("https://") || backend.starts_with("http://localhost")) {
        return Err(failure(
            StatusCode::SERVICE_UNAVAILABLE,
            "The backend callback URL is not configured correctly.",
        ));
    }
    Ok(format!("{backend}/rima/auth/google/callback"))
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

fn cookies_are_secure() -> bool {
    env::var("RIMA_BACKEND_URL")
        .map(|url| url.starts_with("https://"))
        .unwrap_or(true)
}

fn random_token() -> AuthResult<String> {
    let mut bytes = [0_u8; 32];
    rand::rng().fill_bytes(&mut bytes);
    Ok(URL_SAFE_NO_PAD.encode(bytes))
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

fn is_valid_email(email: &str) -> bool {
    if email.is_empty() || email.len() > 254 || email.trim() != email {
        return false;
    }
    let mut parts = email.split('@');
    let (Some(local), Some(domain), None) = (parts.next(), parts.next(), parts.next()) else {
        return false;
    };
    !local.is_empty()
        && !domain.is_empty()
        && domain.contains('.')
        && !email.chars().any(char::is_whitespace)
}

#[cfg(test)]
mod tests {
    use axum::http::{HeaderMap, HeaderValue, header};

    use super::{cookie_value, ensure_origin, is_valid_email, random_token, request_ip};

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
            HeaderValue::from_static("https://attacker.example"),
        );
        assert!(ensure_origin(&headers).is_err());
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
}
