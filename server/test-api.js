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

    // 10. Citizen "Me too" Upvote
    console.log('🔟 Testing POST /api/reports/:id/upvote (Corroboration)...');
    const upvoteRes = await request('POST', `/api/reports/${createdReportId}/upvote`, null, citizenToken);
    console.log(`   Status: ${upvoteRes.status}, Upvoted: ${upvoteRes.data?.upvoted}, Count: ${upvoteRes.data?.upvoteCount}`);
    if (upvoteRes.status !== 200 || !upvoteRes.data?.upvoted) throw new Error('Upvote test failed');

    // 11. Public Comments
    console.log('1️⃣1️⃣ Testing POST & GET /api/reports/:id/comments (Discussion thread)...');
    const addCommentRes = await request(
      'POST',
      `/api/reports/${createdReportId}/comments`,
      { text: 'Verified from location. Pedestrians should take alternate walkway.' },
      citizenToken
    );
    console.log(`   Status: ${addCommentRes.status}, Comment ID: ${addCommentRes.data?.comment?._id}`);
    if (addCommentRes.status !== 201) throw new Error('Add comment test failed');

    const getCommentsRes = await request('GET', `/api/reports/${createdReportId}/comments`);
    console.log(`   Status: ${getCommentsRes.status}, Comments count: ${getCommentsRes.data?.comments?.length}`);
    if (getCommentsRes.status !== 200 || getCommentsRes.data?.comments?.length < 1) throw new Error('Get comments test failed');

    // 12. Notifications
    console.log('1️⃣2️⃣ Testing GET & PATCH /api/notifications (Notifications system)...');
    const notifsRes = await request('GET', '/api/notifications', null, citizenToken);
    console.log(`   Status: ${notifsRes.status}, Unread: ${notifsRes.data?.unreadCount}`);
    if (notifsRes.status !== 200) throw new Error('Get notifications test failed');

    const readAllRes = await request('PATCH', '/api/notifications/read-all', null, citizenToken);
    console.log(`   Status: ${readAllRes.status}, Success: ${readAllRes.data?.success}`);
    if (readAllRes.status !== 200) throw new Error('Mark all notifications read failed');

    // 13. Admin Activity Feed
    console.log('1️⃣3️⃣ Testing GET /api/admin/activity (Activity feed)...');
    const activityRes = await request('GET', '/api/admin/activity', null, adminToken);
    console.log(`   Status: ${activityRes.status}, Events: ${activityRes.data?.events?.length}`);
    if (activityRes.status !== 200) throw new Error('Admin activity feed test failed');

    // 14. Admin CSV Export
    console.log('1️⃣4️⃣ Testing GET /api/admin/reports/export (CSV export)...');
    const exportRes = await request('GET', '/api/admin/reports/export', null, adminToken);
    console.log(`   Status: ${exportRes.status}`);
    if (exportRes.status !== 200) throw new Error('Admin CSV export test failed');

    // 15. Admin Bulk Update
    console.log('1️⃣5️⃣ Testing PATCH /api/admin/reports/bulk (Bulk operations)...');
    const bulkRes = await request(
      'PATCH',
      '/api/admin/reports/bulk',
      { reportIds: [createdReportId], status: 'Verified' },
      adminToken
    );
    console.log(`   Status: ${bulkRes.status}, Updated: ${bulkRes.data?.updatedCount}`);
    if (bulkRes.status !== 200 || bulkRes.data?.updatedCount !== 1) throw new Error('Admin bulk update test failed');

    console.log('🎉 ALL 15 END-TO-END TEST SUITE CASES PASSED WITH 100% SUCCESS!');
    await closeDB();
    process.exit(0);
  } catch (err) {
    console.error('❌ Test Suite Failed:', err.message);
    await closeDB();
    process.exit(1);
  }
}

runTests();
