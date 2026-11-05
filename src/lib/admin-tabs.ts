export const ADMIN_TABS = [
  'dashboard',
  'activity',
  'projects',
  'pages',
  'contacts',
  'skills',
  'hero',
  'experience',
  'companies',
  'testimonials',
  'cv',
  'intrusiones',
  'theme',
  'apk',
] as const;

export type AdminTab = (typeof ADMIN_TABS)[number];

export function tabUrl(tab: AdminTab): string {
  return `/admin/${tab}`;
}
