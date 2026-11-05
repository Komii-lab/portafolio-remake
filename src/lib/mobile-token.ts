import crypto from 'crypto';

/**
 * Genera o valida el token de sincronización móvil para la app Android MP Admin.
 */
export function getSystemMobileToken(): string {
  const secret = process.env.ADMIN_PASSWORD || process.env.AUTH_SECRET || 'mp_admin_secret_key_2026';
  const hash = crypto.createHmac('sha256', secret).update('mp-admin-mobile-app').digest('hex');
  return `mp_adm_${hash.substring(0, 32)}`;
}

export function validateMobileToken(token?: string | null): boolean {
  if (!token) return false;
  const clean = token.replace('Bearer ', '').trim();
  const valid = getSystemMobileToken();
  return clean === valid;
}
