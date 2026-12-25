import { describe, expect, it } from 'vitest';
import { getTableThemeForAnte } from '../data/tableThemes';
import { chordNotes, parseBar, SONGS } from './songs';

describe('songs', () => {
  it('gives every venue its own tune', () => {
    for (let ante = 1; ante <= 8; ante++) {
      const { id } = getTableThemeForAnte(ante);
      expect(SONGS[id], id).toBeDefined();
    }
  });

  it.each(Object.entries(SONGS))('%s keeps melody and chords in step', (_id, song) => {
    expect(song.melody).toHaveLength(song.chords.length);
    song.chords.forEach((chord) => expect(() => chordNotes(chord)).not.toThrow());
    song.melody.forEach((bar) => {
      const notes = parseBar(bar);
      expect(notes.reduce((sum, note) => sum + note.length, 0), bar).toBe(song.meter);
    });
  });
});
