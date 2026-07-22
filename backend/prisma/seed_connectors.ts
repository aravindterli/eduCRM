import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const definitions = [
    {
      id: 'Twilio',
      name: 'Twilio',
      category: 'Communication',
      logo: 'Phone',
      fields: [
        { name: 'accountSid', label: 'Account SID', placeholder: 'ACXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX', isSensitive: false },
        { name: 'authToken', label: 'Auth Token', placeholder: 'Auth Token', isSensitive: true },
        { name: 'phoneNumber', label: 'Phone Number', placeholder: '+1234567890', isSensitive: false },
        { name: 'twimlAppSid', label: 'TwiML App SID', placeholder: 'APXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX', isSensitive: false }
      ],
      instructions: [
        "Go to [Twilio Console](https://www.twilio.com/console) and log in or sign up.",
        "On the dashboard, copy your Account SID and Auth Token.",
        "To get a phone number, navigate to Phone Numbers > Manage > Active Numbers.",
        "Optional: Setup a TwiML App for browser call features and copy its SID."
      ]
    },
    {
      id: 'Meta',
      name: 'Meta (WhatsApp)',
      category: 'Communication',
      logo: 'MessageSquare',
      fields: [
        { name: 'whatsappToken', label: 'WhatsApp Access Token', placeholder: 'EAAG...', isSensitive: true },
        { name: 'phoneNumberId', label: 'Phone Number ID', placeholder: '102...', isSensitive: false },
        { name: 'wabaId', label: 'WhatsApp Business Account ID', placeholder: '203...', isSensitive: false }
      ],
      instructions: [
        "Visit [Meta for Developers](https://developers.facebook.com/) and log in.",
        "Click on My Apps and create a new App (type Business/Other).",
        "Add the WhatsApp product to your app.",
        "Go to WhatsApp > Getting Started to find your Phone Number ID and WABA ID.",
        "Generate a permanent system user token for WhatsApp Access Token."
      ]
    },
    {
      id: 'SMTP',
      name: 'SMTP Email',
      category: 'Communication',
      logo: 'Mail',
      fields: [
        { name: 'host', label: 'SMTP Host', placeholder: 'smtp.example.com', isSensitive: false },
        { name: 'port', label: 'SMTP Port', placeholder: '587', isSensitive: false },
        { name: 'user', label: 'Username', placeholder: 'user@example.com', isSensitive: false },
        { name: 'pass', label: 'Password', placeholder: 'Password', isSensitive: true },
        { name: 'from', label: 'From Email', placeholder: 'noreply@example.com', isSensitive: false },
        { name: 'secure', label: 'Use Secure Connection (SSL/TLS)', placeholder: 'true/false', isSensitive: false }
      ],
      instructions: [
        "For Gmail: Enable 2-step verification, generate an App Password under Security settings, and use it as your SMTP Password.",
        "For Outlook/Office 365: Make sure SMTP AUTH is enabled for the mailbox.",
        "Fill host, port (587 or 465), secure, and authenticated username and pass."
      ]
    },
    {
      id: 'SendGrid',
      name: 'SendGrid Email',
      category: 'Communication',
      logo: 'Mail',
      fields: [
        { name: 'apiKey', label: 'API Key', placeholder: 'SG....', isSensitive: true },
        { name: 'fromEmail', label: 'From Email Address', placeholder: 'sender@yourdomain.com', isSensitive: false },
        { name: 'fromName', label: 'Sender Display Name', placeholder: 'CentraCRM Notifications', isSensitive: false }
      ],
      instructions: [
        "Log in to your [SendGrid Dashboard](https://app.sendgrid.com/).",
        "Navigate to Settings > API Keys and click Create API Key.",
        "Assign Full Access permissions, generate the key, and copy it.",
        "Ensure Single Sender Verification or Domain Authentication is completed under Settings > Sender Authentication."
      ]
    },
    {
      id: 'Razorpay',
      name: 'Razorpay',
      category: 'Payment',
      logo: 'CreditCard',
      fields: [
        { name: 'keyId', label: 'Key ID', placeholder: 'rzp_live_...', isSensitive: false },
        { name: 'keySecret', label: 'Key Secret', placeholder: 'Key Secret', isSensitive: true }
      ],
      instructions: [
        "Log in to your [Razorpay Dashboard](https://dashboard.razorpay.com/).",
        "Go to Settings > API Keys in the left navigation.",
        "Click Generate Key (Test or Live).",
        "Copy the generated Key ID and Key Secret."
      ]
    },
    {
      id: 'Stripe',
      name: 'Stripe Payments',
      category: 'Payment',
      logo: 'CreditCard',
      fields: [
        { name: 'publishableKey', label: 'Publishable Key', placeholder: 'pk_live_...', isSensitive: false },
        { name: 'secretKey', label: 'Secret Key', placeholder: 'sk_live_...', isSensitive: true },
        { name: 'webhookSecret', label: 'Webhook Signing Secret', placeholder: 'whsec_...', isSensitive: true }
      ],
      instructions: [
        "Log in to your [Stripe Dashboard](https://dashboard.stripe.com/).",
        "Navigate to developers > API keys.",
        "Copy the Publishable key and Secret key.",
        "To sync payments, set up a webhook under Developers > Webhooks, subscribe to checkout.session.completed, and copy the Signing Secret."
      ]
    },
    {
      id: 'PayPal',
      name: 'PayPal Payments',
      category: 'Payment',
      logo: 'CreditCard',
      fields: [
        { name: 'clientId', label: 'Client ID', placeholder: 'Ac...', isSensitive: false },
        { name: 'clientSecret', label: 'Client Secret', placeholder: 'Client Secret', isSensitive: true },
        { name: 'environment', label: 'Environment (sandbox/live)', placeholder: 'live', isSensitive: false }
      ],
      instructions: [
        "Log in to the [PayPal Developer Portal](https://developer.paypal.com/).",
        "Under Apps & Credentials, select Live or Sandbox, and click Create App.",
        "Copy your Client ID and Client Secret.",
        "Set Environment to either sandbox or live depending on your integration state."
      ]
    },
    {
      id: 'MSG91',
      name: 'MSG91 SMS',
      category: 'Communication',
      logo: 'MessageSquare',
      fields: [
        { name: 'authKey', label: 'Auth Key', placeholder: 'Auth Key', isSensitive: true },
        { name: 'senderId', label: 'Sender ID', placeholder: 'ABCDEF', isSensitive: false }
      ],
      instructions: [
        "Log in to your [MSG91 Dashboard](https://msg91.com/).",
        "Generate a new Auth Key under the API section.",
        "Submit and obtain an approved Sender ID for transactional SMS."
      ]
    },
    {
      id: 'MetaLeads',
      name: 'Meta Ads (Facebook/Instagram Lead Gen)',
      category: 'Lead Source',
      logo: 'Globe',
      fields: [
        { name: 'verifyToken', label: 'Verify Token (Webhook validation)', placeholder: 'AnyRandomStringHere', isSensitive: false },
        { name: 'accessToken', label: 'Permanent Page Access Token', placeholder: 'EAAG...', isSensitive: true },
        { name: 'pageId', label: 'Facebook Page ID', placeholder: '109XXXXXXXX', isSensitive: false },
        { name: 'appSecret', label: 'Meta App Secret', placeholder: 'App Secret', isSensitive: true }
      ],
      instructions: [
        "Register a Business App on [Meta for Developers](https://developers.facebook.com/).",
        "Add Webhooks product, select Page, and subscribe to leadgen topic.",
        "Set Webhook URL to https://your-server.com/api/v1/meta-webhook and enter Verify Token.",
        "Generate a long-lived/permanent Page Access Token via Graph Explorer or System Users.",
        "Retrieve Page ID from Facebook Page settings."
      ]
    },
    {
      id: 'GoogleAds',
      name: 'Google Ads & Lead Forms',
      category: 'Lead Source',
      logo: 'Globe',
      fields: [
        { name: 'developerToken', label: 'Developer Token', placeholder: 'Google Ads Dev Token', isSensitive: true },
        { name: 'customerId', label: 'Customer ID (10-digit)', placeholder: '123-456-7890', isSensitive: false },
        { name: 'accessToken', label: 'OAuth 2.0 Access Token', placeholder: 'ya29.a0A...', isSensitive: true },
        { name: 'webhookKey', label: 'Google Webhook Key / Passkey', placeholder: 'SecretWebhookPasskey', isSensitive: false }
      ],
      instructions: [
        "Go to Google Ads API Center and retrieve your Developer Token.",
        "Enter your 10-digit Google Ads Customer ID (without dashes).",
        "Generate a Google OAuth2 access token with Google Ads API access.",
        "For Lead Forms: Configure webhook settings and set URL to https://your-server.com/api/v1/google-webhook and configure the passkey below."
      ]
    },
    {
      id: 'LinkedIn',
      name: 'LinkedIn Lead Gen Forms',
      category: 'Lead Source',
      logo: 'Globe',
      fields: [
        { name: 'accessToken', label: 'OAuth 2.0 Access Token', placeholder: 'AQA...', isSensitive: true },
        { name: 'organizationId', label: 'LinkedIn Organization ID', placeholder: 'urn:li:organization:XXXX', isSensitive: false }
      ],
      instructions: [
        "Go to the [LinkedIn Developer Portal](https://developer.linkedin.com/).",
        "Create an App, request access to the Lead Sync API product.",
        "Configure OAuth 2.0 redirect URL and request accessToken via LinkedIn authorization flow.",
        "Retrieve Organization ID from your LinkedIn Business Page URL."
      ]
    },
    {
      id: 'TikTok',
      name: 'TikTok Ads Lead Gen',
      category: 'Lead Source',
      logo: 'Globe',
      fields: [
        { name: 'accessToken', label: 'TikTok Marketing API Access Token', placeholder: 'Access Token', isSensitive: true },
        { name: 'advertiserId', label: 'TikTok Advertiser ID', placeholder: '702XXXXXXXX', isSensitive: false }
      ],
      instructions: [
        "Register a Developer Account on [TikTok Ads Developer Platform](https://ads.tiktok.com/marketing_api/homepage).",
        "Create an App, obtain Lead Generation approvals, and generate your OAuth Access Token.",
        "Copy your Advertiser ID from TikTok Ads Manager."
      ]
    },
    {
      id: 'Twitter',
      name: 'X (Twitter) Ads Lead Gen',
      category: 'Lead Source',
      logo: 'Globe',
      fields: [
        { name: 'verifyToken', label: 'Verify Token', placeholder: 'Verify Token', isSensitive: false },
        { name: 'bearerToken', label: 'Bearer Token', placeholder: 'Bearer Token', isSensitive: true },
        { name: 'apiKey', label: 'API Key', placeholder: 'API Key', isSensitive: false },
        { name: 'apiSecretKey', label: 'API Secret Key', placeholder: 'API Secret Key', isSensitive: true }
      ],
      instructions: [
        "Go to the [X (Twitter) Developer Portal](https://developer.x.com/).",
        "Create a Project and standalone App under Developer Settings.",
        "Generate API Keys, Client Secret, and Bearer Token.",
        "Define your Webhook endpoint and set Verify Token to match verification webhook queries."
      ]
    },
    {
      id: 'Zoom',
      name: 'Zoom Webinars & Meetings',
      category: 'Communication',
      logo: 'Calendar',
      fields: [
        { name: 'accountId', label: 'Zoom Account ID', placeholder: 'AccountId', isSensitive: false },
        { name: 'clientId', label: 'Zoom Client ID', placeholder: 'ClientId', isSensitive: false },
        { name: 'clientSecret', label: 'Zoom Client Secret', placeholder: 'Client Secret', isSensitive: true }
      ],
      instructions: [
        "Register on the [Zoom App Marketplace](https://marketplace.zoom.us/).",
        "Click Develop > Build App and choose Server-to-Server OAuth.",
        "Name your app, generate credentials, and copy your Account ID, Client ID, and Client Secret.",
        "Navigate to Scopes and enable webinar:write and meeting:write permissions."
      ]
    },
    {
      id: 'GoogleCalendar',
      name: 'Google Calendar Sync',
      category: 'Calendar',
      logo: 'Calendar',
      fields: [
        { name: 'clientId', label: 'Google Client ID', placeholder: 'client-id.apps.googleusercontent.com', isSensitive: false },
        { name: 'clientSecret', label: 'Google Client Secret', placeholder: 'Client Secret', isSensitive: true },
        { name: 'redirectUri', label: 'Authorized Redirect URI', placeholder: 'https://your-server.com/api/v1/auth/google/callback', isSensitive: false }
      ],
      instructions: [
        "Open the [Google Cloud Console](https://console.cloud.google.com/).",
        "Create a project, search for Google Calendar API, and enable it.",
        "Go to APIs & Services > Credentials, configure Consent Screen, and click Create Credentials > OAuth client ID.",
        "Set Application Type to Web application, add authorized redirect URIs, and copy Client ID and Client Secret."
      ]
    },
    {
      id: 'OpenAI',
      name: 'OpenAI (AI Lead Agent)',
      category: 'AI',
      logo: 'Zap',
      fields: [
        { name: 'apiKey', label: 'OpenAI API Key', placeholder: 'sk-proj-...', isSensitive: true },
        { name: 'assistantId', label: 'Assistant ID (Optional)', placeholder: 'asst_...', isSensitive: false },
        { name: 'model', label: 'Model Name (e.g. gpt-4o)', placeholder: 'gpt-4o-mini', isSensitive: false }
      ],
      instructions: [
        "Visit [OpenAI Platform API Keys](https://platform.openai.com/api-keys).",
        "Create a new Secret Key and copy it here.",
        "Optional: Navigate to Assistants tab, build an agent customized with your business brochures/instructions, and copy its Assistant ID."
      ]
    },
    {
      id: 'facebookpages',
      name: 'Facebook Pages',
      category: 'Social Media',
      logo: 'Globe',
      fields: [
        { name: 'pageId', label: 'Facebook Page ID', placeholder: 'e.g. 109XXXXXXXX', isSensitive: false },
        { name: 'accessToken', label: 'Page Access Token', placeholder: 'EAAG...', isSensitive: true }
      ],
      instructions: [
        "Go to developers.facebook.com and create a Business app.",
        "Generate a long-lived or permanent Page Access Token with: pages_manage_posts, pages_read_engagement.",
        "Retrieve your Page ID from Facebook Page settings, and configure both fields below."
      ]
    },
    {
      id: 'instagrambusiness',
      name: 'Instagram Business',
      category: 'Social Media',
      logo: 'Globe',
      fields: [
        { name: 'instagramAccountId', label: 'Instagram Business Account ID', placeholder: 'e.g. 178XXXXXXXX', isSensitive: false },
        { name: 'accessToken', label: 'Meta Access Token (with page/instagram scope)', placeholder: 'EAAG...', isSensitive: true }
      ],
      instructions: [
        "Link your Instagram Professional account to your Facebook Page.",
        "Retrieve the Instagram Business Account ID from Page settings or Graph API explorer.",
        "Provide your Instagram Business ID and Meta Access Token below."
      ]
    },
    {
      id: 'linkedinpages',
      name: 'LinkedIn Company Pages',
      category: 'Social Media',
      logo: 'Globe',
      fields: [
        { name: 'organizationId', label: 'LinkedIn Organization ID', placeholder: 'e.g. 248XXXX', isSensitive: false },
        { name: 'accessToken', label: 'LinkedIn Access Token', placeholder: 'AQA...', isSensitive: true }
      ],
      instructions: [
        "Create an App in the LinkedIn Developer Portal.",
        "Request access to 'Share on LinkedIn' and 'Community Management API' products.",
        "Authenticate and copy your access token along with your LinkedIn Organization ID."
      ]
    }
  ];

  for (const def of definitions) {
    await (prisma as any).connectorDefinition.upsert({
      where: { id: def.id },
      update: {
        name: def.name,
        category: def.category,
        logo: def.logo,
        fields: def.fields,
        instructions: def.instructions
      },
      create: {
        id: def.id,
        name: def.name,
        category: def.category,
        logo: def.logo,
        fields: def.fields,
        instructions: def.instructions
      }
    });
  }

  console.log('Seed data for connectors inserted successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
