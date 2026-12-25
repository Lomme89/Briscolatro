import React from 'react';
import { ALL_VICTORY_MODES, VictoryMode } from '../game/victoryModes';
import { DeckDefinition } from '../types/game';
import { sound } from '../services/soundEngine';
import { PaperButton, PaperDialog } from './diegetic/PaperDialog';

interface VictoryModeSelectModalProps {
  isOpen: boolean;
  /** The deck already chosen, shown so the player knows where they are. */
  deck: DeckDefinition | null;
  /** Best total score per mode, so a record has somewhere to be seen. */
  highScores: Record<VictoryMode, number>;
  onBack: () => void;
  onSelect: (mode: VictoryMode) => void;
}

/** What each rule feels like to play. The rule itself is `info.description`. */
const FLAVOR: Record<VictoryMode, string> = {
  briscolatro: 'Metti insieme i Jolly giusti e fai saltare il banco. L’obiettivo cresce a ogni Ante.',
  sbaraglio: 'Due strade per vincere: i Jolly, o la vecchia maniera.',
  traditional: 'Qui conta saper giocare a carte. I 61 punti non crescono mai.',
  double_challenge: 'Tutte e due, ogni sera. Poi non dire che non ti avevamo avvisato.',
};

/**
 * "Come si vince questo tavolo": the step between picking a deck and sitting
 * down. The four are different games that share a table, not a difficulty
 * slider, so the requirement is the line that stands out.
 */
export const VictoryModeSelectModal: React.FC<VictoryModeSelectModalProps> = ({
  isOpen,
  deck,
  highScores,
  onBack,
  onSelect,
}) => (
  <PaperDialog
    open={isOpen}
    onClose={onBack}
    title="Come si vince stasera"
    subtitle={deck?.name}
    footer={<PaperButton onClick={onBack}>Cambia mazzo</PaperButton>}
  >
    <div className="paper-rows">
      {ALL_VICTORY_MODES.map((info, index) => (
        <button
          key={info.id}
          type="button"
          onClick={() => {
            sound.playCardSelect();
            onSelect(info.id);
          }}
          className={`menu-entry w-full text-left cursor-pointer px-3 py-3 block ${index === 0 ? 'menu-entry-primary' : ''}`}
        >
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-pixel text-[21px] leading-none">{info.label}</span>
            <span className="ink-dim text-[16px] shrink-0">
              {highScores[info.id] > 0
                ? `Record ${highScores[info.id].toLocaleString('it-IT')}`
                : index === 0
                  ? 'Per cominciare'
                  : ''}
            </span>
          </span>
          <span className="block ink-red mt-1.5">{info.description}</span>
          <span className="block ink-dim text-[17px] mt-0.5">{FLAVOR[info.id]}</span>
        </button>
      ))}
    </div>
  </PaperDialog>
);
