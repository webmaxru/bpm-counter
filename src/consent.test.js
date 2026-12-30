import { applyConsentModeDefaults, CONSENT_MODE_DEFAULTS } from './consent';

describe('Consent Mode v2 defaults', () => {
  it('denies ad/analytics storage, user data and personalization', () => {
    expect(CONSENT_MODE_DEFAULTS).toMatchObject({
      ad_storage: 'denied',
      analytics_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  });

  it('queues the default on the dataLayer exactly once', () => {
    const target = {};

    expect(applyConsentModeDefaults(target)).toBe(true);
    expect(applyConsentModeDefaults(target)).toBe(false);
    expect(target.dataLayer).toHaveLength(1);
    expect(Array.from(target.dataLayer[0])).toEqual([
      'consent',
      'default',
      expect.objectContaining({ ad_storage: 'denied' }),
    ]);
  });
});
