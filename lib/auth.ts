/**
 * Авторизація на WebCrypto (сумісно і з Edge middleware, і з Node route handlers).
 * Пароль задается в .env.local (AUTH_PASSWORD). Якщо він не задатий —
 * авторизація вимкнена (зручно для локальної розробки).
 */

export const SESSION_COOKIE = "aml_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 днів

const enc = new TextEncoder();

export function authPassword(): string {
  return process.env.AUTH_PASSWORD ?? "";
}

export function authEnabled(): boolean {
  return authPassword().length > 0;
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Токен сесії = HMAC-SHA256 від пароля. Оскільки пароль лише на сервері, статичного токена достатньо. */
export async function sessionToken(): Promise<string> {
  return hmacSha256Hex(authPassword(), "aml-session-v1");
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function isValidSession(value: string | undefined): Promise<boolean> {
  if (!authEnabled()) return true;
  if (!value) return false;
  return constantTimeEqual(value, await sessionToken());
}

/** Порівняння пароля без витоків через час виконання. */
export async function passwordMatches(input: string): Promise<boolean> {
  const expected = authPassword();
  if (!expected) return false;
  return constantTimeEqual(input, expected);
}