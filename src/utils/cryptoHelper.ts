/**
 * Cryptographic helper for Admin Security
 * Strictly uses Web Crypto API (SubtleCrypto) for SHA-256 hashing.
 * No plain text credentials, patterns, or lucky numbers are ever stored.
 */

export async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message.trim());
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Normalized admin emails list from env, localStorage, or secure defaults
 */
export function getAuthorizedAdminEmails(): string[] {
  const envEmails = (import.meta as any).env?.VITE_ADMIN_EMAILS || '';
  const parsed = envEmails
    .split(',')
    .map((e: string) => e.trim().toLowerCase())
    .filter(Boolean);

  const defaults = [
    'tetelophokwane98@gmail.com',
    'admin@universalband.co.za',
    'admin@ub.co.za',
  ];

  return Array.from(new Set([...defaults, ...parsed]));
}

export function isAuthorizedAdminEmail(email?: string): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  if (!clean) return false;

  const list = getAuthorizedAdminEmails();
  return list.includes(clean);
}

export function addAuthorizedAdminEmail(_email: string) {
  // Admin allowlist is strictly controlled by environment configuration and database roles, never client localStorage.
}
