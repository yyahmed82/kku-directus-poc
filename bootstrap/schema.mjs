// KKU Portal — Directus schema definition (collections, fields, relations).
// Consumed by bootstrap.mjs. Keeping the model declarative makes it easy to
// review in a PR and re-apply on a fresh database.

// ---- small field builders -------------------------------------------------
const pk = () => ({
  field: 'id',
  type: 'integer',
  meta: { hidden: true, interface: 'input', readonly: true },
  schema: { is_primary_key: true, has_auto_increment: true },
});

const input = (field, { required = false, note = '' } = {}) => ({
  field,
  type: 'string',
  meta: { interface: 'input', width: 'half', required, note },
  schema: { is_nullable: !required },
});

const text = (field, { rich = false, note = '' } = {}) => ({
  field,
  type: 'text',
  meta: {
    interface: rich ? 'input-rich-text-html' : 'input-multiline',
    width: 'full',
    note,
  },
  schema: {},
});

const integer = (field, { note = '' } = {}) => ({
  field,
  type: 'integer',
  meta: { interface: 'input', width: 'half', note },
  schema: {},
});

const datetime = (field, { note = '' } = {}) => ({
  field,
  type: 'timestamp',
  meta: { interface: 'datetime', width: 'half', note },
  schema: {},
});

const dropdown = (field, choices, { defaultValue = null } = {}) => ({
  field,
  type: 'string',
  meta: {
    interface: 'select-dropdown',
    width: 'half',
    options: { choices: choices.map((c) => ({ text: c, value: c.toLowerCase().replace(/\s+/g, '_') })) },
  },
  schema: { default_value: defaultValue },
});

const status = () => ({
  field: 'status',
  type: 'string',
  meta: {
    interface: 'select-dropdown',
    width: 'half',
    display: 'labels',
    options: {
      choices: [
        { text: 'Published', value: 'published' },
        { text: 'Draft', value: 'draft' },
        { text: 'Archived', value: 'archived' },
      ],
    },
  },
  schema: { default_value: 'draft' },
});

// M2O relation field (the actual FK + relation is created by bootstrap)
const m2o = (field, related, { note = '' } = {}) => ({
  field,
  type: 'integer',
  meta: { interface: 'select-dropdown-m2o', special: ['m2o'], width: 'half', note },
  schema: {},
  _relation: { related_collection: related },
});

const file = (field, { image = true } = {}) => ({
  field,
  type: 'uuid',
  meta: { interface: image ? 'file-image' : 'file', special: ['file'], width: 'half' },
  schema: {},
  _relation: { related_collection: 'directus_files' },
});

// ---- collections ----------------------------------------------------------
export const collections = [
  {
    collection: 'colleges',
    meta: { icon: 'account_balance', note: 'Academic colleges of the university', sort_field: 'sort' },
    fields: [
      pk(),
      input('name', { required: true, note: 'English name' }),
      input('name_ar', { note: 'Arabic name (الاسم بالعربية)' }),
      input('slug', { note: 'URL-friendly identifier' }),
      input('dean', { note: 'Dean full name' }),
      file('logo'),
      text('description', { rich: true }),
      integer('sort'),
      status(),
    ],
  },
  {
    collection: 'departments',
    meta: { icon: 'school', note: 'Departments belonging to a college' },
    fields: [
      pk(),
      input('name', { required: true }),
      input('name_ar'),
      input('slug'),
      input('head', { note: 'Department head' }),
      m2o('college', 'colleges'),
      text('description', { rich: true }),
      status(),
    ],
  },
  {
    collection: 'programs',
    meta: { icon: 'workspace_premium', note: 'Degree programs offered by departments' },
    fields: [
      pk(),
      input('name', { required: true }),
      input('name_ar'),
      input('slug'),
      m2o('department', 'departments'),
      dropdown('degree_level', ['Bachelor', 'Master', 'PhD', 'Diploma'], { defaultValue: 'bachelor' }),
      integer('duration_years'),
      input('tuition', { note: 'Tuition / fees note' }),
      text('description', { rich: true }),
      status(),
    ],
  },
  {
    collection: 'faculty',
    meta: { icon: 'badge', note: 'Faculty and staff members' },
    fields: [
      pk(),
      input('first_name', { required: true }),
      input('last_name', { required: true }),
      input('title', { note: 'e.g. Professor, Lecturer' }),
      input('email'),
      input('phone'),
      m2o('college', 'colleges'),
      m2o('department', 'departments'),
      file('photo'),
      text('bio', { rich: true }),
      status(),
    ],
  },
  {
    collection: 'news',
    meta: { icon: 'newspaper', note: 'News articles and announcements' },
    fields: [
      pk(),
      input('title', { required: true }),
      input('title_ar'),
      input('slug'),
      dropdown('category', ['Announcement', 'Academic', 'Research', 'Events', 'Student Life']),
      input('author'),
      datetime('published_date'),
      file('featured_image'),
      text('excerpt'),
      text('body', { rich: true }),
      status(),
    ],
  },
  {
    collection: 'events',
    meta: { icon: 'event', note: 'Campus events and activities' },
    fields: [
      pk(),
      input('title', { required: true }),
      input('location'),
      datetime('start_date'),
      datetime('end_date'),
      m2o('college', 'colleges'),
      text('description', { rich: true }),
      status(),
    ],
  },
  {
    collection: 'pages',
    meta: { icon: 'description', note: 'Static portal pages (about, admissions, contact...)', sort_field: 'sort' },
    fields: [
      pk(),
      input('title', { required: true }),
      input('slug'),
      m2o('parent', 'pages', { note: 'Parent page for nesting' }),
      integer('sort'),
      text('content', { rich: true }),
      status(),
    ],
  },
];

// Content collections that should be publicly readable (published items only)
export const publicReadCollections = [
  'colleges',
  'departments',
  'programs',
  'faculty',
  'news',
  'events',
  'pages',
];
