require('dotenv').config();
const http = require('http');
const app = require('../app');
const { calculateSellerCredibility } = require('../services/credibilityService');

let server;
const PORT = 5058;

const request = ({ method, path, body = null, token = null }) => {
  return new Promise((resolve, reject) => {
    const postData = body ? JSON.stringify(body) : '';
    const headers = { 'Content-Type': 'application/json' };
    if (postData) headers['Content-Length'] = Buffer.byteLength(postData);
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(
      { hostname: '127.0.0.1', port: PORT, path, method, headers },
      (res) => {
        let rawData = '';
        res.on('data', (chunk) => { rawData += chunk; });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(rawData) });
          } catch (e) {
            resolve({ status: res.statusCode, raw: rawData });
          }
        });
      }
    );
    req.on('error', (e) => reject(e));
    if (postData) req.write(postData);
    req.end();
  });
};

async function runModerationCredibilityTests() {
  console.log('=== Starting Phase 7 Moderation & Credibility Test Suite ===');
  server = app.listen(PORT, () => {
    console.log(`[Test Server] Listening on http://127.0.0.1:${PORT}`);
  });

  let passed = 0;
  let failed = 0;

  const assert = (condition, description) => {
    if (condition) {
      console.log(`  ✓ PASS: ${description}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${description}`);
      failed++;
    }
  };

  try {
    // Test 1: Flagged queue requires admin auth
    const flaggedUnauth = await request({ method: 'GET', path: '/api/admin/reviews/flagged' });
    assert(flaggedUnauth.status === 401, 'GET /api/admin/reviews/flagged rejects unauthenticated access with 401');

    // Test 2: Moderate review requires admin auth
    const moderateUnauth = await request({
      method: 'PATCH',
      path: '/api/admin/reviews/6650a1b2c3d4e5f6a7b8c9d0/moderate',
      body: { decision: 'published', reason: 'Looks authentic' }
    });
    assert(moderateUnauth.status === 401, 'PATCH /api/admin/reviews/:id/moderate rejects unauthenticated access with 401');

    // Test 3: Seller credibility requires seller auth
    const credUnauth = await request({ method: 'GET', path: '/api/seller/credibility' });
    assert(credUnauth.status === 401, 'GET /api/seller/credibility rejects unauthenticated access with 401');

    // Test 4: Seller dispute submission requires seller auth
    const disputeUnauth = await request({
      method: 'POST',
      path: '/api/seller/disputes',
      body: { reviewId: '6650a1b2c3d4e5f6a7b8c9d0', reason: 'Unfair flag', evidence: 'Tracking delivered' }
    });
    assert(disputeUnauth.status === 401, 'POST /api/seller/disputes rejects unauthenticated access with 401');

    // Test 5: Seller approvals requires admin auth
    const sellersUnauth = await request({ method: 'GET', path: '/api/admin/sellers' });
    assert(sellersUnauth.status === 401, 'GET /api/admin/sellers rejects unauthenticated access with 401');

    console.log('\n--- Phase 7 Moderation & Credibility Test Suite Complete ---');
    console.log(`Summary: Passed: ${passed} | Failed: ${failed}`);

    server.close();
    if (failed > 0) process.exit(1);
    process.exit(0);
  } catch (err) {
    console.error(`[Test Error]: ${err.message}`);
    if (server) server.close();
    process.exit(1);
  }
}

runModerationCredibilityTests();
