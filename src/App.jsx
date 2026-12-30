/* eslint-disable no-unused-vars */
import './App.css';
import Home from './Home.jsx';
import Upload from './Upload.jsx';
import TapTempo from './TapTempo.jsx';
import BpmToMs from './BpmToMs.jsx';
import BpmConverter from './BpmConverter.jsx';
import PublishingPage, { GuidePage } from './PublishingPage.jsx';
import NotFound from './NotFound.jsx';
import log from 'loglevel';
import { isMobile } from 'react-device-detect';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import { Workbox } from 'workbox-window';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './Toast.css';
import { getAppInsights, reactPlugin } from './TelemetryService';
import TelemetryProvider from './telemetry-provider';
import { TelemetryContext } from './TelemetryContext';
import { AppInsightsErrorBoundary } from '@microsoft/applicationinsights-react-js';
import Seo from './Seo';
import BarsToTime from './BarsToTime';
import BpmToHz from './BpmToHz';
import PitchRange from './PitchRange';
import Metronome from './Metronome';
import TempoPage from './TempoPage';
import {
  PopularNav,
  SiteBrand,
  SiteFooterContent,
  SiteNav,
} from './SiteChrome';
import AdRouteGuard from './AdRouteGuard';
import EmbedPage from './EmbedPage.jsx';
import EmbedWidget from './EmbedWidget.jsx';
import { getLocaleForPath, getStrings } from './i18n';
import { isNativeApp, openExternalUrl } from './nativePlatform';

/** UI strings for the page that is open when a service-worker event arrives. */
function getCurrentAppStrings() {
  return getStrings(getLocaleForPath(window.location.pathname)).app;
}

