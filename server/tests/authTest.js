require('dotenv').config();
const http = require('http');
const app = require('../app');
const mongoose = require('mongoose');
const { User, SellerProfile } = require('../models');

let server;
const PORT = 5055; // Dedicated test port

// Helper to make HTTP requests
const request = ({ method, path, body = null, token = null }) => {
  return new Promise((resolve, reject) => {
    const postData = body ? JSON.stringify(body) : '';
    const headers = {
      'Content-Type': 'application/json'
    };

    if (postData) {
      headers['Content-Length'] = Buffer.byteLength(postData);
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: PORT,
        path,
        method,
        headers
      },
      (res) => {
        let rawData = '';
        res.on('data', (chunk) => {
          rawData += chunk;
        });
        res.on('end', () => {
          try {
            const parsed = rawData ? JSON.parse(rawData) : {};
            resolve({ status: res.statusCode, data: parsed });
          } catch (e) {
            resolve({ status: res.statusCode, raw: rawData });
          }
        });
      }
    );

    req.on('error', (e) => reject(e));
    if (postData) {
      req.write(postData);
    }
    req.end();
  });
};

async function runAuthTests() {
  console.log('=== Starting Phase 2 Authentication & Authorization Test Suite ===');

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
    // Test 1: Health endpoint responds
    const health = await request({ method: 'GET', path: '/api/health' });
    assert(health.status === 200 && health.data.status === 'healthy', 'GET /api/health returns 200 and healthy status');

    // Test 2: Prevent Admin Self-Registration
    const adminAttempt = await request({
      method: 'POST',
      path: '/api/auth/register',
      body: {
        name: 'Hacker Admin',
        email: 'hacker@admin.com',
        password: 'Password123!',
        role: 'admin'
      }
    });
    assert(adminAttempt.status === 400 || adminAttempt.status === 403, 'POST /api/auth/register rejects role "admin" with 400/403');

    // Test 3: Validation Error on short password
    const shortPass = await request({
      method: 'POST',
      path: '/api/auth/register',
      body: {
        name: 'Short Password User',
        email: 'short@example.com',
        password: '123'
      }
    });
    assert(shortPass.status === 400, 'POST /api/auth/register validates minimum password length');

    // Test 4: Protected endpoint rejects without Bearer token
    const unauth = await request({ method: 'GET', path: '/api/auth/me' });
    assert(unauth.status === 401, 'GET /api/auth/me rejects unauthenticated request with 401');

    console.log('\n--- Phase 2 Auth Suite Execution Complete ---');
    console.log(`Summary: Passed: ${passed} | Failed: ${failed}`);

    server.close();
    if (failed > 0) {
      process.exit(1);
    } else {
      console.log('[All Endpoint Validation Tests Passed]');
      process.exit(0);
    }
  } catch (err) {
    console.error(`[Test Suite Error]: ${err.message}`);
    if (server) server.close();
    process.exit(1);
  }
}

runAuthTests();
