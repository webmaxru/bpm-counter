import '../public/webmcp-tools.js';
import { GENRE_RANGES, TEMPO_MAX, TEMPO_MIN } from './content/tempoPages.js';

import { calculateNoteDurations } from './BpmToMs.jsx';
import { calculateRates } from './BpmToHz.jsx';
import { calculateTempoFamily } from './BpmConverter.jsx';
import { barsToSeconds, secondsToBars } from './BarsToTime.jsx';
import { pitchPercent, pitchRangeBounds, semitoneShift } from './PitchRange.jsx';
import { calculateTapBpm } from './TapTempo.jsx';

const {
  BPM_AGENT_TOOLS,
  registerBpmAgentTools,
  toCurrentTool,
  toSpecifiedTool,
} = globalThis.BpmAgentTools;

const byName = Object.fromEntries(BPM_AGENT_TOOLS.map((tool) => [tool.name, tool]));

async function run(name, input) {
  return JSON.parse(await byName[name].execute(input));
}

describe('BPM WebMCP tool definitions', () => {
  test('standalone script genre ranges mirror tempoPages', async () => {
    const result = await run('get_tempo_reference', { bpm: 128 });
    expect(result.genres).toEqual(
      GENRE_RANGES.filter((genre) => 128 >= genre.min && 128 <= genre.max)
    );
    expect(TEMPO_MIN).toBe(60);
    expect(TEMPO_MAX).toBe(200);
  });

  test('every tool has a unique verb name, description and valid schemas', () => {
    expect(new Set(BPM_AGENT_TOOLS.map((tool) => tool.name)).size).toBe(
      BPM_AGENT_TOOLS.length
    );
    for (const tool of BPM_AGENT_TOOLS) {
      expect(tool.name).toMatch(/^[a-z][a-z0-9_]*$/);
      expect(tool.title).toBeTruthy();
      expect(tool.description.length).toBeGreaterThan(40);
      expect(tool.inputSchema.type).toBe('object');
      for (const required of tool.inputSchema.required ?? []) {
        expect(tool.inputSchema.properties).toHaveProperty(required);
      }
      for (const property of Object.values(tool.inputSchema.properties)) {
        expect(property.type).toBeTruthy();
        expect(property.description).toBeTruthy();
      }
      expect(tool.outputSchema.type).toBe('object');
      expect(Object.keys(tool.outputSchema.properties).length).toBeGreaterThan(0);
      expect(tool.annotations).toEqual({ readOnlyHint: true });
    }
  });

  test('specified shape nests agent-facing fields under naturalLanguageProperties', () => {
    for (const tool of BPM_AGENT_TOOLS) {
      const specified = toSpecifiedTool(tool);
      expect(specified.name).toBe(tool.name);
      expect(specified.execute).toBe(tool.execute);
      expect(specified.naturalLanguageProperties).toEqual({
        title: tool.title,
        description: tool.description,
        inputSchema: tool.inputSchema,
        outputSchema: tool.outputSchema,
        annotations: { effectHint: 'none' },
      });
      expect(specified.description).toBeUndefined();
    }
  });

  test('current shape keeps flat fields with readOnlyHint', () => {
    for (const tool of BPM_AGENT_TOOLS) {
      const current = toCurrentTool(tool);
      expect(current.description).toBe(tool.description);
      expect(current.inputSchema).toBe(tool.inputSchema);
      expect(current.outputSchema).toBe(tool.outputSchema);
      expect(current.annotations).toEqual({ readOnlyHint: true });
      expect(current.naturalLanguageProperties).toBeUndefined();
    }
  });
});

