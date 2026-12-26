const assert = require('node:assert/strict');
const { afterEach, test } = require('node:test');
const jwt = require('jsonwebtoken');
const { createApp } = require('../server');

const JWT_SECRET = 'test-only-secret-that-is-long-enough';
const USER_ONE = '000000000000000000000001';
const USER_TWO = '000000000000000000000002';
const JOB_ONE = '100000000000000000000001';
const JOB_TWO = '100000000000000000000002';
const servers = new Set();

afterEach(async () => {
  await Promise.all([...servers].map((server) => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
    server.closeAllConnections();
  })));
  servers.clear();
});

function createJobModel() {
  const jobs = [];
  let nextId = 1;
  const idOf = (job) => job._id.toString();
  const matches = (job, filter) => {
    if (filter.user && job.user !== filter.user) return false;
    if (filter._id && idOf(job) !== filter._id) return false;
    if (filter.status && job.status !== filter.status) return false;
    if (filter.$or && !filter.$or.some((clause) => {
      const field = Object.keys(clause)[0];
      return new RegExp(clause[field].$regex, clause[field].$options).test(job[field]);
    })) return false;
    return true;
  };

  return {
    jobs,
    async create(data) {
      const id = String(nextId++).padStart(24, '0');
      const job = {
        _id: { toString: () => id },
        companyName: data.companyName,
        jobRole: data.jobRole,
        location: data.location || '',
        salary: data.salary ?? null,
        jobType: data.jobType,
        applicationDate: data.applicationDate || new Date('2025-01-01T00:00:00.000Z'),
        jobUrl: data.jobUrl || '',
        notes: data.notes || '',
        status: data.status || 'Applied',
        user: data.user,
        createdAt: new Date('2025-01-01T00:00:00.000Z'),
        updatedAt: new Date('2025-01-01T00:00:00.000Z'),
      };
      jobs.push(job);
      return job;
    },
    find(filter) {
      const result = jobs.filter((job) => matches(job, filter));
      return {
        sort() { return this; },
        then(resolve, reject) { return Promise.resolve(result).then(resolve, reject); },
      };
    },
    async findOne(filter) {
      return jobs.find((job) => matches(job, filter)) || null;
    },
    async findOneAndUpdate(filter, update) {
      const job = jobs.find((entry) => matches(entry, filter));
      if (!job) return null;
      Object.assign(job, update.$set, { updatedAt: new Date() });
      return job;
    },
    async findOneAndDelete(filter) {
      const index = jobs.findIndex((job) => matches(job, filter));
      return index < 0 ? null : jobs.splice(index, 1)[0];
    },
  };
}

async function startApi(t, jobModel = createJobModel()) {
  const server = createApp({ jobModel, jwtSecret: JWT_SECRET }).listen(0, '127.0.0.1');
  servers.add(server);
  t.after(() => servers.delete(server));
  await new Promise((resolve) => server.once('listening', resolve));
  return { baseUrl: `http://127.0.0.1:${server.address().port}`, jobModel };
}

function token(userId = USER_ONE) {
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: '1h' });
}

