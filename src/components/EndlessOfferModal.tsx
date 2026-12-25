import React from 'react';
import { ENDLESS_TIERS } from '../game/endless';
import { PaperButton, PaperDialog } from './diegetic/PaperDialog';
import { RubberStamp } from './diegetic/Receipt';

interface EndlessOfferModalProps {
  isOpen: boolean;
  /** Where the run would resume: the first Endless Ante. */
  nextAnte: number;
  totalScore: number;
  onClose: () => void;
  onDouble: () => void;
}

/**
 * The question, asked only after the tournament is already won.
 *
 * Nothing on this screen is a condition of the victory: the win, the unlock and
 * the record were all written the moment the Sovrano fell. It has no X, because
 * closing it without answering would leave the run nowhere.
 */
export const EndlessOfferModal: React.FC<EndlessOfferModalProps> = ({
  isOpen,
  nextAnte,
  totalScore,
  onClose,
  onDouble,
}) => (
  <PaperDialog
    open={isOpen}
    title="Torneo vinto"
    subtitle={`Otto Ante chiusi, ${totalScore.toLocaleString('it-IT')} chips a referto`}
    footer={
      <>
        <PaperButton onClick={onClose}>Chiudi la partita</PaperButton>
        <PaperButton variant="primary" onClick={onDouble}>Raddoppia la posta</PaperButton>
      </>
    }
  >
    <div className="flex justify-center mb-4">
      <RubberStamp text="Vittoria registrata" tone="green" tilt={-3} />
    </div>
    <p>
      Il barista pulisce il tavolo e non se ne va. «Uno in più? Da qui in poi si sale: Ante {nextAnte},{' '}
      {ENDLESS_TIERS[0].name}.»
    </p>
    <p className="ink-dim mt-3">
      Se continui e perdi, la vittoria del torneo resta scritta: rischi solo la posta.
    </p>
  </PaperDialog>
);
