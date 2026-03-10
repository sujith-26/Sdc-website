/**
 * Phase 8 — Comprehensive API Testing Script
 *
 * Tests every endpoint:  auth, events, registrations, team, gallery, blog, resources, contact
 *
 * Run:  node tests/api-test.js
 */

const BASE = 'http://localhost:5000/api';
let TOKEN = '';
let createdIds = {};
let pass = 0;
let fail = 0;
const failures = [];

async function req(method, path, body, opts = {}) {
  const url = `${BASE}${path}`;
  const headers = {};
  if (opts.auth) headers['Authorization'] = `Bearer ${TOKEN}`;
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';

  const init = { method, headers };
  if (body) {
    init.body = body instanceof FormData ? body : JSON.stringify(body);
  }

  const res = await fetch(url, init);
  const contentType = res.headers.get('content-type') || '';
  let data;
  if (contentType.includes('json')) {
    data = await res.json();
  } else {
    data = await res.text();
  }
  return { status: res.status, data };
}

function assert(testName, condition, detail = '') {
  if (condition) {
    pass++;
    console.log(`  ✅ ${testName}`);
  } else {
    fail++;
    failures.push(`${testName}: ${detail}`);
    console.log(`  ❌ ${testName} — ${detail}`);
  }
}

// ─── AUTH ──────────────────────────────────────────────
async function testAuth() {
  console.log('\n🔑 AUTH');

  // Login with invalid credentials
  let r = await req('POST', '/auth/login', { email: 'wrong@test.com', password: 'wrong' });
  assert('Login invalid creds returns 401', r.status === 401);

  // Login missing fields
  r = await req('POST', '/auth/login', { email: '', password: '' });
  assert('Login empty fields returns 400', r.status === 400);

  // Login with valid credentials
  r = await req('POST', '/auth/login', { email: 'admin@sdc.com', password: 'admin123' });
  assert('Login success returns 200', r.status === 200);
  assert('Login returns token', !!r.data?.data?.token);
  if (r.data?.data?.token) TOKEN = r.data.data.token;

  // Get me
  r = await req('GET', '/auth/me', null, { auth: true });
  assert('GET /auth/me returns 200', r.status === 200);
  assert('GET /auth/me has user data', !!r.data?.data?.email);

  // Get me without token
  r = await req('GET', '/auth/me');
  assert('GET /auth/me without token returns 401', r.status === 401);
}

// ─── EVENTS ────────────────────────────────────────────
async function testEvents() {
  console.log('\n📅 EVENTS');

  // Create event (without auth → 401)
  let r = await req('POST', '/events', { title: 'Test' });
  assert('Create event without auth returns 401', r.status === 401);

  // Create event (with auth)
  r = await req('POST', '/events', {
    title: 'Test Event',
    description: 'Test event description for API testing',
    date: '2026-04-15',
    time: '10:00 AM',
    venue: 'Room 101',
    category: 'workshop',
    isActive: true,
    registrationOpen: true,
  }, { auth: true });
  assert('Create event returns 201', r.status === 201);
  assert('Create event has data', !!r.data?.data?._id);
  if (r.data?.data?._id) createdIds.event = r.data.data._id;

  // Get all events
  r = await req('GET', '/events');
  assert('GET /events returns 200', r.status === 200);
  assert('GET /events has data array', Array.isArray(r.data?.data));

  // Get single event
  if (createdIds.event) {
    r = await req('GET', `/events/${createdIds.event}`);
    assert('GET /events/:id returns 200', r.status === 200);
    assert('GET /events/:id has correct title', r.data?.data?.title === 'Test Event');
  }

  // Get non-existent event
  r = await req('GET', '/events/000000000000000000000000');
  assert('GET non-existent event returns 404', r.status === 404);

  // Update event
  if (createdIds.event) {
    r = await req('PUT', `/events/${createdIds.event}`, { title: 'Updated Event' }, { auth: true });
    assert('Update event returns 200', r.status === 200);
    assert('Update event reflects change', r.data?.data?.title === 'Updated Event');
  }

  // Create with missing required field
  r = await req('POST', '/events', { title: 'No Desc' }, { auth: true });
  assert('Create event missing fields returns 400', r.status === 400);
}

