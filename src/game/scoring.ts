import { PlayingCard, Suit, Joker, BossBlind } from '../types/game';
import { TrickClashResult } from './briscola';
import { JOKER_EFFECTS, JokerScoringContext, JokerStatGrowth } from './jokerEffects';
import { resolveSpecialForTrick, SpecialTrickOutcome } from './specialCards';
import { CARD_POWER_VALUES as V } from '../data/cardPowers';
import { randomRun } from './runRng';
import { ScoreStep, pushStep } from './scoreTrace';
import { classifyTrick, getTrickLevelBonus, getTrickType, TrickLevels, TrickTypeId } from './trickTypes';

/** Side effects a trick's seals produced, applied by the caller. */
interface SealEvents {
  /** A blue seal rolled a free UNO action card. */
  spawnUnoCard: boolean;
  /** A purple seal on the played card refunded a discard. */
  extraDiscards: number;
}

export interface TrickScoreCalculation {
  /** Why base Mult is what it is, for the tally overlay. */
  baseMultReasons: string[];
  /**
   * The ordered story of the total, for a tally that fires one source at a
   * time. Purely descriptive: the aggregates below remain the truth.
   */
  steps: ScoreStep[];
  sealEvents: SealEvents;
  baseChips: number;
  bonusChips: number;
  totalChips: number;
  baseMult: number;
  bonusMult: number;
  xMult: number;
  totalMult: number;
  finalScore: number;
  bonusDollars: number;
  triggeredJokerIds: string[];
  /** The Falsario fired: one non-Foil card of the run deck becomes Foil. */
  foilRandomCard: boolean;
  statGrowth: JokerStatGrowth[];
  /** What the played card's Azzardo did. Lost tricks resolve it outside here. */
  special: SpecialTrickOutcome;
  /** Which kind of trick this was, or null when it was not taken. */
  trickType: TrickTypeId | null;
}

export interface TrickScoreOptions {
  /** What il Nonno has taught so far. Absent means level 1 across the board. */
  trickLevels?: TrickLevels;
  /** A preview passes its own: only a trick really played may move the run RNG. */
  random?: () => number;
}