describe('BPM WebMCP tool execution', () => {
  test('note durations match the on-page calculator', async () => {
    const result = await run('calculate_bpm_note_durations', { bpm: 128 });
    expect(result.durations).toEqual(calculateNoteDurations(128));
    expect(result.beatMilliseconds).toBe(468.75);
    expect(result.url).toBe('https://bpmtech.no/tools/bpm-to-ms');
  });

  test('tempo family matches the on-page converter', async () => {
    const result = await run('convert_bpm_tempo_family', { bpm: 174 });
    expect(result).toMatchObject(calculateTempoFamily(174));
  });

  test('bars duration matches the on-page calculator both ways', async () => {
    const result = await run('calculate_bars_duration', {
      bpm: 128,
      bars: 16,
      seconds: 60,
    });
    expect(result.barsSeconds).toBe(barsToSeconds(128, 16, 4));
    expect(result.barsInDuration).toBe(
      Math.round(secondsToBars(128, 60, 4) * 10000) / 10000
    );
  });

  test('Hz conversion matches the on-page rates and converts back', async () => {
    const result = await run('convert_bpm_hz', { bpm: 120, hz: 2.13 });
    expect(result.rates).toEqual(calculateRates(120));
    expect(result.beatHz).toBe(2);
    expect(result.bpmFromHz).toBe(127.8);
  });

  test('pitch range matches the on-page calculator', async () => {
    const result = await run('calculate_pitch_range', {
      bpm: 126,
      rangePercent: 8,
      targetBpm: 130,
    });
    expect(result.minBpm).toBe(pitchRangeBounds(126, 8).min);
    expect(result.maxBpm).toBe(pitchRangeBounds(126, 8).max);
    expect(result.pitchPercent).toBe(pitchPercent(126, 130));
    expect(result.semitones).toBe(semitoneShift(126, 130));
    expect(result.reachable).toBe(true);
  });

  test('tap tempo matches the on-page calculation from timestamps and intervals', async () => {
    const taps = [0, 468.75, 937.5, 1406.25];
    const fromTaps = await run('calculate_tap_tempo', { tapTimestampsMs: taps });
    expect(fromTaps.bpm).toBe(calculateTapBpm(taps));
    expect(fromTaps.tapCount).toBe(4);
    const fromIntervals = await run('calculate_tap_tempo', {
      intervalsMs: [500, 500, 500],
    });
    expect(fromIntervals.bpm).toBe(120);
  });

  test('tempo reference names the genres and reference page', async () => {
    const result = await run('get_tempo_reference', { bpm: 128 });
    expect(result.beatMilliseconds).toBe(468.75);
    expect(result.genres.map((genre) => genre.name)).toContain('techno');
    expect(result.url).toBe('https://bpmtech.no/bpm/128');
    const outside = await run('get_tempo_reference', { bpm: 45 });
    expect(outside.url).toBe('https://bpmtech.no/bpm');
  });

  test('tool list points at the live pages', async () => {
    const result = await run('list_bpm_tools', {});
    expect(result.tools.length).toBeGreaterThanOrEqual(9);
    for (const entry of result.tools) {
      expect(entry.url).toMatch(/^https:\/\/bpmtech\.no\//);
    }
  });

  test('invalid input is rejected with a clear error', async () => {
    await expect(run('calculate_bpm_note_durations', { bpm: 0 })).rejects.toThrow(
      /bpm must be/
    );
    await expect(run('convert_bpm_hz', {})).rejects.toThrow(/provide bpm, hz/);
    await expect(
      run('calculate_tap_tempo', { tapTimestampsMs: [1000] })
    ).rejects.toThrow(/tapTimestampsMs/);
    await expect(
      run('calculate_tap_tempo', { tapTimestampsMs: [1000, 900] })
    ).rejects.toThrow(/increase/);
  });

  test('execute accepts a JSON string input as some surfaces send', async () => {
    const result = JSON.parse(
      await byName.convert_bpm_tempo_family.execute('{"bpm":140}')
    );
    expect(result.halfTime).toBe(70);
  });
});

describe('registerBpmAgentTools', () => {
  test('registers on both surfaces when the browser exposes both', async () => {
    const specified = [];
    const current = [];
    const surfaces = await registerBpmAgentTools({
      toolManager: {
        registerTool: async (tool) => specified.push(tool),
      },
      document: {
        modelContext: {
          registerTool: async (tool) => current.push(tool),
        },
      },
    });
    expect(surfaces.sort()).toEqual(['modelContext', 'toolManager']);
    expect(specified).toHaveLength(BPM_AGENT_TOOLS.length);
    expect(current).toHaveLength(BPM_AGENT_TOOLS.length);
    expect(specified[0].naturalLanguageProperties.description).toBeTruthy();
    expect(current[0].description).toBeTruthy();
  });

  test('falls back to navigator.modelContext and tolerates no WebMCP', async () => {
    const current = [];
    const surfaces = await registerBpmAgentTools({
      navigator: { modelContext: { registerTool: async (tool) => current.push(tool) } },
    });
    expect(surfaces).toEqual(['modelContext']);
    expect(current).toHaveLength(BPM_AGENT_TOOLS.length);
    await expect(registerBpmAgentTools({})).resolves.toEqual([]);
  });

  test('a duplicate-name rejection on one surface does not block the other', async () => {
    const current = [];
    const surfaces = await registerBpmAgentTools({
      toolManager: {
        registerTool: async () => {
          throw new Error('duplicate tool name');
        },
      },
      document: {
        modelContext: { registerTool: async (tool) => current.push(tool) },
      },
    });
    expect(surfaces).toEqual(['modelContext']);
    expect(current).toHaveLength(BPM_AGENT_TOOLS.length);
  });
});
