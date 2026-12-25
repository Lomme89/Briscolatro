import { UnoCard, PlayingCard, Suit, Joker } from '../types/game';
import { ALL_JOKERS } from '../data/jokers';
import { getUnoDefinitionId, instantiateJoker } from './itemInstances';
import { getCardName, getSuitDisplayName } from './briscola';
import { pickRun, randomRun } from './runRng';

export interface UnoActionContext {
  unoCard: UnoCard;
  targetCard?: PlayingCard;
  drawPile: PlayingCard[];
  playerHand: PlayingCard[];
  opponentHand: PlayingCard[];
  briscolaSuit: Suit;
  money: number;
  discardsLeft: number;
  activeJokers: Joker[];
  maxJokers: number;
  currentRoundScore: number;
  bossDebuffActive: boolean;
  activeUnoMultiplier: number;
  isReverseActive: boolean;
  /** The suit the player picked, for the cards that say the player picks. */
  chosenSuit?: Suit;
}

export interface UnoActionResult {
  /** False means the action was refused and the owned card must be returned. */
  consumed?: boolean;
  newDrawPile: PlayingCard[];
  newPlayerHand: PlayingCard[];
  newOpponentHand: PlayingCard[];
  newBriscolaSuit: Suit;
  newMoney: number;
  newDiscardsLeft: number;
  newActiveJokers: Joker[];
  newRoundScore: number;
  newBossDebuffActive: boolean;
  newActiveUnoMultiplier: number;
  newIsReverseActive: boolean;
  feedbackMessage: string;
  cardUpgradedInRunDeck?: { id: string; updates: Partial<PlayingCard> };
  /**
   * Lo Sgambetto: for this trick the player counts as the one who opened it.
   *
   * It used to hand the trick over outright, which is not a card you think
   * about - it is a card you press when you are behind. Stealing the lead is
   * the same fantasy without the certainty: at crossed suits the trick is
   * yours, and a Briscola from across the table still takes it off you.
   */
  stealLeadCurrentTrick?: boolean;
  /** Lo Scudo: how many tricks the boss rule stays suspended for. */
  bossShieldTricks?: number;
}

/**
 * Roguelite draw = CYCLE, never a net gain of cards.
 *
 * Two-player Briscola only stays consistent while both hands hold the same
 * number of cards: every trick spends one card per side and the stock is dealt
 * in pairs. Handing the player extra cards desynchronises the hands for the
 * rest of the round, so "+2" swaps the two least useful cards in hand for the
 * two on top of the stock and puts the old ones back at the bottom.
 * Stock top = end of the array (same convention as drawNextTrickCards).
 */
function cycleCardsFromStock(
  playerHand: PlayingCard[],
  drawPile: PlayingCard[],
  briscolaSuit: Suit,
  count: number
): { nextHand: PlayingCard[]; nextPile: PlayingCard[]; cycled: number } {
  const cycled = Math.min(count, playerHand.length, drawPile.length);
  if (cycled === 0) {
    return { nextHand: playerHand, nextPile: drawPile, cycled: 0 };
  }

  const worstFirst = [...playerHand].sort(
    (a, b) =>
      Number(a.suit === briscolaSuit) - Number(b.suit === briscolaSuit) ||
      a.points - b.points ||
      a.power - b.power
  );
  const discardedIds = new Set(worstFirst.slice(0, cycled).map((card) => card.id));

  const nextPile = [...drawPile];
  const drawn = nextPile.splice(nextPile.length - cycled, cycled);
  const nextHand = playerHand.filter((card) => !discardedIds.has(card.id));
  nextHand.push(...drawn);
  nextPile.unshift(...playerHand.filter((card) => discardedIds.has(card.id)));

  return { nextHand, nextPile, cycled };
}

const UNO_EFFECT_HANDLERS: Record<
  string,
  (ctx: UnoActionContext) => UnoActionResult