export function calculateTrickScore(
  playerCard: PlayingCard,
  opponentCard: PlayingCard,
  clashResult: TrickClashResult,
  briscolaSuit: Suit,
  activeJokers: Joker[],
  currentBoss: BossBlind | null,
  jokerContext: Omit<JokerScoringContext, 'playerCard' | 'opponentCard' | 'clashResult' | 'briscolaSuit' | 'disabledJokerIndex'>,
  activeUnoMultiplier: number = 1.0,
  disabledJokerIndex: number | null = null,
  /** The player opened this trick rather than answering it: Traditrice cares. */
  playerLed: boolean = true,
  options: TrickScoreOptions = {}
): TrickScoreCalculation {
  const random = options.random ?? randomRun;
  let baseChips = 20;
  let bonusChips = 0;
  let bonusMult = 0;
  let xMult = activeUnoMultiplier;
  let bonusDollars = 0;

  // Every bonus goes through these so the trace cannot drift from the total.
  const steps: ScoreStep[] = [];
  const addChips = (amount: number, label: string) => {
    bonusChips += amount;
    pushStep(steps, { kind: 'chips', amount, label });
  };
  const addMult = (amount: number, label: string) => {
    bonusMult += amount;
    pushStep(steps, { kind: 'mult', amount, label });
  };
  const mulXMult = (factor: number, label: string) => {
    xMult *= factor;
    pushStep(steps, { kind: 'xmult', amount: factor, label });
  };
  const addDollars = (amount: number, label: string) => {
    bonusDollars += amount;
    pushStep(steps, { kind: 'dollars', amount, label });
  };
  pushStep(steps, { kind: 'xmult', amount: activeUnoMultiplier, label: 'UNO' });

  // Boss debuff: Gigi il Tagliatore removes base chips for lisce (0 pt)
  if (currentBoss?.debuffType === 'no_lisce_chips' && playerCard.points === 0) {
    baseChips = 5;
  }

  // Base chips from card points
  baseChips += playerCard.points * 3;

  /**
   * Base Mult is what the trick itself was worth, the way a poker hand's rank is
   * in Balatro. It used to be a hard-coded 1, which quietly broke the whole
   * economy: every "+Chips" joker was worthless (chips were never multiplied by
   * anything) and every "+Mult" joker was a 9x swing on its own.
   *
   * Tying it to what you captured also puts the scoring back on top of real
   * Briscola: carichi and figure are exactly what you are fighting over.
   */
  const capturedCards = clashResult.playerWon ? [playerCard, opponentCard] : [];
  const carichiCaptured = capturedCards.filter((c) => c.rank === 1 || c.rank === 3).length;
  const figureCaptured = capturedCards.filter((c) => c.rank >= 8 && c.rank <= 10).length;
  const baseMult =
    1 +
    carichiCaptured +
    (figureCaptured > 0 ? 1 : 0) +
    (clashResult.playerWon && clashResult.playerIsBriscola ? 1 : 0);

  // --- What il Nonno taught about this kind of trick ----------------------
  const trickType = clashResult.playerWon
    ? classifyTrick(playerCard, opponentCard, clashResult.playerIsBriscola)
    : null;
  if (trickType && options.trickLevels) {
    const level = options.trickLevels[trickType];
    const bonus = getTrickLevelBonus(trickType, level);
    const label = `${getTrickType(trickType).name} liv. ${level}`;
    addChips(bonus.chips, label);
    addMult(bonus.mult, label);
  }

  const sealEvents: SealEvents = { spawnUnoCard: false, extraDiscards: 0 };

  // --- The played card's own contribution ---------------------------------
  // A red seal retriggers it, exactly once, the way Balatro's does.
  const retriggers = playerCard.seal === 'red' ? 2 : 1;

  for (let pass = 0; pass < retriggers; pass++) {
    // Editions
    if (playerCard.edition === 'foil') {
      addChips(V.foilPlayedChips, 'Foil');
    } else if (playerCard.edition === 'holo') {
      addMult(V.holoPlayedMult, 'Holo');
    } else if (playerCard.edition === 'polychrome') {
      mulXMult(V.polychromePlayedXMult, 'Policromo');
    } else if (playerCard.edition === 'gold') {
      addDollars(V.goldPlayedDollars, 'Oro');
    }

    // Enhancements
    switch (playerCard.enhancement) {
      case 'bonus':
        addChips(V.bonusChips, 'Bonus');
        break;
      case 'mult':
        addMult(V.multBonus, 'Mult');
        break;
      case 'stone':
        addChips(V.stoneChips, 'Pietra');
        break;
      default:
        break;
    }

    // The retrigger repeats the card's point chips too.
    if (pass > 0) addChips(playerCard.points * 3, 'Sigillo Rosso');
    addChips(playerCard.customBonusChips || 0, 'Potenziamento');
    addMult(playerCard.customBonusMult || 0, 'Potenziamento');
  }

  if (playerCard.seal === 'purple') sealEvents.extraDiscards += 1;

  // Steel pays for being HELD, not played.
  for (const held of jokerContext.playerHand) {
    if (held.enhancement === 'steel') mulXMult(V.steelXMult, 'Acciaio');
  }

  // --- The captured card ---------------------------------------------------
  if (clashResult.playerWon) {
    if (opponentCard.edition === 'foil') addChips(V.foilCapturedChips, 'Foil catturata');
    if (opponentCard.edition === 'holo') addMult(V.holoCapturedMult, 'Olografica catturata');
    if (opponentCard.edition === 'polychrome') mulXMult(V.polychromeCapturedXMult, 'Policroma catturata');
    if (opponentCard.edition === 'gold') addDollars(V.goldCapturedDollars, 'Dorata catturata');

    // Seals pay out on capture, on either card in the trick.
    for (const card of [playerCard, opponentCard]) {
      if (card.seal === 'gold') addDollars(V.goldSealDollars, 'Sigillo Oro');
      if (card.seal === 'blue' && random() < V.blueSealChance) sealEvents.spawnUnoCard = true;
    }
  }

  // --- The Azzardo on the played card -------------------------------------
  // This branch only ever runs on a won trick, so the outcome here is the good
  // half; App resolves the other half (a Vetro breaking, a Traditrice charging)
  // when the trick is lost.
  const special = resolveSpecialForTrick({
    card: playerCard,
    playerLed,
    playerWon: clashResult.playerWon,
    money: jokerContext.money,
  });
  const azzardoLabel = special.reasons[0] || 'Azzardo';
  addChips(special.chipsToAdd, azzardoLabel);
  addMult(special.multToAdd, azzardoLabel);
  mulXMult(special.xMultToMultiply, azzardoLabel);
  addDollars(special.dollarsToAdd, azzardoLabel);

  // Apply Joker effects
  const fullJokerContext: JokerScoringContext = {
    ...jokerContext,
    playerCard,
    opponentCard,
    clashResult,
    briscolaSuit,
    disabledJokerIndex,
    // Il Temerario reads the Azzardo OUTCOME, not the badge: an Azzardo that
    // did not meet its own condition paid nothing and buys nothing here.
    azzardoPaidOff:
      special.chipsToAdd > 0 || special.multToAdd > 0 || special.xMultToMultiply > 1,
  };

  const jokerMod = JOKER_EFFECTS.applyJokersToTrick(activeJokers, fullJokerContext);
  bonusChips += jokerMod.chipsToAdd;
  bonusMult += jokerMod.multToAdd;
  xMult *= jokerMod.xMultToMultiply;
  bonusDollars += jokerMod.dollarsToAdd;
  steps.push(...jokerMod.steps);

  const totalChips = Math.max(1, baseChips + bonusChips);
  // Keep fractional xMult growth real until the final score. Rounding Mult here
  // erased small permanent gains (e.g. 3.00 -> 3.05) for many tricks at a time.
  const totalMult = Math.max(1, (baseMult + bonusMult) * xMult);
  const finalScore = Math.round(totalChips * totalMult);

  const baseMultReasons: string[] = [];
  if (carichiCaptured > 0) baseMultReasons.push(`${carichiCaptured > 1 ? 'Due carichi' : 'Carico'} +${carichiCaptured}`);
  if (figureCaptured > 0) baseMultReasons.push('Figura +1');
  if (clashResult.playerWon && clashResult.playerIsBriscola) baseMultReasons.push('Briscola +1');
  baseMultReasons.push(...special.reasons);

  return {
    sealEvents,
    baseMultReasons,
    steps,
    baseChips,
    bonusChips,
    totalChips,
    baseMult,
    bonusMult,
    xMult,
    totalMult,
    finalScore,
    bonusDollars,
    triggeredJokerIds: jokerMod.triggeredJokerIds,
    foilRandomCard: jokerMod.foilRandomCard,
    statGrowth: jokerMod.statGrowth,
    special,
    trickType,
  };
}
