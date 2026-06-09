# KKU University Portal — Directus POC

A proof-of-concept content backend for a King Khalid University (KKU) portal, built on
[Directus](https://directus.io) — an open-source headless CMS and data platform.
Think of it as a Drupal alternative where the database stays plain SQL and every
collection is instantly available as a REST and GraphQL API.

This repo gives you a one-command stack plus a script that builds a realistic
university data model (colleges, departments, programs, faculty, news, events,
pages) and fills it with demo content.

## What's inside

```
.
├── docker-compose.yml      # Directus 11 + PostgreSQL 16 + Redis
├── .env.example            # copy to .env and set secrets
├── bootstrap/              # schema + demo data, applied over the Directus API
│   ├── bootstrap.mjs       # orchestration (login, create schema, seed)
│   ├── schema.mjs          # declarative collections / fields / relations
│   └── seed.mjs            # demo content
├── docs/
│   └── FEATURES.md         # Directus features tour + Drupal comparison
└── extensions/             # drop custom Directus extensions here
```

## Quick start

Requirements: Docker + Docker Compose, and Node 18+ (for the bootstrap script).

```bash
# 1. Configure environment
cp .env.example .env
# generate strong secrets:
node -e "console.log('KEY=' + crypto.randomUUID())" >> .env
node -e "console.log('SECRET=' + require('crypto').randomBytes(32).toString('hex'))" >> .env
# (then remove the placeholder KEY/SECRET lines from .env)

# 2. Launch the stack
docker compose up -d

# 3. Build the KKU schema + demo content
cd bootstrap
DIRECTUS_URL=http://localhost:8055 \
ADMIN_EMAIL=admin@kku.edu.sa ADMIN_PASSWORD=ChangeMe123! \
npm run bootstrap
```

Then open the Directus Studio at **http://localhost:8055** and log in with the
admin credentials from your `.env`.

The bootstrap waits for Directus to be healthy, so you can run step 3 immediately
after step 2.

## The data model

| Collection    | Purpose                                  | Key relations                        |
|---------------|------------------------------------------|--------------------------------------|
| `colleges`    | Academic colleges                        | —                                    |
| `departments` | Departments within a college             | → `colleges`                         |
| `programs`    | Degree programs                          | → `departments`                      |
| `faculty`     | Faculty & staff                          | → `colleges`, → `departments`        |
| `news`        | News & announcements                     | —                                    |
| `events`      | Campus events                            | → `colleges`                         |
| `pages`       | Static portal pages (nestable)           | → `pages` (self, parent)             |

Every collection has English + Arabic name fields where relevant, a `status`
workflow (draft / published / archived), and rich-text bodies. Published items
are exposed to the public read API.

## Using the API

Once seeded, the content is immediately available:

```bash
# REST — list published colleges with their departments
curl "http://localhost:8055/items/colleges?fields=*,departments.*&filter[status][_eq]=published"

# REST — latest news
curl "http://localhost:8055/items/news?sort=-published_date&limit=5"

# GraphQL endpoint
curl -X POST http://localhost:8055/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ news(limit:3){ id title published_date } }"}'
```

A frontend (Next.js, Nuxt, plain React, mobile app...) consumes these endpoints —
Directus stays purely the backend, unlike Drupal's coupled theming layer.

## Resetting

```bash
docker compose down -v   # removes containers AND the database volume
docker compose up -d
# re-run the bootstrap to rebuild from scratch
```

## Notes & next steps

- Public read permissions are applied best-effort by the bootstrap. If your
  Directus version models permissions differently, set them in
  **Settings → Access Policies → Public**.
- For production: pin the exact image tag (e.g. `directus/directus:11.x.y`),
  move secrets to a secret manager, put Directus behind HTTPS, and configure
  object storage for uploads.
- See [`docs/FEATURES.md`](docs/FEATURES.md) for a guided tour of Directus
  features relevant to a university portal and how they map to Drupal concepts.

---

*POC for evaluation purposes. KKU branding and names are illustrative.*
