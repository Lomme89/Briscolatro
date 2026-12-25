import { chordNotes, parseBar, SONGS, type BarNote, type Song } from './songs';

/**
 * Il suono del locale, sintetizzato: nessun file da scaricare.
 *
 * Tutto passa da due canali (effetti e musica) che finiscono in una stanza: un
 * passa-basso che toglie il ronzio, un riverbero corto e un compressore, cosi'
 * dieci suoni insieme non gracchiano. Gli strumenti sono corde pizzicate
 * (mandolino, chitarra, contrabbasso), una fisarmonica e le spazzole.
 *
 * Un file in src/assets/sounds/<nome>_1.wav (o .ogg, .mp3) prende il posto del
 * suono sintetico con quel nome; piu' numeri sono varianti pescate a caso.
 */


interface UnoAccent {
  wave: OscillatorType;
  /** Frequencies in Hz, played one after the other. */
  notes: number[];
  /** Seconds between notes. */
  step?: number;
  /** Seconds each note takes to die out. */
  decay?: number;
  gain?: number;
  /** Multiplier a note glides towards, for sweeps. */
  glide?: number;
  /** Frequency of a low body hit under the notes. */
  thump?: number;
}

const UNO_ACCENTS: Record<string, UnoAccent> = {
  // Pesca due: two blips, red bright and blue dark, so the pair is a pair.
  uno_plus_two_red: { wave: 'square', notes: [587.33, 880.0], step: 0.07, decay: 0.16 },
  uno_plus_two_blue: { wave: 'square', notes: [392.0, 587.33], step: 0.07, decay: 0.16 },
  // Pesca quattro: the same idea, four notes and a body under it.
  uno_plus_four_wild: {
    wave: 'square',
    notes: [523.25, 659.25, 783.99, 1046.5],
    step: 0.06,
    decay: 0.18,
    thump: 110,
  },
  // Reverse: a whirl that goes up and comes back.
  uno_reverse_green: { wave: 'sine', notes: [880.0, 440.0], step: 0.11, decay: 0.24, glide: 0.55 },
  // Skip: a door slammed in your face.
  uno_skip_red: { wave: 'sawtooth', notes: [233.08, 155.56], step: 0.08, decay: 0.2, thump: 90 },
  // Cambio seme: a clean bell triad.
  uno_wild_suit: { wave: 'triangle', notes: [659.25, 830.61, 987.77], step: 0.08, decay: 0.3 },
  // Scambio: two notes crossing over each other.
  uno_swap_yellow: { wave: 'triangle', notes: [740.0, 494.0, 740.0], step: 0.075, decay: 0.18 },
  // The three finishes: metal, shimmer, rainbow.
  uno_custom_foil: { wave: 'sine', notes: [1318.51, 1567.98], step: 0.05, decay: 0.34, gain: 0.22 },
  uno_custom_holo: { wave: 'sine', notes: [987.77, 1244.51, 1567.98], step: 0.055, decay: 0.36, glide: 1.06, gain: 0.2 },
  uno_custom_polychrome: {
    wave: 'triangle',
    notes: [523.25, 659.25, 783.99, 987.77, 1174.66],
    step: 0.05,
    decay: 0.26,
  },
  // Money: coins, and twice the coins.
  uno_gold_yellow: { wave: 'square', notes: [1046.5, 1396.91], step: 0.06, decay: 0.24, gain: 0.24 },
  uno_double_cash: {
    wave: 'square',
    notes: [1046.5, 1396.91, 1046.5, 1396.91],
    step: 0.055,
    decay: 0.2,
    gain: 0.24,
  },
  // "UNO!": three shouts, no subtlety.
  uno_call_uno: { wave: 'square', notes: [659.25, 659.25, 880.0], step: 0.09, decay: 0.16, gain: 0.34, thump: 130 },
  // Tutto briscola: a rising chord with weight behind it.
  uno_all_wild: { wave: 'sawtooth', notes: [261.63, 392.0, 523.25, 659.25], step: 0.07, decay: 0.3, thump: 98 },
  // Scudo: a low ring that holds.
  uno_block_boss: { wave: 'sine', notes: [196.0, 293.66], step: 0.1, decay: 0.42, thump: 80 },
  // Il jolly misterioso: a jester's trill.
  uno_wild_joker: {
    wave: 'triangle',
    notes: [784.0, 932.33, 784.0, 1046.5],
    step: 0.055,
    decay: 0.18,
  },
  default: { wave: 'square', notes: [587.33, 880.0, 1174.66], step: 0.075, decay: 0.22 },
};


interface Jingle {
  wave: OscillatorType;
  /** [frequency, seconds] pairs, played one after the other. */
  notes: Array<[number, number]>;
  /** A held note underneath, for the ones that need weight. */
  drone?: number;
  gain?: number;
}

/**
 * A calling card for whoever sits down opposite you.
 *
 * Every regular and every boss announced itself with the same card flick (or
 * the same alarm), so fifteen different faces sounded like two. A motif is
 * cheap - six notes and a waveform - and it does what the portrait does: tells
 * you who this is before you read the name.
 */
