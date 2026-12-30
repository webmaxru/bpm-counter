/* eslint-disable no-unused-vars */
import './Home.css';
import Feedback from './Feedback.jsx';
import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createRealtimeBpmAnalyzer } from 'realtime-bpm-analyzer';
import AudioMotionAnalyzer from 'audiomotion-analyzer';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Tooltip } from 'react-tooltip';
import 'react-tooltip/dist/react-tooltip.css';
import './custom-hint.css';
import ReactGA from 'react-ga4';
import AffiliateCard from './AffiliateCard.jsx';
import { withAITracking } from '@microsoft/applicationinsights-react-js';
import { reactPlugin } from './TelemetryService';
import { TelemetryContext } from './TelemetryContext';
import Seo from './Seo';
import {
  PublishingFaq,
  PublishingSections,
  RelatedPublishingPages,
} from './PublishingPage';
import { getPublishingPage } from './content/publishingPages';
import { useContentTelemetry } from './useContentTelemetry';
import NativeShareButton from './NativeShareButton';
import AdSlot from './AdSlot';
import { getInArticleSectionIndex, shouldShowMultiplex } from './adPlacement';
import { getStrings } from './i18n';
import posthog, { isPostHogConfigured } from './posthog';
import posthogLog from './posthogLog';


function Home(props) {
  let log = props.log;
  const locale = props.locale === 'nb' ? 'nb' : 'en';
  const strings = getStrings(locale);
  const text = strings.home;
  const homePublishingPage = getPublishingPage(locale === 'nb' ? 'home-nb' : 'home');
  const inArticleIndex = getInArticleSectionIndex(homePublishingPage, {
    hasInteractiveTool: true,
  });

  const isMobile = props.isMobile;
  const isForcedViz = props.isForcedViz;
  const testBPM = props.testBPM;
  const appInsights = useContext(TelemetryContext);
  useContentTelemetry(homePublishingPage);

  const audioContextRef = useRef(null);
  const audioInputRef = useRef(null);
  const audioMotionRef = useRef(null);
  const bpmAnalyzerRef = useRef(null);
  const isMountedRef = useRef(true);
  const isStartingRef = useRef(false);
  const mediaStreamRef = useRef(null);

  const cleanupAudio = useCallback(() => {
    const bpmAnalyzer = bpmAnalyzerRef.current;
    const audioInput = audioInputRef.current;
    const audioMotion = audioMotionRef.current;
    const mediaStream = mediaStreamRef.current;
    const audioContexts = new Set([
      audioContextRef.current,
      audioMotion?.audioCtx,
    ]);

    bpmAnalyzer?.stop?.();
    bpmAnalyzer?.disconnect?.();
    audioInput?.disconnect?.();
    audioMotion?.toggleAnalyzer?.(false);
    audioMotion?.disconnectInput?.();
    audioMotion?.disconnectOutput?.();
    mediaStream?.getTracks?.().forEach((track) => track.stop());

    audioContexts.forEach((audioContext) => {
      if (audioContext?.state !== 'closed') {
        const closePromise = audioContext?.close?.();
        closePromise?.catch((error) => {
          log.warn(`Unable to close audio context: ${error.message}`);
        });
      }
    });

    bpmAnalyzerRef.current = null;
    audioInputRef.current = null;
    audioMotionRef.current = null;
    mediaStreamRef.current = null;
    audioContextRef.current = null;
    isStartingRef.current = false;
  }, [log]);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      cleanupAudio();
    };
  }, [cleanupAudio]);

  useEffect(() => {
    ReactGA.event('select_content', {
      content_type: 'mode',
      item_id: 'realtime',
    });
  }, []);

  useEffect(() => {
    appInsights?.trackEvent({
      name: 'detect',
      properties: {
        mode: 'realtime',
        bpm: null,
        threshold: null,
      },
    });
  }, [appInsights]);

  const startListening = async () => {
    if (isStartingRef.current) {
      return;
    }

    isStartingRef.current = true;
    setIsListening(true);
    let startedSuccessfully = false;

    try {
      if (navigator.mediaDevices.getUserMedia) {
        window.AudioContext = window.AudioContext || window.webkitAudioContext;
        const context = new window.AudioContext();
        audioContextRef.current = context;

        // Disable browser DSP so the analyzer hears the raw signal (v6 mic guidance)
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        });

        if (!isMountedRef.current) {
          stream.getTracks().forEach((track) => track.stop());
          await context.close();
          return;
        }

        mediaStreamRef.current = stream;
        await onStream(stream, context);

        if (!isMountedRef.current) {
          cleanupAudio();
          return;
        }

        if (!isMobile || isForcedViz) {
          const audioMotionGradientOptions = {
            bgColor: '#0D4C73',
            dir: 'v',
            colorStops: [
              { pos: 0.8, color: '#35748C' },
              { pos: 0.6, color: '#F2B680' },
              { pos: 0.4, color: '#D98C5F' },
              { pos: 0.2, color: '#8C5230' },
            ],
          };

          const audioMotion = new AudioMotionAnalyzer(
            document.getElementById('AudioMotionAnalyzer')
          );
          audioMotionRef.current = audioMotion;

          audioMotion.registerGradient('my-grad', audioMotionGradientOptions);

          audioMotion.setOptions({
            gradient: 'my-grad',
            height: window.innerHeight / 4,
            showBgColor: false,
            overlay: true,
            mode: 6,
            lumiBars: false,
            showLeds: true,
            showScaleX: false,
            loRes: true,
          });

          audioMotion.setLedParams({
            maxLeds: 20,
            spaceV: 1,
            spaceH: 2,
          });

          const micStream =
            audioMotion.audioCtx.createMediaStreamSource(stream);
          audioMotion.connectInput(micStream);
          audioMotion.volume = 0;
        }

        if (isMountedRef.current) {
          setIsShowingInit(false);
          startedSuccessfully = true;
          if (isPostHogConfigured) {
            posthog.capture('microphone_analysis_started');
            posthogLog.info('microphone analysis started', {
              analysis_mode: 'microphone',
            });
          }
        }
      } else {
        toast.error(text.audioUnavailable);
        log.error('Browser is not supported');
      }
    } catch (err) {
      cleanupAudio();
      log.error(`${err.name}: ${err.message}`);
      // P1 #7: Track mic/audio errors to App Insights
      appInsights?.trackException({ exception: err });
    } finally {
      isStartingRef.current = false;
      if (!startedSuccessfully && isMountedRef.current) {
        setIsListening(false);
      }
    }
  };

  // v6: peaks `threshold` is gone; `confidence` is the calibrated chance the reading is right
  const [confidence, setConfidence] = useState(0);
  const [primaryBPM, setPrimaryBPM] = useState(testBPM || ``);
  const [secondaryBPM, setSecondaryBPM] = useState(``);
  const [interimBPM, setInterimBPM] = useState(``);
  const [isListening, setIsListening] = useState(false);

  const [isShowingInit, setIsShowingInit] = useState(true);
  const [isResultReady, setIsResultReady] = useState(testBPM ? true : false);

  const [isSampleVisible, setSampleVisible] = useState(false);

  const toggleSampleVisibility = () => {
    setSampleVisible(!isSampleVisible);
  };

  const stopListening = () => {
    cleanupAudio();
    setIsListening(false);
    setIsShowingInit(true);
    window.location.reload();
  };

  const onStream = async (stream, context) => {
    const input = context.createMediaStreamSource(stream);
    audioInputRef.current = input;

    // Migration v5→v6 (https://www.realtime-bpm-analyzer.com/guide/migration-v6):
    // - continuousAnalysis + stabilizationTime → peaks restartAfterSeconds (seconds)
    // - Default engine is now tempogram; tempogram follows tempo changes itself
    //   (16s half-life), so we omit peaks-only restartAfterSeconds and use reset()
    //   after lock for another continuous pass (same UX as before).
    // - liveInput lets the analyzer follow the mic clock and treat lost input as silence.
    const [track] = stream.getAudioTracks();
    const bpmAnalyzer = await createRealtimeBpmAnalyzer(context, {
      debug: props.isDebug,
      liveInput: track,
    });
    bpmAnalyzerRef.current = bpmAnalyzer;

    if (!isMountedRef.current) {
      bpmAnalyzer.stop();
      bpmAnalyzer.disconnect();
      return;
    }

    input.connect(bpmAnalyzer.input);

    // v5 `bpm` → v6 `reading` (one tempo + candidates, not Tempo[])
    bpmAnalyzer.on('reading', (reading) => {
      if (isMountedRef.current && reading?.bpm != null) {
        setInterimBPM(`${reading.bpm}`);
        log.info(reading);
        if (reading.confidence != null) {
          log.info(`Confidence, ${reading.confidence}`);
        }
      }
    });

    // v5 `bpmStable` → v6 `statechange` with to.status === 'locked'
    bpmAnalyzer.on('statechange', ({ to }) => {
      if (!isMountedRef.current) {
        return;
      }

      if (to.status === 'stopped' && to.error) {
        const error = new Error(to.error.message);
        error.name = to.error.name;
        cleanupAudio();
        setIsResultReady(false);
        setInterimBPM(``);
        setIsListening(false);
        setIsShowingInit(true);
        log.error(`${error.name}: ${error.message}`);
        appInsights?.trackException({ exception: error });
        return;
      }

      if (to.status !== 'locked' || !to.reading) {
        return;
      }

      const { bpm, confidence: readingConfidence, candidates } = to.reading;

      setIsResultReady(true);
      setConfidence(
        readingConfidence == null
          ? 0
          : Math.round(readingConfidence * 100) / 100
      );

      setPrimaryBPM(`${bpm}`);
      const alternate = candidates?.find(
        (candidate) =>
          candidate.relation === 'half' || candidate.relation === 'double'
      );
      if (alternate) {
        setSecondaryBPM(`${alternate.bpm}`);
      }

      setInterimBPM(``);

      ReactGA.event('detect', {
        mode: 'realtime',
        bpm,
        confidence: readingConfidence,
      });
      // P1 #6: Consistent event schema; threshold removed in v6 → confidence
      appInsights?.trackEvent({
        name: 'detect',
        properties: {
          mode: 'realtime',
          bpm,
          confidence: readingConfidence,
          threshold: null,
        },
      });
      if (isPostHogConfigured) {
        posthog.capture('microphone_bpm_detected', {
          bpm,
          confidence: readingConfidence,
        });
      }

      // Start another detection pass (replaces continuousAnalysis restart)
      bpmAnalyzer.reset();
    });

    bpmAnalyzer.on('error', (data) => {
      if (!isMountedRef.current) {
        return;
      }
      log.warn(data.message);
      setIsResultReady(false);
    });
  };

  return (
    <main className="content home-content" lang={homePublishingPage.lang}>
      <Seo page={homePublishingPage} />
      <div className="home-tool">
        {isShowingInit ? (
          <section
            className="home-tool__content home-tool__content--initial"
            aria-labelledby="live-tool-title"
          >
            <div className="home-tool__heading">
              <h1 id="live-tool-title">{text.title}</h1>
              <p>
                {text.intro}
              </p>
            </div>

            <div className="home-tool__action">
              <button
                onClick={startListening}
                disabled={isListening}
                className="btn-start"
                data-tooltip-id="home-hint"
                data-tooltip-content={text.hint}
              >
                <svg viewBox="0 0 32 32" aria-hidden="true">
                  <path d="M7 18v-4M13 23V9M19 20v-8M25 25V7" />
                </svg>
                <span>{text.start}</span>
              </button>
              <p className="home-tool__permission">
                {text.permission}
              </p>
            </div>

            <div className="home-tool__privacy">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3 5 6v5c0 4.6 2.9 8.3 7 10 4.1-1.7 7-5.4 7-10V6l-7-3Z" />
                <path d="m9 12 2 2 4-5" />
              </svg>
              <p>
                <strong>{text.privacyStrong}</strong>{' '}
                <span>{text.privacyRest}</span>
              </p>
            </div>
          </section>
        ) : (
          <>
          <h1 className="visually-hidden" id="live-tool-title">
            {text.title}
          </h1>
          <section
            className="home-tool__content home-tool--result"
            aria-labelledby="live-tool-title"
            aria-live="polite"
          >
            <p className="home-tool__status">
              <span aria-hidden="true"></span>
              {isResultReady ? text.locked : text.analyzing}
            </p>
            <h2
              className="bpm-display"
              style={{ '--bpm-confidence': confidence + 0.4 }}
            >
              {isResultReady ? primaryBPM : null}
            </h2>
            <p className="bpm-display__unit">
              {isResultReady ? 'BPM' : text.listening}
            </p>

            {!isResultReady && interimBPM ? (
              <p className="bpm-display__interim">{interimBPM}</p>
            ) : null}

            {!isResultReady && primaryBPM ? (
              <p className="bpm-display__previous">
                <span>{text.last}</span>
                {primaryBPM}
                <span> BPM</span>
              </p>
            ) : null}

            <button onClick={stopListening} className="btn-stop">
              {text.startOver}
            </button>

            {isResultReady && primaryBPM ? (
              <NativeShareButton
                bpm={primaryBPM}
                mode="live microphone"
                locale={locale}
              />
            ) : null}

            {primaryBPM ? (
              <Feedback
                bpm={primaryBPM}
                log={log}
                type="mic"
                locale={locale}
              ></Feedback>
            ) : null}

            <div className="sample-audio">
              <button
                className="sample-audio__toggle"
                type="button"
                aria-expanded={isSampleVisible}
                onClick={toggleSampleVisibility}
              >
                {isSampleVisible ? text.hideSample : text.trySample}
              </button>
              {isSampleVisible ? (
                <>
                  <audio
                    src="/samples/bpmtechno-120.mp3"
                    id="sample"
                    controls
                  ></audio>
                  <p>
                    {text.sampleHint}
                  </p>
                </>
              ) : null}
            </div>
          </section>
          </>
        )}

        <div
          className={`spectrum-analyzer${
            isShowingInit || (isMobile && !isForcedViz)
              ? ' spectrum-analyzer--hidden'
              : ''
          }`}
          aria-label={text.spectrum}
        >
          <div id="AudioMotionAnalyzer"></div>
        </div>
      </div>

      {locale !== 'en' ? null : isShowingInit ? (
        <AffiliateCard
          campaignId="studio-headphones"
          placement="home_initial"
        />
      ) : isResultReady ? (
        <>
          <AffiliateCard
            campaignId="dj-controllers"
            placement="home_result"
          />
          <AffiliateCard
            campaignId="loopmasters-samples"
            placement="home_result"
          />
        </>
      ) : null}

      {!isMobile ? (
        <Tooltip id="home-hint" place="top" className="custom-hint" />
      ) : null}

      <section className="home-publishing" aria-labelledby="home-guide-title">
        <h2 className="home-publishing__title" id="home-guide-title">
          {text.guideTitle}
        </h2>
        <p className="home-publishing__lede">{homePublishingPage.lede}</p>
        <PublishingSections
          page={homePublishingPage}
          adAfterSection={inArticleIndex}
        />
        <PublishingFaq page={homePublishingPage} />
        {shouldShowMultiplex(homePublishingPage) ? (
          <AdSlot
            key={`${homePublishingPage.id}-multiplex`}
            name="multiplex"
            format="autorelaxed"
            minHeight={320}
            label={strings.adLabel}
          />
        ) : null}
        <RelatedPublishingPages page={homePublishingPage} />
      </section>
    </main>
  );
}

// P1 #9: Per-route engagement tracking instead of whole-app
export default withAITracking(reactPlugin, Home);
