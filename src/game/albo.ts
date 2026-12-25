import { ALL_DECKS } from '../data/decks';
import { ALL_JOKERS } from '../data/jokers';

/**
 * L'albo del bar: what a player has done across every run.
 *
 * Every field only ever grows, which is what lets an achievement be a plain
 * question asked of these numbers: nothing else has to remember it was earned.
 */
export interface Albo {
  runs: number;
  wins: number;
  winningDecks: string[];
  bosses: number;
  tricksWon: number;
  bestTrick: number;
  bestAnte: number;
  cashOuts: number;
  solaUsed: number;
  mostMoney: number;
  bestLesson: number;
  /** A round closed with all 120 points. */
  cappotti: number;
  seenJokers: string[];
  /** Best score of the last daily table played. */
  daily: { date: string; score: number; ante: number } | null;
}

export const EMPTY_ALBO: Albo = {
  runs: 0,
  wins: 0,
  winningDecks: [],
  bosses: 0,
  tricksWon: 0,
  bestTrick: 0,
  bestAnte: 0,
  cashOuts: 0,
  solaUsed: 0,
  mostMoney: 0,
  bestLesson: 1,
  cappotti: 0,
  seenJokers: [],
  daily: null,
};

export interface Achievement {
  id: string;
  name: string;
  text: string;
  goal: number;
  value: (albo: Albo) => number;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'primo_boss', name: 'Pelo sullo stomaco', text: 'Batti il primo Boss', goal: 1, value: (a) => a.bosses },
  { id: 'dieci_boss', name: 'Terrore del bar', text: 'Batti 10 Boss', goal: 10, value: (a) => a.bosses },
  { id: 'alzato', name: 'Saper smettere', text: 'Alzati dal tavolo a manche vinta', goal: 1, value: (a) => a.cashOuts },
  { id: 'mille', name: 'Che mano', text: 'Fai 1.000 chips con una presa', goal: 1000, value: (a) => a.bestTrick },
  { id: 'centomila', name: 'Trema il bancone', text: 'Fai 100.000 chips con una presa', goal: 100_000, value: (a) => a.bestTrick },
  { id: 'cento_prese', name: 'Ci vado spesso', text: 'Vinci 100 prese', goal: 100, value: (a) => a.tricksWon },
  { id: 'mille_prese', name: 'Pensionato onorario', text: 'Vinci 1.000 prese', goal: 1000, value: (a) => a.tricksWon },
  { id: 'cappotto', name: 'Cappotto', text: 'Prendi tutti i 120 punti di una manche', goal: 1, value: (a) => a.cappotti },
  { id: 'ricco', name: 'Offro io', text: 'Tieni $50 in tasca', goal: 50, value: (a) => a.mostMoney },
  { id: 'nipote', name: 'Il nipote preferito', text: 'Porta una lezione al livello 5', goal: 5, value: (a) => a.bestLesson },
  { id: 'venti_sola', name: 'Sola professionista', text: 'Gioca 20 Carte Sola', goal: 20, value: (a) => a.solaUsed },
  { id: 'ante_cinque', name: 'Fuori provincia', text: 'Raggiungi l’Ante 5', goal: 5, value: (a) => a.bestAnte },
  { id: 'campione', name: 'Campione del torneo', text: 'Vinci il torneo', goal: 1, value: (a) => a.wins },
  { id: 'tutti_mazzi', name: 'Con qualunque mazzo', text: 'Vinci il torneo con ogni mazzo', goal: ALL_DECKS.length, value: (a) => a.winningDecks.length },
  { id: 'collezione', name: 'Li conosco tutti', text: 'Gioca con ogni Jolly', goal: ALL_JOKERS.length, value: (a) => a.seenJokers.length },
];

export function isEarned(achievement: Achievement, albo: Albo): boolean {
  return achievement.value(albo) >= achievement.goal;
}

export function newlyEarned(before: Albo, after: Albo): Achievement[] {
  return ACHIEVEMENTS.filter((entry) => !isEarned(entry, before) && isEarned(entry, after));
}

export function addUnique(list: string[], ids: string[]): string[] {
  const next = new Set(list);
  ids.forEach((id) => next.add(id));
  return next.size === list.length ? list : [...next];
}

/** Whatever was on disk, made safe: a broken field costs itself, not the album. */
export function parseAlbo(value: unknown): Albo {
  if (typeof value !== 'object' || value === null) return { ...EMPTY_ALBO };
  const raw = value as Record<string, unknown>;
  const count = (key: keyof Albo, floor = 0) => {
    const n = raw[key];
    return typeof n === 'number' && Number.isFinite(n) ? Math.max(floor, Math.floor(n)) : floor;
  };
  const ids = (key: keyof Albo, known: { id: string }[]) => {
    const list = raw[key];
    if (!Array.isArray(list)) return [];
    return [...new Set(list)].filter((id): id is string => known.some((entry) => entry.id === id));
  };
  const daily = raw.daily as Albo['daily'] | undefined;
  return {
    runs: count('runs'),
    wins: count('wins'),
    winningDecks: ids('winningDecks', ALL_DECKS),
    bosses: count('bosses'),
    tricksWon: count('tricksWon'),
    bestTrick: count('bestTrick'),
    bestAnte: count('bestAnte'),
    cashOuts: count('cashOuts'),
    solaUsed: count('solaUsed'),
    mostMoney: count('mostMoney'),
    bestLesson: count('bestLesson', 1),
    cappotti: count('cappotti'),
    seenJokers: ids('seenJokers', ALL_JOKERS),
    daily:
      daily && typeof daily.date === 'string' && typeof daily.score === 'number' && typeof daily.ante === 'number'
        ? { date: daily.date, score: daily.score, ante: daily.ante }
        : null,
  };
}
