const assert = require('node:assert/strict');
const { afterEach, test } = require('node:test');
const jwt = require('jsonwebtoken');
const { createApp } = require('../server');

const JWT_SECRET = 'test-only-secret-that-is-long-enough';
const runningServers = new Set();

afterEach(async () => {
  await Promise.all([...runningServers].map((server) => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
    server.closeAllConnections();
  })));
  runningServers.clear();
});

function createUserModel() {
  const users = [];
  let nextId = 1;
  const query = (email) => {
    const result = Promise.resolve(users.find((user) => user.email === email) || null);
    return {
      select: () => result,
      then: (resolve, reject) => result.then(resolve, reject),
    };
  };

  return {
    users,
    findOne: ({ email }) => query(email),
    async create(data) {
      if (users.some((user) => user.email === data.email)) {
        const error = new Error('Duplicate email');
        error.code = 11000;
        throw error;
      }
      const id = `test-user-${nextId++}`;
      const user = { ...data, _id: { toString: () => id } };
      users.push(user);
      return user;
    },
  };
}

async function startApi(t, userModel = createUserModel()) {
  const server = createApp({ userModel, jwtSecret: JWT_SECRET }).listen(0, '127.0.0.1');
  runningServers.add(server);
  t.after(() => runningServers.delete(server));
  await new Promise((resolve) => server.once('listening', resolve));
  return { baseUrl: `http://127.0.0.1:${server.address().port}`, userModel };
}

async function post(baseUrl, path, body) {
  const response = await fetch(`${baseUrl}/api/auth/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { response, data: await response.json() };
}

test('registration creates a user with a password hash and returns a signed token', async (t) => {
  const { baseUrl, userModel } = await startApi(t);
  const { response, data } = await post(baseUrl, 'register', {
    name: '  Ada Lovelace  ',
    email: 'ADA@example.com',
    password: 'correct horse battery staple',
  });

  assert.equal(response.status, 201);
  assert.equal(data.user.name, 'Ada Lovelace');
  assert.equal(data.user.email, 'ada@example.com');
  assert.equal(Object.hasOwn(data.user, 'password'), false);
  assert.equal(jwt.verify(data.token, JWT_SECRET).sub, 'test-user-1');
  assert.notEqual(userModel.users[0].password, 'correct horse battery staple');
});

test('registration rejects invalid input and duplicate email addresses', async (t) => {
  const { baseUrl } = await startApi(t);
  const invalid = await post(baseUrl, 'register', {
    name: 'Ada', email: 'not-an-email', password: 'short',
  });
  assert.equal(invalid.response.status, 400);

  await post(baseUrl, 'register', {
    name: 'Ada', email: 'ada@example.com', password: 'correct horse battery staple',
  });
  const duplicate = await post(baseUrl, 'register', {
    name: 'Ada 2', email: 'ADA@example.com', password: 'correct horse battery staple',
  });
  assert.equal(duplicate.response.status, 409);
});

test('login returns a token for valid credentials and rejects invalid credentials', async (t) => {
  const { baseUrl } = await startApi(t);
  await post(baseUrl, 'register', {
    name: 'Ada', email: 'ada@example.com', password: 'correct horse battery staple',
  });

  const success = await post(baseUrl, 'login', {
    email: 'ADA@example.com', password: 'correct horse battery staple',
  });
  assert.equal(success.response.status, 200);
  assert.equal(success.data.user.email, 'ada@example.com');
  assert.equal(Object.hasOwn(success.data.user, 'password'), false);
  assert.equal(jwt.verify(success.data.token, JWT_SECRET).sub, 'test-user-1');

  const failure = await post(baseUrl, 'login', {
    email: 'ada@example.com', password: 'wrong password',
  });
  assert.equal(failure.response.status, 401);
  assert.deepEqual(failure.data, { error: 'Invalid email or password' });
});
