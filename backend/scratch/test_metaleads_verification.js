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

    console.log('\n3. Testing MetaLeads verification with MISSING credentials...');
    const verifyFail1 = await fetch(`${baseURL}/tenant/connectors/test`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        type: 'MetaLeads',
        config: {
          accessToken: '',
          pageId: ''
        }
      })
    });
    
    const failData1 = await verifyFail1.json();
    console.log('Response status:', verifyFail1.status);
    console.log('Response data:', failData1);
    
    if (verifyFail1.status === 400 && failData1.message.includes('required')) {
      console.log('✅ Succeeded in rejecting empty parameters.');
    } else {
      console.log('❌ Error: Expected parameters required error.');
    }
    
    console.log('\n4. Testing MetaLeads verification with INVALID credentials (should fail with Meta OAuthException)...');
    const verifyFail2 = await fetch(`${baseURL}/tenant/connectors/test`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        type: 'MetaLeads',
        config: {
          accessToken: 'invalid_access_token_123',
          pageId: 'invalid_page_id_456'
        }
      })
    });
    
    const failData2 = await verifyFail2.json();
    console.log('Response status:', verifyFail2.status);
    console.log('Response data:', failData2);
    
    if (verifyFail2.status === 400 && failData2.message.includes('verification failed')) {
      console.log('✅ Succeeded in attempting connection and getting Graph API error.');
    } else {
      console.log('❌ Error: Expected Graph API authentication failure.');
    }

  } catch (error) {
    console.error('❌ Test execution failed:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

run();
