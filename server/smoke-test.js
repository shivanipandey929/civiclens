/**
 * CivicLens Automated Smoke Test Suite
 * Validates core API endpoints:
 * 1. Health check (/api/health)
 * 2. User registration (/api/auth/register)
 * 3. User login (/api/auth/login)
 * 4. Create report (/api/reports)
 * 5. List reports (/api/reports)
 * 6. Fetch report details (/api/reports/:id)
 * 7. Admin triage status update (/api/admin/reports/:id)
 */

import http from 'http';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'http://127.0.0.1:5000';
let serverProcess = null;

async function checkServerRunning() {
  return new Promise((resolve) => {
    const req = http.get(`${BASE_URL}/api/health`, (res) => {
      let body = '';
      res.on('data', (c) => (body += c));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve(res.statusCode === 200 && parsed.db === 'connected');
        } catch {
          resolve(false);
        }
      });
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1500, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function startServerIfNeeded() {
  const isRunning = await checkServerRunning();
  if (isRunning) {
    console.log('✅ Server already running on port 5000.');
    return;
  }

  console.log('📡 Starting background server on port 5000 for smoke tests...');
  serverProcess = spawn('node', [path.join(__dirname, 'server.js')], {
    cwd: __dirname,
    stdio: 'inherit',
    env: { ...process.env, PORT: '5000' }
  });

  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    if (await checkServerRunning()) {
      console.log('✅ Server initialized successfully.');
      return;
    }
  }
  throw new Error('Server failed to start within timeout.');
}

async function runSmokeTests() {
  console.log('\n========================================');
  console.log('  CIVICLENS SMOKE TEST SUITE');
  console.log('========================================\n');

  let passes = 0;
  let fails = 0;

  const testCase = async (name, fn) => {
    process.stdout.write(`• ${name}... `);
    try {
      await fn();
      console.log('PASS ✅');
      passes++;
    } catch (err) {
      console.log(`FAIL ❌ (${err.message})`);
      fails++;
    }
  };

  try {
    await startServerIfNeeded();

    // 1. Health check
    await testCase('GET /api/health', async () => {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (data.status !== 'healthy') throw new Error(`Payload status: ${data.status}`);
    });

    // 2. User registration
    const uniqueEmail = `smoke_citizen_${Date.now()}@example.com`;
    let devToken = null;
    await testCase('POST /api/auth/register', async () => {
      const res = await fetch(`${BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Smoke Test Resident',
          email: uniqueEmail,
          password: 'Password@123',
          phone: '+91 99999 11111'
        })
      });
      if (res.status !== 201) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      devToken = data.devVerificationToken;
      if (!data.success) throw new Error('Success is false');
    });

    // Verify user email to enable login
    if (devToken) {
      await fetch(`${BASE_URL}/api/auth/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: devToken })
      });
    }

    // 3. User login (with admin demo account to get admin authorization)
    let adminToken = null;
    let citizenToken = null;

    await testCase('POST /api/auth/login (Citizen)', async () => {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'citizen@civiclens.org',
          password: 'Citizen@123'
        })
      });
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      citizenToken = data.token;
      if (!citizenToken) throw new Error('Token missing');
    });

    await testCase('POST /api/auth/login (Admin)', async () => {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'admin@civiclens.org',
          password: 'Admin@123'
        })
      });
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      adminToken = data.token;
      if (!adminToken) throw new Error('Token missing');
    });

    // 3b. Verify /api/auth/me session restoration (simulating reload)
    await testCase('GET /api/auth/me (Session Restore)', async () => {
      const res = await fetch(`${BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${citizenToken}` }
      });
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!data.success || data.user?.email !== 'citizen@civiclens.org') {
        throw new Error('Unexpected /auth/me user payload');
      }
    });

    // 4. Reject out-of-bounds report & create valid Mumbai report
    await testCase('POST /api/reports (Reject outside Mumbai)', async () => {
      const res = await fetch(`${BASE_URL}/api/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${citizenToken}`
        },
        body: JSON.stringify({
          title: 'Out of bounds test',
          description: 'Should reject Delhi coordinates outside Mumbai coverage.',
          category: 'Other',
          severity: 'Low',
          latitude: 28.6304,
          longitude: 77.2177,
          addressLabel: 'Connaught Place, Delhi'
        })
      });
      if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
    });

    let createdReportId = null;
    await testCase('POST /api/reports (Create Mumbai Report)', async () => {
      const res = await fetch(`${BASE_URL}/api/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${citizenToken}`
        },
        body: JSON.stringify({
          title: 'Damaged sidewalk slab near community clinic',
          description: 'Large broken concrete slab posing pedestrian trip hazard.',
          category: 'Other',
          severity: 'Medium',
          latitude: 19.0760,
          longitude: 72.8777,
          addressLabel: 'Bandra West, Mumbai'
        })
      });
      if (res.status !== 201) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      createdReportId = data.report?._id;
      if (!createdReportId) throw new Error('Report ID not returned');
    });

    // 5. List reports
    await testCase('GET /api/reports (List Reports)', async () => {
      const res = await fetch(`${BASE_URL}/api/reports?limit=10`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data.reports) || data.reports.length === 0) {
        throw new Error('Reports list empty');
      }
    });

    // 6. Fetch report details
    await testCase('GET /api/reports/:id (Fetch Details)', async () => {
      const targetId = createdReportId;
      const res = await fetch(`${BASE_URL}/api/reports/${targetId}`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!data.report || !Array.isArray(data.statusUpdates)) {
        throw new Error('Invalid report detail payload');
      }
    });

    // 6b. Vote ("Me too")
    await testCase('POST /api/reports/:id/upvote (Vote)', async () => {
      const res = await fetch(`${BASE_URL}/api/reports/${createdReportId}/upvote`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${citizenToken}` }
      });
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!data.success || typeof data.upvoteCount !== 'number') {
        throw new Error('Invalid upvote response');
      }
    });

    // 6c. Add Comment
    await testCase('POST /api/reports/:id/comments (Comment)', async () => {
      const res = await fetch(`${BASE_URL}/api/reports/${createdReportId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${citizenToken}`
        },
        body: JSON.stringify({ text: 'Smoke test corroboration comment.' })
      });
      if (res.status !== 201) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!data.success || !data.comment?._id) {
        throw new Error('Comment not created');
      }
    });

    // 7. Admin status update
    await testCase('PATCH /api/admin/reports/:id (Status Update)', async () => {
      const targetId = createdReportId;
      const res = await fetch(`${BASE_URL}/api/admin/reports/${targetId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          status: 'In Progress',
          severity: 'High',
          assignedTeam: 'Concrete Repair Squad 4',
          assignedName: 'Officer Carlos Diaz',
          statusNote: 'Work crew deployed with replacement paving stones.',
          visibility: 'public'
        })
      });
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (data.report?.status !== 'In Progress') {
        throw new Error(`Report status is ${data.report?.status}`);
      }
    });

    // 8. Verify notification created for citizen
    await testCase('GET /api/notifications (Notification Created)', async () => {
      const res = await fetch(`${BASE_URL}/api/notifications`, {
        headers: { Authorization: `Bearer ${citizenToken}` }
      });
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      const matched = (data.notifications || []).some(
        (n) => (n.report?._id || n.report) === createdReportId && n.title?.includes('In Progress')
      );
      if (!matched) {
        throw new Error('Status update notification not found for citizen');
      }
    });

    console.log('\n----------------------------------------');
    console.log(`Summary: ${passes} Passed, ${fails} Failed`);
    console.log('----------------------------------------\n');

    if (fails === 0) {
      console.log('🎉 ALL SMOKE TESTS PASSED [100%]\n');
      process.exit(0);
    } else {
      console.error('❌ SOME SMOKE TESTS FAILED\n');
      process.exit(1);
    }
  } catch (error) {
    console.error('Smoke test suite encountered critical error:', error);
    process.exit(1);
  } finally {
    if (serverProcess) {
      serverProcess.kill();
    }
  }
}

runSmokeTests();
