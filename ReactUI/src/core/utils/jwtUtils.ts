import type { AuthUser } from '@/shared/types/contracts';

const ROLE_CLAIM_URI = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

interface JwtPayload {
  sub?: string;
  nameid?: string;
  email?: string;
  name?: string;
  unique_name?: string;
  role?: string | string[];
  [ROLE_CLAIM_URI]?: string | string[];
  exp?: number;
}

export function decodeJwtPayload(token: string | null | undefined): JwtPayload | null {
  if (!token || typeof token !== 'string') {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = atob(padded);
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}

export function extractUserFromToken(token: string | null | undefined): AuthUser | null {
  const payload = decodeJwtPayload(token);
  if (!payload) {
    return null;
  }

  const rawRoles = payload.role ?? payload[ROLE_CLAIM_URI] ?? [];
  const roles = Array.isArray(rawRoles) ? rawRoles : [rawRoles].filter(Boolean);

  return {
    id: payload.sub || payload.nameid || '',
    email: payload.email || '',
    name: payload.name || payload.unique_name || payload.email || 'Customer',
    roles: roles.map((r) => String(r).toUpperCase()),
    exp: payload.exp ? Number(payload.exp) : null,
  };
}

export function isTokenExpired(token: string | null | undefined, bufferSeconds = 30): boolean {
  const payload = decodeJwtPayload(token);
  if (!payload || !payload.exp) {
    return true;
  }
  const nowSeconds = Math.floor(Date.now() / 1000);
  return Number(payload.exp) <= nowSeconds + bufferSeconds;
}