// ─── REGISTRATIONS ──────────────────────────────────────
async function testRegistrations() {
  console.log('\n📋 REGISTRATIONS');

  // Register for event
  let r;
  if (createdIds.event) {
    r = await req('POST', '/registrations', {
      event: createdIds.event,
      studentName: 'Test Student',
      email: 'student@test.com',
      phone: '9876543210',
      department: 'CSE',
      year: '2',
    });
    assert('Register for event returns 201', r.status === 201);
    if (r.data?.data?._id) createdIds.registration = r.data.data._id;

    // Duplicate registration
    r = await req('POST', '/registrations', {
      event: createdIds.event,
      studentName: 'Test Student',
      email: 'student@test.com',
      phone: '9876543210',
      department: 'CSE',
      year: '2',
    });
    assert('Duplicate registration returns 400', r.status === 400);
  }

  // Register with missing fields
  r = await req('POST', '/registrations', { event: '000000000000000000000000' });
  assert('Register missing fields returns 400', r.status === 400);

  // Get all registrations (admin)
  r = await req('GET', '/registrations', null, { auth: true });
  assert('GET /registrations (admin) returns 200', r.status === 200);
  assert('GET /registrations has data', Array.isArray(r.data?.data));

  // Get registrations without auth
  r = await req('GET', '/registrations');
  assert('GET /registrations without auth returns 401', r.status === 401);

  // Get counts (public)
  r = await req('GET', '/registrations/counts');
  assert('GET /registrations/counts returns 200', r.status === 200);
  assert('Counts returns data object', typeof r.data?.data === 'object');

  // Event-specific registrations
  if (createdIds.event) {
    r = await req('GET', `/registrations/event/${createdIds.event}`, null, { auth: true });
    assert('GET /registrations/event/:id returns 200', r.status === 200);
  }

  // CSV export
  r = await req('GET', '/registrations/export', null, { auth: true });
  assert('CSV export returns 200', r.status === 200);
  assert('CSV export is text', typeof r.data === 'string');
}

// ─── TEAM ──────────────────────────────────────────────
async function testTeam() {
  console.log('\n👥 TEAM');

  // Create member
  let r = await req('POST', '/team', {
    name: 'Test Member',
    role: 'Member',
    department: 'CSE',
    year: '3',
  }, { auth: true });
  assert('Create team member returns 201', r.status === 201);
  if (r.data?.data?._id) createdIds.team = r.data.data._id;

  // Get all
  r = await req('GET', '/team');
  assert('GET /team returns 200', r.status === 200);
  assert('GET /team has array', Array.isArray(r.data?.data));

  // Update
  if (createdIds.team) {
    r = await req('PUT', `/team/${createdIds.team}`, { name: 'Updated Member' }, { auth: true });
    assert('Update team member returns 200', r.status === 200);
  }

  // Create without auth
  r = await req('POST', '/team', { name: 'NoAuth' });
  assert('Create team without auth returns 401', r.status === 401);
}

// ─── GALLERY ────────────────────────────────────────────
async function testGallery() {
  console.log('\n🖼️ GALLERY');

  // Get all (public)
  let r = await req('GET', '/gallery');
  assert('GET /gallery returns 200', r.status === 200);
  assert('GET /gallery has array', Array.isArray(r.data?.data));

  // POST gallery without auth
  r = await req('POST', '/gallery', {});
  assert('POST /gallery without auth returns 401', r.status === 401);

  // POST gallery without image file (with auth) - should fail
  // Note: Gallery requires multipart file upload
  r = await req('POST', '/gallery', { title: 'Test' }, { auth: true });
  assert('POST /gallery without image returns 400', r.status === 400);
}

// ─── BLOG ──────────────────────────────────────────────
async function testBlog() {
  console.log('\n📝 BLOG');

  // Create post
  let r = await req('POST', '/blog', {
    title: 'Test Blog Post',
    content: 'This is test content for API testing. It should be long enough to compute reading time properly.',
    author: 'Test Author',
    tags: ['test', 'api'],
    isPublished: true,
  }, { auth: true });
  assert('Create blog post returns 201', r.status === 201);
  if (r.data?.data?._id) createdIds.blog = r.data.data._id;

  // Get all published
  r = await req('GET', '/blog');
  assert('GET /blog returns 200', r.status === 200);
  assert('GET /blog returns published posts', r.data?.data?.every(p => p.isPublished));

  // Get all (admin)
  r = await req('GET', '/blog?all=true');
  assert('GET /blog?all=true returns 200', r.status === 200);

  // Get single
  if (createdIds.blog) {
    r = await req('GET', `/blog/${createdIds.blog}`);
    assert('GET /blog/:id returns 200', r.status === 200);
    assert('Blog post has correct title', r.data?.data?.title === 'Test Blog Post');
  }

  // Update
  if (createdIds.blog) {
    r = await req('PUT', `/blog/${createdIds.blog}`, { title: 'Updated Blog' }, { auth: true });
    assert('Update blog returns 200', r.status === 200);
  }

  // Non-existent post
  r = await req('GET', '/blog/000000000000000000000000');
  assert('GET non-existent blog returns 404', r.status === 404);

  // Create without auth
  r = await req('POST', '/blog', { title: 'NoAuth' });
  assert('Create blog without auth returns 401', r.status === 401);
}

