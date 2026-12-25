import React from 'react';
import { Joker, UnoCard } from '../types/game';
import { RARITY_LABEL } from '../data/jokers';
import { CardFaceArt, getJokerArtUrl, getUnoArtUrl, PrintedFace } from './CardFaceArt';
import { PaperButton, PaperDialog } from './diegetic/PaperDialog';

export type InspectableItem =
  | { kind: 'joker'; item: Joker }
  | { kind: 'uno'; item: UnoCard };

interface ItemInspectorModalProps {
  entry: InspectableItem | null;
  onClose: () => void;
  /** Shown as the primary action, e.g. taking the card out of a booster. */
  onConfirm?: () => void;
  confirmLabel?: string;
}

/** A jolly or a Carta Sola at reading size, wherever it was picked from. */
export const ItemInspectorModal: React.FC<ItemInspectorModalProps> = ({
  entry,
  onClose,
  onConfirm,
  confirmLabel = 'Scegli',
}) => {
  const art = entry && (entry.kind === 'joker' ? getJokerArtUrl(entry.item.id) : getUnoArtUrl(entry.item.id));
  return (
    <PaperDialog
      open={entry !== null}
      onClose={onClose}
      size="sm"
      title={entry?.item.name ?? ''}
      subtitle={entry?.kind === 'joker' ? `Jolly · ${RARITY_LABEL[entry.item.rarity]}` : 'Carta Sola'}
      footer={
        <>
          <PaperButton onClick={onClose}>Chiudi</PaperButton>
          {onConfirm && <PaperButton variant="primary" onClick={onConfirm}>{confirmLabel}</PaperButton>}
        </>
      }
    >
      {entry && (
        <div className="flex gap-4 items-start">
          <div className="w-28 h-38 shrink-0 rounded-[3px] overflow-hidden border-2 border-[rgba(58,44,24,0.45)]">
            {art ? (
              <CardFaceArt src={art} alt={entry.item.name} />
            ) : (
              <PrintedFace icon={entry.item.icon} color={entry.kind === 'joker' ? entry.item.accentColor : undefined} />
            )}
          </div>
          <div>
            <p>{entry.item.description}</p>
            {entry.kind === 'joker' && <p className="ink-dim mt-2 text-[16px]">{entry.item.italianTitle}</p>}
          </div>
        </div>
      )}
    </PaperDialog>
  );
};
