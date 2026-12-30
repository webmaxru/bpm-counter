import {
  affiliateCampaigns,
  buildAffiliateHref,
  contextualAffiliateByPageId,
  getAffiliateCampaign,
} from './affiliateCampaigns';

describe('affiliate campaigns', () => {
  it('keeps placeholder merchants disabled until env ids are set', () => {
    // No VITE_AFFILIATE_* ids in the test environment.
    expect(affiliateCampaigns['plugin-boutique-plugins'].href).toBeNull();
    expect(affiliateCampaigns['loopmasters-samples'].href).toBeNull();
    expect(affiliateCampaigns['thomann-gear'].href).toBeNull();
  });

  it('builds tracked urls from ids and templates', () => {
    expect(
      buildAffiliateHref({
        id: 'abc 123',
        template: '',
        defaultUrl: 'https://www.pluginboutique.com/?a_aid={id}',
      })
    ).toBe('https://www.pluginboutique.com/?a_aid=abc%20123');
    expect(
      buildAffiliateHref({
        id: '42',
        template: 'https://www.thomann.de/intl/metronomes.html?offid=1&affid={id}',
        defaultUrl: 'https://www.thomann.de/intl/index.html?offid=1&affid={id}',
      })
    ).toBe('https://www.thomann.de/intl/metronomes.html?offid=1&affid=42');
    expect(
      buildAffiliateHref({ id: '  ', template: '', defaultUrl: 'x{id}' })
    ).toBeNull();
  });

  it('carries a per-merchant disclosure on every campaign', () => {
    Object.values(affiliateCampaigns).forEach((campaign) => {
      expect(campaign.disclosure).toBeTruthy();
    });
    expect(getAffiliateCampaign('studio-headphones').disclosure).toMatch(
      /Amazon Associate/
    );
    expect(getAffiliateCampaign('thomann-gear').disclosure).toMatch(
      /Thomann/
    );
    expect(getAffiliateCampaign('thomann-gear').disclosure).not.toMatch(
      /Amazon/
    );
  });

  it('maps tools to contextual merchants', () => {
    expect(contextualAffiliateByPageId['tap-tempo']).toBe('thomann-gear');
    expect(contextualAffiliateByPageId.metronome).toBe('thomann-gear');
    expect(contextualAffiliateByPageId['bpm-to-ms']).toBe(
      'plugin-boutique-plugins'
    );
    expect(contextualAffiliateByPageId.upload).toBe('loopmasters-samples');
  });
});
