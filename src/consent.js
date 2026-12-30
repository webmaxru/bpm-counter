// Google Consent Mode v2 defaults.
//
// These defaults MUST be queued before GA4 (gtag.js via react-ga4) or the
// AdSense script initialize, otherwise Google tags may store/read cookies
// before a consent choice exists. Everything advertising/analytics related
// starts denied; a Google-certified CMP (e.g. AdSense Privacy & messaging,
// configured by the site owner in the AdSense UI) sends the consent *update*
// when the visitor chooses. This module is not a CMP by itself: without the
// CMP update, tags stay in denied (cookieless / non-personalized) mode.
//
// index.html inlines the same defaults as the very first script so they are
// in place even before this bundle loads; the window flag keeps the default
// from being queued twice.
export const CONSENT_MODE_DEFAULTS = Object.freeze({
  ad_storage: 'denied',
  analytics_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  wait_for_update: 500,
});

const APPLIED_FLAG = '__bpmConsentDefaultsApplied';

export function applyConsentModeDefaults(targetWindow = window) {
  if (!targetWindow || targetWindow[APPLIED_FLAG]) {
    return false;
  }

  targetWindow.dataLayer = targetWindow.dataLayer || [];
  if (typeof targetWindow.gtag !== 'function') {
    targetWindow.gtag = function gtag() {
      // gtag.js expects the raw `arguments` object on the dataLayer.
      targetWindow.dataLayer.push(arguments);
    };
  }

  targetWindow.gtag('consent', 'default', { ...CONSENT_MODE_DEFAULTS });
  targetWindow[APPLIED_FLAG] = true;
  return true;
}
