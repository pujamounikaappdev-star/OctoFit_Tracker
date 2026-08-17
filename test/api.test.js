const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');

function startServer() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['server.js'], {
      cwd: process.cwd(),
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, PORT: '4100' },
    });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`Server startup timed out. stdout: ${stdout} stderr: ${stderr}`));
    }, 10000);

    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });

    child.on('spawn', () => {
      setTimeout(() => {
        clearTimeout(timer);
        resolve(child);
      }, 500);
    });
  });
}

async function request(path, options = {}) {
  const response = await fetch(`http://127.0.0.1:4100${path}`, options);
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  return { response, body };
}

test('GET /api/health returns ok', async () => {
  const child = await startServer();
  try {
    const { response, body } = await request('/api/health');
    assert.equal(response.status, 200);
    assert.equal(body.status, 'ok');
  } finally {
    child.kill();
  }
});

test('GET /api/leaderboard returns student data', async () => {
  const child = await startServer();
  try {
    const { response, body } = await request('/api/leaderboard');
    assert.equal(response.status, 200);
    assert.ok(Array.isArray(body));
    assert.ok(body.length >= 3);
  } finally {
    child.kill();
  }
});

test('GET /api/students returns the full student roster', async () => {
  const child = await startServer();
  try {
    const { response, body } = await request('/api/students');
    assert.equal(response.status, 200);
    assert.ok(Array.isArray(body));
    assert.ok(body.length >= 4);
    assert.ok(body.some((student) => student.name === 'Ava'));
  } finally {
    child.kill();
  }
});


test('POST /api/activities accepts a new fitness check-in', async () => {
  const child = await startServer();
  try {
    const { response, body } = await request('/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: 'student-1',
        activity: 'Running',
        minutes: 25,
        date: '2026-08-17'
      })
    });

    assert.equal(response.status, 201);
    assert.equal(body.activity, 'Running');
    assert.equal(body.minutes, 25);
  } finally {
    child.kill();
  }
});
