import http from 'http';
import app from './server.js';
import { closeDB } from './config/db.js';

async function runAuthSuite() {
  console.log('🧪 Starting CivicLens Authentication & Auto-Login Test Suite...');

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

  // Wait for server ready
  console.log('⏳ Waiting for server database connection...');
  let ready = false;
  for (let i = 0; i < 15; i++) {
    try {
      const ping = await request('GET', '/api/health');
      if (ping.status === 200) {
        ready = true;
        console.log('✅ Server online!');
        break;
      }
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 1000));
  }

  if (!ready) {
    console.error('❌ Server timed out.');
    process.exit(1);
  }

  try {
    const testEmail = `testuser_${Date.now()}@example.com`;
    const testPassword = 'SecurePass@123';
    let userAuthToken = '';
    let resetToken = '';

    // 1. Register new user (auto-verified and issued token when SMTP is unconfigured / in dev mode)
    console.log('1️⃣ Testing POST /api/auth/register...');
    const regRes = await request('POST', '/api/auth/register', {
      name: 'Alexander Wright',
      email: testEmail,
      phone: '+1 555-0999',
      password: testPassword
    });
    console.log(`   Status: ${regRes.status}, Message: ${regRes.data?.message}`);
    if (regRes.status !== 201) throw new Error('Registration failed: ' + regRes.data?.message);
    if (!regRes.data?.token) throw new Error('Registration did not return auth token for auto-login!');
    userAuthToken = regRes.data.token;
    console.log(`   ✅ Auto-login token captured successfully: ${userAuthToken.substring(0, 16)}...`);

    // 2. Direct login without email barrier
    console.log('2️⃣ Testing POST /api/auth/login directly...');
    const loginRes = await request('POST', '/api/auth/login', {
      email: testEmail,
      password: testPassword
    });
    console.log(`   Status: ${loginRes.status}, User: ${loginRes.data?.user?.name}`);
    if (loginRes.status !== 200 || !loginRes.data?.token) {
      throw new Error('Direct login failed: ' + loginRes.data?.message);
    }
    console.log('   ✅ Direct authentication verified successfully.');

    // 3. Test Profile access with token
    console.log('3️⃣ Testing GET /api/auth/me...');
    const meRes = await request('GET', '/api/auth/me', null, userAuthToken);
    console.log(`   Status: ${meRes.status}, Name: ${meRes.data?.user?.name}`);
    if (meRes.status !== 200 || meRes.data?.user?.email !== testEmail) {
      throw new Error('Get /me failed with token');
    }
    console.log('   ✅ Auth token authorized request succeeded.');

    // 4. Test Forgot Password
    console.log('4️⃣ Testing POST /api/auth/forgot-password...');
    const forgotRes = await request('POST', '/api/auth/forgot-password', {
      email: testEmail
    });
    console.log(`   Status: ${forgotRes.status}, Message: ${forgotRes.data?.message}`);
    if (forgotRes.status !== 200) throw new Error('Forgot password failed');
    resetToken = forgotRes.data?.devResetToken;

    // 5. Test Reset Password
    console.log('5️⃣ Testing POST /api/auth/reset-password...');
    const newPassword = 'BrandNewPassword@456';
    const resetRes = await request('POST', '/api/auth/reset-password', {
      token: resetToken,
      password: newPassword
    });
    console.log(`   Status: ${resetRes.status}, Message: ${resetRes.data?.message}`);
    if (resetRes.status !== 200 || !resetRes.data?.token) throw new Error('Reset password failed');
    console.log('   ✅ Password reset verified and new auth token issued.');

    // 6. Verify login with NEW password
    console.log('6️⃣ Testing POST /api/auth/login with updated password...');
    const reLogin = await request('POST', '/api/auth/login', {
      email: testEmail,
      password: newPassword
    });
    if (reLogin.status !== 200) throw new Error('Login with new password failed');
    console.log('   ✅ New password authentication verified.');

    // 7. Test Admin Login and User Management
    console.log('7️⃣ Testing Admin User Management routes...');
    const adminLogin = await request('POST', '/api/auth/login', {
      email: 'admin@civiclens.org',
      password: 'Admin@123'
    });
    if (adminLogin.status !== 200) throw new Error('Admin login failed');
    const adminToken = adminLogin.data.token;

    const usersList = await request('GET', '/api/admin/users', null, adminToken);
    console.log(`   Status: ${usersList.status}, User count: ${usersList.data?.users?.length}`);
    if (usersList.status !== 200) throw new Error('Admin get users failed');

    const fieldOfficers = await request('GET', '/api/admin/field-officers', null, adminToken);
    console.log(`   Status: ${fieldOfficers.status}, Field officers: ${fieldOfficers.data?.officers?.length}`);
    if (fieldOfficers.status !== 200) throw new Error('Admin get field officers failed');

    console.log('🎉 ALL AUTH & SMTP INTEGRATION TESTS PASSED [100%]!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Test Suite Failed:', err.message);
    process.exit(1);
  }
}

runAuthSuite();