const OPPONENT_JINGLES: Record<string, Jingle> = {
  // --- gli habitué ---
  // Gennaro: la scampanellata del bar, tre note e una strizzata d'occhio.
  gennaro: {
    wave: 'square',
    notes: [[523.25, 0.12], [659.25, 0.12], [783.99, 0.1], [659.25, 0.1], [880.0, 0.26]],
  },
  // Nonna Assunta: un valzerino lento, tutto in tono maggiore.
  assunta: {
    wave: 'triangle',
    notes: [[392.0, 0.2], [493.88, 0.16], [587.33, 0.16], [493.88, 0.14], [440.0, 0.3]],
  },
  // Mimì: entrata da sipario, sale e si prende l'ultima nota.
  mimi: {
    wave: 'triangle',
    notes: [[587.33, 0.1], [739.99, 0.1], [880.0, 0.1], [1046.5, 0.12], [1318.51, 0.34]],
    gain: 0.24,
  },
  // 'O Muto: due note basse e poi niente. È tutto quello che dice.
  o_muto: { wave: 'sine', notes: [[164.81, 0.22], [130.81, 0.5]], gain: 0.3 },
  // Il cadetto: fanfara di scherma, corta e impaziente.
  salvatore: {
    wave: 'square',
    notes: [[659.25, 0.1], [659.25, 0.08], [830.61, 0.1], [987.77, 0.28]],
  },
  // Rocco: colpi d'ascia sul ceppo.
  rocco: {
    wave: 'sawtooth',
    notes: [[164.81, 0.16], [164.81, 0.16], [196.0, 0.16], [130.81, 0.34]],
    drone: 82.41,
  },
  // Il ragioniere: un orologio a pendolo che conta.
  esposito: {
    wave: 'square',
    notes: [[440.0, 0.1], [440.0, 0.1], [415.3, 0.1], [415.3, 0.1], [392.0, 0.28]],
    gain: 0.2,
  },

  // --- i boss: stessa idea, ma con la terra sotto ---
  boss_ante_1: {
    wave: 'square',
    notes: [[440.0, 0.12], [523.25, 0.12], [622.25, 0.14], [523.25, 0.12], [415.3, 0.36]],
    drone: 110.0,
  },
  boss_ante_2: {
    wave: 'sawtooth',
    notes: [[146.83, 0.28], [138.59, 0.24], [110.0, 0.46]],
    drone: 73.42,
  },
  boss_ante_3: {
    wave: 'triangle',
    notes: [[622.25, 0.09], [739.99, 0.09], [622.25, 0.09], [880.0, 0.09], [739.99, 0.32]],
    drone: 155.56,
  },
  boss_ante_4: {
    wave: 'square',
    notes: [[311.13, 0.1], [329.63, 0.1], [349.23, 0.1], [369.99, 0.1], [277.18, 0.34]],
    drone: 92.5,
  },
  boss_ante_5: {
    wave: 'square',
    notes: [[493.88, 0.12], [587.33, 0.12], [739.99, 0.14], [587.33, 0.12], [493.88, 0.34]],
    drone: 123.47,
  },
  boss_ante_6: {
    wave: 'sawtooth',
    notes: [[110.0, 0.2], [110.0, 0.16], [146.83, 0.2], [98.0, 0.44]],
    drone: 65.41,
  },
  boss_ante_7: {
    wave: 'triangle',
    notes: [[1046.5, 0.08], [880.0, 0.08], [739.99, 0.08], [622.25, 0.1], [523.25, 0.34]],
    drone: 130.81,
  },
  // Il Sovrano: fanfara di corte, l'unica che si prende il suo tempo.
  boss_ante_8: {
    wave: 'square',
    notes: [
      [523.25, 0.14],
      [659.25, 0.14],
      [783.99, 0.14],
      [1046.5, 0.22],
      [987.77, 0.12],
      [1046.5, 0.44],
    ],
    drone: 130.81,
    gain: 0.3,
  },
  default: {
    wave: 'square',
    notes: [[523.25, 0.12], [659.25, 0.12], [783.99, 0.3]],
  },
};

/**
 * How heavy a card sounds, as numbers rather than as audio.
 *
 * Kept out of the engine so the curve can be checked without an AudioContext:
 * everything here is arithmetic, and it is the only part that can be wrong in
 * a way you would notice.
 */
export function cardSlamVoice(points: number, isBriscola = false) {
  // 0 for a liscia, 1 for an Asso. Trump lands a shade heavier than its points
  // alone: taking the trick with it is the point of playing it.
  const weight = Math.min(1, Math.max(0, points / 11) + (isBriscola ? 0.18 : 0));
  const lerp = (light: number, heavy: number) => light + (heavy - light) * weight;
  return {
    weight,
    release: lerp(0.09, 0.34),
    // Light cards keep the triangle's paper edge; heavy ones need the sawtooth
    // to have anything for the sub to sit under.
    type: (weight < 0.3 ? 'triangle' : 'sawtooth') as OscillatorType,
    startFreq: lerp(320, 190),
    endFreq: lerp(95, 38),
    gain: lerp(0.26, 0.55),
    // The sub is what "heavy" actually is. Below a Cavallo there is nothing to
    // feel, and adding it anyway would make every card sound like a carico.
    hasSub: weight >= 0.25,
    subStartFreq: lerp(120, 96),
    subEndFreq: lerp(42, 28),
    subGain: lerp(0.1, 0.42),
  };
}

/**
 * How loud the room should be for a given moment of a run, 0 to 3.
 *
 * A Boss owns the level outright: whatever the streak was, the table is theirs
 * now. Short of one it climbs with a win streak, and the deep Antes are never
 * quiet even when you are losing.
 */