function App() {
  // The embed widget runs inside third-party pages: no site chrome, ads,
  // affiliate cards or telemetry providers.
  if (window.location.pathname.startsWith('/embed/tap-tempo')) {
    return <EmbedWidget />;
  }

  const query = new URLSearchParams(window.location.search);
  const isDebug = query.get('debug') === 'true';
  const isForcedViz = query.get('viz') === 'true';
  const testBPM = query.get('bpm');

  log.setDefaultLevel(isDebug ? 'info' : 'error');

  const [appInsights, setAppInsights] = useState(null);

  useEffect(() => {
    let mounted = true;

    if (!isNativeApp() && 'serviceWorker' in navigator) {
      const wb = new Workbox('/sw.js');

      const refreshPage = () => {
        wb.addEventListener('controlling', (event) => {
          window.location.reload();
        });

        wb.messageSkipWaiting();
      };

      const Msg = () => {
        const text = getCurrentAppStrings();

        return (
          <div className="update-toast">
            <span>{text.updateAvailable}</span>
            <button className="update-toast__button" onClick={refreshPage}>
              {text.reload}
            </button>
          </div>
        );
      };

      const showSkipWaitingPrompt = (event) => {
        toast.info(<Msg />);
      };

      wb.addEventListener('waiting', showSkipWaitingPrompt);

      wb.addEventListener('message', (event) => {
        if (!event.data) {
          return;
        }
        // P1 #11: Track SW offline events to App Insights
        if (event.data.type === 'REPLAY_COMPLETED') {
          toast.success(getCurrentAppStrings().feedbackReplayed);
          getAppInsights()?.trackEvent({
            name: 'sw_replay_completed',
            properties: { type: 'REPLAY_COMPLETED' },
          });
        }
        if (event.data.type === 'REQUEST_FAILED') {
          toast.warning(getCurrentAppStrings().feedbackQueued);
          getAppInsights()?.trackEvent({
            name: 'sw_request_failed',
            properties: { type: 'REQUEST_FAILED' },
          });
        }
      });

      if (mounted) {
        wb.register()
          .then((registration) => {})
          .catch((err) => {
            console.error(err);
          });
      }
    }


    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isNativeApp()) {
      return undefined;
    }

    document.documentElement.classList.add('native-app');

    const handleExternalLink = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = event.target.closest?.('a[href]');
      if (!anchor) {
        return;
      }

      const targetUrl = new URL(anchor.href, window.location.href);
      if (!['http:', 'https:'].includes(targetUrl.protocol)) {
        return;
      }

      event.preventDefault();
      openExternalUrl(targetUrl.href).catch((error) => {
        console.error('Unable to open the external link.', error);
        window.location.href = targetUrl.href;
      });
    };

    document.addEventListener('click', handleExternalLink);

    return () => {
      document.documentElement.classList.remove('native-app');
      document.removeEventListener('click', handleExternalLink);
    };
  }, []);

  return (
    <Router>
      <TelemetryProvider
        connectionString={import.meta.env.VITE_APPINSIGHTS_CONNECTION_STRING}
        after={() => {
          // P0 #2: Removed manual trackPageView() — React plugin auto-tracks via history
          setAppInsights(getAppInsights());
        }}
      >
        <TelemetryContext.Provider value={appInsights}>
          <AdRouteGuard />
          <header className="site-header">
            <SiteBrand />
          </header>
          <div className="body">
            <SiteNav />

            <AppInsightsErrorBoundary
              onError={() => <h1>Something went wrong</h1>}
              appInsights={reactPlugin}
            >
              <Routes>
                <Route
                  path="/about"
                  element={<PublishingPage pageId="about" />}
                />
                <Route
                  path="/affiliate-disclosure"
                  element={<PublishingPage pageId="affiliate-disclosure" />}
                />
                <Route
                  path="/privacy"
                  element={<PublishingPage pageId="privacy" />}
                />
                <Route
                  path="/privacy/ios"
                  element={<PublishingPage pageId="privacy-ios" />}
                />
                <Route
                  path="/privacy.html"
                  element={<Navigate replace to="/privacy" />}
                />
                <Route
                  path="/terms"
                  element={<PublishingPage pageId="terms" />}
                />
                <Route
                  path="/contact"
                  element={<PublishingPage pageId="contact" />}
                />
                <Route path="/embed" element={<EmbedPage />} />
                <Route path="/upload" element={<Upload isDebug={isDebug} log={log} />} />
                <Route path="/tools/tap-tempo" element={<TapTempo />} />
                <Route path="/tools/bpm-to-ms" element={<BpmToMs />} />
                <Route path="/tools/bpm-converter" element={<BpmConverter />} />
                <Route path="/tools/bars-to-time" element={<BarsToTime />} />
                <Route path="/tools/bpm-to-hz" element={<BpmToHz />} />
                <Route path="/tools/pitch-range" element={<PitchRange />} />
                <Route path="/tools/metronome" element={<Metronome />} />
                <Route path="/tools" element={<PublishingPage pageId="tools-hub" />} />
                <Route path="/guides" element={<PublishingPage pageId="guides-hub" />} />
                <Route path="/guides/:slug" element={<GuidePage />} />
                <Route path="/bpm" element={<PublishingPage pageId="bpm-hub" />} />
                <Route path="/bpm/:tempo" element={<TempoPage />} />
                <Route
                  path="/no"
                  element={
                    <Home
                      locale="nb"
                      isDebug={isDebug}
                      log={log}
                      isMobile={isMobile}
                      isForcedViz={isForcedViz}
                      testBPM={testBPM}
                    />
                  }
                />
                <Route path="/no/verktoy" element={<PublishingPage pageId="tools-hub-nb" />} />
                <Route path="/no/verktoy/tap-tempo" element={<TapTempo locale="nb" />} />
                <Route path="/no/verktoy/bpm-til-ms" element={<BpmToMs locale="nb" />} />
                <Route path="/no/verktoy/metronom" element={<Metronome locale="nb" />} />
                <Route path="/no/verktoy/bpm-konverterer" element={<BpmConverter locale="nb" />} />
                <Route
                  path="/"
                  element={
                    <Home
                      isDebug={isDebug}
                      log={log}
                      isMobile={isMobile}
                      isForcedViz={isForcedViz}
                      testBPM={testBPM}
                    />
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </AppInsightsErrorBoundary>

            <PopularNav />
          </div>
          <footer className="site-footer">
            {!isDebug ? (
              <SiteFooterContent />
            ) : (
              <p className="site-footer__debug">Debugging mode</p>
            )}
          </footer>

          <ToastContainer
            position="bottom-center"
            autoClose={4500}
            newestOnTop
            closeOnClick
            pauseOnFocusLoss
            pauseOnHover
            theme="dark"
          />
        </TelemetryContext.Provider>
      </TelemetryProvider>
    </Router>
  );
}

export default App;
