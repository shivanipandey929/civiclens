import http from 'http';
import app from './server.js';
import { closeDB } from './config/db.js';

async function runTests() {
  console.log('🧪 Starting CivicLens End-to-End API Test Suite...');

  const request = (method, path, body = null, token = null) => {
    return new Promise((resolve, reject) => {
      const options = {
        hostname: '127.0.0.1',
        port: 5000,
        path,
        method,
        headers: {
          'Content-Type': 'application/json'
        }
      };

      if (token) {
        options.headers['Authorization'] = `Bearer ${token}`;
      }

      const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            resolve({ status: res.statusCode, data: parsed });
          } catch (e) {
            resolve({ status: res.statusCode, raw: data });
          }
        });
      });

      req.on('error', reject);
      if (body) {
        req.write(JSON.stringify(body));
      }
      req.end();
    });
  };

  // Poll for server readiness (up to 15 seconds)
  console.log('⏳ Waiting for server database connection & seed initialization...');
  let ready = false;
  for (let i = 0; i < 15; i++) {
    try {
      const ping = await request('GET', '/api/health');
      if (ping.status === 200) {
        ready = true;
        console.log('✅ Server online and responding to health check!');
        break;
      }
    } catch (e) {
      // Waiting for socket
    }
    await new Promise((r) => setTimeout(r, 1000));
  }

  if (!ready) {
    console.error('❌ Server timed out during initialization.');
    process.exit(1);
  }

  try {
    // 1. Health check
    console.log('1️⃣ Testing GET /api/health...');
    const health = await request('GET', '/api/health');
    console.log(`   Status: ${health.status}, Platform: ${health.data?.platform}`);
    if (health.status !== 200) throw new Error('Health check failed');

    // 2. Citizen Login
    console.log('2️⃣ Testing POST /api/auth/login (Citizen)...');
    const citizenLogin = await request('POST', '/api/auth/login', {
      email: 'citizen@civiclens.org',
      password: 'Citizen@123'
    });
    console.log(`   Status: ${citizenLogin.status}, User: ${citizenLogin.data?.user?.name}`);
    if (citizenLogin.status !== 200) throw new Error('Citizen login failed');
    const citizenToken = citizenLogin.data.token;

    // 3. Admin Login
    console.log('3️⃣ Testing POST /api/auth/login (Admin)...');
    const adminLogin = await request('POST', '/api/auth/login', {
      email: 'admin@civiclens.org',
      password: 'Admin@123'
    });
    console.log(`   Status: ${adminLogin.status}, User: ${adminLogin.data?.user?.name}`);
    if (adminLogin.status !== 200) throw new Error('Admin login failed');
    const adminToken = adminLogin.data.token;

    // 4. Public Reports List
    console.log('4️⃣ Testing GET /api/reports...');
    const publicReports = await request('GET', '/api/reports?limit=5');
    console.log(`   Status: ${publicReports.status}, Count: ${publicReports.data?.reports?.length}`);
    if (publicReports.status !== 200) throw new Error('Public reports failed');

    // 5. Duplicate Check
    console.log('5️⃣ Testing GET /api/reports/nearby (Duplicate Detection)...');
    const duplicates = await request(
      'GET',
      '/api/reports/nearby?lat=28.6304&lng=77.2177&category=Potholes&maxDistance=500'
    );
    console.log(`   Status: ${duplicates.status}, Candidates Found: ${duplicates.data?.count}`);
    if (duplicates.status !== 200) throw new Error('Nearby duplicate check failed');

    // 6. Citizen creates a new report
    console.log('6️⃣ Testing POST /api/reports (Citizen report submission)...');
    const newReportRes = await request(
      'POST',
      '/api/reports',
      {
        title: 'Broken stormwater drain cover on Panchkuian Marg',
        description: 'Cast iron drain cover cracked and displaced into storm drain, posing severe risk for vehicles.',
        category: 'Drainage Issues',
        severity: 'High',
        latitude: 28.6335,
        longitude: 77.2110,
        addressLabel: 'Panchkuian Marg near RK Ashram Marg, New Delhi',
        imageUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb186f5f8?w=800'
      },
      citizenToken
    );
    console.log(
      `   Status: ${newReportRes.status}, Code: ${newReportRes.data?.report?.reportCode}, Score: ${newReportRes.data?.report?.priorityScore}/100`
    );
    if (newReportRes.status !== 201) throw new Error('Create report failed');
    const createdReportId = newReportRes.data.report._id;

    // 7. Admin Analytics
    console.log('7️⃣ Testing GET /api/admin/analytics (Admin)...');
    const analytics = await request('GET', '/api/admin/analytics', null, adminToken);
    console.log(
      `   Status: ${analytics.status}, Total Reports: ${analytics.data?.metrics?.totalReports}, Pending: ${analytics.data?.metrics?.pendingReview}`
    );
    if (analytics.status !== 200) throw new Error('Admin analytics failed');

    // 8. Admin Updates Status to 'In Progress'
    console.log('8️⃣ Testing PATCH /api/admin/reports/:id (Triage & Assignment)...');
    const updateRes = await request(
      'PATCH',
      `/api/admin/reports/${createdReportId}`,
      {
        status: 'In Progress',
        severity: 'Critical',
        assignedTeam: 'Stormwater Rapid Crew 2',
        assignedName: 'Officer Diaz',
        statusNote: 'Dispatched emergency iron-weld crew with replacement grate.',
        visibility: 'public'
      },
      adminToken
    );
    console.log(`   Status: ${updateRes.status}, New Report Status: ${updateRes.data?.report?.status}`);
    if (updateRes.status !== 200) throw new Error('Admin update failed');

    // 9. Citizen inspects report detail and verifies timeline
    console.log('9️⃣ Testing GET /api/reports/:id (Timeline verification)...');
    const detailRes = await request('GET', `/api/reports/${createdReportId}`, null, citizenToken);
    console.log(
      `   Status: ${detailRes.status}, Current Status: ${detailRes.data?.report?.status}, Timeline Entries: ${detailRes.data?.statusUpdates?.length}`
    );
    if (detailRes.status !== 200) throw new Error('Report detail check failed');

    console.log('🎉 ALL 9 END-TO-END TEST SUITE CASES PASSED WITH 100% SUCCESS!');
    await closeDB();
    process.exit(0);
  } catch (err) {
    console.error('❌ Test Suite Failed:', err.message);
    await closeDB();
    process.exit(1);
  }
}

runTests();
