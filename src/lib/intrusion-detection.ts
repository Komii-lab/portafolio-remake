/**
 * Clasificación de intentos de acceso para el registro de intrusiones.
 *
 * Objetivo: separar amenazas reales de ruido (bots, monitores, pings de
 * salud, desarrollos locales) y evitar que eventos irrelevantes consuman
 * filas en Supabase.
 *
 * El módulo es intencionalmente puro y sin dependencias de Node para poder
 * usarse tanto en el API route como en el cliente (panel de admin) y en el
 * middleware (edge).
 */

export type ThreatLevel = 'critical' | 'high' | 'medium' | 'low' | 'ignore';

export interface IntrusionLocation {
  country?: string;
  region?: string;
  city?: string;
  isp?: string;
  org?: string;
  as?: string;
  lat?: number;
  lon?: number;
  threat?: StoredThreat;
}

export interface StoredThreat {
  level: ThreatLevel;
  score: number;
  reasons: string[];
}

export interface IntrusionSignals {
  ip?: string | null;
  userAgent?: string | null;
  path?: string | null;
  /** Nº de intento fallido de login (1, 2, 3...). */
  attempts?: number | null;
  location?: IntrusionLocation | null;
}

export interface ThreatVerdict extends StoredThreat {
  /** true para critical/high/medium; false para low/ignore. */
  isThreat: boolean;
  /** true si no debe guardarse en la base de datos. */
  discard: boolean;
}

const BENIGN_BOT_RE =
  /(googlebot|adsbot-google|mediapartners-google|bingbot|msnbot|slurp|duckduckbot|baiduspider|yandex(bot|images)|sogou|exabot|facebot|facebookexternalhit|meta-externalagent|twitterbot|linkedinbot|pinterestbot|whatsapp|telegrambot|slackbot|discordbot|embedly|quora link preview|applebot|petalbot|ahrefsbot|semrushbot|mj12bot|dotbot|rogerbot|screaming frog|uptimerobot|pingdom|statuscake|betteruptime|site24x7|lighthouse|chrome-lighthouse|pagespeed|gtmetrix|cypress|datadog|newrelic|pingdom)/i;

const ATTACK_TOOL_RE =
  /(sqlmap|nikto|nmap|masscan|zgrab|nuclei|acunetix|nessus|openvas|dirbuster|gobuster|wfuzz|hydra|metasploit|w3af|skipfish|arachni|commix|xsstrike|joomscan|wpscan|fimap|whatweb|zmeu|morfeus)/i;

const AUTOMATION_UA_RE =
  /(curl\/|wget\/|python-requests|python-urllib|aiohttp|httpx|go-http-client|java\/|okhttp|libwww-perl|httpclient|apache-httpclient|axios\/|node-fetch|undici|guzzle|ruby|php\/|perl|scrapy|headlesschrome|phantomjs|selenium|puppeteer|playwright|webdriver)/i;

const HEADLESS_RE = /(headlesschrome|phantomjs|selenium|puppeteer|playwright|webdriver)/i;

const DATACENTER_RE =
  /(amazon|aws|google cloud|google llc|digitalocean|hetzner|ovh|linode|akamai|vultr|alibaba|aliyun|tencent|oracle cloud|microsoft azure|\bazure\b|contabo|scaleway|m247|datacamp|leaseweb|choopa|hostinger|hostwinds|racknerd|colocation|datacenter|data center|serverhub|psychz|quadranet|frantech|buyvm|oracle corporation|cloudflare)/i;

const HONEYPOT_PATH_RE =
  /(\/wp-admin|\/wp-login|\/wp-content|\/xmlrpc\.php|\/phpmyadmin|\/pma\/|\/\.env|\/\.git|\/\.aws|\/config\.json|\/server-status|\/actuator|\/vendor\/|\/shell|\/backup|\/db\.php|\/admin\.php|\/administrator|\/cgi-bin)/i;

const PRIVATE_IP_RE = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^::1$/,
  /^::ffff:127\./,
  /^f[cd][0-9a-f]{2}:/i,
  /^fe80:/i,
];

export function normalizeIp(ip?: string | null): string {
  if (!ip) return '';
  let value = ip.trim();
  // "::ffff:1.2.3.4" → "1.2.3.4"
  if (value.toLowerCase().startsWith('::ffff:')) {
    const v4 = value.slice(7);
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(v4)) value = v4;
  }
  return value;
}

export function isPrivateIp(ip?: string | null): boolean {
  const value = normalizeIp(ip);
  if (!value) return true;
  return PRIVATE_IP_RE.some((re) => re.test(value));
}

export function isBenignBot(userAgent?: string | null): boolean {
  return !!userAgent && BENIGN_BOT_RE.test(userAgent);
}

export function isAttackTool(userAgent?: string | null): boolean {
  return !!userAgent && ATTACK_TOOL_RE.test(userAgent);
}

