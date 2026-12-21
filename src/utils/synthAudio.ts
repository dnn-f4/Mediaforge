export type SynthTrackId =
  | 'bgm_title_sunrise'
  | 'bgm_dungeon_depths'
  | 'bgm_boss_vharnox'
  | 'bgm_moonlit_romance'
  | 'amb_soft_rain'
  | 'amb_highland_wind'
  | 'amb_forest_night';

export interface SynthTrack {
  id: SynthTrackId;
  name: string;
  kind: 'BGM Synth' | 'Ambience Synth';
  filename: string;
  durationSec: number;
  description: string;
}

export const SYNTH_TRACKS: SynthTrack[] = [
  {
    id: 'bgm_title_sunrise',
    name: 'Title Screen — Sunrise Over Aetheria',
    kind: 'BGM Synth',
    filename: 'synth_bgm_title_sunrise.wav',
    durationSec: 12,
    description: 'Warm harp arpeggio & airy pad in C major · temporary placeholder loop',
  },
  {
    id: 'bgm_dungeon_depths',
    name: 'Dungeon — Echoing Stone Depths',
    kind: 'BGM Synth',
    filename: 'synth_bgm_dungeon_depths.wav',
    durationSec: 12,
    description: 'Low cavern drone & sparse minor chimes in D minor · temporary placeholder loop',
  },
  {
    id: 'bgm_boss_vharnox',
    name: 'Boss Battle — Awakening of Vharnox',
    kind: 'BGM Synth',
    filename: 'synth_bgm_boss_vharnox.wav',
    durationSec: 12,
    description: 'Driving rhythmic bass pulse & heroic brass-like lead · temporary placeholder loop',
  },
  {
    id: 'bgm_moonlit_romance',
    name: 'Romance / Night — Lantern Lullaby',
    kind: 'BGM Synth',
    filename: 'synth_bgm_moonlit_romance.wav',
    durationSec: 12,
    description: 'Gentle music-box melody over soft warm strings in F major',
  },
  {
    id: 'amb_soft_rain',
    name: 'Weather — Soft Village Rain',
    kind: 'Ambience Synth',
    filename: 'synth_amb_soft_rain.wav',
    durationSec: 10,
    description: 'Filtered pink noise rain bed with subtle puddle droplets',
  },
  {
    id: 'amb_highland_wind',
    name: 'Weather — Mountain Highland Wind',
    kind: 'Ambience Synth',
    filename: 'synth_amb_highland_wind.wav',
    durationSec: 10,
    description: 'Slowly sweeping resonant breeze loop for tundra & highlands',
  },
  {
    id: 'amb_forest_night',
    name: 'Ambience — Forest Night & Crickets',
    kind: 'Ambience Synth',
    filename: 'synth_amb_forest_night.wav',
    durationSec: 10,
    description: 'Quiet evening wind paired with rhythmic cricket chirps',
  },
];

