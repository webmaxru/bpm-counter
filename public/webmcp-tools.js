(() => {
// WebMCP tools for BPM Techno: the site's calculators as typed, read-only
// agent tools, so a browser agent gets numbers instead of clicking inputs.
//
// WebMCP is one evolving specification. Registration therefore goes through
// one feature-detected path that covers both surfaces of that spec:
//   - specified: window.toolManager.registerTool({ name, execute,
//     naturalLanguageProperties: { title, description, inputSchema,
//     outputSchema, annotations } })
//   - current origin trials in Google Chrome and Microsoft Edge:
//     document.modelContext.registerTool({ name, title, description,
//     inputSchema, outputSchema, annotations, execute })
// When a browser exposes both surfaces the tools are registered on both
// (a duplicate-name rejection on a shared registry is ignored per surface).
//
// Every tool is a pure calculation over its input: no microphone, no audio
// upload, no navigation, no state change. Measuring live audio stays a
// human action on https://bpmtech.no/ (microphone permission is the
// visitor's to grant). Formulas mirror the on-page tools; the tests pin
// them against the components' exported calculators.

// Standalone classic script (public/, copied verbatim): agents and
// agent-readiness checkers can discover the registrations statically,
// without executing the full app bundle. Genre ranges mirror
// src/content/tempoPages.js and are pinned by src/webmcpTools.test.js.
const TEMPO_MIN = 60;
const TEMPO_MAX = 200;
const GENRE_RANGES = Object.freeze([
  { name: 'ambient/downtempo', min: 60, max: 100, note: 'beatless ambient may not have a useful BPM at all' },
  { name: 'hip-hop', min: 70, max: 100, note: 'boom-bap often sits around 85–95' },
  { name: 'reggae/dub', min: 70, max: 100, note: 'the off-beat skank can make the pulse feel faster than it is' },
  { name: 'reggaeton/dembow', min: 88, max: 100, note: 'the dembow rhythm repeats every beat, so the tempo is easy to hear' },
  { name: 'pop', min: 90, max: 130, note: 'a wide band; the genre is defined by songwriting, not tempo' },
  { name: 'disco', min: 105, max: 130, note: 'steady four-on-the-floor sections are easy to count' },
  { name: 'house', min: 118, max: 130, note: 'most club house clusters around 120–128' },
  { name: 'UK garage/breakbeat', min: 125, max: 140, note: 'shuffled and broken drums can make the count ambiguous' },
  { name: 'techno', min: 125, max: 150, note: 'from restrained 125 to fast, hard styles near 150' },
  { name: 'trance', min: 128, max: 145, note: 'a regular kick usually gives a clear pulse' },
  { name: 'dubstep', min: 135, max: 145, note: 'usually counted around 140 but felt at half-time, near 70' },
  { name: 'hardstyle', min: 145, max: 160, note: 'most releases sit near 150' },
  { name: 'footwork/juke', min: 155, max: 165, note: 'built around 160 with half-time and triplet patterns' },
  { name: 'drum and bass', min: 160, max: 180, note: 'modern releases mostly sit at 170–176; often felt at half-time' },
  { name: 'hardcore/gabber', min: 160, max: 200, note: 'speedcore and some gabber go well beyond 200' },
]);

const SITE = 'https://bpmtech.no';

function round(value, digits = 2) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function positive(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : null;
}

function requireBpm(input) {
  const bpm = positive(input?.bpm);
  if (bpm === null || bpm > 1000) {
    throw new Error('bpm must be a number greater than 0 and at most 1000');
  }
  return bpm;
}

const bpmProperty = {
  type: 'number',
  description: 'Tempo in beats per minute (BPM), for example 128',
  exclusiveMinimum: 0,
  maximum: 1000,
};

const NOTE_VALUES = Object.freeze([
  ['Whole note', 4],
  ['Half note', 2],
  ['Quarter note', 1],
  ['Dotted eighth', 0.75],
  ['Quarter triplet', 2 / 3],
  ['Eighth note', 0.5],
  ['Sixteenth note', 0.25],
]);

const RATE_DIVISIONS = Object.freeze([
  ['4 bars', 16],
  ['2 bars', 8],
  ['1 bar (whole note)', 4],
  ['Half note', 2],
  ['Dotted quarter', 1.5],
  ['Quarter note (one beat)', 1],
  ['Dotted eighth', 0.75],
  ['Quarter triplet', 2 / 3],
  ['Eighth note', 0.5],
  ['Eighth triplet', 1 / 3],
  ['Sixteenth note', 0.25],
  ['Thirty-second note', 0.125],
]);

function tool({ name, title, description, inputSchema, outputProperties, run }) {
  return {
    name,
    title,
    description,
    inputSchema,
    outputSchema: {
      type: 'object',
      properties: outputProperties,
    },
    annotations: { readOnlyHint: true },
    async execute(input) {
      const args = typeof input === 'string' ? JSON.parse(input || '{}') : (input ?? {});
      return JSON.stringify(run(args));
    },
  };
}

const BPM_AGENT_TOOLS = Object.freeze([
  tool({
    name: 'list_bpm_tools',
    title: 'List BPM Techno tools',
    description:
      'List the free BPM tools on bpmtech.no (real-time microphone counter, audio-file analysis, tap tempo, metronome and BPM calculators) with their URLs. Use to find the right page for a tempo task.',
    inputSchema: { type: 'object', properties: {} },
    outputProperties: {
      tools: { type: 'array', description: 'Tools with name, url and what each one does' },
    },
    run: () => ({
      tools: [
        { name: 'Real-time BPM counter', url: `${SITE}/`, does: 'Measures the tempo of music playing near the microphone, in the browser' },
        { name: 'Analyze BPM from an audio file', url: `${SITE}/upload`, does: 'Estimates BPM from a local audio file or a browser-accessible MP3/WAV URL' },
        { name: 'Tap tempo', url: `${SITE}/tools/tap-tempo`, does: 'Calculates BPM from tapped beats' },
        { name: 'Metronome', url: `${SITE}/tools/metronome`, does: 'Plays a click track at a chosen BPM' },
        { name: 'BPM to milliseconds', url: `${SITE}/tools/bpm-to-ms`, does: 'Note durations in ms for tempo-synced delay and modulation' },
        { name: 'Half-time / double-time converter', url: `${SITE}/tools/bpm-converter`, does: 'Half-time, original and double-time readings of a tempo' },
        { name: 'Bars to seconds', url: `${SITE}/tools/bars-to-time`, does: 'How long bars last at a tempo, and how many bars fit a duration' },
        { name: 'BPM to Hz', url: `${SITE}/tools/bpm-to-hz`, does: 'Tempo-synced LFO rates in Hz and periods in ms' },
        { name: 'Pitch range', url: `${SITE}/tools/pitch-range`, does: 'Pitch-fader reach and the adjustment to match another track' },
        { name: 'BPM by tempo', url: `${SITE}/bpm`, does: `Reference page for every tempo from ${TEMPO_MIN} to ${TEMPO_MAX} BPM` },
      ],
    }),
  }),
  tool({
    name: 'calculate_bpm_note_durations',
    title: 'BPM to note durations (ms)',
    description:
      'Convert a tempo in BPM to note durations in milliseconds (whole, half, quarter, dotted eighth, triplet, eighth, sixteenth) for tempo-synced delay, reverb pre-delay and modulation. Same numbers as bpmtech.no/tools/bpm-to-ms.',
    inputSchema: {
      type: 'object',
      properties: { bpm: bpmProperty },
      required: ['bpm'],
    },
    outputProperties: {
      bpm: { type: 'number', description: 'Tempo the durations were calculated for' },
      beatMilliseconds: { type: 'number', description: 'Milliseconds per beat (quarter note)' },
      durations: { type: 'array', description: 'Note value label and duration in milliseconds' },
      url: { type: 'string', description: 'The on-page calculator' },
    },
    run: (input) => {
      const bpm = requireBpm(input);
      const quarterNote = 60000 / bpm;
      return {
        bpm,
        beatMilliseconds: round(quarterNote),
        durations: NOTE_VALUES.map(([label, beats]) => ({
          label,
          milliseconds: round(quarterNote * beats),
        })),
        url: `${SITE}/tools/bpm-to-ms`,
      };
    },
  }),
  tool({
    name: 'convert_bpm_tempo_family',
    title: 'Half-time and double-time BPM',
    description:
      'Return the half-time, original and double-time readings of a tempo in BPM, for interpreting ambiguous BPM detection results. Same numbers as bpmtech.no/tools/bpm-converter.',
    inputSchema: {
      type: 'object',
      properties: { bpm: bpmProperty },
      required: ['bpm'],
    },
    outputProperties: {
      halfTime: { type: 'number', description: 'Half the tempo, in BPM' },
      original: { type: 'number', description: 'The tempo as given, in BPM' },
      doubleTime: { type: 'number', description: 'Twice the tempo, in BPM' },
      url: { type: 'string', description: 'The on-page converter' },
    },
    run: (input) => {
      const bpm = requireBpm(input);
      return {
        halfTime: round(bpm / 2),
        original: round(bpm),
        doubleTime: round(bpm * 2),
        url: `${SITE}/tools/bpm-converter`,
      };
    },
  }),
  tool({
    name: 'calculate_bars_duration',
    title: 'Bars to seconds (and back)',
    description:
      'Calculate how long a number of bars lasts at a tempo, and optionally how many bars fit a duration in seconds. Same numbers as bpmtech.no/tools/bars-to-time.',
    inputSchema: {
      type: 'object',
      properties: {
        bpm: bpmProperty,
        bars: { type: 'number', description: 'Number of bars to time (default 16)', exclusiveMinimum: 0 },
        beatsPerBar: { type: 'number', description: 'Beats per bar (default 4 for 4/4)', exclusiveMinimum: 0, maximum: 16 },
        seconds: { type: 'number', description: 'Optional duration in seconds to convert back to bars', exclusiveMinimum: 0 },
      },
      required: ['bpm'],
    },
    outputProperties: {
      bpm: { type: 'number', description: 'Tempo used' },
      beatsPerBar: { type: 'number', description: 'Beats per bar used' },
      beatSeconds: { type: 'number', description: 'Seconds per beat' },
      barSeconds: { type: 'number', description: 'Seconds per bar' },
      bars: { type: 'number', description: 'Bars that were timed' },
      barsSeconds: { type: 'number', description: 'Duration of those bars in seconds' },
      barsInDuration: { type: 'number', description: 'Bars fitting the given seconds, when seconds was provided' },
      url: { type: 'string', description: 'The on-page calculator' },
    },
    run: (input) => {
      const bpm = requireBpm(input);
      const bars = positive(input.bars ?? 16);
      const beatsPerBar = positive(input.beatsPerBar ?? 4);
      if (bars === null || beatsPerBar === null || beatsPerBar > 16) {
        throw new Error('bars and beatsPerBar must be numbers greater than 0 (beatsPerBar at most 16)');
      }
      const beatSeconds = 60 / bpm;
      const barSeconds = beatSeconds * beatsPerBar;
      const result = {
        bpm,
        beatsPerBar,
        beatSeconds: round(beatSeconds, 4),
        barSeconds: round(barSeconds, 4),
        bars,
        barsSeconds: round(barSeconds * bars, 4),
        url: `${SITE}/tools/bars-to-time`,
      };
      const seconds = positive(input.seconds);
      if (seconds !== null) {
        result.barsInDuration = round(seconds / barSeconds, 4);
      }
      return result;
    },
  }),
  tool({
    name: 'convert_bpm_hz',
    title: 'BPM to Hz (LFO rates)',
    description:
      'Convert a tempo in BPM to tempo-synced rates in Hz with periods in ms for every note division, or convert a frequency in Hz back to BPM. Provide bpm, hz, or both. Same numbers as bpmtech.no/tools/bpm-to-hz.',
    inputSchema: {
      type: 'object',
      properties: {
        bpm: bpmProperty,
        hz: { type: 'number', description: 'Frequency in Hz to convert to BPM (one cycle = one beat)', exclusiveMinimum: 0 },
      },
    },
    outputProperties: {
      bpm: { type: 'number', description: 'Tempo in BPM, when bpm was provided' },
      beatHz: { type: 'number', description: 'Beat frequency in Hz, when bpm was provided' },
      rates: { type: 'array', description: 'Note division, rate in Hz and period in ms, when bpm was provided' },
      hz: { type: 'number', description: 'Frequency given, when hz was provided' },
      bpmFromHz: { type: 'number', description: 'Tempo for that frequency, when hz was provided' },
      url: { type: 'string', description: 'The on-page converter' },
    },
    run: (input) => {
      const bpm = positive(input.bpm);
      const hz = positive(input.hz);
      if (bpm === null && hz === null) {
        throw new Error('provide bpm, hz, or both, as numbers greater than 0');
      }
      const result = { url: `${SITE}/tools/bpm-to-hz` };
      if (bpm !== null) {
        const beatHz = bpm / 60;
        result.bpm = bpm;
        result.beatHz = round(beatHz, 4);
        result.rates = RATE_DIVISIONS.map(([label, beats]) => {
          const seconds = beats / beatHz;
          return { label, hertz: round(1 / seconds, 4), milliseconds: round(seconds * 1000) };
        });
      }
      if (hz !== null) {
        result.hz = hz;
        result.bpmFromHz = round(hz * 60);
      }
      return result;
    },
  }),
  tool({
    name: 'calculate_pitch_range',
    title: 'DJ pitch-fader range',
    description:
      'Calculate the slowest and fastest tempo a track reaches on a DJ pitch fader (default ±8%), and, when targetBpm is given, the pitch adjustment in percent and semitones needed to match another track and whether the fader reaches it. Same numbers as bpmtech.no/tools/pitch-range.',
    inputSchema: {
      type: 'object',
      properties: {
        bpm: bpmProperty,
        rangePercent: { type: 'number', description: 'Pitch fader range in percent, for example 8, 10 or 16 (default 8)', exclusiveMinimum: 0, maximum: 100 },
        targetBpm: { type: 'number', description: 'Optional tempo of the other track to match, in BPM', exclusiveMinimum: 0 },
      },
      required: ['bpm'],
    },
    outputProperties: {
      bpm: { type: 'number', description: 'Track tempo used' },
      rangePercent: { type: 'number', description: 'Fader range used, in percent' },
      minBpm: { type: 'number', description: 'Slowest reachable tempo' },
      maxBpm: { type: 'number', description: 'Fastest reachable tempo' },
      targetBpm: { type: 'number', description: 'Target tempo, when provided' },
      pitchPercent: { type: 'number', description: 'Pitch adjustment to reach the target, in percent' },
      semitones: { type: 'number', description: 'Key change without key lock, in semitones' },
      reachable: { type: 'boolean', description: 'Whether the fader range reaches the target' },
      url: { type: 'string', description: 'The on-page calculator' },
    },
    run: (input) => {
      const bpm = requireBpm(input);
      const rangePercent = positive(input.rangePercent ?? 8);
      if (rangePercent === null || rangePercent > 100) {
        throw new Error('rangePercent must be a number greater than 0 and at most 100');
      }
      const result = {
        bpm,
        rangePercent,
        minBpm: round(bpm * (1 - rangePercent / 100)),
        maxBpm: round(bpm * (1 + rangePercent / 100)),
        url: `${SITE}/tools/pitch-range`,
      };
      const targetBpm = positive(input.targetBpm);
      if (targetBpm !== null) {
        const pitchPercent = round(((targetBpm - bpm) / bpm) * 100);
        result.targetBpm = targetBpm;
        result.pitchPercent = pitchPercent;
        result.semitones = round(12 * Math.log2(targetBpm / bpm));
        result.reachable = Math.abs(pitchPercent) <= rangePercent;
      }
      return result;
    },
  }),
  tool({
    name: 'calculate_tap_tempo',
    title: 'Tap tempo from tap times',
    description:
      'Calculate BPM from tapped beat times: pass tapTimestampsMs (millisecond timestamps of at least two taps, in order) or intervalsMs (the gaps between taps). Same calculation as bpmtech.no/tools/tap-tempo.',
    inputSchema: {
      type: 'object',
      properties: {
        tapTimestampsMs: {
          type: 'array',
          description: 'Millisecond timestamps of taps, in increasing order, at least two',
          items: { type: 'number', description: 'One tap timestamp in milliseconds' },
          minItems: 2,
        },
        intervalsMs: {
          type: 'array',
          description: 'Gaps between consecutive taps in milliseconds, at least one',
          items: { type: 'number', description: 'One inter-tap gap in milliseconds' },
          minItems: 1,
        },
      },
    },
    outputProperties: {
      bpm: { type: 'number', description: 'Calculated tempo in BPM, one decimal' },
      averageIntervalMs: { type: 'number', description: 'Mean gap between taps in milliseconds' },
      tapCount: { type: 'number', description: 'Number of taps the calculation used' },
      url: { type: 'string', description: 'The on-page tap tempo tool' },
    },
    run: (input) => {
      let intervals;
      if (Array.isArray(input.tapTimestampsMs) && input.tapTimestampsMs.length >= 2) {
        const taps = input.tapTimestampsMs.map(Number);
        if (!taps.every(Number.isFinite)) {
          throw new Error('tapTimestampsMs must contain only numbers');
        }
        intervals = taps.slice(1).map((time, index) => time - taps[index]);
      } else if (Array.isArray(input.intervalsMs) && input.intervalsMs.length >= 1) {
        intervals = input.intervalsMs.map(Number);
      } else {
        throw new Error('provide tapTimestampsMs (at least two taps) or intervalsMs (at least one gap)');
      }
      if (!intervals.every((interval) => Number.isFinite(interval) && interval > 0)) {
        throw new Error('tap times must increase, so every interval is greater than 0');
      }
      const averageIntervalMs =
        intervals.reduce((total, interval) => total + interval, 0) / intervals.length;
      return {
        bpm: round(60000 / averageIntervalMs, 1),
        averageIntervalMs: round(averageIntervalMs),
        tapCount: intervals.length + 1,
        url: `${SITE}/tools/tap-tempo`,
      };
    },
  }),
  tool({
    name: 'get_tempo_reference',
    title: 'Tempo reference by BPM',
    description:
      `Reference facts for one tempo: beat and bar duration, beat frequency, half-time and double-time readings, the genre ranges the tempo falls in, and the bpmtech.no reference page (tempos ${TEMPO_MIN}-${TEMPO_MAX} have one).`,
    inputSchema: {
      type: 'object',
      properties: { bpm: bpmProperty },
      required: ['bpm'],
    },
    outputProperties: {
      bpm: { type: 'number', description: 'Tempo described' },
      beatMilliseconds: { type: 'number', description: 'Milliseconds per beat' },
      barMilliseconds: { type: 'number', description: 'Milliseconds per 4/4 bar' },
      beatHz: { type: 'number', description: 'Beat frequency in Hz' },
      halfTime: { type: 'number', description: 'Half-time reading in BPM' },
      doubleTime: { type: 'number', description: 'Double-time reading in BPM' },
      genres: { type: 'array', description: 'Genre ranges containing this tempo, with notes' },
      url: { type: 'string', description: 'Reference page for this tempo, or the tempo hub' },
    },
    run: (input) => {
      const bpm = requireBpm(input);
      const beatMs = 60000 / bpm;
      const whole = Math.round(bpm);
      return {
        bpm,
        beatMilliseconds: round(beatMs),
        barMilliseconds: round(beatMs * 4),
        beatHz: round(bpm / 60, 4),
        halfTime: round(bpm / 2),
        doubleTime: round(bpm * 2),
        genres: GENRE_RANGES.filter((genre) => bpm >= genre.min && bpm <= genre.max).map(
          (genre) => ({ name: genre.name, min: genre.min, max: genre.max, note: genre.note })
        ),
        url:
          whole >= TEMPO_MIN && whole <= TEMPO_MAX ? `${SITE}/bpm/${whole}` : `${SITE}/bpm`,
      };
    },
  }),
]);

// Specified surface: agent-facing fields nest under naturalLanguageProperties
// (a tool without it is not exposed to the browser agent), and the read-only
// annotation is effectHint "none" there.
function toSpecifiedTool(agentTool) {
  return {
    name: agentTool.name,
    naturalLanguageProperties: {
      title: agentTool.title,
      description: agentTool.description,
      inputSchema: agentTool.inputSchema,
      outputSchema: agentTool.outputSchema,
      annotations: { effectHint: 'none' },
    },
    execute: agentTool.execute,
  };
}

// Current origin-trial surface: flat fields on the tool dictionary.
function toCurrentTool(agentTool) {
  return {
    name: agentTool.name,
    title: agentTool.title,
    description: agentTool.description,
    inputSchema: agentTool.inputSchema,
    outputSchema: agentTool.outputSchema,
    annotations: { readOnlyHint: true },
    execute: agentTool.execute,
  };
}

/**
 * Register every BPM tool on each WebMCP surface the browser exposes.
 * Never throws: a browser without WebMCP (or a duplicate-name rejection
 * when both surfaces share one registry) simply gets fewer registrations.
 * Returns which surfaces accepted at least one tool.
 */
async function registerBpmAgentTools(win = globalThis) {
  const surfaces = [];
  const attempts = [];

  const toolManager = win?.toolManager;
  if (toolManager && typeof toolManager.registerTool === 'function') {
    attempts.push(
      Promise.allSettled(
        BPM_AGENT_TOOLS.map((agentTool) => toolManager.registerTool(toSpecifiedTool(agentTool)))
      ).then((results) => {
        if (results.some((result) => result.status === 'fulfilled')) {
          surfaces.push('toolManager');
        }
      })
    );
  }

  const modelContext = win?.document?.modelContext ?? win?.navigator?.modelContext;
  if (modelContext && typeof modelContext.registerTool === 'function') {
    attempts.push(
      Promise.allSettled(
        BPM_AGENT_TOOLS.map((agentTool) => modelContext.registerTool(toCurrentTool(agentTool)))
      ).then((results) => {
        if (results.some((result) => result.status === 'fulfilled')) {
          surfaces.push('modelContext');
        }
      })
    );
  }

  await Promise.allSettled(attempts);
  return surfaces;
}

// Exposed for tests and for agents inspecting the page; registration runs
// immediately in a browser and is a no-op without WebMCP.
globalThis.BpmAgentTools = {
  BPM_AGENT_TOOLS,
  registerBpmAgentTools,
  toCurrentTool,
  toSpecifiedTool,
};
if (typeof window !== 'undefined') {
  void registerBpmAgentTools(window);
}

})();
