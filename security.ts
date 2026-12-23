import crypto from 'crypto';
import type { AdminRole } from '../src/types/school.ts';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningKey(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : EPHEMERAL_SECRET;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export interface SessionTokenPayload {
  uid: string;
  email: string;
  name: string;
  role: AdminRole;
  csrf: string;
  exp: number;
}

export function signSessionToken(payload: Omit<SessionTokenPayload, 'exp' | 'csrf'>): {
  token: string;
  csrfToken: string;
  expiresAt: number;
} {
  const csrfToken = crypto.randomBytes(24).toString('hex');
  const expiresAt = Date.now() + 8 * 60 * 60 * 1000; // 8 hours
  const fullPayload: SessionTokenPayload = {
    ...payload,
    csrf: csrfToken,
    exp: expiresAt,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningKey())
    .update(encoded)
    .digest('base64url');
  return {
    token: `${encoded}.${sig}`,
    csrfToken,
    expiresAt,
  };
}

export function verifySessionToken(token: string): SessionTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningKey())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionTokenPayload;
    if (!parsed.uid || !parsed.role || !parsed.csrf || !parsed.exp) return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function verifyCsrfHeader(expectedCsrf: string, providedCsrf: string | undefined): boolean {
  if (!expectedCsrf || !providedCsrf) return false;
  const a = Buffer.from(expectedCsrf, 'utf8');
  const b = Buffer.from(providedCsrf, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function issuePublicFormCsrfToken(): string {
  const nonce = crypto.randomBytes(16).toString('hex');
  const exp = Date.now() + 2 * 60 * 60 * 1000;
  const data = `${nonce}.${exp}`;
  const sig = crypto.createHmac('sha256', getSigningKey()).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifyPublicFormCsrfToken(token: string | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [nonce, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!nonce || !Number.isFinite(exp) || Date.now() > exp) return false;
  const expectedSig = crypto
    .createHmac('sha256', getSigningKey())
    .update(`${nonce}.${expStr}`)
    .digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/api/uploads/') || trimmed.startsWith('/assets/') || trimmed.startsWith('#')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeText(value: unknown, maxLen = 2000): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\0/g, '').trim().slice(0, maxLen);
}

export function validatePdfBuffer(buf: Buffer): boolean {
  if (buf.length < 5) return false;
  return buf.subarray(0, 5).toString('ascii') === '%PDF-';
}

export function validateImageBuffer(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return 'png';
  }
  // WEBP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

export type PermissionModule =
  | 'overview'
  | 'pages_menus'
  | 'teachers'
  | 'academics'
  | 'cocurricular'
  | 'news_events'
  | 'gallery'
  | 'toppers'
  | 'enquiries'
  | 'cbse'
  | 'committees'
  | 'infrastructure'
  | 'settings_seo'
  | 'users_rbac'
  | 'backup_restore';

export const ROLE_PERMISSIONS: Record<AdminRole, PermissionModule[]> = {
  super_admin: [
    'overview',
    'pages_menus',
    'teachers',
    'academics',
    'cocurricular',
    'news_events',
    'gallery',
    'toppers',
    'enquiries',
    'cbse',
    'committees',
    'infrastructure',
    'settings_seo',
    'users_rbac',
    'backup_restore',
  ],
  content_editor: [
    'overview',
    'pages_menus',
    'cocurricular',
    'news_events',
    'gallery',
    'toppers',
  ],
  admission_officer: ['overview', 'enquiries', 'academics'],
  compliance_officer: [
    'overview',
    'teachers',
    'academics',
    'cbse',
    'committees',
    'infrastructure',
  ],
};

export function roleHasPermission(role: AdminRole, module: PermissionModule): boolean {
  return ROLE_PERMISSIONS[role]?.includes(module) ?? false;
}
