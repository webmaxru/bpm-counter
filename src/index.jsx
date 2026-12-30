import React from 'react';
import { createRoot } from 'react-dom/client';
import './posthog';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { registerBpmAgentTools } from './webmcpTools';
import ReactGA from 'react-ga4';
import { getAppInsights } from './TelemetryService';
import {
  getTelemetryPath,
  getTelemetryUrl,
} from './telemetryPrivacy';

const telemetryPath = getTelemetryPath(window.location);
const telemetryUrl = getTelemetryUrl(
  window.location,
  window.location.origin
);

ReactGA.initialize(import.meta.env.VITE_GA4_MEASUREMENT_ID, {
  gtagOptions: {
    page_location: telemetryUrl,
    page_path: telemetryPath,
    send_page_view: false,
  },
});

// WebMCP: expose the BPM calculators as typed, read-only agent tools on
// whichever surface this browser offers (specified window.toolManager
// and/or current document.modelContext). No-op without WebMCP.
void registerBpmAgentTools(window);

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