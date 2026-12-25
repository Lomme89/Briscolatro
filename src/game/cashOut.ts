import { evaluateVictoryCondition, VictoryInput } from './victoryModes';

/** Un dollaro ogni tante prese lasciate sul tavolo, fino a un tetto. */
const TRICKS_PER_DOLLAR = 3;
export const CASH_OUT_MAX_BONUS = 5;

/** What standing up right now pays on top of the normal reward. */
export function getCashOutBonus(remainingTricks: number): number {
  return Math.min(CASH_OUT_MAX_BONUS, Math.max(0, Math.floor(remainingTricks / TRICKS_PER_DOLLAR)));
}

/**
 * Alzarsi dal tavolo.
 *
 * Once the blind is won the remaining tricks decide nothing but the extras: the
 * $4 for the sixty-one, permanent jolly growth, captured gold. That is a real
 * choice, so it is offered as one: leave now and be paid for the time saved, or
 * stay and play for the rest.
 */
export function canCashOut(input: VictoryInput & { remainingTricks: number }): boolean {
  return input.remainingTricks > 0 && evaluateVictoryCondition(input).won;
}