// Deterministic PRNG so offline renders & live renders match nicely
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createNoiseBuffer(ctx: BaseAudioContext, durationSec: number, pink: boolean, seed = 42): AudioBuffer {
  const sr = ctx.sampleRate;
  const length = Math.floor(sr * durationSec);
  const buffer = ctx.createBuffer(1, length, sr);
  const data = buffer.getChannelData(0);
  const rand = mulberry32(seed);
  if (pink) {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = rand() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
    }
  } else {
    for (let i = 0; i < length; i++) {
      data[i] = rand() * 2 - 1;
    }
  }
  return buffer;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function scheduleTrack(ctx: BaseAudioContext, destination: AudioNode, trackId: SynthTrackId, durationSec: number): void {
  const t0 = 0;

  // Apply gentle fade at start/end for clean loop rendering
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, t0);
  master.gain.linearRampToValueAtTime(0.9, t0 + 0.08);
  master.gain.setValueAtTime(0.9, Math.max(0.1, durationSec - 0.15));
  master.gain.linearRampToValueAtTime(0.0001, durationSec);
  master.connect(destination);

  if (trackId === 'bgm_title_sunrise') {
    const chords = [
      [60, 64, 67, 72], // C
      [57, 60, 64, 69], // Am
      [53, 57, 60, 65], // F
      [55, 59, 62, 67], // G
    ];
    const bar = durationSec / chords.length;
    chords.forEach((chord, ci) => {
      const start = t0 + ci * bar;
      // Warm pad
      chord.slice(0, 3).forEach((note) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const filt = ctx.createBiquadFilter();
        osc.type = 'triangle';
        osc.frequency.value = midiToFreq(note - 12);
        filt.type = 'lowpass';
        filt.frequency.value = 950;
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(0.075, start + 0.35);
        g.gain.exponentialRampToValueAtTime(0.001, start + bar - 0.05);
        osc.connect(filt).connect(g).connect(master);
        osc.start(start);
        osc.stop(start + bar);
      });
      // Harp arpeggio
      const step = bar / 8;
      for (let s = 0; s < 8; s++) {
        const note = chord[s % chord.length] + (s >= 4 ? 12 : 0);
        const ns = start + s * step;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = midiToFreq(note);
        g.gain.setValueAtTime(0.0001, ns);
        g.gain.linearRampToValueAtTime(0.11, ns + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, ns + step * 2.2);
        osc.connect(g).connect(master);
        osc.start(ns);
        osc.stop(ns + step * 2.4);
      }
    });
    return;
  }

  if (trackId === 'bgm_dungeon_depths') {
    // Low cavern drone
    [38, 45].forEach((m, idx) => {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const filt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = midiToFreq(m);
      filt.type = 'lowpass';
      filt.frequency.value = 260;
      lfo.frequency.value = 0.25 + idx * 0.1;
      lfoGain.gain.value = 70;
      lfo.connect(lfoGain).connect(filt.frequency);
      g.gain.value = 0.08;
      osc.connect(filt).connect(g).connect(master);
      osc.start(t0);
      lfo.start(t0);
      osc.stop(durationSec);
      lfo.stop(durationSec);
    });
    // Sparse echoing chimes
    const pattern = [
      { t: 0.4, m: 62 },
      { t: 2.1, m: 65 },
      { t: 4.0, m: 64 },
      { t: 5.8, m: 57 },
      { t: 7.5, m: 62 },
      { t: 9.2, m: 69 },
      { t: 10.6, m: 65 },
    ];
    pattern.forEach(({ t, m }) => {
      if (t >= durationSec) return;
      [0, 0.35].forEach((echo, ei) => {
        if (t + echo >= durationSec) return;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = midiToFreq(m);
        const peak = ei === 0 ? 0.12 : 0.04;
        g.gain.setValueAtTime(0.0001, t + echo);
        g.gain.linearRampToValueAtTime(peak, t + echo + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0008, t + echo + 1.5);
        osc.connect(g).connect(master);
        osc.start(t + echo);
        osc.stop(t + echo + 1.55);
      });
    });
    return;
  }

  if (trackId === 'bgm_boss_vharnox') {
    const step = 0.25; // 120 BPM eighth-note drive
    const totalSteps = Math.floor(durationSec / step);
    const bassSeq = [38, 38, 41, 38, 43, 38, 41, 40];
    const leadNotes = [
      { s: 0, m: 62, d: 3 },
      { s: 4, m: 65, d: 3 },
      { s: 8, m: 67, d: 2 },
      { s: 10, m: 65, d: 2 },
      { s: 12, m: 64, d: 4 },
      { s: 16, m: 62, d: 3 },
      { s: 20, m: 69, d: 3 },
      { s: 24, m: 70, d: 2 },
      { s: 26, m: 69, d: 2 },
      { s: 28, m: 67, d: 4 },
      { s: 32, m: 65, d: 4 },
      { s: 36, m: 64, d: 4 },
      { s: 40, m: 62, d: 8 },
    ];
    for (let i = 0; i < totalSteps; i++) {
      const sTime = i * step;
      const bNote = bassSeq[i % bassSeq.length];
      const osc = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = midiToFreq(bNote);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(520, sTime);
      filt.frequency.exponentialRampToValueAtTime(160, sTime + step * 0.85);
      g.gain.setValueAtTime(0.0001, sTime);
      g.gain.linearRampToValueAtTime(0.16, sTime + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, sTime + step * 0.92);
      osc.connect(filt).connect(g).connect(master);
      osc.start(sTime);
      osc.stop(sTime + step);

      // Kick pulse on beats
      if (i % 4 === 0) {
        const k = ctx.createOscillator();
        const kg = ctx.createGain();
        k.type = 'sine';
        k.frequency.setValueAtTime(135, sTime);
        k.frequency.exponentialRampToValueAtTime(42, sTime + 0.14);
        kg.gain.setValueAtTime(0.28, sTime);
        kg.gain.exponentialRampToValueAtTime(0.001, sTime + 0.18);
        k.connect(kg).connect(master);
        k.start(sTime);
        k.stop(sTime + 0.2);
      }
    }
    leadNotes.forEach(({ s, m, d }) => {
      const ns = s * step;
      const dur = d * step;
      if (ns >= durationSec) return;
      const osc = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = midiToFreq(m);
      filt.type = 'lowpass';
      filt.frequency.value = 1400;
      g.gain.setValueAtTime(0.0001, ns);
      g.gain.linearRampToValueAtTime(0.085, ns + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, ns + dur);
      osc.connect(filt).connect(g).connect(master);
      osc.start(ns);
      osc.stop(ns + dur + 0.05);
    });
    return;
  }

  if (trackId === 'bgm_moonlit_romance') {
    const chords = [
      [53, 57, 60], // F
      [57, 60, 64], // Am
      [58, 62, 65], // Bb
      [60, 64, 67], // C
    ];
    const bar = durationSec / chords.length;
    chords.forEach((chord, ci) => {
      const start = ci * bar;
      chord.forEach((note) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = midiToFreq(note);
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(0.06, start + 0.4);
        g.gain.exponentialRampToValueAtTime(0.001, start + bar);
        osc.connect(g).connect(master);
        osc.start(start);
        osc.stop(start + bar + 0.02);
      });
      // Music box melody
      const mel = [chord[2] + 12, chord[1] + 12, chord[0] + 12, chord[2] + 12];
      mel.forEach((note, mi) => {
        const ns = start + mi * (bar / 4);
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = midiToFreq(note);
        g.gain.setValueAtTime(0.0001, ns);
        g.gain.linearRampToValueAtTime(0.09, ns + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0006, ns + 1.2);
        osc.connect(g).connect(master);
        osc.start(ns);
        osc.stop(ns + 1.25);
      });
    });
    return;
  }

  if (trackId === 'amb_soft_rain') {
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, durationSec, true, 101);
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 1850;
    filt.Q.value = 0.65;
    const g = ctx.createGain();
    g.gain.value = 0.55;
    src.connect(filt).connect(g).connect(master);
    src.start(t0);
    src.stop(durationSec);

    // Subtle puddle droplets
    const rand = mulberry32(77);
    for (let t = 0.15; t < durationSec - 0.1; t += 0.12 + rand() * 0.25) {
      const drop = ctx.createOscillator();
      const dg = ctx.createGain();
      drop.type = 'sine';
      const f = 900 + rand() * 1400;
      drop.frequency.setValueAtTime(f, t);
      drop.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.06);
      dg.gain.setValueAtTime(0.0001, t);
      dg.gain.linearRampToValueAtTime(0.035, t + 0.005);
      dg.gain.exponentialRampToValueAtTime(0.0005, t + 0.08);
      drop.connect(dg).connect(master);
      drop.start(t);
      drop.stop(t + 0.09);
    }
    return;
  }

  if (trackId === 'amb_highland_wind') {
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, durationSec, true, 202);
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 480;
    filt.Q.value = 2.4;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.18;
    lfoGain.gain.value = 260;
    lfo.connect(lfoGain).connect(filt.frequency);
    const g = ctx.createGain();
    g.gain.value = 0.7;
    src.connect(filt).connect(g).connect(master);
    src.start(t0);
    lfo.start(t0);
    src.stop(durationSec);
    lfo.stop(durationSec);
    return;
  }

  if (trackId === 'amb_forest_night') {
    // Soft night breeze
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, durationSec, true, 303);
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = 420;
    const g = ctx.createGain();
    g.gain.value = 0.25;
    src.connect(filt).connect(g).connect(master);
    src.start(t0);
    src.stop(durationSec);

    // Rhythmic cricket chirps
    const rand = mulberry32(309);
    for (let t = 0.2; t < durationSec - 0.35; t += 0.65 + rand() * 0.45) {
      const pitch = 3900 + rand() * 600;
      for (let p = 0; p < 3; p++) {
        const pt = t + p * 0.065;
        const osc = ctx.createOscillator();
        const cg = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = pitch;
        cg.gain.setValueAtTime(0.0001, pt);
        cg.gain.linearRampToValueAtTime(0.032, pt + 0.01);
        cg.gain.exponentialRampToValueAtTime(0.0005, pt + 0.048);
        osc.connect(cg).connect(master);
        osc.start(pt);
        osc.stop(pt + 0.055);
      }
    }
  }
}