/**
 * How far out of tune the room is, 0 to 5, one step per Endless tier.
 *
 * Intensity says how much is playing; this says whether it still agrees with
 * itself. The campaign is always in tune, and past Ante 8 it stops being.
 */
export function musicDissonanceFor(tierIndex: number | null): number {
  if (tierIndex === null || tierIndex < 0) return 0;
  return Math.min(5, tierIndex + 1);
}

export function musicIntensityFor(state: {
  hasBoss: boolean;
  winStreak: number;
  ante: number;
  isEndless?: boolean;
}): 0 | 1 | 2 | 3 {
  if (state.hasBoss) return 3;
  if (state.winStreak >= 3) return 2;
  if (state.ante >= 4 || state.isEndless) return 1;
  return 0;
}

/** I suoni che un file registrato puo' sostituire. */
type SampleName =
  | 'carta_cala' | 'carta_carico' | 'carta_prendi' | 'carta_pesca' | 'presa_vinta' | 'presa_persa'
  | 'monete' | 'cassa' | 'bustina' | 'jolly' | 'timbro' | 'sedia' | 'porta_bottega';

const SAMPLE_URLS = import.meta.glob<string>('../assets/sounds/*.{wav,ogg,mp3}', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** Come parla ognuno: altezza in Hz, quanto oscilla, sillabe al secondo. */
const VOICES: Record<string, { pitch: number; swing: number; rate: number }> = {
  gennaro: { pitch: 128, swing: 0.2, rate: 9 },
  assunta: { pitch: 238, swing: 0.16, rate: 8 },
  mimi: { pitch: 282, swing: 0.34, rate: 10 },
  o_muto: { pitch: 88, swing: 0.04, rate: 3 },
  salvatore: { pitch: 176, swing: 0.24, rate: 12 },
  rocco: { pitch: 92, swing: 0.14, rate: 7 },
  esposito: { pitch: 156, swing: 0.1, rate: 11 },
  boss_ante_1: { pitch: 136, swing: 0.24, rate: 10 },
  boss_ante_2: { pitch: 98, swing: 0.1, rate: 6 },
  boss_ante_3: { pitch: 244, swing: 0.3, rate: 9 },
  boss_ante_4: { pitch: 164, swing: 0.3, rate: 13 },
  boss_ante_5: { pitch: 118, swing: 0.12, rate: 8 },
  boss_ante_6: { pitch: 72, swing: 0.1, rate: 5 },
  boss_ante_7: { pitch: 146, swing: 0.18, rate: 9 },
  boss_ante_8: { pitch: 104, swing: 0.16, rate: 7 },
};

const midiToHz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

interface ToneOptions {
  at?: number;
  length?: number;
  peak?: number;
  attack?: number;
  wave?: OscillatorType;
  /** Frequenza d'arrivo, per i suoni che scendono o salgono. */
  to?: number;
  /** Taglio del passa-basso. */
  soft?: number;
  bus?: AudioNode;
}

type PluckKind = 'mandolino' | 'chitarra' | 'basso';

/**
 * `wood` e' la cassa dello strumento: sopra quella frequenza il suono si spegne.
 * Senza, la corda sintetica resta metallica, e il basso suonava piu' tagliente
 * del mandolino. `soft` sono i secondi in cui la corda entra.
 */
const PLUCKS: Record<PluckKind, { seconds: number; damping: number; bright: number; wood: number; soft: number }> = {
  mandolino: { seconds: 0.9, damping: 0.99, bright: 0.4, wood: 1700, soft: 0.004 },
  chitarra: { seconds: 1.1, damping: 0.988, bright: 0.25, wood: 800, soft: 0.007 },
  basso: { seconds: 1.4, damping: 0.994, bright: 0.12, wood: 260, soft: 0.012 },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private musicDuck: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private plucked = new Map<string, AudioBuffer>();
  private samples = new Map<string, AudioBuffer[]>();

  private sfxVolume = 0.5;
  private musicVolume = 0.25;

  private musicTimer: number | null = null;
  private song: Song = SONGS.theme_rustic_bar;
  private songId = 'theme_rustic_bar';
  private nextSongId: string | null = null;
  private bars: BarNote[][] = [];
  private bar = 0;
  private barAt = 0;
  private musicIntensity = 0;
  private musicDissonance = 0;

  /* ---------------------------------------------------------------- stanza */

  private initContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Context =
        window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Context) return null;
      this.ctx = new Context();
      this.buildRoom(this.ctx);
      void this.loadSamples(this.ctx);
    }
    // Un contesto fermo aspetta il primo tocco: il browser lo pretende.
    if (this.ctx.state === 'suspended' && !document.hidden) void this.ctx.resume();
    return this.ctx;
  }

  private buildRoom(ctx: AudioContext) {
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -16;
    limiter.ratio.value = 5;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.18;
    limiter.connect(ctx.destination);

    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const grain = noise.getChannelData(0);
    for (let i = 0; i < grain.length; i++) grain[i] = Math.random() * 2 - 1;
    this.noise = noise;

    // Una stanza piccola e piena di legno: mezzo secondo di coda, scura.
    const tail = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 0.55), ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = tail.getChannelData(channel);
      let last = 0;
      for (let i = 0; i < data.length; i++) {
        last += ((Math.random() * 2 - 1) - last) * 0.3;
        data[i] = last * (1 - i / data.length) ** 3;
      }
    }
    const room = ctx.createConvolver();
    room.buffer = tail;
    const roomLevel = ctx.createGain();
    roomLevel.gain.value = 0.32;
    room.connect(roomLevel).connect(limiter);

    const channel = (cutoff: number, volume: number) => {
      const input = ctx.createGain();
      input.gain.value = volume;
      const soften = ctx.createBiquadFilter();
      soften.type = 'lowpass';
      soften.frequency.value = cutoff;
      input.connect(soften);
      soften.connect(limiter);
      soften.connect(room);
      return input;
    };
    this.sfxBus = channel(6200, this.sfxVolume);
    this.musicBus = channel(4600, this.musicVolume);
    this.musicDuck = ctx.createGain();
    // L'equalizzatore della banda: via il rimbombo, giu' la zona che punge
    // l'orecchio, e un tetto morbido. Vale solo per la musica.
    const eq = (type: BiquadFilterType, hz: number, gain = 0, q = 0.7) => {
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = hz;
      filter.gain.value = gain;
      filter.Q.value = q;
      return filter;
    };
    this.musicDuck
      .connect(eq('highpass', 45))
      .connect(eq('peaking', 2800, -7, 0.8))
      .connect(eq('highshelf', 4000, -9))
      .connect(this.musicBus);

    // In secondo piano si sta zitti: niente musica da una scheda nascosta.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void ctx.suspend();
      else void ctx.resume();
    });
  }

  private async loadSamples(ctx: AudioContext) {
    await Promise.all(
      Object.entries(SAMPLE_URLS).map(async ([path, url]) => {
        const name = path.split('/').pop()!.replace(/(_s?\d+)?\.\w+$/, '');
        try {
          const response = await fetch(url);
          const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
          this.samples.set(name, [...(this.samples.get(name) ?? []), buffer]);
        } catch {
          // Senza il file resta il suono sintetico.
        }
      })
    );
  }

  /** Il contesto, se c'e' qualcosa da suonare adesso. */
  private ready(): AudioContext | null {
    if (this.sfxVolume <= 0) return null;
    const ctx = this.initContext();
    return ctx && ctx.state !== 'closed' ? ctx : null;
  }

  private sample(name: SampleName, peak = 0.8): boolean {
    const variants = this.samples.get(name);
    if (!variants?.length || !this.ctx || !this.sfxBus) return false;
    const source = this.ctx.createBufferSource();
    source.buffer = variants[Math.floor(Math.random() * variants.length)];
    source.playbackRate.value = 0.96 + Math.random() * 0.08;
    const level = this.ctx.createGain();
    level.gain.value = peak;
    source.connect(level).connect(this.sfxBus);
    source.start();
    return true;
  }

  /* ------------------------------------------------------------- strumenti */

  private tone(hz: number, options: ToneOptions = {}) {
    const { at = 0, length = 0.2, peak = 0.2, attack = 0.006, wave = 'sine', to, soft = 2400, bus } = options;
    const output = bus ?? this.sfxBus;
    if (!this.ctx || !output) return;
    const start = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(hz, start);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, start + length);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = soft;
    const level = this.ctx.createGain();
    level.gain.setValueAtTime(0.0001, start);
    level.gain.exponentialRampToValueAtTime(peak, start + attack);
    level.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(length, attack + 0.02));
    osc.connect(filter).connect(level).connect(output);
    osc.start(start);
    osc.stop(start + length + 0.05);
  }

  /** Carta, spazzole, stoffa: fruscio filtrato. */
  private rustle(length: number, hz: number, peak: number, options: { at?: number; to?: number; attack?: number; bus?: AudioNode } = {}) {
    const output = options.bus ?? this.sfxBus;
    if (!this.ctx || !this.noise || !output) return;
    const start = this.ctx.currentTime + (options.at ?? 0);
    const source = this.ctx.createBufferSource();
    source.buffer = this.noise;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(hz, start);
    if (options.to) filter.frequency.exponentialRampToValueAtTime(options.to, start + length);
    const level = this.ctx.createGain();
    level.gain.setValueAtTime(0.0001, start);
    level.gain.exponentialRampToValueAtTime(peak, start + (options.attack ?? 0.005));
    level.gain.exponentialRampToValueAtTime(0.0001, start + length);
    source.connect(filter).connect(level).connect(output);
    source.start(start, Math.random() * 0.5);
    source.stop(start + length + 0.02);
  }

  /** Una corda pizzicata (Karplus-Strong), calcolata una volta per nota. */
  private stringBuffer(kind: PluckKind, midi: number): AudioBuffer {
    const key = kind + midi;
    const cached = this.plucked.get(key);
    if (cached) return cached;
    const ctx = this.ctx!;
    const { seconds, damping, bright, wood, soft } = PLUCKS[kind];
    const period = ctx.sampleRate / midiToHz(midi) - 0.5;
    const size = Math.floor(period);
    const fraction = period - size;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const out = buffer.getChannelData(0);
    let smooth = 0;
    for (let i = 0; i <= size; i++) {
      smooth += (Math.random() * 2 - 1 - smooth) * bright;
      out[i] = smooth;
    }
    // Il ritardo cade fra due campioni: interpolarlo tiene intonate le note alte.
    const read = (i: number) => (i < 1 ? out[Math.max(0, i)] : out[i] * (1 - fraction) + out[i - 1] * fraction);
    for (let i = size + 1; i < out.length; i++) {
      out[i] = damping * 0.5 * (read(i - size) + read(i - size - 1));
    }
    const pass = 1 - Math.exp((-2 * Math.PI * wood) / ctx.sampleRate);
    for (let pole = 0; pole < 2; pole++) {
      let held = 0;
      for (let i = 0; i < out.length; i++) out[i] = held += (out[i] - held) * pass;
    }
    let top = 0;
    for (const value of out) top = Math.max(top, Math.abs(value));
    const fade = Math.floor(ctx.sampleRate * 0.08);
    for (let i = 0; i < out.length; i++) {
      out[i] = (out[i] / (top || 1)) * Math.min(1, (out.length - i) / fade, i / (soft * ctx.sampleRate));
    }
    this.plucked.set(key, buffer);
    return buffer;
  }

  private pluck(kind: PluckKind, midi: number, options: { at?: number; peak?: number; detune?: number; bus?: AudioNode } = {}) {
    const output = options.bus ?? this.sfxBus;
    if (!this.ctx || !output) return;
    const source = this.ctx.createBufferSource();
    source.buffer = this.stringBuffer(kind, midi);
    source.detune.value = options.detune ?? 0;
    const level = this.ctx.createGain();
    level.gain.value = options.peak ?? 0.3;
    source.connect(level).connect(output);
    source.start(this.ctx.currentTime + (options.at ?? 0));
  }

  /** Fisarmonica: due ance appena scordate, col mantice che apre piano. */
  private reed(midi: number, options: { at?: number; length?: number; peak?: number; detune?: number; bus?: AudioNode } = {}) {
    const output = options.bus ?? this.sfxBus;
    if (!this.ctx || !output) return;
    const { at = 0, length = 0.4, peak = 0.06, detune = 0 } = options;
    const start = this.ctx.currentTime + at;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1500;
    const level = this.ctx.createGain();
    level.gain.setValueAtTime(0.0001, start);
    level.gain.linearRampToValueAtTime(peak, start + Math.min(0.06, length / 3));
    level.gain.setValueAtTime(peak, start + length * 0.7);
    level.gain.linearRampToValueAtTime(0.0001, start + length);
    filter.connect(level).connect(output);
    for (const cents of [-7, 7]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = midiToHz(midi);
      osc.detune.value = cents + detune;
      osc.connect(filter);
      osc.start(start);
      osc.stop(start + length + 0.02);
    }
  }

  /** Il colpo sul legno: corpo grave, breve, senza schiocco. */
  private knock(hz: number, peak: number, length = 0.16, at = 0) {
    this.tone(hz, { to: hz * 0.45, peak, length, at, attack: 0.004, soft: 700 });
  }

  /* ---------------------------------------------------------------- volumi */

  private applyVolume() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.sfxBus?.gain.setTargetAtTime(this.sfxVolume, now, 0.02);
    this.musicBus?.gain.setTargetAtTime(this.musicVolume, now, 0.05);
  }

  public setSfxVolume(sfx: number) {
    this.sfxVolume = Math.max(0, Math.min(1, sfx));
    this.applyVolume();
  }

  public setMusicVolume(music: number) {
    this.musicVolume = Math.max(0, Math.min(1, music));
    this.applyVolume();
  }

  /* ----------------------------------------------------------------- carte */

  /** Una carta calata: pesa quanto vale. Vedi cardSlamVoice. */
  public playCardSlam(points?: number, isBriscola = false) {
    if (points === undefined) {
      this.playTrumpSlam();
      return;
    }
    if (!this.ready()) return;
    const v = cardSlamVoice(points, isBriscola);
    if (this.sample(v.weight >= 0.8 ? 'carta_carico' : 'carta_cala', 0.45 + v.weight * 0.45)) return;
    this.rustle(0.05 + v.weight * 0.03, 1900 - v.weight * 900, 0.34);
    this.knock(v.startFreq * 0.62, v.gain, v.release);
    if (v.hasSub) this.tone(v.subStartFreq, { to: v.subEndFreq, length: v.release * 1.3, peak: v.subGain, soft: 300 });
    // Un carico fa tremare i bicchieri.
    if (v.weight >= 0.85) this.glasses(0.05, 0.03);
  }

  private glasses(at: number, peak: number) {
    [2093, 2637, 3136].forEach((hz, i) => this.tone(hz, { at: at + i * 0.035, length: 0.35, peak, soft: 5000 }));
  }

  public playTrumpSlam() {
    if (!this.ready()) return;
    if (this.sample('carta_carico', 0.9)) return;
    this.rustle(0.07, 1000, 0.36);
    this.knock(130, 0.6, 0.34);
    this.glasses(0.06, 0.04);
  }

  public playCardFlick() {
    if (!this.ready() || this.sample('carta_prendi', 0.35)) return;
    this.rustle(0.05, 2300 + Math.random() * 500, 0.26);
    this.knock(300, 0.06, 0.05);
  }

  public playCardSelect() {
    if (!this.ready() || this.sample('carta_prendi', 0.35)) return;
    this.rustle(0.06, 1700 + Math.random() * 400, 0.26, { to: 2800 });
  }

  public playCardDraw() {
    if (!this.ready() || this.sample('carta_pesca', 0.4)) return;
    this.rustle(0.13, 1300 + Math.random() * 300, 0.32, { to: 2600, attack: 0.04 });
  }

  public playDiscard() {
    if (!this.ready()) return;
    this.rustle(0.2, 2200, 0.2, { to: 700, attack: 0.03 });
    this.knock(150, 0.12, 0.1, 0.12);
  }

  /** Il Vetro che si rompe: tintinnio, non fracasso. */
  public playCardShatter() {
    if (!this.ready()) return;
    this.knock(180, 0.25, 0.12);
    [2349, 1975, 2793, 1568, 2217].forEach((hz, i) =>
      this.tone(hz, { at: 0.02 + i * 0.045, length: 0.3, peak: 0.09, soft: 5000 })
    );
  }

  /* ----------------------------------------------------------------- prese */

  public playTrickWin() {
    if (!this.ready() || this.sample('presa_vinta', 0.6)) return;
    this.rustle(0.18, 900, 0.16, { to: 1700, attack: 0.05 });
    [69, 73, 76].forEach((midi, i) => this.pluck('mandolino', midi, { at: 0.04 + i * 0.06, peak: 0.3 }));
  }

  public playTrickLose() {
    if (!this.ready() || this.sample('presa_persa', 0.5)) return;
    this.pluck('chitarra', 53, { peak: 0.3 });
    this.pluck('chitarra', 52, { at: 0.14, peak: 0.28 });
    this.knock(110, 0.16, 0.16, 0.14);
  }

  public playCaricoWin() {
    if (!this.ready()) return;
    [64, 69, 73, 76, 81].forEach((midi, i) => this.pluck('mandolino', midi, { at: i * 0.05, peak: 0.34 }));
    this.pluck('basso', 45, { peak: 0.4 });
  }

  /** Il conto che sale: una scala, mai la stessa nota due volte. */
  public playScoreTick(step: number) {
    if (!this.ready()) return;
    const scale = [0, 2, 4, 7, 9];
    const index = Math.max(0, Math.min(14, step - 1));
    this.pluck('mandolino', 69 + scale[index % 5] + 12 * Math.floor(index / 5), { peak: 0.26 });
  }

  public playMultImpact() {
    if (!this.ready()) return;
    this.knock(120, 0.5, 0.26);
    [57, 64, 69, 73].forEach((midi) => this.pluck('chitarra', midi, { peak: 0.22 }));
  }

  public playJokerTrigger() {
    if (!this.ready() || this.sample('jolly', 0.5)) return;
    this.pluck('mandolino', 76, { peak: 0.24 });
    this.pluck('mandolino', 83, { at: 0.07, peak: 0.26 });
  }

  /* --------------------------------------------------------------- bottega */

  public playCashChime() {
    if (!this.ready() || this.sample('monete', 0.5)) return;
    [1318, 1760, 1568].forEach((hz, i) => this.tone(hz, { at: i * 0.055, length: 0.26, peak: 0.1, soft: 4200 }));
    this.knock(220, 0.1, 0.06);
  }

  public playBoosterRip() {
    if (!this.ready() || this.sample('bustina', 0.5)) return;
    this.rustle(0.3, 900, 0.42, { to: 2600, attack: 0.05 });
    this.rustle(0.12, 1600, 0.16, { at: 0.3 });
  }

  public playShopEnter() {
    if (!this.ready() || this.sample('porta_bottega', 0.5)) return;
    // La campanella sopra la porta.
    [1396, 1760, 1396].forEach((hz, i) => this.tone(hz, { at: i * 0.12, length: 0.5, peak: 0.07, soft: 4200 }));
    this.knock(95, 0.22, 0.2, 0.3);
  }

  /* --------------------------------------------------------------- manches */

  public playRoundWin() {
    if (!this.ready()) return;
    this.duck(1.6);
    [[57, 0], [61, 0.12], [64, 0.24], [69, 0.36], [73, 0.54], [76, 0.54], [81, 0.72]].forEach(([midi, at]) =>
      this.pluck('mandolino', midi, { at, peak: 0.36 })
    );
    [57, 61, 64, 69].forEach((midi) => this.reed(midi, { at: 0.7, length: 0.9, peak: 0.05 }));
    this.pluck('basso', 45, { at: 0.7, peak: 0.5 });
  }

  public playRoundLose() {
    if (!this.ready()) return;
    this.duck(2);
    [[64, 0], [62, 0.28], [60, 0.56], [59, 0.84], [57, 1.2]].forEach(([midi, at]) =>
      this.reed(midi, { at, length: at === 1.2 ? 1.1 : 0.32, peak: 0.08 })
    );
    this.pluck('basso', 45, { at: 0, peak: 0.4 });
    this.pluck('basso', 40, { at: 0.56, peak: 0.4 });
    this.pluck('basso', 33, { at: 1.2, peak: 0.5 });
  }

  public playVictoryFanfare() {
    if (!this.ready()) return;
    this.duck(4);
    const theme: Array<[number, number]> = [
      [72, 0], [72, 0.18], [72, 0.36], [77, 0.54], [81, 0.9], [79, 1.26], [77, 1.44], [79, 1.62], [84, 1.98],
    ];
    theme.forEach(([midi, at]) => {
      this.pluck('mandolino', midi, { at, peak: 0.36 });
      this.reed(midi - 12, { at, length: at === 1.98 ? 1.6 : 0.3, peak: 0.06 });
    });
    [[41, 0], [41, 0.54], [48, 1.26], [41, 1.98]].forEach(([midi, at]) => this.pluck('basso', midi, { at, peak: 0.5 }));
    [65, 69, 72].forEach((midi) => this.reed(midi, { at: 1.98, length: 1.6, peak: 0.04 }));
  }

  /* ------------------------------------------------------------ avversario */

  /** Il motivo di chi si siede: vedi OPPONENT_JINGLES. */
  public playOpponentJingle(characterId: string, isBoss = false) {
    if (!this.ready()) return;
    const jingle = OPPONENT_JINGLES[characterId] || OPPONENT_JINGLES.default;
    let at = isBoss ? 0.35 : 0.05;
    this.duck(1.6);
    if (isBoss) {
      this.knock(70, 0.5, 0.4);
      this.knock(64, 0.4, 0.4, 0.18);
    }
    if (jingle.drone) this.tone(jingle.drone, { at, length: 1.4, peak: 0.12, attack: 0.1, soft: 500 });
    for (const [hz, length] of jingle.notes) {
      const midi = Math.round(69 + 12 * Math.log2(hz / 440));
      if (isBoss) this.reed(midi, { at, length: length + 0.08, peak: 0.09 });
      this.pluck(midi < 55 ? 'chitarra' : 'mandolino', midi, { at, peak: 0.32 });
      at += length;
    }
  }

  /**
   * Il borbottio di chi parla: sillabe senza parole, una voce a testa. Dura
   * quanto la battuta, ma mai abbastanza da stancare.
   */
  public playVoice(characterId: string, text: string) {
    const letters = text.replace(/[^a-zà-ù]/gi, '').length;
    if (!this.ready() || !this.ctx || !this.sfxBus) return;
    const voice = VOICES[characterId] ?? VOICES.gennaro;
    const syllables = Math.max(1, Math.min(12, Math.round(letters / 3)));
    const beat = 1 / voice.rate;
    for (let i = 0; i < syllables; i++) {
      const start = this.ctx.currentTime + i * beat * (0.9 + Math.random() * 0.2);
      // La frase scende verso la fine; una domanda risale.
      const slope = 1 + voice.swing * (0.5 - i / syllables);
      const lift = text.trim().endsWith('?') && i >= syllables - 2 ? 1 + voice.swing : 1;
      const hz = voice.pitch * slope * lift * (1 + (Math.random() - 0.5) * voice.swing * 0.6);
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(hz, start);
      osc.frequency.linearRampToValueAtTime(hz * 0.93, start + beat);
      const level = this.ctx.createGain();
      level.gain.setValueAtTime(0.0001, start);
      level.gain.linearRampToValueAtTime(0.3, start + beat * 0.25);
      level.gain.linearRampToValueAtTime(0.0001, start + beat * 0.9);
      // Due formanti a caso fra quelle delle cinque vocali.
      const [low, high] = [[730, 1090], [530, 1840], [300, 2100], [570, 840], [320, 870]][Math.floor(Math.random() * 5)];
      for (const [formant, share] of [[low, 1], [high, 0.4]]) {
        const mouth = this.ctx.createBiquadFilter();
        mouth.type = 'bandpass';
        mouth.frequency.value = formant;
        mouth.Q.value = 5;
        const amount = this.ctx.createGain();
        amount.gain.value = share;
        osc.connect(mouth).connect(amount).connect(level);
      }
      level.connect(this.sfxBus);
      osc.start(start);
      osc.stop(start + beat);
    }
  }

  /** Si siede un Boss: la musica si ferma, due battiti, poi il tavolo riparte. */
  public playBossSting() {
    if (!this.ready()) return;
    this.duck(1.9);
    [[0.25, 0.5], [0.47, 0.3], [0.85, 0.55], [1.07, 0.34]].forEach(([at, peak]) =>
      this.tone(64, { to: 34, at, length: 0.24, peak, soft: 400 })
    );
    this.knock(110, 0.6, 0.45, 1.45);
    [33, 40, 45].forEach((midi) => this.pluck('basso', midi, { at: 1.45, peak: 0.4 }));
  }

  /* ----------------------------------------------------------- Carte Sola */

  public playUnoCast() {
    if (!this.ready()) return;
    this.rustle(0.32, 700, 0.24, { to: 2600, attack: 0.16 });
  }

  /** Un accento per ogni Carta Sola, quando il suo effetto arriva. */
  public playUnoAccent(cardId: string) {
    if (!this.ready()) return;
    const accent = UNO_ACCENTS[cardId] || UNO_ACCENTS.default;
    const step = (accent.step ?? 0.075) * 1.2;
    accent.notes.forEach((hz, i) => {
      if (accent.wave === 'sine') {
        this.tone(hz, { at: i * step, length: (accent.decay ?? 0.22) * 1.5, peak: 0.13, to: accent.glide ? hz * accent.glide : undefined, soft: 4000 });
      } else {
        this.pluck(hz < 260 ? 'chitarra' : 'mandolino', Math.round(69 + 12 * Math.log2(hz / 440)), { at: i * step, peak: 0.32 });
      }
    });
    if (accent.thump) this.knock(accent.thump, 0.36, 0.22);
  }

  /* ---------------------------------------------------------------- musica */

  /** Abbassa la musica per qualche secondo, senza fermarla. */
  private duck(seconds: number) {
    if (!this.ctx || !this.musicDuck) return;
    const now = this.ctx.currentTime;
    const gain = this.musicDuck.gain;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(0.08, now, 0.06);
    gain.setTargetAtTime(1, now + seconds, 0.35);
  }

  public setMusicIntensity(level: number) {
    this.musicIntensity = Math.max(0, Math.min(3, Math.round(level)));
  }

  public setMusicDissonance(level: number) {
    this.musicDissonance = Math.max(0, Math.min(5, Math.round(level)));
  }

  /** Il brano del locale. Cambia a fine battuta, mai a meta'. */
  public setMusicPlace(id: string) {
    if (!SONGS[id] || (this.nextSongId ?? this.songId) === id) return;
    if (this.musicTimer === null) this.loadSong(id);
    else this.nextSongId = id;
  }

  private loadSong(id: string) {
    this.songId = id;
    this.nextSongId = null;
    this.song = SONGS[id];
    this.bars = this.song.melody.map(parseBar);
    this.bar = 0;
  }

  public toggleMusic(enable: boolean) {
    if (!enable) {
      this.stopMusic();
      return;
    }
    if (this.musicTimer !== null) return;
    const ctx = this.initContext();
    if (!ctx) return;
    if (this.bars.length === 0) this.loadSong(this.songId);
    this.barAt = ctx.currentTime + 0.15;
    // Le note si prenotano in anticipo sull'orologio audio: il timer puo'
    // tardare quanto vuole, il tempo non balla.
    const schedule = () => {
      if (ctx.state !== 'running') return;
      if (this.barAt < ctx.currentTime) this.barAt = ctx.currentTime + 0.1;
      while (this.barAt < ctx.currentTime + 0.6) {
        if (this.nextSongId) {
          this.loadSong(this.nextSongId);
          this.barAt += 0.35;
        }
        this.playBar(this.barAt - ctx.currentTime);
      }
    };
    this.musicTimer = window.setInterval(schedule, 200);
    schedule();
  }

  private stopMusic() {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
    if (this.nextSongId) this.loadSong(this.nextSongId);
  }

  /**
   * Una battuta di tutti gli strumenti.
   *
   * L'intensita' decide chi suona: contrabbasso e chitarra ci sono sempre, poi
   * entrano le spazzole, poi la fisarmonica, e col Boss il tempo stringe e il
   * basso scende. La dissonanza dell'Endless scorda la banda un gradino alla
   * volta. Il tema tace un giro su tre: chi ascolta ha bisogno di riposo.
   */
  private playBar(at: number) {
    const bus = this.musicDuck!;
    const { meter, feel, chords } = this.song;
    const intensity = this.musicIntensity;
    const eighth = 60 / (this.song.eighths * (intensity >= 3 ? 1.12 : 1));
    const length = eighth * meter;
    const index = this.bar % this.bars.length;
    const chorus = Math.floor(this.bar / this.bars.length) % 3;
    const { root, fifth, voices } = chordNotes(chords[index]);
    const sour = this.musicDissonance;
    const drift = () => (sour ? (Math.random() - 0.5) * sour * 18 : 0);

    const bass = (eighths: number, midi: number, peak = 0.3) => {
      this.pluck('basso', midi, { at: at + eighths * eighth, peak, detune: drift(), bus });
      if (intensity >= 3) this.tone(midiToHz(midi - 12), { at: at + eighths * eighth, length: eighth * 1.6, peak: 0.14, soft: 260, bus });
    };
    const strum = (eighths: number, peak = 0.055) =>
      voices.forEach((midi, i) =>
        this.pluck('chitarra', midi, { at: at + eighths * eighth + i * 0.018, peak, detune: drift(), bus })
      );
    const brush = (eighths: number, peak = 0.03) => {
      if (intensity >= 1) this.rustle(0.09, 3000, peak, { at: at + eighths * eighth, attack: 0.012, bus });
    };

    if (feel === 'valzer') {
      bass(0, index % 2 ? fifth : root);
      [2, 4].forEach((beat) => { strum(beat); brush(beat); });
    } else if (feel === 'polka') {
      bass(0, root);
      bass(2, fifth, 0.25);
      [1, 3].forEach((beat) => { strum(beat); brush(beat); });
    } else if (feel === 'terzine') {
      bass(0, root);
      bass(3, fifth, 0.25);
      [2, 5].forEach((beat) => { strum(beat); brush(beat); });
      brush(1, 0.025);
      brush(4, 0.025);
    } else {
      bass(0, root);
      bass(3, root, 0.18);
      bass(4, fifth, 0.25);
      [2, 6].forEach((beat) => { strum(beat); brush(beat); });
    }

    if (intensity >= 2) voices.forEach((midi) => this.reed(midi, { at, length: length * 0.95, peak: 0.018, detune: drift(), bus }));

    // Il giro: mandolino, fisarmonica, riposo. Con un Boss non si riposa.
    const lead = chorus === 2 && intensity >= 3 ? 0 : chorus;
    if (lead < 2) {
      for (const note of this.bars[index]) {
        if (note.midi === null) continue;
        const start = at + note.at * eighth;
        const held = note.length * eighth;
        if (lead === 1) {
          this.reed(note.midi, { at: start, length: held * 0.95, peak: 0.05, detune: drift(), bus });
        } else {
          this.pluck('mandolino', note.midi, { at: start, peak: 0.2, detune: drift(), bus });
          // Le note lunghe si tremolano, come si fa col plettro.
          for (let t = eighth / 2; held >= eighth * 3 && t < held * 0.85; t += eighth / 2) {
            this.pluck('mandolino', note.midi, { at: start + t, peak: 0.06, detune: drift(), bus });
          }
        }
      }
    }
    // In fondo all'Endless qualcun altro suona nella stanza accanto.
    if (sour >= 3 && index % 4 === 3) this.reed(root + 30, { at: at + length / 2, length, peak: 0.012 * sour, detune: 40, bus });

    this.bar += 1;
    this.barAt += length;
  }
}

export const sound = new SoundEngine();
