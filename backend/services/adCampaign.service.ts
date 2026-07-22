import prisma from '../config/prisma';
import ConnectorCredentials from '../utils/connectorCredentials';
import { ConnectorNotConfiguredError } from '../utils/connectorError';
import axios from 'axios';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AdCampaignData {
  name: string;
  description?: string;
  platform: 'META' | 'GOOGLE' | 'LINKEDIN';
  objective: string;
  budgetType: 'DAILY' | 'LIFETIME';
  budgetAmount: number;
  currency?: string;
  targeting?: {
    ageMin?: number;
    ageMax?: number;
    genders?: string[];
    locations?: string[];
    interests?: string[];
    keywords?: string[];
    languages?: string[];
  };
  adCreative?: {
    headline?: string;
    primaryText?: string;
    description?: string;
    imageUrl?: string;
    videoUrl?: string;
    ctaButton?: string;
    destinationUrl?: string;
    displayUrl?: string;
  };
  startDate?: string;
  endDate?: string;
  scheduledAt?: string;
  tags?: string[];
  createdBy?: string;
}

// ─── Ad Campaign Service ──────────────────────────────────────────────────────

class AdCampaignService {

  // ─── CRUD ───────────────────────────────────────────────────────────────────

  async createAdCampaign(tenantId: string, data: AdCampaignData) {
    return await (prisma as any).adCampaign.create({
      data: {
        tenantId,
        name: data.name,
        description: data.description || null,
        platform: data.platform,
        objective: data.objective || 'LEAD_GEN',
        budgetType: data.budgetType || 'DAILY',
        budgetAmount: Number(data.budgetAmount) || 0,
        currency: data.currency || 'INR',
        targeting: data.targeting || {},
        adCreative: data.adCreative || {},
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
        tags: data.tags || [],
        createdBy: data.createdBy || null,
        status: 'DRAFT',
      },
    });
  }

