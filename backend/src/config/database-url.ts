/** Build Postgres connection URL from discrete PG_* env vars (password URL-encoded). */

export function stripEnvQuotes(value: string): string {
  const t = value.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  return t;
}

function pgSslEnvTruthy(): boolean {
  const v = process.env.PG_SSL ?? process.env.pg_ssl;
  return v === "true" || v === "1";
}

/** Node may resolve `localhost` to IPv6 (::1) while Postgres listens only on IPv4 — Prisma then reports P1001. */
function normalizePgHost(host: string): string {
  const h = host.trim();
  return h.toLowerCase() === "localhost" ? "127.0.0.1" : h;
}

function isLoopbackHost(host: string): boolean {
  const h = host.trim().toLowerCase();
  return h === "localhost" || h === "127.0.0.1" || h === "::1";
}

export function buildDatabaseUrlFromPgEnv(): string | undefined {
  const rawHost = process.env.PG_HOST?.trim();
  const port = process.env.PG_PORT?.trim() || "5432";
  const database = process.env.PG_DATABASE?.trim();
  const user = process.env.PG_USER?.trim();
  const rawPassword = process.env.PG_PASSWORD;

  if (!rawHost || !database || !user || rawPassword === undefined) {
    return undefined;
  }

  const host = normalizePgHost(rawHost);
  const password = stripEnvQuotes(String(rawPassword));
  const encodedUser = encodeURIComponent(user);
  const encodedPassword = encodeURIComponent(password);

  let url = `postgresql://${encodedUser}:${encodedPassword}@${host}:${port}/${database}`;

  // Match typical cloud URLs: ssl only when requested and not loopback (local Docker rarely uses TLS).
  if (pgSslEnvTruthy() && !isLoopbackHost(host)) {
    url += "?sslmode=require";
  }

  return url;
}

/** Sets process.env.DATABASE_URL when unset and PG_* vars are complete. */
export function ensureDatabaseUrlFromPgEnv(): void {
  if (process.env.DATABASE_URL?.trim()) return;

  const url = buildDatabaseUrlFromPgEnv();
  if (url) process.env.DATABASE_URL = url;
}
