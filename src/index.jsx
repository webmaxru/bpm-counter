import React from 'react';
import { createRoot } from 'react-dom/client';
import './posthog';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import ReactGA from 'react-ga4';
import { getAppInsights } from './TelemetryService';
import { applyConsentModeDefaults } from './consent';
import {
  getTelemetryPath,
  getTelemetryUrl,
} from './telemetryPrivacy';

const telemetryPath = getTelemetryPath(window.location);
const telemetryUrl = getTelemetryUrl(
  window.location,
  window.location.origin
);

// Consent Mode v2 defaults (denied) before any Google tag initializes;
// the CMP sends the update. The embed widget runs on third-party pages and
// gets no analytics at all.
applyConsentModeDefaults();
const isEmbedWidget = window.location.pathname.startsWith('/embed/');
if (!isEmbedWidget) {
  ReactGA.initialize(import.meta.env.VITE_GA4_MEASUREMENT_ID, {
    gtagOptions: {
      page_location: telemetryUrl,
      page_path: telemetryPath,
      send_page_view: false,
    },
  });
}

const root = createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// P1 #10: Forward Core Web Vitals to App Insights
reportWebVitals((metric) => {
  const appInsights = getAppInsights();
  appInsights?.trackMetric({ name: metric.name, average: metric.value });
});

/*
document.addEventListener('DOMContentLoaded', function () {
  if (!checkPerformanceCookiesEnabled()) {
      if (typeof appInsights === 'object' && typeof appInsights.config === 'object') {
          window.appInsights.config.disableCookiesUsage = true;
      }
  }
});
*/