import { PlayingCard } from '../types/game';
import { createRunRng } from './runRng';

/**
 * I tipi di presa, e quanto li sai giocare.
 *
 * Briscola has no poker hands, but it does have five recognisable ways of
 * taking a trick, and a player leans on some of them more than others. Il Nonno
 * teaches them one level at a time: every level adds Chips and Mult to the
 * tricks of that type, for the rest of the run.
 *
 * Level 1 is exactly the game without lessons: nothing here moves a number
 * until something has been learned.
 */
export type TrickTypeId = 'colpaccio' | 'carico' | 'figura' | 'taglio' | 'liscia';

export interface TrickType {
  id: TrickTypeId;
  name: string;
  /** What makes a trick count as this type, as the player reads it. */
  rule: string;
  icon: string;
  chipsPerLevel: number;
  multPerLevel: number;
}

/** Strongest first: a trick is the first type whose rule it satisfies. */
export const TRICK_TYPES: TrickType[] = [
  {
    id: 'colpaccio',
    name: 'Colpaccio',
    rule: 'Due Carichi nella stessa presa',
    icon: '💥',
    chipsPerLevel: 45,
    multPerLevel: 5,
  },
  {
    id: 'carico',
    name: 'Presa di Carico',
    rule: 'Un Asso o un Tre nella presa',
    icon: '🎯',
    chipsPerLevel: 25,
    multPerLevel: 3,
  },
  {
    id: 'figura',
    name: 'Presa di Figura',
    rule: 'Almeno un Fante, Cavallo o Re, senza Carichi',
    icon: '👑',
    chipsPerLevel: 20,
    multPerLevel: 2,
  },
  {
    id: 'taglio',
    name: 'Taglio',
    rule: 'Solo lisce, vinta con la Briscola',
    icon: '🗡️',
    chipsPerLevel: 25,
    multPerLevel: 2,
  },
  {
    id: 'liscia',
    name: 'Presa Liscia',
    rule: 'Solo lisce, senza spendere Briscola',
    icon: '🪶',
    chipsPerLevel: 20,
    multPerLevel: 2,
  },
];

export type TrickLevels = Record<TrickTypeId, number>;

export const MAX_TRICK_LEVEL = 20;

export function createTrickLevels(): TrickLevels {
  return { colpaccio: 1, carico: 1, figura: 1, taglio: 1, liscia: 1 };
}

export function getTrickType(id: TrickTypeId): TrickType {
  return TRICK_TYPES.find((type) => type.id === id)!;
}

/** Which of the five a won trick is. */
export function classifyTrick(
  playerCard: Pick<PlayingCard, 'rank'>,
  opponentCard: Pick<PlayingCard, 'rank'>,
  wonWithBriscola: boolean
): TrickTypeId {
  const ranks = [playerCard.rank, opponentCard.rank];
  const carichi = ranks.filter((rank) => rank === 1 || rank === 3).length;
  if (carichi === 2) return 'colpaccio';
  if (carichi === 1) return 'carico';
  if (ranks.some((rank) => rank >= 8)) return 'figura';
  return wonWithBriscola ? 'taglio' : 'liscia';
}

/** What a level adds on top of level 1. */
export function getTrickLevelBonus(id: TrickTypeId, level: number): { chips: number; mult: number } {
  const type = getTrickType(id);
  const steps = Math.max(0, level - 1);
  return { chips: type.chipsPerLevel * steps, mult: type.multPerLevel * steps };
}

export function levelUpTrick(levels: TrickLevels, id: TrickTypeId): TrickLevels {
  return { ...levels, [id]: Math.min(MAX_TRICK_LEVEL, levels[id] + 1) };
}

/** Each lesson costs a little more than the last one on the same subject. */
export function getLessonBaseCost(level: number): number {
  return 3 + Math.floor(Math.max(0, level - 1) / 2);
}

export const LESSONS_PER_SHOP = 2;

/**
 * The lessons of one shop visit: a pure function of the shelf seed, so a reload
 * finds the same Nonno with the same two things to say.
 */
export function getShopLessons(shopSeed: number): TrickTypeId[] {
  return createRunRng(shopSeed + 5 * 7919)
    .shuffle(TRICK_TYPES.map((type) => type.id))
    .slice(0, LESSONS_PER_SHOP);
}

/** Reads stored levels, filling in whatever an older save never had. */
export function parseTrickLevels(value: unknown): TrickLevels {
  const levels = createTrickLevels();
  if (typeof value !== 'object' || value === null) return levels;
  for (const type of TRICK_TYPES) {
    const stored = (value as Record<string, unknown>)[type.id];
    if (typeof stored === 'number' && Number.isInteger(stored) && stored >= 1) {
      levels[type.id] = Math.min(MAX_TRICK_LEVEL, stored);
    }
  }
  return levels;
}
