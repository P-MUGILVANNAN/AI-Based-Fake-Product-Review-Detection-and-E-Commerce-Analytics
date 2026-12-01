require('dotenv').config();
const http = require('http');
const app = require('../app');

let server;
const PORT = 5057;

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

async function runAiExpressTests() {
  console.log('=== Starting Phase 6 Express AI Gateway Integration Tests ===');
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
    // Test 1: AI Health endpoint responds (even if ML service is offline, reports structured 503 or 200 without crashing)
    const health = await request({ method: 'GET', path: '/api/ai/health' });
    assert(health.status === 200 || health.status === 503, 'GET /api/ai/health responds with structured microservice probe status');

    // Test 2: Ad-hoc review analysis requires admin authorization
    const unauthAnalyze = await request({
      method: 'POST',
      path: '/api/ai/analyze-review',
      body: { reviewText: 'Great product!' }
    });
    assert(unauthAnalyze.status === 401, 'POST /api/ai/analyze-review rejects unauthenticated access with 401');

    // Test 3: Batch review analysis requires admin authorization
    const unauthBatch = await request({
      method: 'POST',
      path: '/api/ai/batch-analyze',
      body: { reviews: [] }
    });
    assert(unauthBatch.status === 401, 'POST /api/ai/batch-analyze rejects unauthenticated access with 401');

    console.log('\n--- Phase 6 Express AI Gateway Tests Complete ---');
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

runAiExpressTests();
