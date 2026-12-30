// Programmatic per-tempo landing pages (/bpm/60 … /bpm/200) and the /bpm hub.
//
// Every number on a tempo page is computed from the tempo, and the prose is
// assembled from facts that differ between tempos (whole-millisecond beats,
// phrase lengths, where the tempo sits inside each genre range, which
// half-time/double-time readings land in another genre, pitch-fader reach),
// so no two pages say the same thing with one number swapped.

export const TEMPO_MIN = 60;
export const TEMPO_MAX = 200;
export const TEMPO_HUB_PATH = '/bpm';

const tempoUpdatedDate = '2026-10-17';
// Priority tempos enriched 2026-12-30 (see PRIORITY_TEMPO_NOTES below).
const priorityTempoUpdatedDate = '2026-12-30';

// Typical ranges as practised by DJs and producers. They overlap on purpose
// and describe common practice, not a formal classification. Ranges that
// already appear in the genre guide (/guides/genre-bpm-ranges) are kept
// identical so the site does not contradict itself.
export const GENRE_RANGES = Object.freeze([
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

// Hand-written editorial for the tempos DJs actually search for and mix at:
// the 120-135 club band plus 174 (drum and bass). The computed tables above
// are identical in structure on every tempo page, so these notes are what
// makes a priority page answer "what does this tempo feel like, who plays
// it, and what do I do with it" instead of only listing milliseconds.
//
// Pruning note (2026-12-30): the remaining 60-200 pages are deliberately
// NOT deleted or noindexed. Without Search Console data there is no
// evidence which of them earn zero impressions, and each one already
// carries unique computed tables (beat/bar/delay/reverb/pitch) rather than
// thin duplicated prose, so they can still match long-tail queries such as
// "123 BPM delay time". Revisit with 90 days of GSC data: candidates for
// consolidation would be non-round tempos outside 118-135 and 160-180
// with zero impressions AND zero internal-link clicks, in that order.
export const PRIORITY_TEMPOS = Object.freeze([
  120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134,
  135, 174,
]);

const PRIORITY_TEMPO_NOTES = Object.freeze({
  120: {
    descriptor: 'House & Disco',
    paragraphs: [
      '120 BPM is the reference tempo of dance music: exactly two beats per second, a 500 ms beat and a two-second bar. Deep house, disco edits and a lot of pop-dance sit here, and it is the tempo most producers open a blank project at, which is why so many loops and sample packs are recorded at 120.',
      'In a set, 120 reads as warm-up or early-night energy in most clubs. It is also the easiest tempo to count by ear against a clock, so it makes a good sanity check when a detector result looks suspicious.',
    ],
    bullets: [
      'Mixing: 118-124 BPM tracks reach 120 with a pitch move under 2%, so key shift is negligible.',
      'Producing: dotted-eighth delay is a round 375 ms; no calculator needed.',
      'Energy: raising a 120 BPM track to 124-126 is the classic warm-up-to-peak lift.',
    ],
  },
  121: {
    descriptor: 'Deep House',
    paragraphs: [
      '121 BPM is a working tempo rather than a destination: deep and organic house often settles a beat or two above 120 so a set feels like it is leaning forward without sounding faster. If a library tag says 121, the track was probably produced at 120 or 122 and nudged, or measured with a small error.',
      'Treat a 121 reading as "about 120" until you have counted it yourself. One BPM at this speed changes the beat by roughly 4 ms, which is below what most listeners notice but enough to drift over a two-minute blend.',
    ],
    bullets: [
      'Mixing: beatmatch it as 120-122 and ride the pitch fader rather than trusting the tag.',
      'Producing: if you are writing at 121 on purpose, check delay sync; the 495.87 ms beat is not a round number.',
      'Energy: indistinguishable from 120 on a dancefloor; the arrangement decides the mood.',
    ],
  },
  122: {
    descriptor: 'House',
    paragraphs: [
      '122 BPM is prime-time house territory: fast enough to feel driving, slow enough to keep the groove relaxed. A large share of melodic and progressive house is produced at 122-124, and many DJs park a whole set in this band.',
      'It is also a common landing tempo when a 128 BPM track is pitched down for a warmer room: minus 4.7% on the fader, inside a semitone, so vocals still sound natural without key lock.',
    ],
    bullets: [
      'Mixing: 120 and 124 BPM tracks are both within about 1.7% pitch.',
      'Producing: a 16-bar phrase lasts 31.5 s, close enough to half a minute for radio edits.',
      'Energy: the step from 122 to 126 is where a house set starts to feel like techno.',
    ],
  },
  123: {
    descriptor: 'House & Tech House',
    paragraphs: [
      '123 BPM sits between the two house clusters at 122 and 124, so tracks tagged 123 are often live recordings, pitched samples or detector rounding. In practice DJs treat it as part of the 122-124 band and mix across it without thinking twice.',
      'For production, 123 is a deliberate choice when a groove feels stiff at 124: the 487.8 ms beat leaves a fraction more space between kick and off-beat hats.',
    ],
    bullets: [
      'Mixing: within 1% pitch of both 122 and 124; no key-lock worries.',
      'Producing: check swung hats at this tempo; swing percentages feel wider as tempo drops.',
      'Energy: same band as 122-124; arrangement, not tempo, sets the intensity.',
    ],
  },
  124: {
    descriptor: 'Tech House',
    paragraphs: [
      '124 BPM is the centre of modern tech house and a lot of club house. It is fast enough for peak-time drums while leaving room for basslines to breathe, which is why so many DJ pools sort their house folders around 124.',
      'A 124 BPM set can reach 128 BPM techno with a +3.2% pitch move and drop back to 120 BPM disco edits at -3.2%, making it a useful bridge tempo between warm-up and peak time.',
    ],
    bullets: [
      'Mixing: the 120-to-128 bridge tempo; both directions stay within a semitone.',
      'Producing: 16 bars take 31 s; a 32-bar intro is just over a minute.',
      'Energy: add percussion density rather than tempo if the floor needs more push.',
    ],
  },
  125: {
    descriptor: 'House & Techno',
    paragraphs: [
      '125 BPM is where house starts handing over to techno. The beat is exactly 480 ms, one of the few club tempos with a whole-number beat, so delay, gate and LFO times type in cleanly.',
      'Melodic techno and driving house both live here. If a detector reports 125 for a track tagged 126, believe your ears over one BPM: the difference is about 3.8 ms per beat.',
    ],
    bullets: [
      'Mixing: 122-128 BPM tracks are all within about 2.4% pitch.',
      'Producing: whole-millisecond beat; dotted-eighth delay is exactly 360 ms.',
      'Energy: the last tempo that still feels "house" before 126-128 techno drive.',
    ],
  },
  126: {
    descriptor: 'Techno & House',
    paragraphs: [
      '126 BPM is a favourite working tempo for techno and harder house: driving, but with more groove than 130+. Many Berlin-style and melodic techno releases are produced at 126-128, and DJs often hold a set at 126 to keep tension without rushing.',
      'It is also the tempo a 128 BPM track lands on when pitched down about 1.6% for a smaller room, which is why library tags at 126 are so common.',
    ],
    bullets: [
      'Mixing: 124 and 128 BPM are both within about 1.6% pitch.',
      'Producing: a bar lasts 1.905 s; 32 bars are 61 s, handy for intro planning.',
      'Energy: raise to 128-130 for peak time, drop to 124 to reset the floor.',
    ],
  },
  127: {
    descriptor: 'Techno',
    paragraphs: [
      '127 BPM is techno at a simmer: one beat below the 128 standard, close enough that most listeners hear no difference, far enough that a long blend against a 128 track will drift if you trust the tags.',
      'Tracks produced at 127 are often a deliberate anti-rush choice, and tracks tagged 127 are often 128 recordings measured slightly slow. Count it with tap tempo before a long mix.',
    ],
    bullets: [
      'Mixing: treat as 128 for selection, then nudge by ear; the gap is 0.8% pitch.',
      'Producing: the 472.44 ms beat needs tempo-synced delays rather than typed values.',
      'Energy: identical feel to 128; use arrangement to build intensity.',
    ],
  },
  128: {
    descriptor: 'House & Techno',
    paragraphs: [
      '128 BPM is the default tempo of club music. House, tech house, techno and trance all produce at 128, DJ software grids assume it, and a 16-bar phrase lasts exactly 30 seconds, so intros, breakdowns and drops line up with half-minute marks.',
      'Because so much music is made at 128, it is also the tempo detectors guess most often. If a result says exactly 128.0 for a track that feels slower, check for a 120-124 original pitched up, or count it manually.',
    ],
    bullets: [
      'Mixing: 124-132 BPM tracks are within about 3% pitch; the widest useful club bridge.',
      'Producing: 30 s per 16 bars and 60 s per 32 bars make arrangement maths trivial.',
      'Energy: peak-time standard; go to 130-135 for harder techno, 122-124 to cool down.',
    ],
  },
  129: {
    descriptor: 'Techno & Trance',
    paragraphs: [
      '129 BPM is 128 with the handbrake off. Techno and trance producers nudge one BPM up when a groove feels polite, and DJs pitch 128 tracks to 129-130 as a set builds, so tags at 129 usually mean "peak-time, slightly pushed".',
      'The practical difference from 128 is tiny (about 3.6 ms per beat), but over a 64-bar blend an unmatched 129 against 128 drifts by almost a beat, so beatmatch by ear rather than by tag.',
    ],
    bullets: [
      'Mixing: within 1% of 128 and 130; ride the fader on long blends.',
      'Producing: check that sidechain release times still pump cleanly at the faster beat.',
      'Energy: a nudge, not a gear change; pair it with denser percussion.',
    ],
  },
  130: {
    descriptor: 'Techno & Trance',
    paragraphs: [
      '130 BPM is where club music starts to feel urgent. Driving techno, trance and harder house sit at 130-132, and it is the top of the classic house range: above 130, most DJs stop calling it house.',
      'A set that has been running at 126-128 can lift to 130 for the peak without a genre jump. The +1.6% pitch move from 128 is small enough that vocals survive without key lock.',
    ],
    bullets: [
      'Mixing: 128 and 132 BPM are both about 1.5% away; easy peak-time bridge.',
      'Producing: 16 bars take 29.5 s; watch reverb tails crowding the faster grid.',
      'Energy: first tempo that reads as "fast" to a house crowd.',
    ],
  },
  131: {
    descriptor: 'Techno',
    paragraphs: [
      '131 BPM is peak-time techno territory, between the 130 and 132 production clusters. Tracks tagged 131 are often 130 or 132 recordings measured with a small error, or a DJ mix captured mid-pitch-ride.',
      'For mixing purposes treat 131 as part of the 130-132 band. What matters is not the exact tag but whether the kick pattern still grooves: at this speed, swung or shuffled elements start to fight the grid.',
    ],
    bullets: [
      'Mixing: within 1% of 130 and 132; no key-lock needed for the move.',
      'Producing: shorten delay feedback; dotted-eighth repeats blur quickly above 130.',
      'Energy: hard-driving; a drop back to 128 feels like a deliberate reset.',
    ],
  },
  132: {
    descriptor: 'Techno & Trance',
    paragraphs: [
      '132 BPM is fast, functional techno and classic trance tempo. The beat is 454.55 ms and a bar is 1.818 s, so phrases turn over quickly and breakdowns feel shorter than the same bar count at 128.',
      'DJs reach 132 either by producing there or by pitching a 128 set up 3.1%. Beyond this point many house tracks start to sound rushed, so 132 is a natural ceiling for a house-to-techno crossover set.',
    ],
    bullets: [
      'Mixing: 128 BPM tracks need +3.1% pitch; still inside a semitone.',
      'Producing: 32 bars last 58.2 s; plan breakdowns in bars, not seconds.',
      'Energy: peak-time ceiling for crossover sets; 135+ is a different room.',
    ],
  },
  133: {
    descriptor: 'Techno & Trance',
    paragraphs: [
      '133 BPM sits between the 132 and 135 clusters, so a 133 tag often means a pitched recording or a detector rounding a 132.5 original. Musically it is fast techno/trance with very little space between beats: 451.13 ms.',
      'At this speed, check that basslines still read on a big system. Sub notes that worked at 128 can turn to mud when the next kick arrives 14 ms sooner.',
    ],
    bullets: [
      'Mixing: treat as 132-135 band; pitch moves stay under 1.5%.',
      'Producing: tighten kick and bass envelopes before adding more layers.',
      'Energy: relentless; use breakdowns to give the floor air.',
    ],
  },
  134: {
    descriptor: 'Trance & Techno',
    paragraphs: [
      '134 BPM is trance and hard techno approaching the 135-140 up-tempo band. Melodic trance often sits at 134-138, where supersaw chords still have room to open up between kicks.',
      'For a DJ, 134 is a commitment: dropping back to 128 house needs a -4.5% pitch move, audible on vocals, so plan the descent with a bridge track around 131-132.',
    ],
    bullets: [
      'Mixing: bridge through 131-132 before returning to 128.',
      'Producing: a 16-bar phrase is 28.7 s; arrange drops by phrase, not by clock.',
      'Energy: euphoric-fast; pair with longer breakdowns for contrast.',
    ],
  },
  135: {
    descriptor: 'Trance & Techno',
    paragraphs: [
      '135 BPM is the top of the classic club band and the bottom of up-tempo: trance, hard techno and the slowest dubstep grids (felt at half-time, 67.5) all pass through here.',
      'It is also a useful exit tempo. From 135 a DJ can push to 138-140 for harder styles, or use a half-time breakdown to land in 87/174 drum and bass territory without a tempo train-wreck.',
    ],
    bullets: [
      'Mixing: 132 and 138 BPM are both within about 2.2% pitch.',
      'Producing: dotted-eighth delay is 333.33 ms; the beat itself is 444.44 ms.',
      'Energy: last stop before up-tempo; decide here whether the set goes harder or resets.',
    ],
  },
  174: {
    descriptor: 'Drum and Bass',
    paragraphs: [
      '174 BPM is the standard tempo of modern drum and bass. Most releases sit at 170-176, and 174 is the number DJs grid to, producers open projects at, and sample packs are recorded at. The drums are felt at half-time, so the snare lands like an 87 BPM backbeat while hats and bass run at full speed.',
      'That half-time feel is why detectors so often report 87 for a 174 track: both readings describe the same grid. If a result says 87 and the track is clearly drum and bass, double it. The reverse also holds for hip-hop at 87 that a detector calls 174.',
    ],
    bullets: [
      'Mixing: 170-178 BPM tracks are within about 2.4% pitch; long blends need exact grids because phrases turn over every 22 s per 16 bars.',
      'Producing: one beat is 344.83 ms and a bar 1.379 s; write bass patterns against the 87 BPM half-time pulse.',
      'Energy: to leave drum and bass, mix out through a half-time breakdown into 87 BPM hip-hop or dub, or cut to 128-135 club tempo on a drop.',
    ],
  },
});

export function getPriorityTempoNote(bpm) {
  return PRIORITY_TEMPO_NOTES[bpm] ?? null;
}

const DELAY_NOTES = Object.freeze([
  ['1/1 (one 4/4 bar)', 4],
  ['1/2', 2],
  ['1/4 (one beat)', 1],
  ['1/8', 0.5],
  ['1/16', 0.25],
  ['1/32', 0.125],
]);

const PHRASES = Object.freeze([
  ['1 beat', 1],
  ['1 bar (4 beats)', 4],
  ['4 bars', 16],
  ['8 bars', 32],
  ['16 bars', 64],
  ['32 bars', 128],
  ['64 bars', 256],
]);

export function roundTo(value, digits = 2) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function formatMs(milliseconds) {
  return `${roundTo(milliseconds, 2)} ms`;
}

export function formatDuration(seconds) {
  if (seconds < 10) {
    return `${roundTo(seconds, 3)} s`;
  }
  if (seconds < 60) {
    return `${roundTo(seconds, 2)} s`;
  }

  const minutes = Math.floor(seconds / 60);
  const rest = roundTo(seconds - minutes * 60, 1);
  const restText = rest < 10 ? `0${rest}` : `${rest}`;

  return `${minutes}:${restText.includes('.') ? restText : `${restText}.0`} min`;
}

export function isValidTempo(value) {
  return (
    Number.isInteger(value) && value >= TEMPO_MIN && value <= TEMPO_MAX
  );
}

export function parseTempoSlug(slug) {
  if (!/^\d{2,3}$/.test(String(slug ?? ''))) {
    return null;
  }

  const tempo = Number(slug);
  return isValidTempo(tempo) ? tempo : null;
}

export function getTempoPath(bpm) {
  return `${TEMPO_HUB_PATH}/${bpm}`;
}

export function getTempoFacts(bpm) {
  const beatMs = 60000 / bpm;

  return {
    bpm,
    beatMs,
    barMs: beatMs * 4,
    beatHz: bpm / 60,
    barsPerMinute: bpm / 4,
    wholeMsBeat: Number.isInteger(roundTo(beatMs, 6)),
    halfTime: bpm / 2,
    doubleTime: bpm * 2,
  };
}

export function getDelayRows(bpm) {
  const beatMs = 60000 / bpm;

  return DELAY_NOTES.map(([label, beats]) => {
    const straight = beatMs * beats;

    return {
      label,
      straight,
      dotted: straight * 1.5,
      triplet: (straight * 2) / 3,
      hertz: 1000 / straight,
    };
  });
}

function describePosition(bpm, range) {
  const span = range.max - range.min;
  const position = (bpm - range.min) / span;

  if (bpm === range.min) {
    return 'at the bottom of';
  }
  if (bpm === range.max) {
    return 'at the top of';
  }
  if (position < 0.3) {
    return 'near the low end of';
  }
  if (position > 0.7) {
    return 'near the upper end of';
  }
  return 'in the middle of';
}

export function getGenreMatches(bpm) {
  const inRange = (value, range) => value >= range.min && value <= range.max;

  return {
    direct: GENRE_RANGES.filter((range) => inRange(bpm, range)).map(
      (range) => ({ ...range, position: describePosition(bpm, range) })
    ),
    asDoubleTime: GENRE_RANGES.filter((range) => inRange(bpm * 2, range)),
    asHalfTime: GENRE_RANGES.filter((range) => inRange(bpm / 2, range)),
  };
}

export function getPitchShift(fromBpm, toBpm) {
  const ratio = toBpm / fromBpm;

  return {
    percent: (ratio - 1) * 100,
    semitones: 12 * Math.log2(ratio),
  };
}

function signed(value, digits = 2) {
  const rounded = roundTo(value, digits);
  return `${rounded > 0 ? '+' : rounded < 0 ? '−' : '±'}${Math.abs(rounded)}`;
}

function listWords(items) {
  if (items.length <= 1) {
    return items.join('');
  }
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function tempoFeel(bpm) {
  if (bpm < 76) {
    return 'a slow tempo; many listeners will also hear it at double-time';
  }
  if (bpm < 100) {
    return 'a relaxed, mid-slow tempo';
  }
  if (bpm < 118) {
    return 'a moderate tempo, a little below the usual club range';
  }
  if (bpm <= 135) {
    return 'squarely in the most common club and dance-music range';
  }
  if (bpm <= 155) {
    return 'in the up-tempo, high-energy range';
  }
  if (bpm < 180) {
    return 'a fast tempo that is often felt at half-time';
  }
  return 'a very fast tempo, usually heard at half-time unless the style is hardcore';
}

export function getNeighbourTempos(bpm) {
  const candidates = [bpm - 2, bpm - 1, bpm + 1, bpm + 2];
  const roundDown = Math.floor((bpm - 1) / 5) * 5;
  const roundUp = Math.ceil((bpm + 1) / 5) * 5;
  candidates.push(roundDown, roundUp);

  return [...new Set(candidates)]
    .filter((value) => value !== bpm && isValidTempo(value))
    .sort((a, b) => a - b);
}

function beatSentence(facts) {
  const { bpm, beatMs } = facts;
  const parts = [
    `At ${bpm} BPM one beat lasts ${formatMs(beatMs)} and a 4/4 bar lasts ${formatDuration(facts.barMs / 1000)}.`,
  ];

  if (facts.wholeMsBeat) {
    parts.push(
      `That beat is a whole number of milliseconds, so delay and gate times can be typed in exactly, without rounding.`
    );
  } else {
    parts.push(
      `The beat is not a whole number of milliseconds, so round to the nearest 0.1 ms when you type times in by hand, or use your plugin's tempo sync.`
    );
  }

  if (bpm % 60 === 0) {
    parts.push(
      `${bpm} BPM is exactly ${bpm / 60} beat${bpm === 60 ? '' : 's'} per second, which makes it a handy reference for counting along with a clock.`
    );
  } else {
    parts.push(
      `That is ${roundTo(facts.beatHz, 3)} beats per second, or ${roundTo(facts.barsPerMinute, 2)} bars of 4/4 per minute.`
    );
  }

  return parts.join(' ');
}

function phraseSentence(bpm) {
  const sixteen = (64 * 60) / bpm;
  const thirtyTwo = (128 * 60) / bpm;
  const atReference = (64 * 60) / 120;
  const difference = roundTo(sixteen - atReference, 2);
  const comparison =
    bpm === 120
      ? '120 BPM is the reference point many producers use: 16 bars last exactly 32 seconds.'
      : `That is ${Math.abs(difference)} s ${difference < 0 ? 'shorter' : 'longer'} than the same 16 bars at 120 BPM.`;
  const sixMinuteBars = Math.round((6 * bpm) / 4);

  return `Dance tracks are usually arranged in 8-, 16- and 32-bar phrases. At ${bpm} BPM a 16-bar phrase takes ${formatDuration(sixteen)} and a 32-bar intro or outro takes ${formatDuration(thirtyTwo)}. ${comparison} A six-minute track at this tempo contains about ${sixMinuteBars} bars.`;
}

function genreParagraphs(bpm) {
  const { direct, asDoubleTime, asHalfTime } = getGenreMatches(bpm);
  const paragraphs = [];

  if (direct.length) {
    const descriptions = direct.map(
      (range) => `${range.position} the ${range.name} range (${range.min}–${range.max})`
    );
    paragraphs.push(
      `${bpm} BPM is ${tempoFeel(bpm)}. It sits ${listWords(descriptions)}.`
    );
  } else {
    paragraphs.push(
      `${bpm} BPM is ${tempoFeel(bpm)}. It falls between the usual genre ranges, which is common for live recordings, film music and tracks in transition between styles.`
    );
  }

  const readings = [];
  if (asDoubleTime.length) {
    readings.push(
      `counted at double-time (${bpm * 2} BPM) it matches ${listWords(asDoubleTime.map((range) => range.name))}`
    );
  }
  if (asHalfTime.length) {
    readings.push(
      `heard at half-time (${roundTo(bpm / 2, 1)} BPM) it lines up with ${listWords(asHalfTime.map((range) => range.name))}`
    );
  }
  if (readings.length) {
    paragraphs.push(
      `${capitalize(listWords(readings))}. A detector or a tag in your library may report either reading, so check by ear which one the drums suggest.`
    );
  }

  paragraphs.push(
    'These ranges are common practice rather than rules: genre is decided by rhythm, sound and scene as much as by tempo, and plenty of tracks sit outside the usual numbers.'
  );

  return { paragraphs, direct };
}

function mixingRows(bpm) {
  const offsets = [-6, -4, -2, -1, 1, 2, 4, 6];

  return offsets
    .map((offset) => bpm + offset)
    .filter((target) => target > 0)
    .map((target) => {
      const shift = getPitchShift(target, bpm);
      return [
        `${target} BPM`,
        `${signed(shift.percent)} %`,
        `${signed(shift.semitones)} st`,
      ];
    });
}

function buildFaqs(bpm, facts, delayRows, direct) {
  const eighth = delayRows.find((row) => row.label === '1/8');
  const quarter = delayRows.find((row) => row.label.startsWith('1/4'));
  const genreAnswer = direct.length
    ? `${capitalize(listWords(direct.map((range) => range.name)))} commonly use${direct.length === 1 ? 's' : ''} ${bpm} BPM. Genre ranges overlap, so the drum pattern and sound decide the style more than the number does.`
    : `${bpm} BPM is outside the most common genre ranges. At half-time or double-time it may still match a style; see the genre section on this page.`;

  return [
    {
      question: `How many milliseconds is one beat at ${bpm} BPM?`,
      answer: `One beat (a quarter note) at ${bpm} BPM is 60,000 ÷ ${bpm} = ${formatMs(facts.beatMs)}. A 4/4 bar is four beats, ${formatMs(facts.barMs)}.`,
    },
    {
      question: `What is the dotted eighth delay time at ${bpm} BPM?`,
      answer: `A dotted 1/8 delay at ${bpm} BPM is ${formatMs(eighth.dotted)}: an eighth note (${formatMs(eighth.straight)}) multiplied by 1.5. A straight quarter-note delay is ${formatMs(quarter.straight)} and a quarter-note triplet is ${formatMs(quarter.triplet)}.`,
    },
    {
      question: `What genre is ${bpm} BPM?`,
      answer: genreAnswer,
    },
    {
      question: `What is ${bpm} BPM in Hz?`,
      answer: `${bpm} BPM is ${roundTo(facts.beatHz, 4)} Hz when one cycle equals one beat. An LFO synced to one bar runs at ${roundTo(facts.beatHz / 4, 4)} Hz, and one synced to sixteenth notes at ${roundTo(facts.beatHz * 4, 3)} Hz.`,
    },
  ];
}

export function createTempoPage(bpm) {
  if (!isValidTempo(bpm)) {
    throw new Error(`Tempo page out of range: ${bpm}`);
  }

  const facts = getTempoFacts(bpm);
  const delayRows = getDelayRows(bpm);
  const { paragraphs: genreText, direct } = genreParagraphs(bpm);
  const neighbours = getNeighbourTempos(bpm);
  const genreShort = direct.length
    ? listWords(direct.slice(0, 2).map((range) => range.name))
    : 'half- and double-time readings';
  const sixtyFourth = facts.beatMs / 16;
  const thirtySecond = facts.beatMs / 8;

  const priorityNote = getPriorityTempoNote(bpm);
  const relatedTempoLinks = [];
  const halfLabel = roundTo(facts.halfTime, 1);
  if (isValidTempo(facts.halfTime)) {
    relatedTempoLinks.push({
      href: getTempoPath(facts.halfTime),
      label: `Half-time: ${facts.halfTime} BPM`,
    });
  } else if (facts.halfTime >= TEMPO_MIN) {
    [Math.floor(facts.halfTime), Math.ceil(facts.halfTime)].forEach((value) => {
      relatedTempoLinks.push({
        href: getTempoPath(value),
        label: `Near half-time: ${value} BPM`,
      });
    });
  }
  if (isValidTempo(facts.doubleTime)) {
    relatedTempoLinks.push({
      href: getTempoPath(facts.doubleTime),
      label: `Double-time: ${facts.doubleTime} BPM`,
    });
  }
  neighbours.forEach((value) => {
    relatedTempoLinks.push({ href: getTempoPath(value), label: `${value} BPM` });
  });

  const halfDoubleText = [
    `Half-time of ${bpm} BPM is ${halfLabel} BPM and double-time is ${facts.doubleTime} BPM.`,
  ];
  const outside = [];
  if (facts.halfTime < TEMPO_MIN) {
    outside.push(`${halfLabel} BPM`);
  }
  if (facts.doubleTime > TEMPO_MAX) {
    outside.push(`${facts.doubleTime} BPM`);
  }
  if (outside.length) {
    halfDoubleText.push(
      `${listWords(outside)} ${outside.length === 1 ? 'is' : 'are'} outside the 60–200 range of these pages; the half/double-time converter works with any value.`
    );
    relatedTempoLinks.push({ href: '/tools/bpm-converter', label: 'Half/double-time converter' });
  }
  if (!Number.isInteger(facts.halfTime) && facts.halfTime >= TEMPO_MIN) {
    halfDoubleText.push(
      `${halfLabel} BPM falls between two whole tempos, so the nearest pages, ${Math.floor(facts.halfTime)} and ${Math.ceil(facts.halfTime)} BPM, are linked instead.`
    );
  }
  halfDoubleText.push(
    `Each 1 BPM step at this tempo changes the beat by about ${roundTo(60000 / bpm - 60000 / (bpm + 1), 2)} ms, so neighbouring tempos are close enough to beatmatch with a small pitch move.`
  );
  relatedTempoLinks.push({ href: TEMPO_HUB_PATH, label: 'All tempos from 60 to 200 BPM' });

  return {
    id: `tempo-${bpm}`,
    path: getTempoPath(bpm),
    category: 'tempo',
    bpm,
    structuredDataType: 'WebPage',
    title: priorityNote
      ? `${bpm} BPM (${priorityNote.descriptor}): ms per Beat & Delays | BPM Techno`
      : `${bpm} BPM: ms per Beat, Delay Times & Genres | BPM Techno`,
    description: `${bpm} BPM = ${formatMs(facts.beatMs)} per beat, ${formatDuration(facts.barMs / 1000)} per bar, ${roundTo(facts.beatHz, 3)} Hz. Dotted and triplet delays, reverb times, genres (${genreShort}) and a ${bpm} BPM metronome.`,
    heading: `${bpm} BPM`,
    lede: `${bpm} beats per minute is one beat every ${formatMs(facts.beatMs)}. Below: bar and phrase lengths, delay and reverb times, LFO rates, the genres that use this tempo, and the pitch change needed to mix in from nearby tempos. Start the metronome or tap along to a track to check it is really ${bpm}.`,
    updatedDate: priorityNote ? priorityTempoUpdatedDate : tempoUpdatedDate,
    sections: [
      {
        heading: `Beat, bar and phrase lengths at ${bpm} BPM`,
        paragraphs: [beatSentence(facts), phraseSentence(bpm)],
        table: {
          headers: ['Length', 'Time', 'Milliseconds'],
          rows: PHRASES.map(([label, beats]) => [
            label,
            formatDuration((facts.beatMs * beats) / 1000),
            formatMs(facts.beatMs * beats),
          ]),
        },
      },
      {
        heading: `Delay times at ${bpm} BPM`,
        paragraphs: [
          `Straight values follow the beat; dotted values are 1.5 times as long and triplets are two-thirds as long. At ${bpm} BPM the popular dotted-eighth delay is ${formatMs(delayRows[3].dotted)} and a quarter-note slapback is ${formatMs(delayRows[2].straight)}. The Hz column is the matching rate for an LFO, tremolo or auto-pan synced to the straight note.`,
        ],
        table: {
          headers: ['Note', 'Straight', 'Dotted', 'Triplet', 'Rate (straight)'],
          rows: delayRows.map((row) => [
            row.label,
            formatMs(row.straight),
            formatMs(row.dotted),
            formatMs(row.triplet),
            `${roundTo(row.hertz, 3)} Hz`,
          ]),
        },
      },
      {
        heading: `Reverb times at ${bpm} BPM`,
        paragraphs: [
          `A common way to keep a reverb in time is to tie its pre-delay to a short note value and let the tail fade within a longer one. At ${bpm} BPM a 1/64-note pre-delay is ${formatMs(sixtyFourth)} and a 1/32-note pre-delay is ${formatMs(thirtySecond)}.`,
          'The decay control on most reverbs is RT60, the time it takes the tail to fall by 60 dB, so the audible tail ends earlier than the number shown. Treat these values as starting points and adjust by ear.',
        ],
        table: {
          headers: ['Reverb character', 'Pre-delay', 'Decay (RT60)'],
          rows: [
            ['Tight room on drums', formatMs(sixtyFourth), formatMs(facts.beatMs)],
            ['Medium plate on vocals', formatMs(thirtySecond), formatMs(facts.beatMs * 2)],
            ['Large hall or pad wash', formatMs(thirtySecond), formatMs(facts.barMs)],
            ['Ambient tail over two bars', formatMs(facts.beatMs / 4), formatMs(facts.barMs * 2)],
          ],
        },
      },
      {
        heading: `Genres at ${bpm} BPM`,
        paragraphs: genreText,
        bullets: direct.map(
          (range) => `${capitalize(range.name)}: typically ${range.min}–${range.max} BPM — ${range.note}.`
        ),
      },
      {
        heading: `Mixing into ${bpm} BPM`,
        paragraphs: [
          `To bring a track at another tempo up or down to ${bpm} BPM, move its pitch fader by the percentage below. Without key lock the key moves too, by the number of semitones shown; about 6 % is one semitone, so changes beyond that are where key lock (master tempo) starts to matter.`,
          `A ±8 % pitch fader on a track at ${bpm} BPM reaches ${roundTo(bpm * 0.92, 1)}–${roundTo(bpm * 1.08, 1)} BPM; a ±16 % range reaches ${roundTo(bpm * 0.84, 1)}–${roundTo(bpm * 1.16, 1)} BPM.`,
        ],
        table: {
          headers: ['Track tempo', 'Pitch change to reach ' + bpm, 'Key shift without key lock'],
          rows: mixingRows(bpm),
        },
      },
      ...(priorityNote
        ? [
            {
              heading: `DJ notes: mixing and producing at ${bpm} BPM`,
              paragraphs: priorityNote.paragraphs,
              bullets: priorityNote.bullets,
              links:
                bpm === 174
                  ? [
                      { href: '/guides/174-bpm-drum-and-bass', label: '174 BPM drum and bass guide: half-time, mixing and production' },
                      { href: '/bpm/87', label: 'Half-time: 87 BPM' },
                      { href: '/tools/metronome', label: 'Free online metronome' },
                      { href: '/tools/tap-tempo', label: 'Tap tempo counter: check a track by ear' },
                    ]
                  : [
                      { href: '/guides/club-tempo-120-to-135', label: 'Club tempo guide: choosing between 120 and 135 BPM' },
                      { href: '/tools/metronome', label: 'Free online metronome' },
                      { href: '/tools/tap-tempo', label: 'Tap tempo counter: check a track by ear' },
                      { href: '/guides/genre-bpm-ranges', label: 'Typical BPM ranges by music genre' },
                    ],
            },
          ]
        : []),
      {
        heading: 'Half-time, double-time and nearby tempos',
        paragraphs: halfDoubleText,
        links: relatedTempoLinks,
      },
    ],
    faqs: buildFaqs(bpm, facts, delayRows, direct),
    relatedPageIds: priorityNote
      ? [
          'metronome',
          'tap-tempo',
          bpm === 174 ? 'drum-and-bass-174-guide' : 'club-tempo-guide',
          'genre-guide',
        ]
      : ['metronome', 'bpm-to-ms', 'genre-guide', 'bpm-to-hz'],
  };
}

const HUB_BANDS = Object.freeze([
  {
    min: 60,
    max: 89,
    heading: 'Slow tempos: 60 to 89 BPM',
    text: 'Ballads, ambient, downtempo, reggae, dub and much hip-hop live here. Many of these tempos are also counted at double-time, so 87 BPM hip-hop and 174 BPM drum and bass share the same grid.',
  },
  {
    min: 90,
    max: 117,
    heading: 'Mid tempos: 90 to 117 BPM',
    text: 'Reggaeton, a lot of pop, slower disco and nu-disco, and warm-up sets. These tempos are comfortable to dance to without the push of the club range.',
  },
  {
    min: 118,
    max: 135,
    heading: 'Club tempos: 118 to 135 BPM',
    text: 'The core range for house, disco edits, tech house, most techno and trance. Small differences matter here: 2 BPM is roughly a 1.6 % pitch change.',
  },
  {
    min: 136,
    max: 159,
    heading: 'Up-tempo: 136 to 159 BPM',
    text: 'Faster techno and trance, dubstep around 140 (felt at half-time), and hardstyle near 150.',
  },
  {
    min: 160,
    max: 200,
    heading: 'Fast tempos: 160 to 200 BPM',
    text: 'Drum and bass, jungle, footwork and hardcore. Most of these are felt at half-time, so a detector may report 85 instead of 170.',
  },
]);

export function createTempoHubPage() {
  return {
    id: 'bpm-hub',
    path: TEMPO_HUB_PATH,
    category: 'hub',
    structuredDataType: 'CollectionPage',
    title: 'BPM Chart 60–200: ms per Beat, Delay Times by Tempo | BPM Techno',
    description:
      'Pick any tempo from 60 to 200 BPM for its beat and bar length in ms, straight, dotted and triplet delay times, reverb settings, LFO rates, typical genres and a metronome.',
    heading: 'Every tempo from 60 to 200 BPM',
    lede:
      'Each tempo has its own page with the numbers you need while producing or mixing: milliseconds per beat and bar, delay and reverb times, Hz, the genres that use it, and a metronome set to that tempo.',
    updatedDate: priorityTempoUpdatedDate,
    sections: [
      {
        heading: 'Most-used tempos: 120-135 and 174 BPM',
        paragraphs: [
          'Start here if you DJ or produce club music. These pages carry hand-written mixing and production notes on top of the computed delay, reverb and pitch tables: 120-135 BPM covers house, tech house, techno and trance, and 174 BPM is the drum and bass standard.',
        ],
        links: PRIORITY_TEMPOS.map((bpm) => ({
          href: getTempoPath(bpm),
          label: `${bpm} BPM (${PRIORITY_TEMPO_NOTES[bpm].descriptor.toLowerCase()})`,
        })),
      },
      ...HUB_BANDS.map((band) => ({
        heading: band.heading,
        paragraphs: [band.text],
        links: Array.from({ length: band.max - band.min + 1 }, (_, index) => {
          const bpm = band.min + index;
          return { href: getTempoPath(bpm), label: `${bpm}` };
        }),
        linkGrid: true,
      })),
    ],
    relatedPageIds: ['club-tempo-guide', 'drum-and-bass-174-guide', 'bpm-reference-table', 'genre-guide'],
  };
}

export const TEMPO_ROUTES = Object.freeze(
  Array.from({ length: TEMPO_MAX - TEMPO_MIN + 1 }, (_, index) =>
    getTempoPath(TEMPO_MIN + index)
  )
);

const tempoPageCache = new Map();

/** Tempo pages are generated on first use so the app does not build 141 pages at startup. */
export function getTempoPage(bpm) {
  if (!isValidTempo(bpm)) {
    return null;
  }
  if (!tempoPageCache.has(bpm)) {
    tempoPageCache.set(bpm, Object.freeze(createTempoPage(bpm)));
  }
  return tempoPageCache.get(bpm);
}

export function getTempoPageByPath(path) {
  const match = /^\/bpm\/(\d{2,3})$/.exec(String(path ?? ''));
  return match ? getTempoPage(parseTempoSlug(match[1])) : null;
}

export function getAllTempoPages() {
  return Array.from({ length: TEMPO_MAX - TEMPO_MIN + 1 }, (_, index) =>
    getTempoPage(TEMPO_MIN + index)
  );
}

export const tempoHubPage = Object.freeze(createTempoHubPage());
