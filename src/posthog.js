import posthog from 'posthog-js';

const posthogKey = import.meta.env.VITE_POSTHOG_KEY;

// Managed reverse proxy for events, flags, assets and logs. The host is public,
// so it lives in code: a stale build secret could otherwise silently send
// events straight to an ad-blocked PostHog domain.
const POSTHOG_API_HOST = 'https://yes.salnikov.no';
// With a proxy as api_host, ui_host must be the real PostHog app URL so that
// toolbar and in-app links resolve correctly.
const POSTHOG_UI_HOST = 'https://eu.posthog.com';

const isEmbedWidget =
  typeof window !== 'undefined' &&
  window.location.pathname.startsWith('/embed/');

export const isPostHogConfigured = Boolean(posthogKey) && !isEmbedWidget;

if (!isPostHogConfigured) {
  // Warn instead of throwing: .env is not committed, so tests, CI and fresh
  // clones run without this variable.
  if (import.meta.env.DEV && import.meta.env.MODE !== 'test') {
    console.warn(
      'VITE_POSTHOG_KEY is not configured, so PostHog events are not captured. Copy .env.example to .env and set it.'
    );
  }
} else {
  posthog.init(posthogKey, {
    api_host: POSTHOG_API_HOST,
    ui_host: POSTHOG_UI_HOST,
    defaults: '2026-08-30',
    // No cookies or local/session storage. "Enable cookieless tracking" must be
    // on in the PostHog project settings, otherwise these events are ignored.
    cookieless_mode: 'always',
    // Session replay stays off in code regardless of the project setting, so
    // no DOM recording (or replay console-log capture) can start from here.
    disable_session_recording: true,
    capture_heatmaps: false,
    // Cookieless audience measurement only: never create person profiles.
    person_profiles: 'never',
    autocapture: {
      // Clicks only: no change/submit events, and never capture form values
      // (a pasted audio URL must not leave the browser in an event).
      dom_event_allowlist: ['click'],
      capture_value_css_selector_allowlist: [],
      element_attribute_ignorelist: ['value', 'href', 'title', 'placeholder'],
    },
    logs: {
      serviceName: 'bpm-counter-web',
      environment: import.meta.env.MODE,
    },
    capture_exceptions: {
      capture_unhandled_errors: true,
      capture_unhandled_rejections: true,
      capture_console_errors: false,
    },
  });
}

export default posthog;
