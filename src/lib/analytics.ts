/**
 * Analítica mínima de eventos clave.
 *
 * No guarda IPs ni datos personales: solo cuenta cuántas veces ocurre cada
 * evento por página y por día. El servidor excluye automáticamente al admin
 * (si hay sesión de NextAuth, el evento se ignora).
 */

export const TRACKED_EVENTS = [
  'page_view',
  'whatsapp_click',
  'cv_download',
  'contact_submit',
  'project_view',
  'email_click',
] as const;

export type TrackedEvent = (typeof TRACKED_EVENTS)[number];

export const ANALYTICS_IGNORE_KEY = 'mp_analytics_ignore';

export function isAnalyticsIgnored(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.localStorage.getItem(ANALYTICS_IGNORE_KEY) === '1') return true;
    if (document.cookie.split('; ').some((c) => c.startsWith(`${ANALYTICS_IGNORE_KEY}=1`))) return true;
  } catch {
    return false;
  }
  return false;
}

export function setAnalyticsIgnored(ignored: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (ignored) {
      window.localStorage.setItem(ANALYTICS_IGNORE_KEY, '1');
      document.cookie = `${ANALYTICS_IGNORE_KEY}=1; path=/; max-age=31536000; SameSite=Lax`;
    } else {
      window.localStorage.removeItem(ANALYTICS_IGNORE_KEY);
      document.cookie = `${ANALYTICS_IGNORE_KEY}=; path=/; max-age=0; SameSite=Lax`;
    }
  } catch {
    // Ignorar errores de almacenamiento en navegadores restrictivos.
  }
}

export function trackEvent(event: TrackedEvent, path?: string): void {
  if (typeof window === 'undefined') return;

  // No rastrear dentro del propio panel ni desde la app Android del dueño ni en dispositivos excluidos.
  if (window.location.pathname.startsWith('/admin')) return;
  if (typeof navigator !== 'undefined' && navigator.userAgent.includes('MPAdminAndroidApp')) return;
  if (isAnalyticsIgnored()) return;

  const payload = JSON.stringify({
    event,
    path: path || window.location.pathname,
  });

  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        '/api/analytics',
        new Blob([payload], { type: 'application/json' })
      );
      return;
    }

    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // La analítica nunca debe romper la experiencia del visitante.
  }
}
