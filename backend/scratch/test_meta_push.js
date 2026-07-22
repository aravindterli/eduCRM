const { PrismaClient } = require('@prisma/client');
const axios = require('axios');
const p = new PrismaClient();

const CAMPAIGN_ID = 'b5a1fb6a-9b55-4770-9812-814b0504e770';
const TENANT_ID = 'd826f8f2-8e39-4391-9b24-bf433eee0602';

async function main() {
  const campaign = await p.adCampaign.findUnique({ where: { id: CAMPAIGN_ID } });
  if (!campaign) {
    console.error('Campaign not found in DB');
    return;
  }

  // Get credentials
  const tenant = await p.tenant.findUnique({
    where: { id: TENANT_ID },
    select: { config: true }
  });
  const config = tenant.config || {};
  const metaLeads = config.metaLeads || {};
  const accessToken = metaLeads.accessToken;
  const adAccountId = metaLeads.adAccountId;
  const pageId = metaLeads.pageId;

  console.log('Using credentials:');
  console.log('  adAccountId:', adAccountId);
  console.log('  pageId:', pageId);

  // 1 — Create Campaign
  console.log('Creating Meta campaign...');
  try {
    const campaignRes = await axios.post(
      `https://graph.facebook.com/v19.0/act_${adAccountId}/campaigns`,
      {
        name: campaign.name,
        objective: 'OUTCOME_LEADS',
        status: 'ACTIVE',
        special_ad_categories: [],
        access_token: accessToken,
      }
    );
    const externalCampaignId = campaignRes.data.id;
    console.log('✅ Campaign created. External ID:', externalCampaignId);

    // 2 — Create Ad Set
    console.log('Creating Meta adset...');
    const targeting = campaign.targeting || {};
    const targeting_spec = {
      age_min: targeting.ageMin || 18,
      age_max: targeting.ageMax || 65,
      genders: targeting.genders?.map((g) => g === 'MALE' ? 1 : 2) || [],
      geo_locations: {
        cities: (targeting.locations || []).map((loc) => ({ name: loc, country: 'IN' })),
        country_groups: (targeting.locations || []).length === 0 ? ['india'] : undefined,
      },
      interests: (targeting.interests || []).map((i) => ({ name: i })),
    };

    const budgetField = campaign.budgetType === 'LIFETIME' ? 'lifetime_budget' : 'daily_budget';
    const budgetValue = Math.round(campaign.budgetAmount * 100);

    const adSetRes = await axios.post(
      `https://graph.facebook.com/v19.0/act_${adAccountId}/adsets`,
      {
        name: `${campaign.name} — Ad Set`,
        campaign_id: externalCampaignId,
        [budgetField]: budgetValue,
        billing_event: 'IMPRESSIONS',
        optimization_goal: 'LEADS',
        targeting: targeting_spec,
        start_time: campaign.startDate ? new Date(campaign.startDate).toISOString() : undefined,
        end_time: campaign.endDate ? new Date(campaign.endDate).toISOString() : undefined,
        status: 'ACTIVE',
        access_token: accessToken,
      }
    );
    const externalAdSetId = adSetRes.data.id;
    console.log('✅ Ad Set created. External ID:', externalAdSetId);

  } catch (err) {
    if (err.response) {
      console.error('❌ Status:', err.response.status);
      console.error('❌ Data:', JSON.stringify(err.response.data, null, 2));
    } else {
      console.error('❌ Generic Error:', err.message);
    }
  }
}

main()
  .catch(e => console.error(e))
  .finally(() => p.$disconnect());
