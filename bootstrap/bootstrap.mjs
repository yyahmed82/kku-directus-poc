#!/usr/bin/env node
// KKU Portal — Directus bootstrap.
// Waits for Directus, logs in as admin, then creates the schema (collections,
// fields, relations), grants public read access, and loads demo content.
//
// Usage:
//   DIRECTUS_URL=http://localhost:8055 \
//   ADMIN_EMAIL=admin@kku.edu.sa ADMIN_PASSWORD=ChangeMe123! \
//   node bootstrap.mjs
//
// Idempotent-ish: existing collections are skipped so it is safe to re-run.

import { collections, publicReadCollections } from './schema.mjs';
import { seed } from './seed.mjs';

const URL = (process.env.DIRECTUS_URL || 'http://localhost:8055').replace(/\/$/, '');
const EMAIL = process.env.ADMIN_EMAIL || 'admin@kku.edu.sa';
const PASSWORD = process.env.ADMIN_PASSWORD || 'ChangeMe123!';

let token = '';

async function http(method, path, body) {
  const res = await fetch(`${URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try { json = text ? JSON.parse(text) : {}; } catch { json = { raw: text }; }
  if (!res.ok) {
    const msg = json?.errors?.[0]?.message || res.statusText;
    const err = new Error(`${method} ${path} -> ${res.status}: ${msg}`);
    err.status = res.status;
    err.body = json;
    throw err;
  }
  return json;
}

const log = (...a) => console.log('•', ...a);
const warn = (...a) => console.warn('!', ...a);

async function waitForDirectus(retries = 60) {
  for (let i = 0; i < retries; i++) {
    try {
      const r = await fetch(`${URL}/server/health`);
      if (r.ok) { log('Directus is up'); return; }
    } catch { /* not ready yet */ }
    if (i === 0) log(`Waiting for Directus at ${URL} ...`);
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error(`Directus did not become healthy at ${URL}`);
}

async function login() {
  const r = await http('POST', '/auth/login', { email: EMAIL, password: PASSWORD });
  token = r.data.access_token;
  log(`Logged in as ${EMAIL}`);
}

async function existingCollections() {
  const r = await http('GET', '/collections');
  return new Set(r.data.map((c) => c.collection));
}

async function createCollection(spec) {
  const fields = spec.fields.map(({ _relation, ...f }) => f);
  await http('POST', '/collections', {
    collection: spec.collection,
    meta: { ...spec.meta },
    schema: {},
    fields,
  });
  log(`Created collection: ${spec.collection}`);
}

async function createRelation(collection, fieldSpec) {
  const { field } = fieldSpec;
  const related = fieldSpec._relation.related_collection;
  await http('POST', '/relations', {
    collection,
    field,
    related_collection: related,
    meta: { many_collection: collection, many_field: field, one_collection: related },
    schema: related === 'directus_files' ? {} : { on_delete: 'SET NULL' },
  });
  log(`  relation: ${collection}.${field} -> ${related}`);
}

async function applySchema() {
  const existing = await existingCollections();

  // 1) create collections (with their scalar fields) first
  for (const spec of collections) {
    if (existing.has(spec.collection)) { warn(`skip existing collection: ${spec.collection}`); continue; }
    await createCollection(spec);
  }

  // 2) create relations afterwards (targets now exist, incl. self-relations)
  for (const spec of collections) {
    const relationFields = spec.fields.filter((f) => f._relation);
    for (const f of relationFields) {
      try {
        await createRelation(spec.collection, f);
      } catch (e) {
        warn(`relation ${spec.collection}.${f.field} failed: ${e.message}`);
      }
    }
  }
}

// Public read access — model differs across Directus versions, so this is
// best-effort and never blocks the rest of the bootstrap.
async function grantPublicRead() {
  try {
    const policies = await http('GET', '/policies?limit=-1&fields=id,name,admin_access,app_access');
    const publicPolicy =
      policies.data.find((p) => (p.name || '').toLowerCase().includes('public')) ||
      policies.data.find((p) => !p.admin_access && !p.app_access);
    if (!publicPolicy) { warn('No public policy found; set public permissions in the UI.'); return; }

    for (const collection of publicReadCollections) {
      try {
        await http('POST', '/permissions', {
          policy: publicPolicy.id,
          collection,
          action: 'read',
          permissions: { status: { _eq: 'published' } },
          fields: ['*'],
        });
      } catch (e) {
        warn(`public read for ${collection} failed: ${e.message}`);
      }
    }
    log('Granted public read (published items) on content collections');
  } catch (e) {
    warn(`Public permission setup skipped: ${e.message}`);
  }
}

async function loadSeed() {
  // Skip if colleges already has data (avoid duplicate seed on re-run)
  const r = await http('GET', '/items/colleges?limit=1');
  if (r.data?.length) { warn('Seed skipped: content already exists'); return; }

  const api = {
    create: async (collection, payload) => {
      const res = await http('POST', `/items/${collection}`, payload);
      return res.data;
    },
  };
  await seed(api);
  log('Seed content loaded');
}

async function main() {
  console.log('=== KKU Portal — Directus bootstrap ===');
  await waitForDirectus();
  await login();
  await applySchema();
  await grantPublicRead();
  await loadSeed();
  console.log('\n✅ Done. Open the Studio at', URL, 'and explore your collections.');
}

main().catch((e) => {
  console.error('\n✖ Bootstrap failed:', e.message);
  if (e.body) console.error(JSON.stringify(e.body, null, 2));
  process.exit(1);
});