// ─── RESOURCES ──────────────────────────────────────────
async function testResources() {
  console.log('\n📚 RESOURCES');

  // Create resource (with URL instead of file)
  let r = await req('POST', '/resources', {
    title: 'Test Resource',
    description: 'API test resource',
    fileUrl: 'https://example.com/test.pdf',
    category: 'notes',
    uploadedBy: 'Tester',
  }, { auth: true });
  assert('Create resource returns 201', r.status === 201);
  if (r.data?.data?._id) createdIds.resource = r.data.data._id;

  // Get all
  r = await req('GET', '/resources');
  assert('GET /resources returns 200', r.status === 200);
  assert('GET /resources has array', Array.isArray(r.data?.data));

  // Create without auth
  r = await req('POST', '/resources', { title: 'NoAuth' });
  assert('Create resource without auth returns 401', r.status === 401);
}

// ─── CONTACT ────────────────────────────────────────────
async function testContact() {
  console.log('\n✉️ CONTACT');

  // Submit message
  let r = await req('POST', '/contact', {
    name: 'Test User',
    email: 'test@test.com',
    subject: 'Test Subject',
    message: 'This is a test message from the API testing script.',
  });
  assert('Submit contact returns 201', r.status === 201);
  if (r.data?.data?._id) createdIds.contact = r.data.data._id;

  // Submit with missing fields
  r = await req('POST', '/contact', { name: 'Incomplete' });
  assert('Submit contact missing fields returns 400', r.status === 400);

  // Get all messages (admin)
  r = await req('GET', '/contact', null, { auth: true });
  assert('GET /contact (admin) returns 200', r.status === 200);

  // Get without auth
  r = await req('GET', '/contact');
  assert('GET /contact without auth returns 401', r.status === 401);

  // Mark as read
  if (createdIds.contact) {
    r = await req('PATCH', `/contact/${createdIds.contact}/read`, null, { auth: true });
    assert('Mark message as read returns 200', r.status === 200);
    assert('Message isRead is true', r.data?.data?.isRead === true);
  }
}

// ─── NOT FOUND ──────────────────────────────────────────
async function testNotFound() {
  console.log('\n🚫 NOT FOUND');

  let r = await req('GET', '/nonexistent');
  assert('Non-existent route returns 404', r.status === 404);
}

// ─── CLEANUP ──────────────────────────────────────────
async function cleanup() {
  console.log('\n🧹 CLEANUP');

  if (createdIds.registration) {
    const r = await req('DELETE', `/registrations/${createdIds.registration}`, null, { auth: true });
    assert('Delete registration', r.status === 200);
  }
  if (createdIds.event) {
    const r = await req('DELETE', `/events/${createdIds.event}`, null, { auth: true });
    assert('Delete event', r.status === 200);
  }
  if (createdIds.team) {
    const r = await req('DELETE', `/team/${createdIds.team}`, null, { auth: true });
    assert('Delete team member', r.status === 200);
  }
  if (createdIds.blog) {
    const r = await req('DELETE', `/blog/${createdIds.blog}`, null, { auth: true });
    assert('Delete blog post', r.status === 200);
  }
  if (createdIds.resource) {
    const r = await req('DELETE', `/resources/${createdIds.resource}`, null, { auth: true });
    assert('Delete resource', r.status === 200);
  }
  if (createdIds.contact) {
    const r = await req('DELETE', `/contact/${createdIds.contact}`, null, { auth: true });
    assert('Delete contact message', r.status === 200);
  }

  // Verify deletions
  if (createdIds.event) {
    const r = await req('DELETE', `/events/${createdIds.event}`, null, { auth: true });
    assert('Delete already-deleted event returns 404', r.status === 404);
  }
}

// ─── MAIN ──────────────────────────────────────────────
async function main() {
  console.log('═══════════════════════════════════════════');
  console.log('  SDC API Test Suite — Phase 8');
  console.log('═══════════════════════════════════════════');

  try {
    await testAuth();
    await testEvents();
    await testRegistrations();
    await testTeam();
    await testGallery();
    await testBlog();
    await testResources();
    await testContact();
    await testNotFound();
    await cleanup();
  } catch (e) {
    console.error('\n💥 Unexpected error:', e.message);
  }

  console.log('\n═══════════════════════════════════════════');
  console.log(`  RESULTS:  ✅ ${pass} passed  |  ❌ ${fail} failed`);
  console.log('═══════════════════════════════════════════');

  if (failures.length) {
    console.log('\nFailed tests:');
    failures.forEach((f) => console.log(`  • ${f}`));
  }

  process.exit(fail > 0 ? 1 : 0);
}

main();
