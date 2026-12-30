import React, { useState } from 'react';
import Seo from './Seo';
import {
  PublishingFaq,
  PublishingHeader,
  PublishingSections,
  RelatedPublishingPages,
} from './PublishingPage';
import { getPublishingPage } from './content/publishingPages';
import './Publishing.css';
import './EmbedPage.css';

export const EMBED_SNIPPET = `<iframe src="https://bpmtech.no/embed/tap-tempo" width="360" height="320" style="border:0" loading="lazy" title="Tap tempo BPM widget"></iframe>
<p><a href="https://bpmtech.no">Free BPM counter by BPM Techno</a></p>`;

/**
 * /embed: explains the tap-tempo widget and gives the copy-paste snippet.
 * The visible backlink under the iframe is a condition of using the widget
 * (it is also inside the widget itself).
 */
function EmbedPage() {
  const page = getPublishingPage('embed');
  const [copied, setCopied] = useState(false);

  const copySnippet = async () => {
    try {
      await navigator.clipboard.writeText(EMBED_SNIPPET);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="content publishing-page">
      <Seo page={page} />
      <article>
        <PublishingHeader page={page} />
        <section className="embed-page__preview" aria-label="Widget preview">
          <iframe
            src="/embed/tap-tempo"
            width="360"
            height="320"
            style={{ border: 0 }}
            loading="lazy"
            title="Tap tempo BPM widget preview"
          />
        </section>
        <section className="embed-page__snippet">
          <h2 className="publishing-section__title">Copy-paste snippet</h2>
          <pre>
            <code>{EMBED_SNIPPET}</code>
          </pre>
          <button type="button" onClick={copySnippet}>
            {copied ? 'Copied' : 'Copy snippet'}
          </button>
          <p>
            Keep the visible link under the widget —{' '}
            <a href="https://bpmtech.no">Free BPM counter by BPM Techno</a> —
            it is how readers find the full counter, and a condition of using
            the widget for free.
          </p>
        </section>
        <PublishingSections page={page} />
        <PublishingFaq page={page} />
      </article>
      <RelatedPublishingPages page={page} />
    </main>
  );
}

export default EmbedPage;
