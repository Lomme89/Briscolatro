import React, { useEffect } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { PlayingCard } from '../types/game';
import { PixelCard } from './PixelCard';
import { getCardPowers } from '../data/cardPowers';
import { RANK_INFO, getSuitDisplayName } from '../game/briscola';
import { PaperButton, PaperDialog } from './diegetic/PaperDialog';

interface CardInspectorModalProps {
  card: PlayingCard | null;
  onClose: () => void;
  /** Shown as the primary action, e.g. taking the card from a booster. */
  onConfirm?: () => void;
  confirmLabel?: string;
}

/**
 * A card, big, in your hands.
 *
 * Booster cards are picked at thumbnail size, where a seal is four pixels and a
 * modifier is a two-letter badge - so the card opens here first, at a size where
 * the artwork reads and every power it carries is spelled out.
 *
 * Dragging tilts it: the pointer drives rotation on both axes through springs,
 * and letting go lets it settle back. It is the one flourish on the screen, so
 * it is the one that gets the physics.
 */
export const CardInspectorModal: React.FC<CardInspectorModalProps> = ({
  card,
  onClose,
  onConfirm,
  confirmLabel = 'Scegli',
}) => {
  const panX = useMotionValue(0);
  const panY = useMotionValue(0);

  const rotateY = useSpring(useTransform(panX, [-160, 160], [-32, 32]), {
    stiffness: 180,
    damping: 16,
  });
  const rotateX = useSpring(useTransform(panY, [-160, 160], [24, -24]), {
    stiffness: 180,
    damping: 16,
  });
  // The sheen slides across as the card turns, the way light would.
  const sheenX = useTransform(rotateY, [-32, 32], ['120%', '-20%']);

  useEffect(() => {
    if (!card) {
      panX.set(0);
      panY.set(0);
    }
  }, [card, panX, panY]);

  const powers = card ? getCardPowers(card) : [];
  const info = card ? RANK_INFO[card.rank] : null;

  return (
    <PaperDialog
      open={card !== null && info !== null}
      onClose={onClose}
      size="sm"
      title={card && info ? `${info.name} di ${getSuitDisplayName(card.suit)}` : ''}
      subtitle={info ? `Vale ${info.points} punti Briscola · ${info.points * 3 + 20} Chips base` : undefined}
      footer={
        <>
          <PaperButton onClick={onClose}>Chiudi</PaperButton>
          {onConfirm && <PaperButton variant="primary" onClick={onConfirm}>{confirmLabel}</PaperButton>}
        </>
      }
    >
      {card && (
          <div className="flex flex-col items-center gap-3">
            {/* The card itself, tilting under the finger */}
            {/* The scale is a transform, so the row has to reserve the height
                itself or the card hangs out of the top of the panel. */}
            <div
              style={{ perspective: 900 }}
              className="touch-none h-[220px] sm:h-[250px] w-full flex items-center justify-center"
            >
              <motion.div
                // A pan, not a drag: the finger drives the rotation and the card
                // stays where it is. Dragging slid it around the panel instead of
                // turning it, which is not what "trascina per girarla" promises.
                onPan={(_, info) => {
                  panX.set(info.offset.x);
                  panY.set(info.offset.y);
                }}
                onPanEnd={() => {
                  panX.set(0);
                  panY.set(0);
                }}
                style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
                whileTap={{ cursor: 'grabbing' }}
                animate={{ y: [0, -6, 0] }}
                transition={{ y: { repeat: Infinity, duration: 3.6, ease: 'easeInOut' } }}
                className="cursor-grab relative scale-[1.5] origin-center"
              >
                <PixelCard card={card} size="lg" showPoints={true} />
                <motion.div
                  style={{ x: sheenX }}
                  className="absolute inset-0 rounded-lg pointer-events-none bg-gradient-to-r from-transparent via-white/25 to-transparent w-1/2"
                />
              </motion.div>
            </div>

            <div className="w-full flex flex-col gap-2">
              {powers.length === 0 ? (
                <p className="ink-dim text-center">
                  Carta liscia, nessun potenziamento. Vale per i suoi punti e per il seme.
                </p>
              ) : (
                powers.map((power) => (
                  <div key={power.label} className="paper-note">
                    <h3>{power.label}</h3>
                    <p className="mt-0.5">{power.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
      )}
    </PaperDialog>
  );
};
