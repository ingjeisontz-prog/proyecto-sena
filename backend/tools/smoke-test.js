const axios = require('axios');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const ADMIN = { email: 'jeison@tecnologia.com', password: 'admin123' };

async function run() {
  console.log('Smoke test starting against', BASE);
  try {
    // Login
    const loginRes = await axios.post(`${BASE}/api/auth/login`, ADMIN, { timeout: 5000 });
    console.log('Login response status:', loginRes.status);
    console.log('Login response data keys:', Object.keys(loginRes.data));

    const token = loginRes.data.token || loginRes.data?.data?.token || loginRes.data?.accessToken;
    if (!token) {
      console.error('No token found in login response. Full payload:\n', loginRes.data);
      process.exit(2);
    }

    const headers = { Authorization: `Bearer ${token}` };

    // Endpoints to test
    const endpoints = [
      { path: '/api/usuarios', name: 'usuarios' },
      { path: '/api/categorias', name: 'categorias' },
      { path: '/api/productos', name: 'productos' },
    ];

    for (const ep of endpoints) {
      try {
        const res = await axios.get(`${BASE}${ep.path}`, { headers, timeout: 5000 });
        console.log(`\n=== ${ep.name.toUpperCase()} ===`);
        console.log('status:', res.status);
        if (Array.isArray(res.data)) {
          console.log('items:', Math.min(res.data.length, 5));
          if (res.data.length > 0) console.log('first:', res.data[0]);
        } else if (res.data && typeof res.data === 'object') {
          const keys = Object.keys(res.data);
          console.log('response keys:', keys);
          if (res.data.data && Array.isArray(res.data.data)) {
            console.log('items:', Math.min(res.data.data.length, 5));
            if (res.data.data.length > 0) console.log('first:', res.data.data[0]);
          } else {
            console.log('body sample:', JSON.stringify(res.data).slice(0, 300));
          }
        } else {
          console.log('response (raw):', String(res.data).slice(0, 300));
        }
      } catch (err) {
        console.error(`Error calling ${ep.path}:`, err.response ? err.response.status : err.message);
        if (err.response) console.error('body:', err.response.data);
      }
    }

    console.log('\nSmoke test completed');
    process.exit(0);
  } catch (err) {
    console.error('Smoke test failed:', err.message);
    if (err.response) console.error('response body:', err.response.data);
    process.exit(1);
  }
}

run();
