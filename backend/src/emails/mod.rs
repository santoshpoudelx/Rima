use std::{
    env,
    time::{Duration, SystemTime, UNIX_EPOCH},
};

use serde::{Deserialize, Serialize};

const WELCOME_EMAIL_MAX_AGE_MS: u64 = 24 * 60 * 60 * 1000;

#[derive(Serialize)]
struct ResendEmailRequest<'a> {
    from: &'static str,
    to: [&'a str; 1],
    subject: &'static str,
    html: &'static str,
}

#[derive(Deserialize)]
struct ResendEmailResponse {
    id: String,
}

pub async fn send_welcome_email(
    client: &reqwest::Client,
    email: &str,
    local_id: &str,
    created_at_ms: u64,
) -> Result<(), String> {
    let now_ms = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_err(|error| {
            tracing::error!(%error, "System clock is before the Unix epoch");
            "Could not determine the account creation time.".to_owned()
        })?
        .as_millis() as u64;

    if !account_is_recent(created_at_ms, now_ms) {
        return Err("Welcome emails can only be sent shortly after account creation.".to_owned());
    }
    if !is_valid_email(email) {
        return Err("This Firebase account does not have a valid email address.".to_owned());
    }

    let resend_api_key = env::var("RESEND_API_KEY")
        .ok()
        .filter(|key| !key.trim().is_empty())
        .ok_or_else(|| "RESEND_API_KEY is not configured on the backend.".to_owned())?;
    let request = ResendEmailRequest {
        from: "Rima <noreply@rima.com.np>",
        to: [email],
        subject: "Welcome to Rima",
        html: include_str!("template.html"),
    };
    let response = client
        .post("https://api.resend.com/emails")
        .timeout(Duration::from_secs(15))
        .bearer_auth(resend_api_key)
        .header("Idempotency-Key", format!("welcome-user/{local_id}"))
        .json(&request)
        .send()
        .await
        .map_err(|error| {
            tracing::error!(error = %error, details = ?error, "Failed to contact Resend");
            "Could not contact the email provider.".to_owned()
        })?;

    if !response.status().is_success() {
        tracing::error!(status = %response.status(), "Resend rejected the welcome email");
        return Err(
            "Resend rejected the welcome email. Check the sender domain and API key.".to_owned(),
        );
    }

    let result = response
        .json::<ResendEmailResponse>()
        .await
        .map_err(|error| {
            tracing::error!(%error, "Could not read Resend's response");
            "The email provider returned an unreadable response.".to_owned()
        })?;
    tracing::info!(resend_id = %result.id, "Welcome email sent");
    Ok(())
}

fn account_is_recent(created_at_ms: u64, now_ms: u64) -> bool {
    created_at_ms <= now_ms && now_ms - created_at_ms <= WELCOME_EMAIL_MAX_AGE_MS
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
    use super::{account_is_recent, is_valid_email};

    #[test]
    fn welcome_email_is_limited_to_recent_accounts() {
        assert!(account_is_recent(900, 1_000));
        assert!(!account_is_recent(1_001, 1_000));
        assert!(!account_is_recent(1, 24 * 60 * 60 * 1000 + 2));
    }

    #[test]
    fn accepts_only_basic_email_addresses() {
        assert!(is_valid_email("person+test@example.com"));
        assert!(!is_valid_email("not-an-email"));
        assert!(!is_valid_email("person@localhost"));
        assert!(!is_valid_email(" person@example.com "));
    }
}