async function request(baseUrl, method, path, body, userId = USER_ONE) {
  const headers = {};
  if (userId) headers.authorization = `Bearer ${token(userId)}`;
  if (body !== undefined) headers['content-type'] = 'application/json';
  const response = await fetch(`${baseUrl}/api/jobs${path}`, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { response, data: response.status === 204 ? null : await response.json() };
}

const jobInput = (overrides = {}) => ({
  companyName: 'Acme Systems',
  jobRole: 'Software Engineer',
  location: 'Remote',
  salary: 120000,
  jobType: 'Full-time',
  applicationDate: '2025-03-12',
  jobUrl: 'https://jobs.example.test/acme',
  notes: 'Applied through the company site',
  ...overrides,
});

test('job CRUD requires authentication and scopes create, list, and get to the owner', async (t) => {
  const { baseUrl } = await startApi(t);
  const unauthenticated = await request(baseUrl, 'GET', '/', undefined, null);
  assert.equal(unauthenticated.response.status, 401);
  const invalidToken = await fetch(`${baseUrl}/api/jobs`, {
    headers: { authorization: 'Bearer invalid-token' },
  });
  assert.equal(invalidToken.status, 401);

  const created = await request(baseUrl, 'POST', '/', jobInput());
  assert.equal(created.response.status, 201);
  assert.equal(created.data.job.companyName, 'Acme Systems');
  assert.equal(created.data.job.status, 'Applied');

  const otherCreated = await request(baseUrl, 'POST', '/', jobInput({ companyName: 'Other Co' }), USER_TWO);
  assert.equal(otherCreated.response.status, 201);
  const listed = await request(baseUrl, 'GET', '/');
  assert.deepEqual(listed.data.jobs.map((job) => job.companyName), ['Acme Systems']);

  const fetched = await request(baseUrl, 'GET', `/${created.data.job.id}`);
  assert.equal(fetched.response.status, 200);
  assert.equal(fetched.data.job.jobRole, 'Software Engineer');
  const foreign = await request(baseUrl, 'GET', `/${otherCreated.data.job.id}`);
  assert.equal(foreign.response.status, 404);
});

test('job list searches company and role and filters by status', async (t) => {
  const { baseUrl } = await startApi(t);
  await request(baseUrl, 'POST', '/', jobInput({ companyName: 'Northwind', jobRole: 'Backend Developer' }));
  await request(baseUrl, 'POST', '/', jobInput({ companyName: 'Contoso', jobRole: 'Designer', status: 'Interview' }));
  await request(baseUrl, 'POST', '/', jobInput({ companyName: 'Other Co' }), USER_TWO);

  const byCompany = await request(baseUrl, 'GET', '/?search=northwind');
  assert.deepEqual(byCompany.data.jobs.map((job) => job.companyName), ['Northwind']);
  const byRoleAndStatus = await request(baseUrl, 'GET', '/?search=designer&status=Interview');
  assert.deepEqual(byRoleAndStatus.data.jobs.map((job) => job.companyName), ['Contoso']);
  const badStatus = await request(baseUrl, 'GET', '/?status=Pending');
  assert.equal(badStatus.response.status, 400);
});

test('CORS allows the configured frontend origin and omits access for other origins', async (t) => {
  const { baseUrl } = await startApi(t);
  const allowed = await fetch(`${baseUrl}/api/jobs`, {
    method: 'OPTIONS',
    headers: {
      origin: 'http://localhost:5173',
      'access-control-request-method': 'GET',
      'access-control-request-headers': 'authorization,content-type',
    },
  });
  assert.equal(allowed.status, 204);
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  assert.match(allowed.headers.get('access-control-allow-headers'), /authorization/i);

  const denied = await fetch(`${baseUrl}/api/jobs`, {
    method: 'OPTIONS',
    headers: {
      origin: 'https://untrusted.example',
      'access-control-request-method': 'GET',
    },
  });
  assert.equal(denied.headers.get('access-control-allow-origin'), null);
});

test('job update and delete affect only the owner and reject invalid IDs', async (t) => {
  const { baseUrl } = await startApi(t);
  const created = await request(baseUrl, 'POST', '/', jobInput());
  const id = created.data.job.id;

  const updated = await request(baseUrl, 'PATCH', `/${id}`, { status: 'Offer', salary: 145000 });
  assert.equal(updated.response.status, 200);
  assert.equal(updated.data.job.status, 'Offer');
  assert.equal(updated.data.job.salary, 145000);

  const forbiddenUpdate = await request(baseUrl, 'PATCH', `/${id}`, { status: 'Rejected' }, USER_TWO);
  assert.equal(forbiddenUpdate.response.status, 404);
  const invalidId = await request(baseUrl, 'DELETE', '/not-an-id');
  assert.equal(invalidId.response.status, 400);

  const deleted = await request(baseUrl, 'DELETE', `/${id}`);
  assert.equal(deleted.response.status, 200);
  const missing = await request(baseUrl, 'GET', `/${id}`);
  assert.equal(missing.response.status, 404);
});

test('job input validation rejects invalid enum, salary, URL, date, and update payloads', async (t) => {
  const { baseUrl } = await startApi(t);
  for (const invalid of [
    { ...jobInput(), jobType: 'Freelance' },
    { ...jobInput(), salary: -1 },
    { ...jobInput(), salary: '120000' },
    { ...jobInput(), jobUrl: 'javascript:alert(1)' },
    { ...jobInput(), applicationDate: 'not-a-date' },
    { ...jobInput(), applicationDate: '2025-02-30' },
    { ...jobInput(), unexpected: true },
  ]) {
    const result = await request(baseUrl, 'POST', '/', invalid);
    assert.equal(result.response.status, 400);
  }
  const invalidUpdate = await request(baseUrl, 'PATCH', `/${JOB_ONE}`, {});
  assert.equal(invalidUpdate.response.status, 400);
  const invalidGetId = await request(baseUrl, 'GET', '/bad-id');
  assert.equal(invalidGetId.response.status, 400);
});
