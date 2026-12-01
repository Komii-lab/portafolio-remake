#!/usr/bin/env node
// ============================================================================
// scripts/check-supabase.mjs
//
// Diagnóstico rápido de la conexión con Supabase.
// Uso:
//   node scripts/check-supabase.mjs
//
// Lee .env.local (o .env) y comprueba:
//   1. Que las variables obligatorias existan.
//   2. Que el host de NEXT_PUBLIC_SUPABASE_URL resuelva por DNS.
//   3. Que la anon/publishable key pueda leer las tablas públicas.
//   4. Que la service_role/secret key pueda leer las tablas privadas.
//   5. Qué tablas del portafolio faltan.
// ============================================================================

import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');

function loadEnv() {
  for (const file of ['.env.local', '.env']) {
    const path = resolve(ROOT, file);
    if (!existsSync(path)) continue;
    const text = readFileSync(path, 'utf8');
    for (const line of text.split('\n')) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!match) continue;
      const [, key, raw] = match;
      const value = raw.replace(/^['"]|['"]$/g, '').trim();
      if (!process.env[key]) process.env[key] = value;
    }
  }
}

loadEnv();

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const service =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const PUBLIC_TABLES = [
  'portfolio_project',
  'portfolio_projectimage',
  'portfolio_skill',
  'portfolio_heroimage',
  'portfolio_timeline',
  'portfolio_cv',
  'portfolio_theme_settings',
  'portfolio_testimonial',
];

const PRIVATE_TABLES = [
  'portfolio_contact',
  'portfolio_company',
  'site_events',
  'site_notifications',
  'admin_intrusion_log',
];

let failures = 0;
const ok = (msg) => console.log(`  \x1b[32m✔\x1b[0m ${msg}`);
const bad = (msg) => {
  failures += 1;
  console.log(`  \x1b[31m✘\x1b[0m ${msg}`);
};
const warn = (msg) => console.log(`  \x1b[33m!\x1b[0m ${msg}`);

function section(title) {
  console.log(`\n\x1b[1m${title}\x1b[0m`);
}

async function head(table, key) {
  const res = await fetch(`${url}/rest/v1/${table}?select=id&limit=1`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  let body = null;
  try {
    body = await res.json();
  } catch {
    /* ignore */
  }
  return { status: res.status, body };
}

async function main() {
  section('1. Variables de entorno');

  if (!url) bad('Falta NEXT_PUBLIC_SUPABASE_URL');
  else ok(`NEXT_PUBLIC_SUPABASE_URL = ${url}`);

  if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    bad('Falta NEXT_PUBLIC_SUPABASE_ANON_KEY');
  } else if (anon.startsWith('sb_publishable_')) {
    ok('anon key usa el formato nuevo (sb_publishable_…), correcto.');
  } else if (anon.startsWith('eyJ')) {
    warn(
      'anon key es una JWT "legacy". Supabase desactiva estas claves; si la usas, ' +
        'revisa Dashboard > Settings > API Keys.'
    );
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    bad('Falta SUPABASE_SERVICE_ROLE_KEY (la necesitan todas las API routes).');
  } else if (service.startsWith('sb_secret_')) {
    ok('service key usa el formato nuevo (sb_secret_…), correcto.');
  } else if (service.startsWith('eyJ')) {
    warn('service key es una JWT "legacy". Revisa Dashboard > Settings > API Keys.');
  }

  if (!process.env.AUTH_SECRET) {
    bad('Falta AUTH_SECRET (NextAuth devuelve 500 en /api/auth/session sin él).');
  } else {
    ok('AUTH_SECRET configurado.');
  }

  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    bad('Faltan ADMIN_EMAIL y/o ADMIN_PASSWORD (login del panel).');
  } else {
    ok('Credenciales del panel configuradas.');
  }

  if (!url || failures > 0) {
    section('Resultado');
    console.log('  Corrige las variables marcadas y vuelve a ejecutar.\n');
    process.exit(1);
  }

  section('2. Resolución DNS');
  const host = new URL(url).host;
  try {
    const dns = await import('node:dns/promises');
    const addresses = await dns.lookup(host);
    ok(`${host} → ${addresses.address}`);
  } catch {
    bad(`${host} no resuelve. El proyecto de Supabase no existe o fue borrado.`);
    section('Resultado');
    console.log('  Cambia NEXT_PUBLIC_SUPABASE_URL por la URL de un proyecto existente.\n');
    process.exit(1);
  }

  section('3. Lectura con la anon / publishable key');
  for (const table of PUBLIC_TABLES) {
    const { status, body } = await head(table, anon);
    if (status === 200) ok(`${table} (lectura pública OK)`);
    else if (status === 404) bad(`${table} no existe en la BD`);
    else if (status === 401) bad(`${table}: clave inválida o deshabilitada (401)`);
    else bad(`${table}: HTTP ${status} ${body?.message || ''}`);
  }

  section('4. Lectura con service_role / secret key');
  for (const table of PRIVATE_TABLES) {
    const { status, body } = await head(table, service);
    if (status === 200) ok(`${table} (servidor OK)`);
    else if (status === 404) bad(`${table} no existe en la BD`);
    else if (status === 401) bad(`${table}: clave inválida o deshabilitada (401)`);
    else bad(`${table}: HTTP ${status} ${body?.message || ''}`);
  }

  section('Resultado');
  if (failures === 0) {
    console.log('  \x1b[32mTodo correcto.\x1b[0m La web debería leer la BD.\n');
  } else {
    console.log(`  ${failures} problema(s). Revisa los puntos marcados en rojo.\n`);
    console.log('  Si faltan tablas: ejecuta sql/schema-complete.sql en Supabase.\n');
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('\nError inesperado:', error.message);
  process.exit(1);
});
