import {
  getAllPublishingPages,
  getRelatedPages,
} from './publishingPages';

const publishingPages = getAllPublishingPages();
import {
  APP_SHELL_ROUTES,
  getStaticNavigationPattern,
  STATIC_PUBLISHING_ALIASES,
  PRERENDERED_ROUTES,
  STATIC_PUBLISHING_ROUTES,
} from './publicRoutes';

function getPageText(page) {
  const sections = page.sections.flatMap((section) => [
    section.heading,
    ...(section.paragraphs ?? []),
    ...(section.steps ?? []),
    ...(section.bullets ?? []),
    ...(section.table?.headers ?? []),
    ...(section.table?.rows.flat() ?? []),
  ]);
  const faqs = (page.faqs ?? []).flatMap((faq) => [
    faq.question,
    faq.answer,
  ]);

  return [page.heading, page.lede, ...sections, ...faqs].join(' ');
}

describe('publishing page content', () => {
  it('has unique IDs and paths', () => {
    const ids = publishingPages.map((page) => page.id);
    const paths = publishingPages.map((page) => page.path);

    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('covers every prerendered route exactly once', () => {
    const contentPaths = publishingPages.map((page) => page.path).sort();
    const staticPaths = [...PRERENDERED_ROUTES].sort();

    expect(contentPaths).toEqual(staticPaths);
  });

  it('matches publishing navigations with shortcut query strings', () => {
    const pattern = getStaticNavigationPattern('/tools/tap-tempo');

    expect(pattern.test('/tools/tap-tempo')).toBe(true);
    expect(pattern.test('/tools/tap-tempo/')).toBe(true);
    expect(
      pattern.test('/tools/tap-tempo?utm_source=homescreen')
    ).toBe(true);
    expect(pattern.test('/tools/tap-tempo/extra')).toBe(false);
  });

  it('limits the offline app shell to known SPA routes', () => {
    const patterns = APP_SHELL_ROUTES.map(getStaticNavigationPattern);
    const matchesAppShell = (path) =>
      patterns.some((pattern) => pattern.test(path));

    expect(matchesAppShell('/')).toBe(true);
    expect(matchesAppShell('/about/?utm_source=test')).toBe(false);
    expect(STATIC_PUBLISHING_ROUTES).toContain('/about');
    expect(matchesAppShell('/not-a-real-page')).toBe(false);
    expect(STATIC_PUBLISHING_ALIASES).toContainEqual({
      route: '/privacy.html',
      targetRoute: '/privacy',
    });
  });

  it('keeps tool and guide pages substantial', () => {
    publishingPages
      .filter((page) => page.category === 'tool' || page.category === 'guide')
      .forEach((page) => {
        const wordCount = getPageText(page).trim().split(/\s+/).length;
        expect(wordCount, `${page.path} word count`).toBeGreaterThan(180);
        expect(page.sections.length, `${page.path} section count`).toBeGreaterThanOrEqual(3);
      });
  });

  it('resolves all related page references', () => {
    publishingPages.forEach((page) => {
      expect(() => getRelatedPages(page)).not.toThrow();
    });
  });

  it('documents the enabled AdSense provider and consent prerequisite', () => {
    const privacyPage = publishingPages.find((page) => page.id === 'privacy');
    const privacyText = getPageText(privacyPage);

    expect(privacyText).toContain(
      'loads Google AdSense display advertising code'
    );
    expect(privacyText).toContain(
      'Google-certified consent management platform'
    );
    expect(privacyText).toContain('Native iOS app');
    expect(privacyText).toContain('PostHog (EU region)');
    expect(privacyText).toContain('cookieless audience measurement');
    expect(privacyText).toContain('without session recording');
  });

  it('publishes a native iOS privacy policy separate from the website policy', () => {
    const iosPrivacy = publishingPages.find((page) => page.id === 'privacy-ios');
    const iosText = getPageText(iosPrivacy);

    expect(iosPrivacy.path).toBe('/privacy/ios');
    expect(iosText).toContain('analyzed locally and then deleted');
    expect(iosText).not.toMatch(/AdSense|Application Insights|Google Analytics/i);
  });

  it('keeps public trust pages focused on DJs rather than implementation details', () => {
    const publicTrustText = publishingPages
      .filter((page) => ['about', 'contact'].includes(page.id))
      .map(getPageText)
      .join(' ');

    expect(publicTrustText).not.toMatch(
      /Azure|Static Web Apps|GitHub|proof of concept|technical playground/i
    );
    expect(publicTrustText).toMatch(/DJs|DJ community/i);
  });

  it('aligns intent-page titles and headings with search intent', () => {
    const byId = (id) => publishingPages.find((page) => page.id === id);

    expect(byId('home').title).toContain('Free Online BPM Counter');
    expect(byId('home').heading).toBe('Free online BPM counter');
    expect(byId('tap-tempo').title).toContain('Free Tap Tempo Counter');
    expect(byId('tap-tempo').heading).toBe('Free tap tempo counter');
    expect(byId('metronome').title).toContain('Free Online Metronome');
    expect(byId('metronome').heading).toBe('Free online metronome');
  });

  it('cross-links the intent pages to tools, guides and tempo pages', () => {
    const hrefsFor = (id) =>
      publishingPages
        .find((page) => page.id === id)
        .sections.flatMap((section) => section.links ?? [])
        .map((link) => link.href);

    expect(hrefsFor('home')).toEqual(
      expect.arrayContaining([
        '/upload',
        '/tools/tap-tempo',
        '/tools/metronome',
        '/guides/how-to-find-bpm-of-a-song',
        '/bpm/128',
        '/bpm/174',
      ])
    );
    expect(hrefsFor('tap-tempo')).toEqual(
      expect.arrayContaining([
        '/',
        '/tools/metronome',
        '/guides/how-to-find-bpm-of-a-song',
      ])
    );
    expect(hrefsFor('metronome')).toEqual(
      expect.arrayContaining(['/bpm/124', '/bpm/128', '/bpm/174'])
    );
  });

  it('publishes the find-BPM, club-tempo and 174 guides from the hub', () => {
    const guidePaths = publishingPages
      .filter((page) => page.category === 'guide')
      .map((page) => page.path);
    const hubHrefs = publishingPages
      .find((page) => page.id === 'guides-hub')
      .sections.flatMap((section) => section.links ?? [])
      .map((link) => link.href);

    [
      '/guides/how-to-find-bpm-of-a-song',
      '/guides/club-tempo-120-to-135',
      '/guides/174-bpm-drum-and-bass',
    ].forEach((path) => {
      expect(guidePaths).toContain(path);
      expect(hubHrefs).toContain(path);
      expect(STATIC_PUBLISHING_ROUTES).toContain(path);
    });
  });

  it('provides complete route metadata', () => {
    publishingPages.forEach((page) => {
      expect(page.title.length).toBeGreaterThan(20);
      expect(page.description.length).toBeGreaterThan(70);
      expect(page.updatedDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(page.structuredDataType).toBeTruthy();
    });
  });
});
