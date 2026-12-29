"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  AuthApiError,
  authApiUrl,
  authRequest,
  type AuthUser,
  type SignupResult,
} from "@/lib/auth-api";

type AuthMode = "login" | "signup" | "reset";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Authentication failed. Please try again.";
}

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [feedbackKind, setFeedbackKind] = useState<"info" | "error">("info");

  useEffect(() => {
    let active = true;
    void Promise.resolve()
      .then(() => {
        const callbackStatus = new URLSearchParams(window.location.search).get("auth");
        if (callbackStatus === "google-success") {
          setFeedback("You are signed in with Google.");
          setFeedbackKind("info");
        } else if (callbackStatus === "google-welcome-error") {
          setFeedback("You are signed in with Google, but the welcome email could not be sent.");
          setFeedbackKind("error");
        } else if (callbackStatus === "google-error") {
          setFeedback("Google sign-in could not be completed. Please try again.");
          setFeedbackKind("error");
        }
        return authRequest<AuthUser>("session", { method: "GET" });
      })
      .then((signedInUser) => {
        if (active) setUser(signedInUser);
      })
      .catch((error: unknown) => {
        if (error instanceof AuthApiError && (error.status === 401 || error.status === 403)) {
          return;
        }
        if (active) {
          setFeedback(getErrorMessage(error));
          setFeedbackKind("error");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    setIsBusy(true);
    setFeedback("");

    try {
      if (mode === "reset") {
        const result = await authRequest<{ message: string }>("password-reset", {
          body: { email },
        });
        setFeedback(result.message);
        setFeedbackKind("info");
      } else if (mode === "signup") {
        const result = await authRequest<SignupResult>("signup", {
          body: { email, password },
        });
        setFeedback(result.message);
        setFeedbackKind(
          result.verification_email_sent && result.welcome_email_sent ? "info" : "error",
        );
      } else {
        const signedInUser = await authRequest<AuthUser>("login", {
          body: { email, password },
        });
        setUser(signedInUser);
        setFeedback("You are signed in.");
        setFeedbackKind("info");
      }
    } catch (error) {
      setFeedback(getErrorMessage(error));
      setFeedbackKind("error");
    } finally {
      setIsBusy(false);
    }
  }

  function handleGoogleSignIn() {
    if (isBusy) return;
    setIsBusy(true);
    setFeedback("");
    try {
      window.location.assign(authApiUrl("google"));
    } catch (error) {
      setFeedback(getErrorMessage(error));
      setFeedbackKind("error");
      setIsBusy(false);
    }
  }

  async function handleAnonymousSignIn() {
    if (isBusy) return;
    setIsBusy(true);
    setFeedback("");
    try {
      const signedInUser = await authRequest<AuthUser>("anonymous");
      setUser(signedInUser);
      setFeedback("You are signed in anonymously.");
      setFeedbackKind("info");
    } catch (error) {
      setFeedback(getErrorMessage(error));
      setFeedbackKind("error");
    } finally {
      setIsBusy(false);
    }
  }

  async function handleSignOut() {
    setIsBusy(true);
    try {
      await authRequest<{ message: string }>("signout");
      setUser(null);
      setFeedback("You have been signed out.");
      setFeedbackKind("info");
    } catch (error) {
      setFeedback(getErrorMessage(error));
      setFeedbackKind("error");
    } finally {
      setIsBusy(false);
    }
  }

  const title =
    mode === "signup" ? "Create your account" : mode === "reset" ? "Reset your password" : "Welcome back";
  const submitLabel =
    mode === "signup" ? "Create account" : mode === "reset" ? "Send reset link" : "Sign in";

  return (
    <main className="auth-page-shell">
      <div className="auth-card">
        <Link className="auth-back-link" href="/">← Back to Rima</Link>
        <p className="auth-eyebrow">Rima account</p>
        <h1 className="auth-title">{title}</h1>
        <p className="auth-description">
          {mode === "signup"
            ? "Create an account to get started."
            : mode === "reset"
              ? "We’ll email you a link to choose a new password."
              : "Sign in to continue to Rima."}
        </p>

        {user && mode !== "reset" && (
          <div className="auth-session" role="status">
            <p>
              Signed in as <strong>{user.email ?? "Anonymous account"}</strong>
            </p>
            <button className="auth-secondary-button" type="button" disabled={isBusy} onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        )}

        {mode !== "reset" && (
          <div className="auth-alternative-actions">
            <button className="auth-secondary-button" type="button" disabled={isBusy} onClick={handleGoogleSignIn}>
              Continue with Google
            </button>
            {mode === "login" && (
              <button className="auth-secondary-button" type="button" disabled={isBusy} onClick={handleAnonymousSignIn}>
                Continue anonymously
              </button>
            )}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              inputMode="email"
              enterKeyHint={mode === "reset" ? "done" : "next"}
              required
            />
          </div>

          {mode !== "reset" && (
            <div className="auth-field">
              <label htmlFor="auth-password">Password</label>
              <div className="auth-password-row">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  minLength={mode === "signup" ? 6 : undefined}
                  enterKeyHint="done"
                  required
                />
                <button
                  className="auth-password-toggle"
                  type="button"
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {mode === "signup" && <p className="auth-hint">Use at least 6 characters.</p>}
            </div>
          )}

          {mode === "login" && (
            <Link className="auth-inline-link" href="/forgot-password">Forgot password?</Link>
          )}
          <button className="auth-primary-button" type="submit" disabled={isBusy}>
            {isBusy ? "Please wait…" : submitLabel}
          </button>
        </form>

        {feedback && (
          <p className={`auth-feedback is-${feedbackKind}`} role="status" aria-live="polite">
            {feedback}
          </p>
        )}

        <p className="auth-switch">
          {mode === "signup" ? (
            <>Already have an account? <Link href="/login">Sign in</Link></>
          ) : mode === "reset" ? (
            <>Remembered your password? <Link href="/login">Sign in</Link></>
          ) : (
            <>New to Rima? <Link href="/signup">Create an account</Link></>
          )}
        </p>
      </div>
    </main>
  );
}
