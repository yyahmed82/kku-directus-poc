# Directus features tour (for a university portal)

This is a practical map of the Directus capabilities worth exploring for the KKU
portal, with a translation column for anyone coming from Drupal.

## Directus in one paragraph

Directus wraps any SQL database in a real-time REST + GraphQL API and a polished
admin app ("Studio"). You design your tables as **collections**; Directus reflects
them and generates the API, an admin UI, roles, and a flow engine on top. Unlike a
traditional CMS, Directus does not own your schema or your frontend — the database
stays plain SQL you could query directly, and the frontend is whatever you build.

## Concept mapping: Drupal → Directus

| Drupal concept                | Directus equivalent                              |
|-------------------------------|--------------------------------------------------|
| Content type                  | Collection                                       |
| Field (via Field UI)          | Field (with an "interface" + "display")          |
| Node                          | Item (a row in a collection)                     |
| Entity reference              | Relation (M2O / O2M / M2M / M2A)                 |
| Taxonomy / vocabulary         | A collection used as a lookup + relation         |
| Views                         | API query params (filter/sort/fields) + Insights |
| Blocks / regions / theming    | None — you build the frontend yourself           |
| Roles & permissions           | Roles → Access Policies → Permissions            |
| Modules / contrib             | Extensions (hooks, endpoints, interfaces, ops)   |
| Rules / ECA                   | Flows (visual automation)                        |
| Translations (i18n)           | Translations (per-field, via a translations O2M) |
| Media library                 | File Library (with transforms + storage adapters)|
| Hook system / preprocess      | Hooks + Flows (event-driven)                     |

The biggest mental shift: Directus is **API-first / headless**. Drupal can do
headless too, but Directus is headless by default and has no theming layer. That
makes it a strong fit when the portal frontend is a modern JS app or several apps
(web, mobile, kiosks) sharing one backend.

## Features to explore in this POC

### 1. Data Studio & collections
The admin app auto-generates CRUD screens for every collection in `schema.mjs`.
Browse `colleges`, drill into a college's `departments`, and note that related
items are editable inline. No code needed to get a working back office.

### 2. Relational modeling
The seed builds a real hierarchy: College → Department → Program, plus Faculty
linked to both, and self-referencing nestable Pages. Directus supports
many-to-one, one-to-many, many-to-many, and many-to-any (polymorphic) relations.

### 3. Instant REST & GraphQL APIs
Every collection is queryable immediately with deep relational fetching,
filtering, sorting, aggregation, and field selection — see the curl examples in
the README. This is the portal's content API.

### 4. Roles, policies & permissions
Directus 11 separates **roles** (who someone is) from **access policies** (what a
set of permissions allows). The bootstrap grants the Public policy read access to
*published* content only. For a university you'd typically add: Content Editors
(per college), Reviewers/Publishers (editorial workflow), and read-only API tokens
for the public site.

### 5. Status workflow
Each content collection has a `status` field (draft / published / archived). The
public API only returns `published` items — a simple editorial gate. Directus also
supports content versioning and revisions out of the box.

### 6. Localization (Arabic / English)
This POC stores English and Arabic name fields side by side for simplicity. For a
production portal, Directus has a first-class **Translations** interface: a
language collection plus a per-item translations table, so each field can be
translated and the API can return content in the requested locale.

### 7. File library & assets
Faculty photos, college logos, and news images use file fields linked to the
Directus file library, which provides on-the-fly image transforms (resize/crop)
and pluggable storage (local, S3, GCS, Azure).

### 8. Flows (automation)
Directus Flows are a visual, event-driven automation engine — the analog of
Drupal's Rules/ECA. University use cases: notify a dean when news is submitted for
review, auto-generate slugs, push published events to a calendar feed, or sync
program data to an external system.

### 9. Insights (dashboards)
Build no-code dashboards (counts, charts, lists) over your collections — e.g.
programs per college, news published per month — without touching the frontend.

### 10. Extensibility
When the built-ins aren't enough, drop a custom extension in `/extensions`:
custom API endpoints, event hooks, UI interfaces, display formatters, or Flow
operations. This is how you'd add portal-specific logic.

## Why Directus for KKU (trade-offs)

**Strengths**
- API-first: one backend serves the website, mobile apps, and internal tools.
- Your data stays in plain PostgreSQL — portable, queryable, no lock-in to a CMS schema.
- Fast to model and stand up; non-developers can manage content in the Studio.
- Clean separation of content and presentation; frontend team picks any framework.

**Things to weigh**
- No built-in theming/page-rendering — you must build (and host) the frontend.
- Smaller contrib ecosystem than Drupal's modules; more custom build work for
  niche needs.
- Editorial workflow and complex permissions are capable but need deliberate setup.

For a portal where the frontend is a modern JS application and content is highly
structured (programs, faculty, news), Directus offers a faster path to a clean,
maintainable backend than a traditional coupled CMS.
