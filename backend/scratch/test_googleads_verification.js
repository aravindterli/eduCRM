const { PrismaClient } = require('@prisma/client');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'educrm_secret_key_2026_safe_and_secure';
const baseURL = 'http://localhost:5000/api/v1';

async function run() {
  try {
    console.log('1. Querying a Superadmin user from database...');
    const user = await prisma.user.findFirst({
      where: {
        role: {
          type: 'SUPERADMIN'
        }
      },
      include: {
        role: true,
        tenant: true
      }
    });

    if (!user) {
      throw new Error('No SUPERADMIN user found in database.');
    }

    console.log(`Found user: ${user.email} (Tenant ID: ${user.tenantId})`);

    // 2. Generate a valid token programmatically
    const token = jwt.sign({
      id: user.id,
      email: user.email,
      role: user.role.type,
      tenantId: user.tenantId,
      sector: user.tenant?.sector || 'GENERIC'
    }, JWT_SECRET, { expiresIn: '24h' });

    console.log('✅ Generated valid JWT token.');

    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    console.log('\n3. Testing Google Ads verification WITH webhookKey...');
    const verifySuccessRes = await fetch(`${baseURL}/tenant/connectors/test`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        type: 'GoogleAds',
        config: {
          webhookKey: 'test_secret_passkey'
        }
      })
    });
    
    const successData = await verifySuccessRes.json();
    console.log('Response status:', verifySuccessRes.status);
    console.log('Response data:', successData);
    
    console.log('\n4. Testing Google Ads verification WITHOUT webhookKey...');
    const verifyFailRes = await fetch(`${baseURL}/tenant/connectors/test`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        type: 'GoogleAds',
        config: {
          webhookKey: ''
        }
      })
    });
    
    const failData = await verifyFailRes.json();
    console.log('Response status:', verifyFailRes.status);
    console.log('Response data:', failData);
    
    if (verifyFailRes.status === 400) {
      console.log('✅ Succeeded in failing (Webhook Key is required).');
    } else {
      console.log('❌ Error: Expected status 400 but got:', verifyFailRes.status);
    }

  } catch (error) {
    console.error('❌ Test execution failed:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

run();
