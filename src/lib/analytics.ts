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

export function trackEvent(event: TrackedEvent, path?: string): void {
  if (typeof window === 'undefined') return;

  // No rastrear dentro del propio panel.
  if (window.location.pathname.startsWith('/admin')) return;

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
