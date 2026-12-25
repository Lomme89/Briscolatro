import { ALL_DECKS } from '../data/decks';
import { DeckDefinition } from '../types/game';

/**
 * La partita del giorno: the same deck, the same deal and the same shops for
 * everyone, until midnight. It is a run like any other with its seed written on
 * the calendar, so it needs no server and works offline.
 */
export function dailyKey(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** FNV-1a: neighbouring dates must not give neighbouring seeds. */
export function dailySeed(key: string): number {
  let hash = 0x811c9dc5;
  for (const char of `briscolatro:${key}`) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  }
  return hash;
}

/** Every deck gets its turn, owned or not: the daily is also a tasting. */
export function dailyDeck(key: string): DeckDefinition {
  return ALL_DECKS[dailySeed(`${key}:mazzo`) % ALL_DECKS.length];
}

export function formatDailyDate(key: string): string {
  const [, month, day] = key.split('-');
  return `${Number(day)}/${Number(month)}`;
}

interface ShareInput {
  won: boolean;
  ante: number;
  totalScore: number;
  deckName: string;
  tricksWon: number;
  tricksTotal: number;
  daily: string | null;
}

/** The result as a message: what a person would write, and nothing to decode. */
export function buildShareText({ won, ante, totalScore, deckName, tricksWon, tricksTotal, daily }: ShareInput): string {
  return [
    daily ? `Briscolatro, partita del ${formatDailyDate(daily)}` : 'Briscolatro',
    won ? '🏆 Torneo vinto' : `💀 Fermo all'Ante ${ante}`,
    `🪙 ${totalScore.toLocaleString('it-IT')} chips · 🃏 ${tricksWon}/${tricksTotal} prese`,
    deckName,
  ].join('\n');
}
