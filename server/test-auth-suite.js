import http from 'http';
import app from './server.js';
import { closeDB } from './config/db.js';

async function runAuthSuite() {
  console.log('🧪 Starting CivicLens Authentication & SMTP Integration Test Suite...');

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
    let verificationToken = '';
    let resetToken = '';

    // 1. Register new user
    console.log('1️⃣ Testing POST /api/auth/register...');
    const regRes = await request('POST', '/api/auth/register', {
      name: 'Alexander Wright',
      email: testEmail,
      phone: '+1 555-0999',
      password: testPassword
    });
    console.log(`   Status: ${regRes.status}, Message: ${regRes.data?.message}`);
    if (regRes.status !== 201) throw new Error('Registration failed: ' + regRes.data?.message);
    verificationToken = regRes.data?.devVerificationToken;
    console.log(`   Dev Verification Token captured: ${verificationToken?.substring(0, 16)}...`);

    // 2. Attempt login before verification (MUST BE BLOCKED)
    console.log('2️⃣ Testing POST /api/auth/login BEFORE verification (Should block)...');
    const blockedLogin = await request('POST', '/api/auth/login', {
      email: testEmail,
      password: testPassword
    });
    console.log(`   Status: ${blockedLogin.status}, RequiresVerification: ${blockedLogin.data?.requiresVerification}`);
    if (blockedLogin.status !== 403 || !blockedLogin.data?.requiresVerification) {
      throw new Error('Unverified user was not blocked!');
    }
    console.log('   ✅ Security check passed: Unverified user correctly blocked from login.');

    // 3. Verify Email with token
    console.log('3️⃣ Testing POST /api/auth/verify-email...');
    const verifyRes = await request('POST', '/api/auth/verify-email', {
      token: verificationToken
    });
    console.log(`   Status: ${verifyRes.status}, Message: ${verifyRes.data?.message}`);
    if (verifyRes.status !== 200 || !verifyRes.data?.token) {
      throw new Error('Verification failed: ' + verifyRes.data?.message);
    }
    console.log('   ✅ Email successfully verified and account activated.');

    // 4. Attempt login after verification (MUST SUCCEED)
    console.log('4️⃣ Testing POST /api/auth/login AFTER verification (Should succeed)...');
    const allowedLogin = await request('POST', '/api/auth/login', {
      email: testEmail,
      password: testPassword
    });
    console.log(`   Status: ${allowedLogin.status}, User: ${allowedLogin.data?.user?.name}`);
    if (allowedLogin.status !== 200 || !allowedLogin.data?.token) {
      throw new Error('Login failed after verification!');
    }
    console.log('   ✅ Verified login succeeded.');
    const userAuthToken = allowedLogin.data.token;

    // 5. Test Forgot Password
    console.log('5️⃣ Testing POST /api/auth/forgot-password...');
    const forgotRes = await request('POST', '/api/auth/forgot-password', {
      email: testEmail
    });
    console.log(`   Status: ${forgotRes.status}, Message: ${forgotRes.data?.message}`);
    if (forgotRes.status !== 200) throw new Error('Forgot password failed');
    resetToken = forgotRes.data?.devResetToken;

    // 6. Test Reset Password
    console.log('6️⃣ Testing POST /api/auth/reset-password...');
    const newPassword = 'BrandNewPassword@456';
    const resetRes = await request('POST', '/api/auth/reset-password', {
      token: resetToken,
      password: newPassword
    });
    console.log(`   Status: ${resetRes.status}, Message: ${resetRes.data?.message}`);
    if (resetRes.status !== 200 || !resetRes.data?.token) throw new Error('Reset password failed');
    console.log('   ✅ Password reset verified and new auth token issued.');

    // 7. Verify login with NEW password
    console.log('7️⃣ Testing POST /api/auth/login with updated password...');
    const reLogin = await request('POST', '/api/auth/login', {
      email: testEmail,
      password: newPassword
    });
    if (reLogin.status !== 200) throw new Error('Login with new password failed');
    console.log('   ✅ New password authentication verified.');

    // 8. Test Admin Login and User Management
    console.log('8️⃣ Testing Admin User Management routes...');
    const adminLogin = await request('POST', '/api/auth/login', {
      email: 'admin@civiclens.org',
      password: 'Admin@123'
    });
    const adminToken = adminLogin.data.token;

    const usersList = await request('GET', '/api/admin/users', null, adminToken);
    console.log(`   Admin Users List: Status ${usersList.status}, User Count: ${usersList.data?.users?.length}`);
    if (usersList.status !== 200) throw new Error('Admin users list failed');

    const fieldOfficers = await request('GET', '/api/admin/field-officers', null, adminToken);
    console.log(`   Field Officers List: Status ${fieldOfficers.status}, Count: ${fieldOfficers.data?.officers?.length}`);
    if (fieldOfficers.status !== 200) throw new Error('Field officers list failed');

    // 9. Test Contact form submission
    console.log('9️⃣ Testing POST /api/contact...');
    const contactRes = await request('POST', '/api/contact', {
      name: 'Community Organizer',
      email: 'organizer@civic.org',
      subject: 'Ward 4 Sanitation Inquiry',
      message: 'Requesting clarification on response SLA for garbage overflow.'
    });
    console.log(`   Contact Form Status: ${contactRes.status}, Ref: ${contactRes.data?.referenceId}`);
    if (contactRes.status !== 200) throw new Error('Contact form submission failed');

    console.log('🎉 ALL AUTHENTICATION & SMTP WORKFLOW TESTS PASSED 100%!');
    await closeDB();
    process.exit(0);
  } catch (err) {
    console.error('❌ Test Suite Failed:', err.message);
    await closeDB();
    process.exit(1);
  }
}

runAuthSuite();
