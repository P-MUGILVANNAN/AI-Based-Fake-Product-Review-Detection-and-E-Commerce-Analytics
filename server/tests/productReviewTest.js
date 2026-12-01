require('dotenv').config();
const http = require('http');
const app = require('../app');

let server;
const PORT = 5056; // Dedicated test port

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

async function runProductReviewTests() {
  console.log('=== Starting Phase 4 Product & Review API Test Suite ===');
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
    // Test 1: Categories endpoint responds
    const catRes = await request({ method: 'GET', path: '/api/products/categories' });
    assert(catRes.status === 200 && catRes.data.success, 'GET /api/products/categories returns 200 with categories list');

    // Test 2: Products catalog responds
    const prodRes = await request({ method: 'GET', path: '/api/products' });
    assert(prodRes.status === 200 && prodRes.data.success, 'GET /api/products returns 200 with paginated product catalog');

    // Test 3: Product creation requires seller/admin auth
    const createUnauth = await request({
      method: 'POST',
      path: '/api/products',
      body: { title: 'Unauthorized Gadget', sku: 'UNAUTH-1', price: 99 }
    });
    assert(createUnauth.status === 401, 'POST /api/products rejects unauthenticated creation with 401');

    // Test 4: Review submission requires customer auth
    const reviewUnauth = await request({
      method: 'POST',
      path: '/api/products/6650a1b2c3d4e5f6a7b8c9d0/reviews',
      body: { rating: 5, title: 'Fake Review', reviewText: 'Nice gadget!' }
    });
    assert(reviewUnauth.status === 401, 'POST /api/products/:id/reviews rejects unauthenticated submission with 401');

    // Test 5: Customer MyReviews history requires auth
    const myReviewsUnauth = await request({ method: 'GET', path: '/api/reviews/my-reviews' });
    assert(myReviewsUnauth.status === 401, 'GET /api/reviews/my-reviews rejects unauthenticated access with 401');

    console.log('\n--- Phase 4 Product & Review Test Suite Complete ---');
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

runProductReviewTests();
