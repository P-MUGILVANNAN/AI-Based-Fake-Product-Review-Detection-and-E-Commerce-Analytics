require('dotenv').config();
const { spawn } = require('child_process');
const path = require('path');

const testFiles = [
  'tests/authTest.js',
  'tests/productReviewTest.js',
  'tests/aiExpressTest.js',
  'tests/moderationCredibilityTest.js',
  'tests/analyticsTest.js',
  'tests/adminUserProductTest.js'
];

async function runTest(file) {
  return new Promise((resolve) => {
    console.log(`\n>>> Running Test Suite: ${file} <<<`);
    const proc = spawn('node', [file], {
      cwd: path.resolve(__dirname, '..'),
      stdio: 'inherit'
    });

    proc.on('close', (code) => {
      resolve(code === 0);
    });
  });
}

async function runAll() {
  console.log('===============================================================');
  console.log('       REVIEWSHIELD AI — COMPREHENSIVE BACKEND TEST RUNNER     ');
  console.log('===============================================================');

  let passed = 0;
  let failed = 0;

  for (const test of testFiles) {
    const success = await runTest(test);
    if (success) {
      passed++;
    } else {
      failed++;
    }
  }

  console.log('\n===============================================================');
  console.log(`FINAL RESULTS: ${passed} Passed | ${failed} Failed`);
  console.log('===============================================================');

  if (failed > 0) {
    process.exit(1);
  } else {
    console.log('ALL PHASE TEST SUITES PASSED SUCCESSFULLY!');
    process.exit(0);
  }
}

runAll();
