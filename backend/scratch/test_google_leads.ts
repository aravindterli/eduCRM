import prisma from '../config/prisma';
import axios from 'axios';

async function runTest() {
  console.log('--- Google Ads Webhook Test ---');

  // 1. Fetch active tenant
  const tenant = await prisma.tenant.findFirst();
  if (!tenant) {
    console.error('No tenant found in the database! Seed the database first.');
    return;
  }
  const tenantId = tenant.id;
  console.log(`Using Tenant: ${tenant.name} (${tenantId})`);

  // 2. Set or configure a Google Ads webhook key in tenant config for testing
  const config = (tenant.config as any) || {};
  const testKey = 'test_google_ads_key_123';
  config.googleAds = {
    webhookKey: testKey
  };

  await prisma.tenant.update({
    where: { id: tenantId },
    data: { config }
  });
  console.log(`Configured Google Ads Webhook Key to: "${testKey}" for tenant.`);

  // 3. Create a Google Ads campaign for this tenant to test auto-linking
  const testCampaign = await prisma.campaign.create({
    data: {
      tenantId,
      name: 'Google Ads Search Campaign 2026',
      source: 'Google Ads',
      startDate: new Date()
    }
  });
  console.log(`Created test campaign: "${testCampaign.name}"`);

  // 4. Fire the mock Google Ads webhook payload
  const mockPayload = {
    google_key: testKey,
    lead_id: 'mock-google-lead-id-999',
    campaign_id: 11223344,
    adgroup_id: 556677,
    creative_id: 889900,
    form_id: 443322,
    gcl_id: 'mock-gclid-xyz-789',
    is_test: true,
    api_version: '1.0',
    user_column_data: [
      {
        column_id: 'FIRST_NAME',
        string_value: 'Jane'
      },
      {
        column_id: 'LAST_NAME',
        string_value: 'Doe'
      },
      {
        column_id: 'PHONE_NUMBER',
        string_value: '+919999988888'
      },
      {
        column_id: 'EMAIL',
        string_value: 'jane.doe.test@gmail.com'
      },
      {
        column_id: 'CITY',
        string_value: 'Mumbai'
      },
      {
        column_id: 'QUALIFICATION',
        string_value: 'B.Tech'
      }
    ]
  };

  const webhookUrl = `http://localhost:5000/api/v1/leads/webhook/google-ads?tenantId=${tenantId}`;
  console.log(`Sending POST request to ${webhookUrl}...`);

  try {
    const res = await axios.post(webhookUrl, mockPayload);
    console.log('Response Status:', res.status);
    console.log('Response Data:', JSON.stringify(res.data, null, 2));

    // 5. Verify lead was created in database
    const createdLead = await prisma.lead.findFirst({
      where: {
        tenantId,
        email: 'jane.doe.test@gmail.com'
      },
      include: {
        campaign: true
      }
    });

    if (createdLead) {
      console.log('SUCCESS: Lead successfully created in DB!');
      console.log('Lead Name:', createdLead.name);
      console.log('Lead Phone:', createdLead.phone);
      console.log('Lead Location:', createdLead.location);
      console.log('Associated Campaign:', createdLead.campaign?.name || 'None');
      console.log('Additional Data:', JSON.stringify(createdLead.additionalData, null, 2));
    } else {
      console.error('FAILURE: Lead was not found in the database.');
    }

    // Clean up test campaign
    await prisma.campaign.delete({ where: { id: testCampaign.id } });
    console.log('Cleaned up test campaign.');

  } catch (error: any) {
    console.error('Request failed:', error.response?.data || error.message);
  }
}

runTest()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
