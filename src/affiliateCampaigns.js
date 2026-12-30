const AMAZON_ASSOCIATE_TAG = 'webapplication-20';

// Affiliate programs beyond Amazon are placeholders until the owner joins
// each program and sets the build-time env vars (GitHub repository secrets,
// see .env.example / README "Affiliate programs"):
//   VITE_AFFILIATE_PLUGIN_BOUTIQUE_ID   (Post Affiliate Pro a_aid)
//   VITE_AFFILIATE_LOOPMASTERS_ID       (same Post Affiliate Pro account)
//   VITE_AFFILIATE_THOMANN_AFFID        (Thomann affid)
// Each also accepts a *_URL_TEMPLATE override with the exact tracked link
// from the program dashboard; use {id} where the affiliate id belongs.
// With neither id nor template set, href is null and AffiliateCard renders
// nothing, so visitors never see dead or untracked placeholder links.
export function buildAffiliateHref({ id, template, defaultUrl }) {
  const cleanId = (id ?? '').trim();
  const cleanTemplate = (template ?? '').trim();

  if (cleanTemplate) {
    return cleanTemplate.replaceAll('{id}', encodeURIComponent(cleanId));
  }
  if (!cleanId) {
    return null;
  }
  return defaultUrl.replaceAll('{id}', encodeURIComponent(cleanId));
}

const env = import.meta.env ?? {};

export const affiliateCampaigns = Object.freeze({
  'studio-headphones': Object.freeze({
    id: 'amazon-studio-headphones',
    creativeId: 'studio-headphones-v1',
    network: 'amazon-associates',
    merchant: 'Amazon',
    destinationHost: 'www.amazon.com',
    href: `https://www.amazon.com/s?k=closed-back+studio+headphones&tag=${AMAZON_ASSOCIATE_TAG}`,
    title: 'Hear the beat clearly',
    description:
      'Compare closed-back studio headphones for cueing, production, and practice.',
    callToAction: 'Browse studio headphones',
    disclosure: 'As an Amazon Associate I earn from qualifying purchases.',
  }),
  'dj-controllers': Object.freeze({
    id: 'amazon-dj-controllers',
    creativeId: 'dj-controllers-v1',
    network: 'amazon-associates',
    merchant: 'Amazon',
    destinationHost: 'www.amazon.com',
    href: `https://www.amazon.com/s?k=dj+controllers&tag=${AMAZON_ASSOCIATE_TAG}`,
    title: 'Build a hands-on DJ setup',
    description:
      'Compare DJ controllers for learning beatmatching, cueing, and live mixing.',
    callToAction: 'Browse DJ controllers',
    disclosure: 'As an Amazon Associate I earn from qualifying purchases.',
  }),
  'plugin-boutique-plugins': Object.freeze({
    id: 'plugin-boutique-plugins',
    creativeId: 'plugin-boutique-plugins-v1',
    network: 'plugin-boutique-affiliate',
    merchant: 'Plugin Boutique',
    destinationHost: 'www.pluginboutique.com',
    href: buildAffiliateHref({
      id: env.VITE_AFFILIATE_PLUGIN_BOUTIQUE_ID,
      template: env.VITE_AFFILIATE_PLUGIN_BOUTIQUE_URL_TEMPLATE,
      defaultUrl: 'https://www.pluginboutique.com/?a_aid={id}',
    }),
    title: 'Plugins that follow your tempo',
    description:
      'Browse delay, reverb and modulation plugins whose timing locks to the BPM you just calculated.',
    callToAction: 'Browse plugins at Plugin Boutique',
    disclosure:
      'BPM Techno may earn a commission from Plugin Boutique if you buy through this link, at no extra cost to you.',
  }),
  'loopmasters-samples': Object.freeze({
    id: 'loopmasters-samples',
    creativeId: 'loopmasters-samples-v1',
    network: 'loopmasters-affiliate',
    merchant: 'Loopmasters',
    destinationHost: 'www.loopmasters.com',
    href: buildAffiliateHref({
      id: env.VITE_AFFILIATE_LOOPMASTERS_ID,
      template: env.VITE_AFFILIATE_LOOPMASTERS_URL_TEMPLATE,
      defaultUrl: 'https://www.loopmasters.com/?a_aid={id}',
    }),
    title: 'Loops and samples at your tempo',
    description:
      'Find royalty-free sample packs and loops you can match to the BPM you measured.',
    callToAction: 'Browse sample packs at Loopmasters',
    disclosure:
      'BPM Techno may earn a commission from Loopmasters if you buy through this link, at no extra cost to you.',
  }),
  'thomann-gear': Object.freeze({
    id: 'thomann-gear',
    creativeId: 'thomann-gear-v1',
    network: 'thomann-affiliate',
    merchant: 'Thomann',
    destinationHost: 'www.thomann.de',
    href: buildAffiliateHref({
      id: env.VITE_AFFILIATE_THOMANN_AFFID,
      template: env.VITE_AFFILIATE_THOMANN_URL_TEMPLATE,
      defaultUrl: 'https://www.thomann.de/intl/index.html?offid=1&affid={id}',
    }),
    title: 'Gear for keeping time',
    description:
      'Compare metronomes, DJ gear and studio essentials for practice and performance.',
    callToAction: 'Browse gear at Thomann',
    disclosure:
      'BPM Techno may earn a commission from Thomann if you buy through this link, at no extra cost to you.',
  }),
});

// Contextual placement by publishing page id. Cards render below the tool
// and its content sections (ToolPageLayout / Upload), never above the tool.
// Disabled campaigns (href null) render nothing.
export const contextualAffiliateByPageId = Object.freeze({
  'tap-tempo': 'thomann-gear',
  metronome: 'thomann-gear',
  'bpm-to-ms': 'plugin-boutique-plugins',
  'bpm-to-hz': 'plugin-boutique-plugins',
  'pitch-range': 'plugin-boutique-plugins',
  'bpm-converter': 'plugin-boutique-plugins',
  'bars-to-time': 'plugin-boutique-plugins',
  upload: 'loopmasters-samples',
});

export function getAffiliateCampaign(campaignId) {
  const campaign = affiliateCampaigns[campaignId];

  if (!campaign) {
    throw new Error(`Unknown affiliate campaign: ${campaignId}`);
  }

  return campaign;
}

export function isAffiliateCampaignEnabled(campaignId) {
  return Boolean(getAffiliateCampaign(campaignId).href);
}
