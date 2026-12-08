/**
 * Cuentas con nombre de usuario. Supabase Auth exige un correo, así que cada
 * nombre se traduce a un correo interno que nunca recibe mensajes. Por eso la
 * confirmación de correo debe estar desactivada en Supabase y no existe
 * "recuperar contraseña": se restablece desde el panel de Supabase.
 */

export const AUTH_EMAIL_DOMAIN = process.env.NEXT_PUBLIC_AUTH_EMAIL_DOMAIN || "usuarios.fittrack.app";

export const USERNAME_HINT = "3 a 24 caracteres: letras, números, punto, guion o guion bajo";

const USERNAME_RE = /^[a-z0-9](?:[a-z0-9._-]{1,22})[a-z0-9]$/;

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

/** Devuelve el motivo si el nombre no es válido; null si sirve. */
export function usernameError(username: string): string | null {
  if (username.length < 3) return "El nombre debe tener al menos 3 caracteres";
  if (username.length > 24) return "El nombre debe tener máximo 24 caracteres";
  if (!USERNAME_RE.test(username)) return `Nombre no válido. Usa ${USERNAME_HINT.toLowerCase()}, sin espacios`;
  if (/[._-]{2}/.test(username)) return "No uses dos signos seguidos (.., __, --)";
  return null;
}

export function usernameToEmail(username: string): string {
  return `${normalizeUsername(username)}@${AUTH_EMAIL_DOMAIN}`;
}

/** Nombre para mostrar a partir del usuario de Supabase. */
export function displayName(user: { email?: string | null; user_metadata?: Record<string, unknown> } | null): string {
  const meta = user?.user_metadata?.username;
  if (typeof meta === "string" && meta) return meta;
  return user?.email?.split("@")[0] ?? "";
}
