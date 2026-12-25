import React, { useState } from 'react';
import { PlayingCard, Suit } from '../types/game';
import { PixelCard } from './PixelCard';
import { PixelSuitIcon } from './PixelSuitIcon';
import { PaperButton, PaperDialog } from './diegetic/PaperDialog';
import { getSuitDisplayName } from '../game/briscola';

interface DeckViewerProps {
  isOpen: boolean;
  onClose: () => void;
  deck: PlayingCard[];
}

export const DeckViewerModal: React.FC<DeckViewerProps> = ({
  isOpen,
  onClose,
  deck,
}) => {
  const [filterSuit, setFilterSuit] = useState<Suit | 'all'>('all');

  const suits: Suit[] = ['denari', 'coppe', 'spade', 'bastoni'];

  // Ordinate per seme e valore: in bottega serve vedere cosa hai, non l'ordine
  // in cui e' stato mescolato l'ultimo tallone.
  const suitOrder = (s: Suit) => suits.indexOf(s);
  const filteredCards = [...deck].sort((a, b) => suitOrder(a.suit) - suitOrder(b.suit) || a.rank - b.rank).filter((card) => {
    if (filterSuit === 'all') return true;
    return card.suit === filterSuit;
  });

  // Calculate deck statistics
  const totalPoints = deck.reduce((acc, c) => acc + c.points, 0);
  const upgraded = deck.filter(
    (c) => c.edition !== 'standard' || c.enhancement !== 'none' || c.seal !== 'none' || c.special !== 'none'
  ).length;

  return (
    <PaperDialog
      open={isOpen}
      onClose={onClose}
      size="xl"
      title="Il tuo mazzo"
      subtitle={`${deck.length} carte · ${totalPoints} punti · ${upgraded} potenziate`}
      toolbar={
        <>
          <PaperButton pressed={filterSuit === 'all'} onClick={() => setFilterSuit('all')}>Tutte</PaperButton>
          {suits.map((suit) => (
            <PaperButton key={suit} pressed={filterSuit === suit} onClick={() => setFilterSuit(suit)}>
              <span className="flex items-center gap-1.5">
                <PixelSuitIcon suit={suit} size={14} />
                {getSuitDisplayName(suit)}
              </span>
            </PaperButton>
          ))}
        </>
      }
    >
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-10 gap-2 justify-items-center">
        {filteredCards.map((card) => (
          <PixelCard key={card.id} card={card} size="sm" />
        ))}
      </div>
    </PaperDialog>
  );
};
