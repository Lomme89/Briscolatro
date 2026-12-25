import { motion, useReducedMotion } from 'motion/react';
import { Joker, UnoCard } from '../types/game';
import { CardFaceArt, getJokerArtUrl, getUnoArtUrl, PrintedFace } from './CardFaceArt';

interface JokerRailProps {
  jokers: Joker[];
  maxJokers: number;
  silencedJokerIndex: number | null;
  /** The jolly the tally is counting right now. */
  triggeringJokerId: string | null;
  onOpen: () => void;
}

interface SolaRailProps {
  consumables: UnoCard[];
  canUse: boolean;
  armedId: string | null;
  onUse: (card: UnoCard) => void;
  onOpen: () => void;
}

/** What a jolly has banked so far, if it is one that grows. */
function growthLabel(joker: Joker): string | null {
  if (joker.stats?.accumulatedMult) return `+${joker.stats.accumulatedMult} M`;
  if (joker.stats?.accumulatedChips) return `+${joker.stats.accumulatedChips} C`;
  return null;
}

/**
 * I jolly, sul tavolo.
 *
 * They used to live in a drawer: the half of the game you had built was the
 * half you could not see while playing it. On a phone they are one strip above
 * the felt, on a desktop a column in the space beside it. Each one jumps at
 * the moment the tally counts it, which is how you learn what it does.
 */
export function JokerRail({ jokers, maxJokers, silencedJokerIndex, triggeringJokerId, onOpen }: JokerRailProps) {
  const reduceMotion = useReducedMotion();
  return (
    <button
      type="button"
      className="build-rail build-rail-jokers"
      data-crowded={jokers.length > 4}
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-label={`I tuoi Jolly: ${jokers.length} su ${maxJokers}. Apri il portacarte`}
    >
      <span className="build-rail-title">
        Jolly <b>{jokers.length}/{maxJokers}</b>
      </span>
      <span className="build-rail-cards">
        {jokers.length === 0 && <span className="build-rail-empty">Nessuno. Li trovi in bottega.</span>}
        {jokers.map((joker, index) => {
          const firing = triggeringJokerId === joker.id && silencedJokerIndex !== index;
          const art = getJokerArtUrl(joker.id);
          const growth = growthLabel(joker);
          return (
            <motion.span
              key={joker.instanceId ?? `${joker.id}-${index}`}
              className="build-rail-card"
              data-firing={firing}
              data-silenced={silencedJokerIndex === index}
              title={`${joker.name}: ${joker.description}`}
              animate={firing && !reduceMotion ? { scale: [1, 1.22, 1.08], rotate: [0, -5, 4, 0] } : { scale: 1, rotate: 0 }}
              transition={{ duration: 0.28 }}
            >
              <span className="build-rail-art">
                {art ? <CardFaceArt src={art} alt="" /> : <PrintedFace icon={joker.icon} color={joker.accentColor} />}
              </span>
              {growth && <span className="build-rail-growth">{growth}</span>}
              <span className="build-rail-name">{joker.name}</span>
            </motion.span>
          );
        })}
        {/* I posti liberi si vedono solo dove c'e' spazio: vedi .build-rail-free. */}
        {Array.from({ length: Math.max(0, maxJokers - jokers.length) }, (_, i) => <span key={`libero-${i}`} className="build-rail-free" />)}
      </span>
    </button>
  );
}

/** The Carte Sola in your pocket: one tap from the table, still confirmed. */
export function SolaRail({ consumables, canUse, armedId, onUse, onOpen }: SolaRailProps) {
  if (consumables.length === 0) return null;
  return (
    <div className="build-rail build-rail-sola">
      <button type="button" className="build-rail-title" onClick={onOpen} aria-label="Apri il portacarte">
        Sola <b>{consumables.length}</b>
      </button>
      <span className="build-rail-cards">
        {consumables.map((card, index) => {
          const art = getUnoArtUrl(card.id);
          return (
            <button
              type="button"
              key={card.instanceId ?? `${card.id}-${index}`}
              className="build-rail-card"
              data-armed={armedId === card.id}
              disabled={!canUse}
              title={`${card.name}: ${card.description}`}
              aria-label={`Usa ${card.name}`}
              onClick={() => onUse(card)}
            >
              <span className="build-rail-art">
                {art ? <CardFaceArt src={art} alt="" /> : <span aria-hidden>{card.icon}</span>}
              </span>
              <span className="build-rail-name">{card.name}</span>
            </button>
          );
        })}
      </span>
    </div>
  );
}