/** Cliente automatizado/headless: no debe contar como visita real. */
export function isAutomatedClient(userAgent?: string | null): boolean {
  return !!userAgent && (AUTOMATION_UA_RE.test(userAgent) || HEADLESS_RE.test(userAgent));
}

export function isHoneypotPath(path?: string | null): boolean {
  return !!path && HONEYPOT_PATH_RE.test(path);
}

export function looksLikeBrowser(userAgent?: string | null): boolean {
  if (!userAgent) return false;
  return /mozilla\/|opera\/|edg\//i.test(userAgent);
}

export function isDatacenter(location?: IntrusionLocation | null): boolean {
  if (!location) return false;
  const haystack = [location.org, location.isp, location.as].filter(Boolean).join(' ');
  return DATACENTER_RE.test(haystack);
}

/**
 * Clasifica un evento. `discard` indica que no vale la pena guardarlo.
 */
export function classifyIntrusion(signals: IntrusionSignals): ThreatVerdict {
  const ip = normalizeIp(signals.ip);
  const ua = signals.userAgent || '';
  const path = signals.path || '/admin';
  const attempts = Math.max(0, Number(signals.attempts) || 0);
  const reasons: string[] = [];

  // Solo el panel de administración es zona protegida. Cualquier otra ruta
  // (la web pública, "/", "/login", etc.) no es una intrusión.
  if (!path.startsWith('/admin')) {
    return {
      level: 'ignore',
      score: 0,
      reasons: ['Ruta fuera del panel (tráfico normal del sitio)'],
      isThreat: false,
      discard: true,
    };
  }

  // Ruido evidente: tráfico local (dev, Cypress, health checks internos).
  if (isPrivateIp(ip)) {
    return {
      level: 'ignore',
      score: 0,
      reasons: ['IP local o privada'],
      isThreat: false,
      discard: true,
    };
  }

  // Bots legítimos declarados (Google, Bing, monitores, tests).
  if (isBenignBot(ua)) {
    return {
      level: 'ignore',
      score: 0,
      reasons: ['Bot/monitor declarado'],
      isThreat: false,
      discard: true,
    };
  }

  let score = 0;

  if (isAttackTool(ua)) {
    score += 80;
    reasons.push('User-Agent de herramienta de escaneo/ataque');
  } else if (HEADLESS_RE.test(ua)) {
    score += 40;
    reasons.push('Navegador headless automatizado');
  } else if (AUTOMATION_UA_RE.test(ua)) {
    score += 35;
    reasons.push('Cliente HTTP automatizado (no navegador)');
  } else if (!looksLikeBrowser(ua)) {
    score += 25;
    reasons.push('User-Agent desconocido o vacío');
  }

  if (isHoneypotPath(path)) {
    score += 50;
    reasons.push('Ruta típica de escaneo (honeypot)');
  }

  if (path.includes('failed')) {
    score += 20;
    reasons.push('Intento de login fallido');
  }

  if (attempts >= 5) {
    score += 35;
    reasons.push(`${attempts} intentos fallidos`);
  } else if (attempts >= 3) {
    score += 25;
    reasons.push(`${attempts} intentos fallidos`);
  } else if (attempts >= 2) {
    score += 10;
    reasons.push(`${attempts} intentos fallidos`);
  }

  const datacenter = isDatacenter(signals.location);
  if (datacenter) {
    score += 30;
    reasons.push('IP de datacenter/nube');
    if (looksLikeBrowser(ua)) {
      score += 15;
      reasons.push('Navegador declarado desde datacenter (UA posiblemente falsificado)');
    }
  }

  // Acceso al panel protegido sin sesión, desde un navegador "normal".
  const isAdminPath = path.startsWith('/admin') && !path.startsWith('/admin/login');
  if (isAdminPath && looksLikeBrowser(ua)) {
    score += 10;
    reasons.push('Acceso no autorizado al panel');
  }

  let level: ThreatLevel;
  if (score >= 75) level = 'critical';
  else if (score >= 45) level = 'high';
  else if (score >= 20) level = 'medium';
  else level = 'low';

  return {
    level,
    score: Math.min(score, 100),
    reasons: reasons.length ? reasons : ['Acceso no autorizado sin señales adicionales'],
    isThreat: level === 'critical' || level === 'high' || level === 'medium',
    discard: false,
  };
}

export const LEVEL_LABEL: Record<ThreatLevel, string> = {
  critical: 'Crítica',
  high: 'Alta',
  medium: 'Media',
  low: 'Baja',
  ignore: 'Ruido',
};

export const LEVEL_STYLE: Record<ThreatLevel, string> = {
  critical: 'bg-red-500/20 text-red-400 border-red-500/40',
  high: 'bg-orange-500/20 text-orange-400 border-orange-500/40',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40',
  low: 'bg-sky-500/20 text-sky-400 border-sky-500/40',
  ignore: 'bg-gray-500/20 text-gray-400 border-gray-500/40',
};