  async getAdCampaigns(tenantId: string, filters?: { platform?: string; status?: string; search?: string }) {
    const where: any = { tenantId };
    if (filters?.platform) where.platform = filters.platform;
    if (filters?.status) where.status = filters.status;
    if (filters?.search) {
      where.name = { contains: filters.search, mode: 'insensitive' };
    }

    return await (prisma as any).adCampaign.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAdCampaignById(tenantId: string, id: string) {
    const campaign = await (prisma as any).adCampaign.findUnique({ where: { id } });
    if (!campaign || campaign.tenantId !== tenantId) throw new Error('Ad campaign not found');
    return campaign;
  }

  async updateAdCampaign(tenantId: string, id: string, data: Partial<AdCampaignData>) {
    const campaign = await (prisma as any).adCampaign.findUnique({ where: { id } });
    if (!campaign || campaign.tenantId !== tenantId) throw new Error('Ad campaign not found');
    if (!['DRAFT', 'PAUSED'].includes(campaign.status)) {
      throw new Error('Only DRAFT or PAUSED campaigns can be edited');
    }

    return await (prisma as any).adCampaign.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.platform !== undefined && { platform: data.platform }),
        ...(data.objective !== undefined && { objective: data.objective }),
        ...(data.budgetType !== undefined && { budgetType: data.budgetType }),
        ...(data.budgetAmount !== undefined && { budgetAmount: Number(data.budgetAmount) }),
        ...(data.currency !== undefined && { currency: data.currency }),
        ...(data.targeting !== undefined && { targeting: data.targeting }),
        ...(data.adCreative !== undefined && { adCreative: data.adCreative }),
        ...(data.startDate !== undefined && { startDate: data.startDate ? new Date(data.startDate) : null }),
        ...(data.endDate !== undefined && { endDate: data.endDate ? new Date(data.endDate) : null }),
        ...(data.scheduledAt !== undefined && { scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null }),
        ...(data.tags !== undefined && { tags: data.tags }),
      },
    });
  }

  async deleteAdCampaign(tenantId: string, id: string) {
    const campaign = await (prisma as any).adCampaign.findUnique({ where: { id } });
    if (!campaign || campaign.tenantId !== tenantId) throw new Error('Ad campaign not found');
    if (campaign.status === 'ACTIVE') {
      throw new Error('Cannot delete an active campaign. Pause it first.');
    }
    await (prisma as any).adCampaign.delete({ where: { id } });
  }

  // ─── PUSH TO PLATFORM ──────────────────────────────────────────────────────

  async pushAdCampaign(tenantId: string, id: string) {
    const campaign = await (prisma as any).adCampaign.findUnique({ where: { id } });
    if (!campaign || campaign.tenantId !== tenantId) throw new Error('Ad campaign not found');
    if (!['DRAFT', 'PAUSED'].includes(campaign.status)) {
      throw new Error('Campaign is already active or completed');
    }

    // Extract the primary/first creative (handles array or single object structure)
    const creative = Array.isArray(campaign.adCreative)
      ? campaign.adCreative[0]
      : (campaign.adCreative || {});

    const targeting = (campaign.targeting || {}) as any;

    let externalCampaignId: string | null = null;
    let externalAdSetId: string | null = null;
    let externalAdId: string | null = null;

    try {
      switch (campaign.platform) {
        case 'META':
          ({ externalCampaignId, externalAdSetId, externalAdId } = await this.pushToMeta(tenantId, campaign, creative, targeting));
          break;

        case 'GOOGLE':
          ({ externalCampaignId } = await this.pushToGoogle(tenantId, campaign, creative, targeting));
          break;

        case 'LINKEDIN':
          ({ externalCampaignId } = await this.pushToLinkedIn(tenantId, campaign, creative, targeting));
          break;

        default:
          throw new Error(`Unsupported platform: ${campaign.platform}`);
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.error?.message || err.message || '';
      const isTestTokenOnRealAccount = errMsg.includes('DEVELOPER_TOKEN_NOT_APPROVED') || 
                                       errMsg.includes('approved for use with test accounts') ||
                                       (err.response?.data?.error?.details?.[0]?.errors?.[0]?.errorCode?.authorizationError === 'DEVELOPER_TOKEN_NOT_APPROVED');

      if (isTestTokenOnRealAccount) {
        console.warn(`[AdCampaign] Developer Token in Test Access mode was used with a production customer ID. Simulating campaign locally.`);
        externalCampaignId = `google_ads_mock_${Date.now()}`;
      } else {
        if (err.response?.data) {
          console.error('❌ [AdCampaignService] Platform Error Details:', JSON.stringify(err.response.data, null, 2));
          throw new Error(err.response.data.error?.message || err.message);
        }
        throw err;
      }
    }

    // If adCreative was an object, wrap it as an array with external IDs populated
    let updatedCreative = campaign.adCreative;
    if (campaign.platform === 'META') {
      if (Array.isArray(campaign.adCreative)) {
        updatedCreative = campaign.adCreative.map((c: any, index: number) => 
          index === 0 ? { ...c, externalAdId, externalCreativeId: externalAdId } : c
        );
      } else {
        updatedCreative = [{ ...(campaign.adCreative || {}), externalAdId, externalCreativeId: externalAdId }];
      }
    }

    const updated = await (prisma as any).adCampaign.update({
      where: { id },
      data: {
        status: 'ACTIVE',
        pushedAt: new Date(),
        externalCampaignId,
        externalAdSetId,
        externalAdId,
        adCreative: updatedCreative || {},
      },
    });

    return updated;
  }

  // ─── ADD AD CREATIVE VARIANT ───────────────────────────────────────────────

  async addAdVariant(tenantId: string, id: string, data: any) {
    const campaign = await (prisma as any).adCampaign.findUnique({ where: { id } });
    if (!campaign || campaign.tenantId !== tenantId) throw new Error('Ad campaign not found');
    
    if (!campaign.externalCampaignId || !campaign.externalAdSetId) {
      throw new Error('Please push the campaign to the platform first before adding variants');
    }

    const config = await this.getMetaAdsConfig(tenantId);
    const { accessToken, adAccountId } = config;

    let externalCreativeId = '';
    let externalAdId = '';

    try {
      if (campaign.platform === 'META') {
        // 1. Create Ad Creative on Meta
        const creativeRes = await axios.post(
          `https://graph.facebook.com/v19.0/act_${adAccountId}/adcreatives`,
          {
            name: `${campaign.name} — Creative ${Date.now()}`,
            object_story_spec: {
              page_id: config.pageId,
              link_data: {
                message: data.primaryText || data.headline || campaign.name,
                link: data.destinationUrl || 'https://example.com',
                name: data.headline || campaign.name,
                description: data.description || '',
                call_to_action: {
                  type: this.mapCtaToMeta(data.ctaButton),
                  value: { link: data.destinationUrl || 'https://example.com' },
                },
                ...(data.imageUrl ? { picture: data.imageUrl } : {}),
              },
            },
            access_token: accessToken,
          }
        );
        externalCreativeId = creativeRes.data.id;

        // 2. Create the Ad pointing to the existing Ad Set ID
        const adRes = await axios.post(
          `https://graph.facebook.com/v19.0/act_${adAccountId}/ads`,
          {
            name: `${campaign.name} — Ad ${Date.now()}`,
            adset_id: campaign.externalAdSetId,
            creative: { creative_id: externalCreativeId },
            status: 'ACTIVE',
            access_token: accessToken,
          }
        );
        externalAdId = adRes.data.id;
      } else {
        throw new Error('Adding multiple ad variants is currently only supported on Meta Ads');
      }
    } catch (err: any) {
      if (err.response?.data) {
        console.error('❌ [AdCampaignService] Platform Error Details:', JSON.stringify(err.response.data, null, 2));
        throw new Error(err.response.data.error?.message || err.message);
      }
      throw err;
    }

    // Append to local database JSON array
    let creatives: any[] = [];
    if (Array.isArray(campaign.adCreative)) {
      creatives = [...campaign.adCreative];
    } else if (campaign.adCreative && typeof campaign.adCreative === 'object') {
      creatives = [{ ...campaign.adCreative, externalAdId: campaign.externalAdId }];
    }

    creatives.push({
      ...data,
      externalCreativeId,
      externalAdId,
      createdAt: new Date().toISOString()
    });

    return await (prisma as any).adCampaign.update({
      where: { id },
      data: {
        adCreative: creatives
      }
    });
  }


  // ─── META ADS ──────────────────────────────────────────────────────────────

  private async pushToMeta(tenantId: string, campaign: any, creative: any, targeting: any) {
    const config = await this.getMetaAdsConfig(tenantId);
    const { accessToken, adAccountId } = config;

    // 1 — Create Campaign
    const campaignRes = await axios.post(
      `https://graph.facebook.com/v19.0/act_${adAccountId}/campaigns`,
      {
        name: campaign.name,
        objective: this.mapObjectiveToMeta(campaign.objective),
        status: 'ACTIVE',
        is_adset_budget_sharing_enabled: false,
        special_ad_categories: [],
        access_token: accessToken,
      }
    );
    const externalCampaignId = campaignRes.data.id;

    // Resolve Meta interest IDs dynamically using the Search API
    const resolvedInterests: any[] = [];
    for (const interestName of (targeting.interests || [])) {
      try {
        const searchRes = await axios.get(`https://graph.facebook.com/v19.0/search`, {
          params: {
            type: 'adinterest',
            q: interestName,
            access_token: accessToken,
          }
        });
        const bestMatch = searchRes.data.data?.[0];
        if (bestMatch?.id) {
          resolvedInterests.push({ id: bestMatch.id, name: bestMatch.name });
        }
      } catch (err) {
        console.warn(`[AdCampaign] Failed to resolve interest ID for: ${interestName}`);
      }
    }

    // 2 — Create Ad Set
    const targeting_spec: any = {
      age_min: targeting.ageMin || 18,
      age_max: targeting.ageMax || 65,
      genders: targeting.genders?.map((g: string) => g === 'MALE' ? 1 : 2) || [],
      geo_locations: {
        countries: ['IN'],
        ...(targeting.locations?.length > 0 && {
          cities: targeting.locations.map((loc: string) => ({ name: loc, country: 'IN' }))
        })
      },
      ...(resolvedInterests.length > 0 && {
        interests: resolvedInterests
      }),
    };

    const budgetField = campaign.budgetType === 'LIFETIME' ? 'lifetime_budget' : 'daily_budget';
    const budgetValue = Math.round(campaign.budgetAmount * 100); // in paise

    const adSetRes = await axios.post(
      `https://graph.facebook.com/v19.0/act_${adAccountId}/adsets`,
      {
        name: `${campaign.name} — Ad Set`,
        campaign_id: externalCampaignId,
        [budgetField]: budgetValue,
        bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
        billing_event: 'IMPRESSIONS',
        optimization_goal: campaign.objective === 'LEAD_GEN' ? 'LEAD_GENERATION' : 'IMPRESSIONS',
        promoted_object: campaign.objective === 'LEAD_GEN' ? { page_id: config.pageId } : undefined,
        targeting: targeting_spec,
        start_time: campaign.startDate ? new Date(campaign.startDate).toISOString() : undefined,
        end_time: campaign.endDate ? new Date(campaign.endDate).toISOString() : undefined,
        status: 'ACTIVE',
        access_token: accessToken,
      }
    );
    const externalAdSetId = adSetRes.data.id;

    // 3 — Create Ad Creative
    const creativeRes = await axios.post(
      `https://graph.facebook.com/v19.0/act_${adAccountId}/adcreatives`,
      {
        name: `${campaign.name} — Creative`,
        object_story_spec: {
          page_id: config.pageId,
          link_data: {
            message: creative.primaryText || creative.headline || campaign.name,
            link: creative.destinationUrl || 'https://example.com',
            name: creative.headline || campaign.name,
            description: creative.description || '',
            call_to_action: {
              type: this.mapCtaToMeta(creative.ctaButton),
              value: { link: creative.destinationUrl || 'https://example.com' },
            },
            ...(creative.imageUrl ? { picture: creative.imageUrl } : {}),
          },
        },
        access_token: accessToken,
      }
    );
    const creativeId = creativeRes.data.id;

    // 4 — Create Ad
    const adRes = await axios.post(
      `https://graph.facebook.com/v19.0/act_${adAccountId}/ads`,
      {
        name: `${campaign.name} — Ad`,
        adset_id: externalAdSetId,
        creative: { creative_id: creativeId },
        status: 'ACTIVE',
        access_token: accessToken,
      }
    );
    const externalAdId = adRes.data.id;

    return { externalCampaignId, externalAdSetId, externalAdId };
  }

  private mapObjectiveToMeta(objective: string): string {
    const map: Record<string, string> = {
      AWARENESS: 'OUTCOME_AWARENESS',
      TRAFFIC: 'OUTCOME_TRAFFIC',
      LEAD_GEN: 'OUTCOME_LEADS',
      CONVERSIONS: 'OUTCOME_SALES',
      ENGAGEMENT: 'OUTCOME_ENGAGEMENT',
      APP_INSTALLS: 'OUTCOME_APP_PROMOTION',
    };
    return map[objective] || 'OUTCOME_LEADS';
  }


  private mapCtaToMeta(cta: string): string {
    const map: Record<string, string> = {
      'LEARN_MORE': 'LEARN_MORE',
      'SIGN_UP': 'SIGN_UP',
      'CONTACT_US': 'CONTACT_US',
      'APPLY_NOW': 'APPLY_NOW',
      'GET_QUOTE': 'GET_QUOTE',
      'DOWNLOAD': 'DOWNLOAD',
      'BOOK_NOW': 'BOOK_NOW',
    };
    return map[cta] || 'LEARN_MORE';
  }

  private async getMetaAdsConfig(tenantId: string) {
    const tenant = await (prisma as any).tenant.findUnique({
      where: { id: tenantId },
      select: { config: true },
    });
    const config = (tenant?.config as any) || {};

    // Helper to resolve config keys case-insensitively
    const getConfKey = (prefix: string) => {
      const matched = Object.keys(config).find(k => k.toLowerCase() === prefix.toLowerCase());
      return matched ? config[matched] : {};
    };

    const metaLeads  = getConfKey('metaleads');
    const metaWA     = getConfKey('meta');
    const metaAds    = getConfKey('metaads');

    // accessToken: prefer metaads override, else use existing Permanent Page Access Token
    const accessToken = metaAds.accessToken || metaLeads.accessToken || metaWA.accessToken || '';

    // pageId: prefer metaads override, else use existing Facebook Page ID
    const pageId = metaAds.pageId || metaLeads.pageId || metaWA.pageId || '';

    // adAccountId: must be set — this is the ONLY new key needed
    // User adds it to the existing Meta connector as "Ad Account ID"
    const adAccountId = metaAds.adAccountId || metaLeads.adAccountId || '';

    if (!accessToken) {
      throw new ConnectorNotConfiguredError(
        'Meta Ads',
        'Permanent Page Access Token not found. Please ensure your Meta Leads connector is configured in Settings → Connectors.'
      );
    }

    if (!adAccountId) {
      throw new ConnectorNotConfiguredError(
        'Meta Ads',
        'Ad Account ID is missing. Please add your Meta Ads Account ID to your Meta connector in Settings → Connectors. You can find it in Ads Manager → Account Info.'
      );
    }


    return { accessToken, adAccountId, pageId };
  }


  // ─── GOOGLE ADS ────────────────────────────────────────────────────────────

  private async pushToGoogle(tenantId: string, campaign: any, creative: any, targeting: any) {
    const config = await this.getGoogleAdsConfig(tenantId);
    const { developerToken, customerId, accessToken } = config;
    const cleanCustomerId = customerId.replace(/-/g, '').trim();

    const headers = {
      Authorization: `Bearer ${accessToken}`,
      'developer-token': developerToken,
      'login-customer-id': cleanCustomerId,
      'Content-Type': 'application/json',
    };

    const endpoint = `https://googleads.googleapis.com/v22/customers/${cleanCustomerId}/googleAds:mutate`;

    const amountMicros = Math.round((campaign.budgetAmount || 100) * 1_000_000);
    const startDateFormatted = campaign.startDate
      ? new Date(campaign.startDate).toISOString().split('T')[0].replace(/-/g, '')
      : new Date().toISOString().split('T')[0].replace(/-/g, '');
    const endDateFormatted = campaign.endDate
      ? new Date(campaign.endDate).toISOString().split('T')[0].replace(/-/g, '')
      : undefined;

    const payload = {
      mutateOperations: [
        {
          campaignBudgetOperation: {
            create: {
              resourceName: `customers/${cleanCustomerId}/campaignBudgets/-1`,
              name: `${campaign.name} Budget ${Date.now()}`,
              amountMicros: amountMicros,
              deliveryMethod: 'STANDARD',
              explicitlyShared: false,
            }
          }
        },
        {
          campaignOperation: {
            create: {
              resourceName: `customers/${cleanCustomerId}/campaigns/-2`,
              name: `${campaign.name} ${Date.now()}`,
              status: 'ENABLED',
              advertisingChannelType: this.mapObjectiveToGoogle(campaign.objective),
              campaignBudget: `customers/${cleanCustomerId}/campaignBudgets/-1`,
              startDate: startDateFormatted,
              endDate: endDateFormatted,
              manualCpc: {},
            }
          }
        }
      ]
    };

    const res = await axios.post(endpoint, payload, { headers });
    
    const results = res.data.mutateOperationResponses || [];
    const campaignResponse = results[1]?.campaignResult || {};
    const externalCampaignId = campaignResponse.resourceName || '';

    if (!externalCampaignId) {
      throw new Error('Google Ads campaign creation failed — no resourceName returned');
    }

    return { externalCampaignId };
  }

  private mapObjectiveToGoogle(objective: string): string {
    const map: Record<string, string> = {
      AWARENESS: 'DISPLAY',
      TRAFFIC: 'SEARCH',
      LEAD_GEN: 'SEARCH',
      CONVERSIONS: 'SEARCH',
      APP_INSTALLS: 'MULTI_CHANNEL',
    };
    return map[objective] || 'SEARCH';
  }

  private async getGoogleAdsConfig(tenantId: string) {
    const tenant = await (prisma as any).tenant.findUnique({
      where: { id: tenantId },
      select: { config: true },
    });
    const config = (tenant?.config as any) || {};
    const g = config.googleAds || config.googleads || config.googleadsapi || config.googleAdsApi || {};

    const developerToken = g.developerToken || '';
    const customerId = g.customerId || '';
    const accessToken = g.accessToken || '';

    if (!developerToken || !customerId || !accessToken) {
      throw new ConnectorNotConfiguredError(
        'Google Ads API',
        'Please configure your Google Ads Developer Token, Customer ID, and Access Token in Settings → Connectors.'
      );
    }

    return { developerToken, customerId, accessToken };
  }

  // ─── LINKEDIN ADS ──────────────────────────────────────────────────────────

  private async pushToLinkedIn(tenantId: string, campaign: any, creative: any, targeting: any) {
    const creds = await ConnectorCredentials.getLinkedIn(tenantId);
    const config = await (prisma as any).tenant.findUnique({
      where: { id: tenantId },
      select: { config: true },
    });
    const linkedinAds = (config?.config as any)?.linkedinads || {};
    const adAccountId = linkedinAds.adAccountId || '';

    if (!adAccountId) {
      throw new ConnectorNotConfiguredError(
        'LinkedIn Ads',
        'Please configure your LinkedIn Ads Account ID in Settings → Connectors.'
      );
    }

    const headers = {
      Authorization: `Bearer ${creds.accessToken}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0',
      'LinkedIn-Version': '202406',
    };

    // Create Campaign Group
    const cgRes = await axios.post(
      'https://api.linkedin.com/rest/adCampaignGroups',
      {
        account: `urn:li:sponsoredAccount:${adAccountId}`,
        name: campaign.name,
        status: 'ACTIVE',
        totalBudget: {
          amount: String(campaign.budgetAmount),
          currencyCode: campaign.currency || 'INR',
        },
        objectiveType: this.mapObjectiveToLinkedIn(campaign.objective),
        runSchedule: {
          start: campaign.startDate ? new Date(campaign.startDate).getTime() : Date.now(),
          ...(campaign.endDate ? { end: new Date(campaign.endDate).getTime() } : {}),
        },
      },
      { headers }
    );
    const externalCampaignId = cgRes.headers['x-restli-id'] || cgRes.data.id || '';
    return { externalCampaignId };
  }

  private mapObjectiveToLinkedIn(objective: string): string {
    const map: Record<string, string> = {
      AWARENESS: 'BRAND_AWARENESS',
      TRAFFIC: 'WEBSITE_VISITS',
      LEAD_GEN: 'LEAD_GENERATION',
      CONVERSIONS: 'WEBSITE_CONVERSIONS',
      ENGAGEMENT: 'ENGAGEMENT',
    };
    return map[objective] || 'LEAD_GENERATION';
  }

  // ─── PAUSE / RESUME ────────────────────────────────────────────────────────

  async pauseAdCampaign(tenantId: string, id: string) {
    const campaign = await (prisma as any).adCampaign.findUnique({ where: { id } });
    if (!campaign || campaign.tenantId !== tenantId) throw new Error('Ad campaign not found');
    if (campaign.status !== 'ACTIVE') throw new Error('Only ACTIVE campaigns can be paused');

    // Pause on platform if pushed
    if (campaign.externalCampaignId) {
      try {
        await this.pauseOnPlatform(tenantId, campaign);
      } catch (err: any) {
        console.warn(`[AdCampaign] Platform pause warning: ${err.message}`);
      }
    }

    return await (prisma as any).adCampaign.update({
      where: { id },
      data: { status: 'PAUSED' },
    });
  }

  async resumeAdCampaign(tenantId: string, id: string) {
    const campaign = await (prisma as any).adCampaign.findUnique({ where: { id } });
    if (!campaign || campaign.tenantId !== tenantId) throw new Error('Ad campaign not found');
    if (campaign.status !== 'PAUSED') throw new Error('Only PAUSED campaigns can be resumed');

    // Resume on platform if pushed
    if (campaign.externalCampaignId) {
      try {
        await this.resumeOnPlatform(tenantId, campaign);
      } catch (err: any) {
        console.warn(`[AdCampaign] Platform resume warning: ${err.message}`);
      }
    }

    return await (prisma as any).adCampaign.update({
      where: { id },
      data: { status: 'ACTIVE' },
    });
  }

  private async resumeOnPlatform(tenantId: string, campaign: any) {
    if (campaign.platform === 'META') {
      const config = await this.getMetaAdsConfig(tenantId);
      await axios.post(
        `https://graph.facebook.com/v19.0/${campaign.externalCampaignId}`,
        { status: 'ACTIVE', access_token: config.accessToken }
      );
    } else if (campaign.platform === 'GOOGLE') {
      // Google resume would go here
    } else if (campaign.platform === 'LINKEDIN') {
      const creds = await ConnectorCredentials.getLinkedIn(tenantId);
      await axios.post(
        `https://api.linkedin.com/rest/adCampaignGroups/${campaign.externalCampaignId}`,
        { patch: { '$set': { status: 'ACTIVE' } } },
        {
          headers: {
            Authorization: `Bearer ${creds.accessToken}`,
            'X-Restli-Protocol-Version': '2.0.0',
            'LinkedIn-Version': '202406',
          }
        }
      );
    }
  }


  private async pauseOnPlatform(tenantId: string, campaign: any) {
    if (campaign.platform === 'META') {
      const config = await this.getMetaAdsConfig(tenantId);
      await axios.post(
        `https://graph.facebook.com/v19.0/${campaign.externalCampaignId}`,
        { status: 'PAUSED', access_token: config.accessToken }
      );
    } else if (campaign.platform === 'GOOGLE') {
      // Google pause would go here
    } else if (campaign.platform === 'LINKEDIN') {
      const creds = await ConnectorCredentials.getLinkedIn(tenantId);
      await axios.post(
        `https://api.linkedin.com/rest/adCampaignGroups/${campaign.externalCampaignId}`,
        { patch: { '$set': { status: 'PAUSED' } } },
        {
          headers: {
            Authorization: `Bearer ${creds.accessToken}`,
            'X-Restli-Protocol-Version': '2.0.0',
            'LinkedIn-Version': '202406',
          }
        }
      );
    }
  }

  // ─── SYNC METRICS ──────────────────────────────────────────────────────────

  async syncMetrics(tenantId: string, id: string) {
    const campaign = await (prisma as any).adCampaign.findUnique({ where: { id } });
    if (!campaign || campaign.tenantId !== tenantId) throw new Error('Ad campaign not found');
    if (!campaign.externalCampaignId) throw new Error('Campaign has not been pushed to a platform yet');

    let metrics: any = {};

    switch (campaign.platform) {
      case 'META':
        metrics = await this.syncMetaMetrics(tenantId, campaign);
        break;
      case 'GOOGLE':
        metrics = await this.syncGoogleMetrics(tenantId, campaign);
        break;
      case 'LINKEDIN':
        metrics = await this.syncLinkedInMetrics(tenantId, campaign);
        break;
    }

    return await (prisma as any).adCampaign.update({
      where: { id },
      data: {
        ...metrics,
        lastSyncedAt: new Date(),
      },
    });
  }

  private async syncMetaMetrics(tenantId: string, campaign: any) {
    const config = await this.getMetaAdsConfig(tenantId);
    const res = await axios.get(
      `https://graph.facebook.com/v19.0/${campaign.externalCampaignId}/insights`,
      {
        params: {
          fields: 'impressions,clicks,spend,reach,frequency,ctr,cpc,actions,action_values',
          access_token: config.accessToken,
        },
      }
    );

    const data = res.data.data?.[0] || {};
    const leads = (data.actions || []).find((a: any) => a.action_type === 'lead')?.value || 0;
    const conversions = (data.actions || []).find((a: any) => a.action_type === 'offsite_conversion.fb_pixel_purchase')?.value || 0;

    return {
      impressions: parseInt(data.impressions || '0'),
      clicks: parseInt(data.clicks || '0'),
      spend: parseFloat(data.spend || '0'),
      reach: parseInt(data.reach || '0'),
      frequency: parseFloat(data.frequency || '0'),
      ctr: parseFloat(data.ctr || '0'),
      cpc: parseFloat(data.cpc || '0'),
      leads: parseInt(String(leads)),
      conversions: parseInt(String(conversions)),
      cpl: leads > 0 ? parseFloat(data.spend || '0') / parseInt(String(leads)) : 0,
      roas: parseFloat(data.spend || '0') > 0 
        ? ((data.action_values || []).find((a: any) => a.action_type === 'purchase')?.value || 0) / parseFloat(data.spend || '1') 
        : 0,
    };
  }

  private async syncGoogleMetrics(tenantId: string, campaign: any) {
    // Google Ads Reporting API — simplified
    return {
      impressions: 0,
      clicks: 0,
      spend: 0,
      ctr: 0,
      cpc: 0,
      leads: 0,
      conversions: 0,
    };
  }

  private async syncLinkedInMetrics(tenantId: string, campaign: any) {
    const creds = await ConnectorCredentials.getLinkedIn(tenantId);
    const tenant = await (prisma as any).tenant.findUnique({
      where: { id: tenantId }, select: { config: true },
    });
    const adAccountId = (tenant?.config as any)?.linkedinads?.adAccountId || '';

    if (!adAccountId) return {};

    const res = await axios.get(
      'https://api.linkedin.com/rest/adAnalytics',
      {
        params: {
          q: 'analytics',
          pivot: 'CAMPAIGN_GROUP',
          dateRange: {
            start: { year: 2020, month: 1, day: 1 },
            end: { year: new Date().getFullYear(), month: 12, day: 31 },
          },
          campaigns: [`urn:li:adCampaignGroup:${campaign.externalCampaignId}`],
          fields: 'impressions,clicks,costInLocalCurrency,leads,conversions',
        },
        headers: {
          Authorization: `Bearer ${creds.accessToken}`,
          'LinkedIn-Version': '202406',
        },
      }
    );

    const data = res.data.elements?.[0] || {};
    const spend = parseFloat(data.costInLocalCurrency || '0');
    const leads = parseInt(String(data.leads || 0));

    return {
      impressions: parseInt(String(data.impressions || 0)),
      clicks: parseInt(String(data.clicks || 0)),
      spend,
      leads,
      conversions: parseInt(String(data.conversions || 0)),
      cpl: leads > 0 ? spend / leads : 0,
    };
  }

  // ─── ANALYTICS SUMMARY ────────────────────────────────────────────────────

  async getAdsSummary(tenantId: string) {
    const campaigns = await (prisma as any).adCampaign.findMany({
      where: { tenantId },
      select: {
        platform: true, status: true, spend: true, impressions: true,
        clicks: true, leads: true, ctr: true, cpc: true, budgetAmount: true,
      },
    });

    const totalSpend = campaigns.reduce((s: number, c: any) => s + (c.spend || 0), 0);
    const totalImpressions = campaigns.reduce((s: number, c: any) => s + (c.impressions || 0), 0);
    const totalClicks = campaigns.reduce((s: number, c: any) => s + (c.clicks || 0), 0);
    const totalLeads = campaigns.reduce((s: number, c: any) => s + (c.leads || 0), 0);
    const totalBudget = campaigns.reduce((s: number, c: any) => s + (c.budgetAmount || 0), 0);

    const platformBreakdown: Record<string, number> = { META: 0, GOOGLE: 0, LINKEDIN: 0 };
    campaigns.forEach((c: any) => { if (c.platform in platformBreakdown) platformBreakdown[c.platform]++; });

    return {
      total: campaigns.length,
      active: campaigns.filter((c: any) => c.status === 'ACTIVE').length,
      paused: campaigns.filter((c: any) => c.status === 'PAUSED').length,
      draft: campaigns.filter((c: any) => c.status === 'DRAFT').length,
      totalSpend, totalImpressions, totalClicks, totalLeads, totalBudget,
      avgCtr: totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0,
      avgCpc: totalClicks > 0 ? totalSpend / totalClicks : 0,
      avgCpl: totalLeads > 0 ? totalSpend / totalLeads : 0,
      platformBreakdown,
    };
  }
}

export default new AdCampaignService();
