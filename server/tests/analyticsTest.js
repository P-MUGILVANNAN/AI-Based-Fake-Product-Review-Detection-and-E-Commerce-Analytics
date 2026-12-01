require('dotenv').config();
const http = require('http');
const app = require('../app');

let server;
const PORT = 5059;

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
            resolve({ status: res.statusCode, data: JSON.parse(rawData), headers: res.headers });
          } catch (e) {
            resolve({ status: res.statusCode, raw: rawData, headers: res.headers });
          }
        });
      }
    );
    req.on('error', (e) => reject(e));
    if (postData) req.write(postData);
    req.end();
  });
};

async function runAnalyticsTests() {
  console.log('=== Starting Phase 8 Analytics & Reporting Test Suite ===');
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
    // Test 1: Admin analytics requires admin auth
    const adminAnalytics = await request({ method: 'GET', path: '/api/admin/analytics' });
    assert(adminAnalytics.status === 401, 'GET /api/admin/analytics rejects unauthenticated access with 401');

    // Test 2: Model performance registry requires admin auth
    const modelPerf = await request({ method: 'GET', path: '/api/admin/model-performance' });
    assert(modelPerf.status === 401, 'GET /api/admin/model-performance rejects unauthenticated access with 401');

    // Test 3: System audit logs requires admin auth
    const auditLogs = await request({ method: 'GET', path: '/api/admin/audit-logs' });
    assert(auditLogs.status === 401, 'GET /api/admin/audit-logs rejects unauthenticated access with 401');

    // Test 4: Seller analytics requires seller auth
    const sellerAnalytics = await request({ method: 'GET', path: '/api/seller/analytics' });
    assert(sellerAnalytics.status === 401, 'GET /api/seller/analytics rejects unauthenticated access with 401');

    // Test 5: CSV export requires admin auth
    const exportCsv = await request({ method: 'GET', path: '/api/admin/export-csv' });
    assert(exportCsv.status === 401, 'GET /api/admin/export-csv rejects unauthenticated access with 401');

    console.log('\n--- Phase 8 Analytics & Reporting Test Suite Complete ---');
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

runAnalyticsTests();
