export type AuthUser = {
  uid: string;
  email: string | null;
  email_verified: boolean;
  anonymous: boolean;
};

export type SignupResult = {
  account_created: boolean;
  verification_email_sent: boolean;
  welcome_email_sent: boolean;
  message: string;
};

export class AuthApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly verificationEmailSent?: boolean,
  ) {
    super(message);
    this.name = "AuthApiError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function authApiUrl(path: string) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!baseUrl) throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  return `${baseUrl}/rima/auth/${path}`;
}

export async function authRequest<T>(
  path: string,
  options: { method?: "GET" | "POST"; body?: object } = {},
): Promise<T> {
  const response = await fetch(authApiUrl(path), {
    method: options.method ?? "POST",
    credentials: "include",
    headers: options.body ? { "Content-Type": "application/json" } : undefined,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  let result: unknown;
  try {
    result = await response.json();
  } catch {
    throw new Error(`Authentication service returned an invalid response (HTTP ${response.status}).`);
  }

  if (!isRecord(result)) {
    throw new Error("Authentication service returned an invalid response.");
  }
  if (!response.ok) {
    throw new AuthApiError(
      typeof result.error === "string" ? result.error : `Authentication failed (HTTP ${response.status}).`,
      response.status,
      typeof result.verification_email_sent === "boolean"
        ? result.verification_email_sent
        : undefined,
    );
  }

  return result as T;
}
