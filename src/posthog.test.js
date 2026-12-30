vi.mock('posthog-js', () => ({ default: { init: vi.fn() } }));

describe('posthog', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('loads without throwing and stays disabled when not configured', async () => {
    vi.stubEnv('VITE_POSTHOG_KEY', '');

    const { default: posthog, isPostHogConfigured } = await import('./posthog');

    expect(isPostHogConfigured).toBe(false);
    expect(posthog.init).not.toHaveBeenCalled();
  });

  it('initializes PostHog through the reverse proxy in cookieless mode', async () => {
    vi.stubEnv('VITE_POSTHOG_KEY', 'phc_test');

    const { default: posthog, isPostHogConfigured } = await import('./posthog');

    expect(isPostHogConfigured).toBe(true);
    expect(posthog.init).toHaveBeenCalledWith(
      'phc_test',
      expect.objectContaining({
        api_host: 'https://yes.salnikov.no',
        ui_host: 'https://eu.posthog.com',
        defaults: '2026-08-30',
        cookieless_mode: 'always',
        disable_session_recording: true,
        capture_heatmaps: false,
        person_profiles: 'never',
        autocapture: {
          dom_event_allowlist: ['click'],
          capture_value_css_selector_allowlist: [],
          element_attribute_ignorelist: [
            'value',
            'href',
            'title',
            'placeholder',
          ],
        },
      })
    );
  });

  it('ignores a legacy VITE_POSTHOG_HOST so events cannot bypass the proxy', async () => {
    vi.stubEnv('VITE_POSTHOG_KEY', 'phc_test');
    vi.stubEnv('VITE_POSTHOG_HOST', 'https://eu.i.posthog.com');

    const { default: posthog } = await import('./posthog');

    expect(posthog.init).toHaveBeenCalledWith(
      'phc_test',
      expect.objectContaining({ api_host: 'https://yes.salnikov.no' })
    );
  });
});
