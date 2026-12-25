import { describe, expect, it } from 'vitest';
import { createCard, resolveTrick } from './briscola';
import { calculateTrickScore } from './scoring';
import { getRunRngState, seedRunRng } from './runRng';
import { canCashOut, CASH_OUT_MAX_BONUS, getCashOutBonus } from './cashOut';
import {
  classifyTrick,
  createTrickLevels,
  getLessonBaseCost,
  getShopLessons,
  LESSONS_PER_SHOP,
  levelUpTrick,
  MAX_TRICK_LEVEL,
  parseTrickLevels,
} from './trickTypes';

const context = {
  money: 0,
  playerHand: [],
  consecutiveWinStreak: 0,
  totalTricksPlayedThisRound: 0,
  remainingTricksCount: 10,
  capturedDenariRanksThisRound: new Set<number>(),
};

describe('tipi di presa', () => {
  it('classifica dal piu forte al piu debole', () => {
    expect(classifyTrick({ rank: 1 }, { rank: 3 }, false)).toBe('colpaccio');
    expect(classifyTrick({ rank: 1 }, { rank: 10 }, true)).toBe('carico');
    expect(classifyTrick({ rank: 2 }, { rank: 8 }, true)).toBe('figura');
    expect(classifyTrick({ rank: 2 }, { rank: 7 }, true)).toBe('taglio');
    expect(classifyTrick({ rank: 7 }, { rank: 2 }, false)).toBe('liscia');
  });

  it('al livello 1 non cambia nulla, al 3 aggiunge due gradini e li racconta', () => {
    const mine = createCard('coppe', 7);
    const theirs = createCard('coppe', 2);
    const clash = resolveTrick(mine, theirs, 'denari', true);
    const score = (options?: Parameters<typeof calculateTrickScore>[10]) =>
      calculateTrickScore(mine, theirs, clash, 'denari', [], null, context, 1, null, true, options);

    const plain = score();
    expect(score({ trickLevels: createTrickLevels() }).finalScore).toBe(plain.finalScore);

    const taught = score({ trickLevels: { ...createTrickLevels(), liscia: 3 } });
    expect(taught.totalChips).toBe(plain.totalChips + 40);
    expect(taught.totalMult).toBe(plain.totalMult + 4);
    expect(taught.trickType).toBe('liscia');
    expect(taught.steps.filter((step) => step.label.includes('Presa Liscia'))).toHaveLength(2);
  });

  it("un'anteprima con random proprio non tocca l'RNG della run", () => {
    seedRunRng(42);
    const mine = createCard('coppe', 7, 'standard', 'blue');
    const theirs = createCard('coppe', 2);
    const clash = resolveTrick(mine, theirs, 'denari', true);
    const before = getRunRngState();
    calculateTrickScore(mine, theirs, clash, 'denari', [], null, context, 1, null, true, {
      random: () => 1,
    });
    expect(getRunRngState()).toEqual(before);
  });

  it('i livelli hanno un tetto e quelli salvati male tornano a 1', () => {
    const top = { ...createTrickLevels(), carico: MAX_TRICK_LEVEL };
    expect(levelUpTrick(top, 'carico').carico).toBe(MAX_TRICK_LEVEL);
    expect(parseTrickLevels(undefined)).toEqual(createTrickLevels());
    expect(parseTrickLevels({ carico: 4, figura: -2, liscia: 'x' })).toEqual({
      ...createTrickLevels(),
      carico: 4,
    });
  });

  it('le lezioni sono diverse fra loro e stabili a parita di seme', () => {
    const lessons = getShopLessons(1234);
    expect(new Set(lessons).size).toBe(LESSONS_PER_SHOP);
    expect(getShopLessons(1234)).toEqual(lessons);
    expect(getLessonBaseCost(5)).toBeGreaterThan(getLessonBaseCost(1));
  });
});

describe('alzarsi dal tavolo', () => {
  const won = { mode: 'briscolatro' as const, score: 300, targetScore: 300, playerBriscolaPoints: 0 };

  it('si puo solo a banco superato e con prese ancora da giocare', () => {
    expect(canCashOut({ ...won, remainingTricks: 8 })).toBe(true);
    expect(canCashOut({ ...won, remainingTricks: 0 })).toBe(false);
    expect(canCashOut({ ...won, score: 299, remainingTricks: 8 })).toBe(false);
    expect(canCashOut({ ...won, mode: 'double_challenge', remainingTricks: 8 })).toBe(false);
  });

  it('paga il tempo risparmiato, con un tetto', () => {
    expect(getCashOutBonus(2)).toBe(0);
    expect(getCashOutBonus(7)).toBe(2);
    expect(getCashOutBonus(20)).toBe(CASH_OUT_MAX_BONUS);
  });
});
