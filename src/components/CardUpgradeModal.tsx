import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CardSpecial, Edition, Enhancement, PlayingCard, Seal } from '../types/game';
import { PixelCard } from './PixelCard';
import { PaperButton, PaperDialog } from './diegetic/PaperDialog';
import { getSpecialInfo } from '../game/specialCards';
import { getSuitDisplayName, RANK_INFO } from '../game/briscola';
import { CARD_POWER_VALUES as V } from '../data/cardPowers';

interface CardUpgradeModalProps {
  /** The card as the booster proposes it. Null keeps the screen closed. */
  upgraded: PlayingCard | null;
  /** The same identity as it sits in the run deck right now. */
  current: PlayingCard | null;
  onConfirm: () => void;
  onCancel: () => void;
}

const EDITION_LABEL: Record<Edition, string> = {
  standard: 'Nessuna',
  foil: `Foil (+${V.foilPlayedChips} Chips)`,
  holo: `Olografica (+${V.holoPlayedMult} Mult)`,
  polychrome: `Policroma (x${V.polychromePlayedXMult} Mult)`,
  gold: `Dorata (+$${V.goldPlayedDollars} giocandola)`,
};

const ENHANCEMENT_LABEL: Record<Enhancement, string> = {
  none: 'Nessuno',
  bonus: `Bonus (+${V.bonusChips} Chips)`,
  mult: `Mult (+${V.multBonus} Mult)`,
  wild: 'Matta (vale come Briscola)',
  steel: `Acciaio (x${V.steelXMult} Mult in mano)`,
  stone: `Pietra (+${V.stoneChips} Chips, senza seme)`,
};

const SEAL_LABEL: Record<Seal, string> = {
  none: 'Nessuno',
  red: 'Rosso (raddoppia il punteggio della carta)',
  blue: 'Blu (può regalare una Carta Sola)',
  gold: 'Oro (+$2 quando la catturi)',
  purple: 'Viola (uno Scarto in più)',
};

function specialLabel(special: CardSpecial): string {
  const info = getSpecialInfo(special);
  return info ? info.name : 'Nessuno';
}

/** One line of the comparison: what it is now, what it becomes. */
const DiffRow: React.FC<{ label: string; before: string; after: string }> = ({ label, before, after }) => {
  if (before === after) return null;
  return (
    <div className="py-2 grid grid-cols-[84px_minmax(0,1fr)] gap-x-3">
      <span className="ink-dim">{label}</span>
      <span>
        <s className="ink-dim">{before}</s> <span className="ink-green">{after}</span>
      </span>
    </div>
  );
};

/**
 * "Potenzia la tua carta": the screen a booster card opens into.
 *
 * The deck holds the forty identities of an Italian deck and never anything
 * else, so a potenziata card is not a card you gain - it is a card you already
 * own, changed. This screen exists to make that unmistakable: your 4 di Spade
 * on the left, your 4 di Spade wearing the upgrade on the right, and every
 * modifier it would overwrite written out in between.
 */
export const CardUpgradeModal: React.FC<CardUpgradeModalProps> = ({
  upgraded,
  current,
  onConfirm,
  onCancel,
}) => {
  const open = Boolean(upgraded && current);
  const newSpecial = upgraded ? getSpecialInfo(upgraded.special) : null;
  const oldSpecial = current ? getSpecialInfo(current.special) : null;
  // A card carries one Azzardo: taking this one throws the old one away.
  const replacesSpecial = Boolean(
    newSpecial && oldSpecial && newSpecial.id !== oldSpecial.id
  );

  return (
    <PaperDialog
      open={open}
      onClose={onCancel}
      title="Potenzia la tua carta"
      subtitle={
        current
          ? `${RANK_INFO[current.rank]?.name ?? current.rank} di ${getSuitDisplayName(current.suit)}. Il mazzo resta di 40 carte.`
          : undefined
      }
      footer={
        <>
          <PaperButton onClick={onCancel}>Annulla</PaperButton>
          <PaperButton variant="primary" onClick={onConfirm}>Applica modifica</PaperButton>
        </>
      }
    >
      {upgraded && current && (
        <>
          <div className="flex items-center justify-center gap-5">
            <figure className="flex flex-col items-center gap-1.5">
              <PixelCard card={current} size="pick" showBriscolaBadge={false} />
              <figcaption className="ink-dim">Ora</figcaption>
            </figure>
            <ArrowRight size={28} strokeWidth={1.6} aria-hidden />
            <figure className="flex flex-col items-center gap-1.5">
              <PixelCard card={upgraded} size="pick" showBriscolaBadge={false} />
              <figcaption>Dopo</figcaption>
            </figure>
          </div>
          <div className="paper-rows mt-4">
            <DiffRow label="Edizione" before={EDITION_LABEL[current.edition]} after={EDITION_LABEL[upgraded.edition]} />
            <DiffRow label="Effetto" before={ENHANCEMENT_LABEL[current.enhancement]} after={ENHANCEMENT_LABEL[upgraded.enhancement]} />
            <DiffRow label="Sigillo" before={SEAL_LABEL[current.seal]} after={SEAL_LABEL[upgraded.seal]} />
            <DiffRow label="Azzardo" before={specialLabel(current.special)} after={specialLabel(upgraded.special)} />
          </div>
          {newSpecial ? (
            <div className="paper-note mt-3">
              <p className="ink-green">{newSpecial.bonus}</p>
              <p className="ink-red mt-1">{newSpecial.cost}</p>
            </div>
          ) : (
            <p className="ink-dim mt-3">Potenziamento sicuro: nessun rischio e nessun costo.</p>
          )}
          {replacesSpecial && oldSpecial && (
            <p className="ink-red mt-2">
              Una carta porta un solo Azzardo: {newSpecial?.name} sostituisce {oldSpecial.name}.
            </p>
          )}
        </>
      )}
    </PaperDialog>
  );
};
