import { ReactNode, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useVelocity } from 'motion/react';

interface HandCardProps {
  children: ReactNode;
  /** Si puo' prendere in mano adesso? */
  canDrag: boolean;
  still: boolean;
  /** Posto nella mano: ogni carta respira per conto suo. */
  index: number;
  onLift: () => void;
  onThrow: () => void;
}

/** Quanto in alto va portata la carta per calarla, in pixel. */
const THROW_HEIGHT = 80;

/**
 * Una carta in mano: si prende, si trascina, si cala lasciandola sul panno.
 * Mentre la muovi si piega dalla parte da cui viene, come una carta vera.
 */
export function HandCard({ children, canDrag, still, index, onLift, onThrow }: HandCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const lean = useSpring(useTransform(useVelocity(x), [-1600, 1600], [-22, 22], { clamp: true }), { stiffness: 260, damping: 18 });
  const [held, setHeld] = useState(false);
  const armed = useTransform(y, (value) => (value < -THROW_HEIGHT ? 1 : 0));
  // Il browser manda un click anche alla fine di un trascinamento.
  const dragged = useRef(false);

  return (
    <motion.div
      className="hand-card"
      data-held={held || undefined}
      drag={canDrag}
      dragSnapToOrigin
      dragMomentum={false}
      dragElastic={1}
      dragTransition={{ bounceStiffness: 420, bounceDamping: 26 }}
      style={{ x, y, rotate: still ? 0 : lean }}
      onPointerDownCapture={() => { dragged.current = false; }}
      onClickCapture={(event) => {
        if (!dragged.current) return;
        event.stopPropagation();
        dragged.current = false;
      }}
      onDragStart={() => { dragged.current = true; setHeld(true); onLift(); }}
      onDragEnd={(_, info) => {
        setHeld(false);
        if (info.offset.y < -THROW_HEIGHT || info.velocity.y < -900) onThrow();
      }}
    >
      <motion.span className="hand-card-armed" style={{ opacity: armed }} aria-hidden />
      <span className="hand-card-shadow" aria-hidden />
      <div className="hand-card-sway" style={{ animationDelay: `${index * -1.3}s` }}>{children}</div>
    </motion.div>
  );
}
