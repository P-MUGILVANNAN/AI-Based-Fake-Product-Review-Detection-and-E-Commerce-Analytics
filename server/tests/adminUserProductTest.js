const http = require('http');
const app = require('../app');

const PORT = 5060;
let server;

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: PORT,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
          ...headers
        }
      },
      (res) => {
        let resBody = '';
        res.on('data', (chunk) => {
          resBody += chunk;
        });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(resBody) });
          } catch {
            resolve({ status: res.statusCode, data: resBody });
          }
        });
      }
    );

    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function runTests() {
  console.log('=== Starting Admin User & Product Management and Review CRUD Test Suite ===');
  let passed = 0;
  let failed = 0;

  try {
    server = app.listen(PORT, '127.0.0.1', () => {
      console.log(`[Test Server] Listening on http://127.0.0.1:${PORT}`);
    });

    // Test 1: GET /api/admin/users rejects unauthenticated access
    try {
      const res = await request('GET', '/api/admin/users');
      if (res.status === 401) {
        console.log('  ✓ PASS: GET /api/admin/users rejects unauthenticated access with 401');
        passed++;
      } else {
        console.error(`  ✗ FAIL: GET /api/admin/users expected 401, got ${res.status}`);
        failed++;
      }
    } catch (e) {
      console.error(`  ✗ FAIL: GET /api/admin/users threw ${e.message}`);
      failed++;
    }

    // Test 2: PATCH /api/admin/users/:id/status rejects unauthenticated access
    try {
      const res = await request('PATCH', '/api/admin/users/6650a1b2c3d4e5f6a7b8c9d0/status', { status: 'suspended' });
      if (res.status === 401) {
        console.log('  ✓ PASS: PATCH /api/admin/users/:id/status rejects unauthenticated access with 401');
        passed++;
      } else {
        console.error(`  ✗ FAIL: PATCH /api/admin/users/:id/status expected 401, got ${res.status}`);
        failed++;
      }
    } catch (e) {
      console.error(`  ✗ FAIL: PATCH /api/admin/users/:id/status threw ${e.message}`);
      failed++;
    }

    // Test 3: GET /api/admin/products rejects unauthenticated access
    try {
      const res = await request('GET', '/api/admin/products');
      if (res.status === 401) {
        console.log('  ✓ PASS: GET /api/admin/products rejects unauthenticated access with 401');
        passed++;
      } else {
        console.error(`  ✗ FAIL: GET /api/admin/products expected 401, got ${res.status}`);
        failed++;
      }
    } catch (e) {
      console.error(`  ✗ FAIL: GET /api/admin/products threw ${e.message}`);
      failed++;
    }

    // Test 4: PATCH /api/admin/products/:id/status rejects unauthenticated access
    try {
      const res = await request('PATCH', '/api/admin/products/6650a1b2c3d4e5f6a7b8c9d0/status', { status: 'archived' });
      if (res.status === 401) {
        console.log('  ✓ PASS: PATCH /api/admin/products/:id/status rejects unauthenticated access with 401');
        passed++;
      } else {
        console.error(`  ✗ FAIL: PATCH /api/admin/products/:id/status expected 401, got ${res.status}`);
        failed++;
      }
    } catch (e) {
      console.error(`  ✗ FAIL: PATCH /api/admin/products/:id/status threw ${e.message}`);
      failed++;
    }

    // Test 5: PUT /api/reviews/:id rejects unauthenticated access
    try {
      const res = await request('PUT', '/api/reviews/6650a1b2c3d4e5f6a7b8c9d0', { title: 'Updated' });
      if (res.status === 401) {
        console.log('  ✓ PASS: PUT /api/reviews/:id rejects unauthenticated access with 401');
        passed++;
      } else {
        console.error(`  ✗ FAIL: PUT /api/reviews/:id expected 401, got ${res.status}`);
        failed++;
      }
    } catch (e) {
      console.error(`  ✗ FAIL: PUT /api/reviews/:id threw ${e.message}`);
      failed++;
    }

    // Test 6: DELETE /api/reviews/:id rejects unauthenticated access
    try {
      const res = await request('DELETE', '/api/reviews/6650a1b2c3d4e5f6a7b8c9d0');
      if (res.status === 401) {
        console.log('  ✓ PASS: DELETE /api/reviews/:id rejects unauthenticated access with 401');
        passed++;
      } else {
        console.error(`  ✗ FAIL: DELETE /api/reviews/:id expected 401, got ${res.status}`);
        failed++;
      }
    } catch (e) {
      console.error(`  ✗ FAIL: DELETE /api/reviews/:id threw ${e.message}`);
      failed++;
    }

  } catch (err) {
    console.error(`[Test Suite Error]: ${err.message}`);
    failed++;
  } finally {
    if (server) {
      server.close();
    }
    console.log('\n--- Admin User & Product Management and Review CRUD Test Suite Complete ---');
    console.log(`Summary: Passed: ${passed} | Failed: ${failed}`);
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();