function encodeWav(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const numSamples = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numSamples * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  const chData = buffer.getChannelData(0);
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, chData[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

export async function renderSynthTrackToWav(track: SynthTrack): Promise<Blob> {
  const sampleRate = 44100;
  const offline = new OfflineAudioContext(1, Math.floor(sampleRate * track.durationSec), sampleRate);
  scheduleTrack(offline, offline.destination, track.id, track.durationSec);
  const rendered = await offline.startRendering();
  return encodeWav(rendered);
}

export async function downloadSynthTrackWav(track: SynthTrack): Promise<void> {
  const blob = await renderSynthTrackToWav(track);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = track.filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Lightweight live loop player for temporary Web Audio synth BGM & ambience previews.
 */
export class SynthPreviewPlayer {
  private ctx: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;
  private gain: GainNode | null = null;
  private currentId: SynthTrackId | null = null;

  async play(track: SynthTrack, volume = 0.7): Promise<void> {
    this.stop();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    const sampleRate = 44100;
    const offline = new OfflineAudioContext(1, Math.floor(sampleRate * track.durationSec), sampleRate);
    scheduleTrack(offline, offline.destination, track.id, track.durationSec);
    const rendered = await offline.startRendering();

    const src = this.ctx.createBufferSource();
    src.buffer = rendered;
    src.loop = true;

    const gain = this.ctx.createGain();
    gain.gain.value = volume;

    src.connect(gain).connect(this.ctx.destination);
    src.start(0);

    this.source = src;
    this.gain = gain;
    this.currentId = track.id;
  }

  setVolume(volume: number): void {
    if (this.gain) {
      this.gain.gain.value = volume;
    }
  }

  stop(): void {
    if (this.source) {
      try {
        this.source.stop();
        this.source.disconnect();
      } catch {
        // ignore already stopped
      }
      this.source = null;
    }
    this.currentId = null;
  }

  getActiveId(): SynthTrackId | null {
    return this.currentId;
  }
}
