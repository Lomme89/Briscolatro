import React from 'react';
import { ALL_DECKS } from '../data/decks';
import { DeckDefinition } from '../types/game';
import { sound } from '../services/soundEngine';
import { PaperButton, PaperDialog } from './diegetic/PaperDialog';

interface DeckSelectProps {
  isOpen: boolean;
  onSelectDeck: (deck: DeckDefinition) => void;
  unlockedDeckIds: string[];
  onClose?: () => void;
}

/** The decks you can take, then the ones still to earn and how. */
export const DeckSelectModal: React.FC<DeckSelectProps> = ({ isOpen, onSelectDeck, unlockedDeckIds, onClose }) => {
  const isUnlocked = (deck: DeckDefinition) => deck.unlocked || unlockedDeckIds.includes(deck.id);
  const decks = [...ALL_DECKS].sort((a, b) => Number(isUnlocked(b)) - Number(isUnlocked(a)));

  return (
    <PaperDialog
      open={isOpen}
      onClose={onClose}
      size="xl"
      title="Scegli il mazzo"
      subtitle="Cambia le carte con cui parti, i soldi in tasca e chi ti dà una mano"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {decks.map((deck) => {
          const open = isUnlocked(deck);
          return (
            <article
              key={deck.id}
              className="flex flex-col gap-2 p-3.5 border-2 rounded-[4px]"
              style={{ borderColor: open ? 'rgba(47,36,24,0.5)' : 'rgba(47,36,24,0.22)' }}
            >
              <div className="flex items-start gap-3">
                <span
                  className="w-12 h-16 shrink-0 rounded-[3px] grid place-items-center text-2xl border-2 border-[rgba(47,36,24,0.45)]"
                  style={{ backgroundColor: open ? deck.color : '#b8ab8e' }}
                  aria-hidden
                >
                  {open ? deck.icon : '🔒'}
                </span>
                <div className="min-w-0">
                  <h3>{deck.name}</h3>
                  <p className="ink-dim text-[16px] mt-1">
                    Parti con ${deck.startingMoney}
                    {deck.startingDiscards > 0 && ` · ${deck.startingDiscards} scarti`}
                  </p>
                </div>
              </div>
              <p className="flex-1 text-[17px]">{deck.description}</p>
              {open ? (
                <PaperButton
                  variant="primary"
                  onClick={() => {
                    sound.playCardFlick();
                    onSelectDeck(deck);
                  }}
                >
                  Gioca questo mazzo
                </PaperButton>
              ) : (
                <p className="paper-note text-[17px]">Si sblocca così: {deck.unlockRequirement}</p>
              )}
            </article>
          );
        })}
      </div>
    </PaperDialog>
  );
};
