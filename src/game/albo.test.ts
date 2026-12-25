import { describe, expect, it } from 'vitest';
import { ALL_DECKS } from '../data/decks';
import { ACHIEVEMENTS, addUnique, EMPTY_ALBO, isEarned, newlyEarned, parseAlbo } from './albo';
import { buildShareText, dailyDeck, dailyKey, dailySeed } from './daily';

describe('albo', () => {
  it('parte vuoto e senza traguardi', () => {
    expect(ACHIEVEMENTS.filter((entry) => isEarned(entry, EMPTY_ALBO))).toEqual([]);
  });

  it('annuncia un traguardo una volta sola', () => {
    const one = { ...EMPTY_ALBO, bosses: 1 };
    expect(newlyEarned(EMPTY_ALBO, one).map((entry) => entry.id)).toEqual(['primo_boss']);
    expect(newlyEarned(one, { ...one, bosses: 2 })).toEqual([]);
  });

  it('gli id dei traguardi sono unici', () => {
    expect(new Set(ACHIEVEMENTS.map((entry) => entry.id)).size).toBe(ACHIEVEMENTS.length);
  });

  it('sopravvive a un salvataggio rotto', () => {
    expect(parseAlbo(null)).toEqual(EMPTY_ALBO);
    const parsed = parseAlbo({ runs: 'x', wins: -3, bosses: 4.7, seenJokers: ['j_orafo', 'j_orafo', 'boh', 3], daily: { date: 1 } });
    expect(parsed).toEqual({ ...EMPTY_ALBO, bosses: 4, seenJokers: ['j_orafo'] });
  });

  it('un album riletto e\' lo stesso album', () => {
    const full = { ...EMPTY_ALBO, runs: 3, bestLesson: 4, winningDecks: ['deck_baro'], daily: { date: '2026-01-02', score: 9, ante: 2 } };
    expect(parseAlbo(JSON.parse(JSON.stringify(full)))).toEqual(full);
  });

  it('non duplica gli id, e non cambia lista se non serve', () => {
    const list = ['a'];
    expect(addUnique(list, ['a'])).toBe(list);
    expect(addUnique(list, ['b', 'b'])).toEqual(['a', 'b']);
  });
});

describe('partita del giorno', () => {
  it('usa la data locale', () => {
    expect(dailyKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  it('stesso giorno, stesso seme; giorni vicini, semi diversi', () => {
    expect(dailySeed('2026-01-05')).toBe(dailySeed('2026-01-05'));
    const seeds = Array.from({ length: 28 }, (_, i) => dailySeed(`2026-02-${String(i + 1).padStart(2, '0')}`));
    expect(new Set(seeds).size).toBe(28);
  });

  it('in due mesi escono tutti i mazzi', () => {
    const decks = new Set(
      Array.from({ length: 60 }, (_, i) => dailyDeck(dailyKey(new Date(2026, 0, 1 + i))).id)
    );
    expect(decks.size).toBe(ALL_DECKS.length);
  });

  it('il messaggio da condividere dice giorno e risultato', () => {
    const text = buildShareText({ won: false, ante: 4, totalScore: 12345, deckName: 'Mazzo X', tricksWon: 40, tricksTotal: 90, daily: '2026-01-05' });
    expect(text).toContain('5/1');
    expect(text).toContain('Ante 4');
    expect(text).toContain('12.345');
  });
});
