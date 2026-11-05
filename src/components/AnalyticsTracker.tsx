'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { trackEvent } from '@/lib/analytics';

/**
 * Captura visitas de página y clics en enlaces clave (WhatsApp, CV, email)
 * desde un único lugar, sin tener que anotar botón por botón.
 */
export default function AnalyticsTracker() {
  const pathname = usePathname();

  // Visitas: una por navegación (no se ejecuta dentro del panel).
  useEffect(() => {
    if (pathname) trackEvent('page_view', pathname);
  }, [pathname]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const link = target?.closest('a');
      if (!link) return;

      const href = link.getAttribute('href') || '';
      if (!href) return;

      if (/wa\.me|api\.whatsapp\.com|whatsapp\.com/i.test(href)) {
        trackEvent('whatsapp_click');
      } else if (/\.pdf(\?|#|$)/i.test(href) || link.hasAttribute('download')) {
        trackEvent('cv_download');
      } else if (href.startsWith('mailto:')) {
        trackEvent('email_click');
      }
    };

    // Fase de captura: funciona aunque el enlace abra otra pestaña.
    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, []);

  return null;
}