> = {
  // +2 Pesca Due (Rosso): Cycle 2 cards through the stock + 60 Chips to round score
  uno_plus_two_red: (ctx) => {
    const { nextHand, nextPile, cycled } = cycleCardsFromStock(
      ctx.playerHand,
      ctx.drawPile,
      ctx.briscolaSuit,
      2
    );
    return {
      newDrawPile: nextPile,
      newPlayerHand: nextHand,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: ctx.briscolaSuit,
      newMoney: ctx.money,
      newDiscardsLeft: ctx.discardsLeft,
      newActiveJokers: ctx.activeJokers,
      newRoundScore: ctx.currentRoundScore + 60,
      newBossDebuffActive: ctx.bossDebuffActive,
      newActiveUnoMultiplier: ctx.activeUnoMultiplier,
      newIsReverseActive: ctx.isReverseActive,
      feedbackMessage: cycled > 0
        ? `Carte cambiate: ${cycled}. +60 Chips.`
        : 'Mazzo finito, niente cambio. +60 Chips.',
    };
  },

  // +2 Pesca Due (Blu): Cycle 2 cards through the stock + $3 cash
  uno_plus_two_blue: (ctx) => {
    const { nextHand, nextPile, cycled } = cycleCardsFromStock(
      ctx.playerHand,
      ctx.drawPile,
      ctx.briscolaSuit,
      2
    );
    return {
      newDrawPile: nextPile,
      newPlayerHand: nextHand,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: ctx.briscolaSuit,
      newMoney: ctx.money + 3,
      newDiscardsLeft: ctx.discardsLeft,
      newActiveJokers: ctx.activeJokers,
      newRoundScore: ctx.currentRoundScore,
      newBossDebuffActive: ctx.bossDebuffActive,
      newActiveUnoMultiplier: ctx.activeUnoMultiplier,
      newIsReverseActive: ctx.isReverseActive,
      feedbackMessage: cycled > 0
        ? `Carte cambiate: ${cycled}. +$3.`
        : 'Mazzo finito, niente cambio. +$3.',
    };
  },

  // +4 Jolly Pesca Quattro: Change Briscola, refill +4 discards, +$4 cash
  uno_plus_four_wild: (ctx) => {
    const suits: Suit[] = ['denari', 'coppe', 'spade', 'bastoni'];
    const otherSuits = suits.filter((s) => s !== ctx.briscolaSuit);
    const newSuit = pickRun(otherSuits) ?? ctx.briscolaSuit;
    return {
      newDrawPile: ctx.drawPile,
      newPlayerHand: ctx.playerHand,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: newSuit,
      newMoney: ctx.money + 4,
      newDiscardsLeft: ctx.discardsLeft + 4,
      newActiveJokers: ctx.activeJokers,
      newRoundScore: ctx.currentRoundScore,
      newBossDebuffActive: ctx.bossDebuffActive,
      newActiveUnoMultiplier: ctx.activeUnoMultiplier,
      newIsReverseActive: ctx.isReverseActive,
      feedbackMessage: `Ora comanda ${getSuitDisplayName(newSuit)}. +4 Scarti e +$4.`,
    };
  },

  // Cambio Giro (Reverse): Reverse trick hierarchy (lisce beat carichi) for current trick
  uno_reverse_green: (ctx) => {
    return {
      newDrawPile: ctx.drawPile,
      newPlayerHand: ctx.playerHand,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: ctx.briscolaSuit,
      newMoney: ctx.money,
      newDiscardsLeft: ctx.discardsLeft,
      newActiveJokers: ctx.activeJokers,
      newRoundScore: ctx.currentRoundScore + 40,
      newBossDebuffActive: ctx.bossDebuffActive,
      newActiveUnoMultiplier: ctx.activeUnoMultiplier,
      newIsReverseActive: true,
      feedbackMessage: 'Giravolta: in questa presa vince la più bassa.',
    };
  },

  // Sgambetto: the player becomes the leader of this trick.
  uno_skip_red: (ctx) => {
    return {
      newDrawPile: ctx.drawPile,
      newPlayerHand: ctx.playerHand,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: ctx.briscolaSuit,
      newMoney: ctx.money,
      newDiscardsLeft: ctx.discardsLeft,
      newActiveJokers: ctx.activeJokers,
      newRoundScore: ctx.currentRoundScore + 80,
      newBossDebuffActive: ctx.bossDebuffActive,
      newActiveUnoMultiplier: ctx.activeUnoMultiplier,
      newIsReverseActive: ctx.isReverseActive,
      feedbackMessage: 'Sgambetto: a semi diversi vinci tu.',
      stealLeadCurrentTrick: true,
    };
  },

  // Cambio Colore (Wild Seme): Change Briscola to random other suit
  uno_wild_suit: (ctx) => {
    // The card promises "il seme che preferisci" and used to roll a die. The
    // player picks it in the confirmation, and only falls back to a random one
    // if somehow nothing was chosen.
    const suits: Suit[] = ['denari', 'coppe', 'spade', 'bastoni'];
    const otherSuits = suits.filter((s) => s !== ctx.briscolaSuit);
    const newSuit =
      ctx.chosenSuit && ctx.chosenSuit !== ctx.briscolaSuit
        ? ctx.chosenSuit
        : (pickRun(otherSuits) ?? ctx.briscolaSuit);
    return {
      newDrawPile: ctx.drawPile,
      newPlayerHand: ctx.playerHand,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: newSuit,
      newMoney: ctx.money,
      newDiscardsLeft: ctx.discardsLeft,
      newActiveJokers: ctx.activeJokers,
      newRoundScore: ctx.currentRoundScore,
      newBossDebuffActive: ctx.bossDebuffActive,
      newActiveUnoMultiplier: ctx.activeUnoMultiplier,
      newIsReverseActive: ctx.isReverseActive,
      feedbackMessage: `Ora comanda ${getSuitDisplayName(newSuit)}.`,
    };
  },

  /**
   * Scambia Carta: you choose what leaves, chance decides what arrives.
   *
   * It used to take their best card and hand back your worst, which is not a
   * decision - it is a button, and one that quietly read their whole hand to
   * find the best. Now the give is yours to pick (part with a liscia? bait them
   * with a carico?) and the take is blind, so nothing about their hand is
   * learned beyond the one card that ends up in yours.
   */
  uno_swap_yellow: (ctx) => {
    const unchanged = {
      newDrawPile: ctx.drawPile,
      newPlayerHand: ctx.playerHand,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: ctx.briscolaSuit,
      newMoney: ctx.money,
      newDiscardsLeft: ctx.discardsLeft,
      newActiveJokers: ctx.activeJokers,
      newRoundScore: ctx.currentRoundScore,
      newBossDebuffActive: ctx.bossDebuffActive,
      newActiveUnoMultiplier: ctx.activeUnoMultiplier,
      newIsReverseActive: ctx.isReverseActive,
    };

    const given =
      ctx.targetCard && ctx.playerHand.some((c) => c.id === ctx.targetCard!.id)
        ? ctx.targetCard
        : null;

    if (!given || ctx.opponentHand.length === 0) {
      return { ...unchanged, feedbackMessage: 'Non c’è niente da scambiare.' };
    }

    // Blind pick: the card comes back at random, so the effect never becomes a
    // way of reading a hand it is not allowed to see.
    const takenIndex = Math.floor(randomRun() * ctx.opponentHand.length);
    const taken = ctx.opponentHand[takenIndex];

    const nextPlayerHand = ctx.playerHand.filter((c) => c.id !== given.id);
    nextPlayerHand.push(taken);
    const nextOpponentHand = ctx.opponentHand.filter((_, i) => i !== takenIndex);
    nextOpponentHand.push(given);

    return {
      ...unchanged,
      newPlayerHand: nextPlayerHand,
      newOpponentHand: nextOpponentHand,
      feedbackMessage: `Hai dato ${getCardName(given)}, hai preso ${getCardName(taken)}.`,
    };
  },

  // Jolly Foil (+60 Chips when played)
  uno_custom_foil: (ctx) => {
    if (!ctx.targetCard) return fallbackResult(ctx);
    const targetId = ctx.targetCard.id;
    const nextHand = ctx.playerHand.map((c) =>
      c.id === targetId ? { ...c, edition: 'foil' as const } : c
    );
    return {
      newDrawPile: ctx.drawPile,
      newPlayerHand: nextHand,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: ctx.briscolaSuit,
      newMoney: ctx.money,
      newDiscardsLeft: ctx.discardsLeft,
      newActiveJokers: ctx.activeJokers,
      newRoundScore: ctx.currentRoundScore,
      newBossDebuffActive: ctx.bossDebuffActive,
      newActiveUnoMultiplier: ctx.activeUnoMultiplier,
      newIsReverseActive: ctx.isReverseActive,
      feedbackMessage: 'Fatta: ora è Foil.',
      cardUpgradedInRunDeck: { id: targetId, updates: { edition: 'foil' } },
    };
  },

  // Jolly Olografico (+12 Mult when played)
  uno_custom_holo: (ctx) => {
    if (!ctx.targetCard) return fallbackResult(ctx);
    const targetId = ctx.targetCard.id;
    const nextHand = ctx.playerHand.map((c) =>
      c.id === targetId ? { ...c, edition: 'holo' as const } : c
    );
    return {
      newDrawPile: ctx.drawPile,
      newPlayerHand: nextHand,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: ctx.briscolaSuit,
      newMoney: ctx.money,
      newDiscardsLeft: ctx.discardsLeft,
      newActiveJokers: ctx.activeJokers,
      newRoundScore: ctx.currentRoundScore,
      newBossDebuffActive: ctx.bossDebuffActive,
      newActiveUnoMultiplier: ctx.activeUnoMultiplier,
      newIsReverseActive: ctx.isReverseActive,
      feedbackMessage: 'Fatta: ora è Olografica.',
      cardUpgradedInRunDeck: { id: targetId, updates: { edition: 'holo' } },
    };
  },

  // Jolly Policromo (x1.6 Mult when played)
  uno_custom_polychrome: (ctx) => {
    if (!ctx.targetCard) return fallbackResult(ctx);
    const targetId = ctx.targetCard.id;
    const nextHand = ctx.playerHand.map((c) =>
      c.id === targetId ? { ...c, edition: 'polychrome' as const } : c
    );
    return {
      newDrawPile: ctx.drawPile,
      newPlayerHand: nextHand,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: ctx.briscolaSuit,
      newMoney: ctx.money,
      newDiscardsLeft: ctx.discardsLeft,
      newActiveJokers: ctx.activeJokers,
      newRoundScore: ctx.currentRoundScore,
      newBossDebuffActive: ctx.bossDebuffActive,
      newActiveUnoMultiplier: ctx.activeUnoMultiplier,
      newIsReverseActive: ctx.isReverseActive,
      feedbackMessage: 'Fatta: ora è Policroma.',
      cardUpgradedInRunDeck: { id: targetId, updates: { edition: 'polychrome' } },
    };
  },

  // Jolly Dorato (+$3 / Round)
  uno_gold_yellow: (ctx) => {
    if (!ctx.targetCard) return fallbackResult(ctx);
    const targetId = ctx.targetCard.id;
    const nextHand = ctx.playerHand.map((c) =>
      c.id === targetId ? { ...c, edition: 'gold' as const } : c
    );
    return {
      newDrawPile: ctx.drawPile,
      newPlayerHand: nextHand,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: ctx.briscolaSuit,
      newMoney: ctx.money,
      newDiscardsLeft: ctx.discardsLeft,
      newActiveJokers: ctx.activeJokers,
      newRoundScore: ctx.currentRoundScore,
      newBossDebuffActive: ctx.bossDebuffActive,
      newActiveUnoMultiplier: ctx.activeUnoMultiplier,
      newIsReverseActive: ctx.isReverseActive,
      feedbackMessage: 'Fatta: ora è Dorata.',
      cardUpgradedInRunDeck: { id: targetId, updates: { edition: 'gold' } },
    };
  },

  // Dichiara "UNO!" (x3.0 Mult on winning trick)
  uno_call_uno: (ctx) => {
    return {
      newDrawPile: ctx.drawPile,
      newPlayerHand: ctx.playerHand,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: ctx.briscolaSuit,
      newMoney: ctx.money,
      newDiscardsLeft: ctx.discardsLeft,
      newActiveJokers: ctx.activeJokers,
      newRoundScore: ctx.currentRoundScore,
      newBossDebuffActive: ctx.bossDebuffActive,
      newActiveUnoMultiplier: 3.0,
      newIsReverseActive: ctx.isReverseActive,
      feedbackMessage: 'Sola! Se vinci questa presa, x3 Mult.',
    };
  },

  /**
   * Tocco di Briscola: one card of your choosing becomes trump for the round.
   *
   * It used to convert the whole hand, which wins the next three tricks with no
   * decisions left in them. One card is still a huge play - your Asso di Coppe
   * becoming the Asso di Briscola decides a round - but you have to say which,
   * and a liscia turned trump is a different plan from a carico turned trump.
   *
   * The hand holds copies dealt from the run deck, so the forty identities are
   * untouched: nothing here writes to the deck.
   */
  uno_all_wild: (ctx) => {
    const unchanged = {
      newDrawPile: ctx.drawPile,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: ctx.briscolaSuit,
      newMoney: ctx.money,
      newDiscardsLeft: ctx.discardsLeft,
      newActiveJokers: ctx.activeJokers,
      newRoundScore: ctx.currentRoundScore,
      newBossDebuffActive: ctx.bossDebuffActive,
      newActiveUnoMultiplier: ctx.activeUnoMultiplier,
      newIsReverseActive: ctx.isReverseActive,
    };

    const target =
      ctx.targetCard && ctx.playerHand.some((c) => c.id === ctx.targetCard!.id)
        ? ctx.targetCard
        : null;

    if (!target) {
      return {
        ...unchanged,
        newPlayerHand: ctx.playerHand,
        feedbackMessage: 'Scegli la carta che diventa Briscola.',
      };
    }

    const nextHand = ctx.playerHand.map((card) =>
      card.id === target.id ? { ...card, suit: ctx.briscolaSuit } : card
    );

    return {
      ...unchanged,
      newPlayerHand: nextHand,
      feedbackMessage: `${getCardName(target)} è Briscola fino a fine manche.`,
    };
  },

  // Raddoppio Soldi (2x Cash): Double bank funds up to +$20
  uno_double_cash: (ctx) => {
    const gain = Math.min(20, Math.max(1, ctx.money));
    return {
      newDrawPile: ctx.drawPile,
      newPlayerHand: ctx.playerHand,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: ctx.briscolaSuit,
      newMoney: ctx.money + gain,
      newDiscardsLeft: ctx.discardsLeft,
      newActiveJokers: ctx.activeJokers,
      newRoundScore: ctx.currentRoundScore,
      newBossDebuffActive: ctx.bossDebuffActive,
      newActiveUnoMultiplier: ctx.activeUnoMultiplier,
      newIsReverseActive: ctx.isReverseActive,
      feedbackMessage: `Raddoppio: +$${gain}.`,
    };
  },

  /**
   * Scudo Protettivo: three tricks of quiet, not a round of it.
   *
   * Cancelling the rule for the whole blind turns an interesting boss into no
   * boss at all, and the card into something you press on sight. Three tricks
   * is still enormous against a boss - a window you place where it hurts them
   * most - and it asks when rather than whether.
   */
  uno_block_boss: (ctx) => {
    return {
      newDrawPile: ctx.drawPile,
      newPlayerHand: ctx.playerHand,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: ctx.briscolaSuit,
      newMoney: ctx.money,
      newDiscardsLeft: ctx.discardsLeft,
      newActiveJokers: ctx.activeJokers,
      newRoundScore: ctx.currentRoundScore + 80,
      newBossDebuffActive: false,
      newActiveUnoMultiplier: ctx.activeUnoMultiplier,
      newIsReverseActive: ctx.isReverseActive,
      bossShieldTricks: 3,
      feedbackMessage: 'Scudo: la regola tace per 3 prese. +80 Chips.',
    };
  },

  // Jolly Misterioso (Crea Personaggio): Generate 1 random Joker
  uno_wild_joker: (ctx) => {
    let nextJokers = [...ctx.activeJokers];
    let msg = 'Tavolo pieno: nessun posto per un altro Jolly.';
    if (nextJokers.length < ctx.maxJokers) {
      const existingIds = new Set(nextJokers.map((j) => j.id));
      // A $4 card must not roll a $14 legendary: those stay a shop purchase.
      const pool = ALL_JOKERS.filter((j) => !existingIds.has(j.id) && j.rarity !== 'legendary');
      const chosen = pickRun(pool) || ALL_JOKERS[0];
      nextJokers.push(instantiateJoker(chosen));
      msg = `Si siede con te: ${chosen.name}.`;
    }
    return {
      newDrawPile: ctx.drawPile,
      newPlayerHand: ctx.playerHand,
      newOpponentHand: ctx.opponentHand,
      newBriscolaSuit: ctx.briscolaSuit,
      newMoney: ctx.money,
      newDiscardsLeft: ctx.discardsLeft,
      newActiveJokers: nextJokers,
      newRoundScore: ctx.currentRoundScore,
      newBossDebuffActive: ctx.bossDebuffActive,
      newActiveUnoMultiplier: ctx.activeUnoMultiplier,
      newIsReverseActive: ctx.isReverseActive,
      feedbackMessage: msg,
      consumed: nextJokers.length > ctx.activeJokers.length,
    };
  },
};

function fallbackResult(ctx: UnoActionContext): UnoActionResult {
  return {
    newDrawPile: ctx.drawPile,
    newPlayerHand: ctx.playerHand,
    newOpponentHand: ctx.opponentHand,
    newBriscolaSuit: ctx.briscolaSuit,
    newMoney: ctx.money,
    newDiscardsLeft: ctx.discardsLeft,
    newActiveJokers: ctx.activeJokers,
    newRoundScore: ctx.currentRoundScore,
    newBossDebuffActive: ctx.bossDebuffActive,
    newActiveUnoMultiplier: ctx.activeUnoMultiplier,
    newIsReverseActive: ctx.isReverseActive,
    feedbackMessage: 'Adesso non serve: la Carta Sola resta in tasca.',
    consumed: false,
  };
}

export function executeUnoCard(ctx: UnoActionContext): UnoActionResult {
  const handler = UNO_EFFECT_HANDLERS[getUnoDefinitionId(ctx.unoCard)];
  if (handler) {
    const result = handler(ctx);
    return { ...result, consumed: result.consumed !== false };
  }
  return fallbackResult(ctx);
}
