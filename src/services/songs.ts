/**
 * Le musiche del locale, scritte a note.
 *
 * Ogni battuta e' una stringa: `nota:durata`, con la durata in ottavi e `-` per
 * la pausa. Le note di una battuta devono sommare al metro del brano
 * (songs.test.ts lo controlla), cosi' melodia e accompagnamento non possono
 * sfasarsi.
 */
export interface Song {
  /** Ottavi in una battuta: 4 = 2/4, 6 = 3/4 o 6/8, 8 = 4/4. */
  meter: 4 | 6 | 8;
  /** Ottavi al minuto. */
  eighths: number;
  feel: 'valzer' | 'polka' | 'terzine' | 'lento';
  chords: string[];
  melody: string[];
}

export const SONGS: Record<string, Song> = {
  // Osteria: un valzerino in minore, da fine serata.
  theme_rustic_bar: {
    meter: 6, eighths: 252, feel: 'valzer',
    chords: ['Am', 'Am', 'E', 'E', 'E', 'E', 'Am', 'Am', 'Dm', 'Dm', 'Am', 'Am', 'E', 'E', 'Am', 'Am'],
    melody: [
      'E5:2 C5:2 A4:2', 'A4:1 C5:1 E5:2 C5:2', 'B4:2 G#4:2 E4:2', 'B4:4 -:2',
      'G#4:2 B4:2 D5:2', 'F5:1 E5:1 D5:2 B4:2', 'C5:2 A4:2 E4:2', 'A4:4 -:2',
      'D5:2 F5:2 A5:2', 'A5:1 G5:1 F5:2 D5:2', 'E5:2 C5:2 A4:2', 'E5:4 -:2',
      'E5:1 F5:1 E5:2 D5:2', 'C5:1 D5:1 B4:2 G#4:2', 'A4:2 C5:2 E5:2', 'A4:4 -:2',
    ],
  },
  // Bocciofila: polchetta da festa in piazza.
  theme_bocciodromo: {
    meter: 4, eighths: 206, feel: 'polka',
    chords: ['C', 'C', 'G7', 'G7', 'G7', 'G7', 'C', 'C', 'F', 'F', 'C', 'C', 'G7', 'G7', 'C', 'C'],
    melody: [
      'E5:1 G5:1 E5:1 C5:1', 'E5:1 C5:1 G4:2', 'F5:1 F5:1 D5:1 B4:1', 'G4:2 -:2',
      'D5:1 F5:1 D5:1 B4:1', 'A4:1 B4:1 D5:2', 'C5:1 E5:1 G5:1 E5:1', 'C5:2 -:2',
      'A5:1 A5:1 F5:1 C5:1', 'A4:1 C5:1 F5:2', 'G5:1 G5:1 E5:1 C5:1', 'G4:1 C5:1 E5:2',
      'D5:1 E5:1 F5:1 D5:1', 'B4:1 G4:1 B4:2', 'C5:1 G4:1 E5:1 D5:1', 'C5:2 -:2',
    ],
  },
  // Varieta': un tango lento, col sipario mezzo chiuso.
  theme_variety_theatre: {
    meter: 8, eighths: 208, feel: 'lento',
    chords: ['Dm', 'Gm', 'A7', 'Dm', 'Bb', 'Gm', 'A7', 'Dm'],
    melody: [
      'A4:3 D5:1 F5:2 E5:2', 'D5:3 Bb4:1 G4:4', 'C#5:3 E5:1 G5:2 F5:2', 'E5:2 D5:2 A4:4',
      'F5:3 D5:1 Bb4:2 D5:2', 'G5:3 F5:1 D5:4', 'E5:2 C#5:2 A4:2 C#5:2', 'D5:6 -:2',
    ],
  },
  // Bisca: poche note, fumo e contrabbasso.
  theme_clandestine_den: {
    meter: 8, eighths: 166, feel: 'lento',
    chords: ['Cm', 'Cm', 'Fm', 'Cm', 'Ab', 'G7', 'Cm', 'G7'],
    melody: [
      '-:2 G4:1 C5:1 Eb5:3 D5:1', 'C5:2 G4:6', '-:2 C5:1 F5:1 Ab5:3 G5:1', 'Eb5:2 C5:6',
      '-:2 C5:1 Eb5:1 Ab5:2 G5:2', 'F5:2 D5:2 B4:4', 'C5:3 Eb5:1 D5:2 C5:2', 'B4:2 G4:6',
    ],
  },
  // Armeria: passo di marcia in sei ottavi.
  theme_swords_armory: {
    meter: 6, eighths: 276, feel: 'terzine',
    chords: ['Dm', 'C', 'Dm', 'A', 'Bb', 'F', 'Gm', 'A', 'Dm', 'C', 'Bb', 'A', 'Dm', 'Gm', 'A', 'Dm'],
    melody: [
      'D5:2 A4:1 D5:1 E5:1 F5:1', 'E5:2 C5:1 G4:3', 'F5:1 E5:1 D5:1 A5:2 F5:1', 'E5:3 C#5:3',
      'D5:2 F5:1 Bb5:2 A5:1', 'A5:2 F5:1 C5:3', 'G5:1 F5:1 G5:1 D5:2 Bb4:1', 'C#5:3 A4:3',
      'D5:2 A4:1 D5:1 E5:1 F5:1', 'G5:2 E5:1 C5:3', 'F5:1 D5:1 Bb4:1 F5:2 D5:1', 'E5:3 C#5:3',
      'A5:2 F5:1 D5:3', 'Bb5:2 G5:1 D5:3', 'E5:1 C#5:1 A4:1 G5:1 F5:1 E5:1', 'D5:5 -:1',
    ],
  },
  // Taverna: tarantella.
  theme_oak_tavern: {
    meter: 6, eighths: 330, feel: 'terzine',
    chords: ['Em', 'Em', 'B7', 'B7', 'Am', 'Em', 'B7', 'Em', 'G', 'D', 'G', 'B7', 'Am', 'Em', 'B7', 'Em'],
    melody: [
      'E5:1 F#5:1 G5:1 F#5:1 E5:1 B4:1', 'E5:2 B4:1 G4:3', 'F#5:1 G5:1 A5:1 G5:1 F#5:1 D#5:1', 'F#5:3 B4:3',
      'C5:1 E5:1 A5:1 G5:1 F#5:1 E5:1', 'G5:2 E5:1 B4:3', 'D#5:1 E5:1 F#5:1 A5:1 G5:1 F#5:1', 'E5:5 -:1',
      'G5:2 D5:1 B4:2 D5:1', 'A5:2 F#5:1 D5:3', 'B5:2 A5:1 G5:2 D5:1', 'F#5:2 D#5:1 B4:3',
      'A5:1 G5:1 E5:1 C5:2 E5:1', 'G5:1 F#5:1 E5:1 B4:3', 'F#5:1 G5:1 F#5:1 D#5:2 B4:1', 'E5:5 -:1',
    ],
  },
  // Banco dei pegni: in punta di piedi, contando le monete.
  theme_pawn_shop: {
    meter: 4, eighths: 176, feel: 'polka',
    chords: ['Gm', 'Gm', 'D7', 'D7', 'Cm', 'Gm', 'D7', 'Gm'],
    melody: [
      'G4:1 Bb4:1 D5:1 Bb4:1', 'A4:1 Bb4:1 G4:2', 'F#4:1 A4:1 C5:1 A4:1', 'D5:2 -:2',
      'Eb5:1 D5:1 C5:1 G4:1', 'D5:1 C5:1 Bb4:2', 'A4:1 C5:1 Bb4:1 F#4:1', 'G4:2 -:2',
    ],
  },
  // Gran Casino': valzer da salone.
  theme_royal_casino: {
    meter: 6, eighths: 288, feel: 'valzer',
    chords: ['F', 'F', 'C7', 'C7', 'C7', 'C7', 'F', 'F', 'Bb', 'Bb', 'F', 'Dm', 'Gm', 'C7', 'F', 'F'],
    melody: [
      'A4:2 C5:2 F5:2', 'A5:4 F5:2', 'G5:2 E5:2 C5:2', 'Bb4:4 -:2',
      'G4:2 Bb4:2 E5:2', 'G5:4 E5:2', 'F5:2 C5:2 A4:2', 'C5:4 -:2',
      'D5:2 F5:2 Bb5:2', 'A5:2 G5:2 F5:2', 'C5:2 F5:2 A5:2', 'F5:4 D5:2',
      'Bb4:2 D5:2 G5:2', 'E5:2 D5:2 C5:2', 'F5:6', 'F5:3 -:3',
    ],
  },
  // La bottega fra una manche e l'altra: si respira.
  bottega: {
    meter: 8, eighths: 194, feel: 'lento',
    chords: ['C', 'Am', 'Dm', 'G7', 'C', 'A7', 'Dm', 'G7'],
    melody: [
      'E5:3 G5:1 E5:2 C5:2', 'D5:1 C5:1 A4:4 -:2', 'F5:3 A5:1 F5:2 D5:2', 'B4:2 D5:2 G4:4',
      'G5:3 E5:1 C5:2 E5:2', 'C#5:2 E5:2 A4:4', 'F5:2 E5:2 D5:2 A4:2', 'G4:2 B4:2 D5:2 -:2',
    ],
  },
};

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** 'A4' → 69. Una pausa e' null. */
export function noteToMidi(name: string): number | null {
  if (name === '-') return null;
  const match = /^([A-G])(#|b)?(\d)$/.exec(name);
  if (!match) throw new Error(`nota sconosciuta: ${name}`);
  const accidental = match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0;
  return 12 * (Number(match[3]) + 1) + SEMITONES[match[1]] + accidental;
}

export interface BarNote {
  midi: number | null;
  at: number;
  length: number;
}

export function parseBar(bar: string): BarNote[] {
  let at = 0;
  return bar.split(' ').map((token) => {
    const [name, length] = token.split(':');
    const note = { midi: noteToMidi(name), at, length: Number(length) };
    at += note.length;
    return note;
  });
}

/** Fondamentale nel registro del basso e le tre voci della chitarra. */
export function chordNotes(name: string): { root: number; fifth: number; voices: number[] } {
  const match = /^([A-G](?:#|b)?)(m)?(7)?$/.exec(name);
  if (!match) throw new Error(`accordo sconosciuto: ${name}`);
  let root = noteToMidi(`${match[1]}2`)!;
  if (root > 45) root -= 12;
  const third = match[2] ? 3 : 4;
  const intervals = [third, 7, match[3] ? 10 : 12];
  return {
    root,
    fifth: root + (root > 40 ? -5 : 7),
    voices: intervals.map((interval) => {
      let midi = root + interval + 12;
      while (midi < 52) midi += 12;
      return midi;
    }),
  };
}
