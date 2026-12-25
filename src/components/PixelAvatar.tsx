import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export type OpponentEmotion = 'idle' | 'happy' | 'angry' | 'shocked' | 'thinking';

/** Frames of every portrait strip, left to right. Drawn by scripts/art. */
const FRAMES = ['idle', 'happy', 'angry', 'shocked', 'thinking', 'blink'] as const;

const STRIPS = import.meta.glob<string>('../assets/portraits/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});

function stripUrl(characterId: string): string {
  const id = characterId.toLowerCase();
  return STRIPS[`../assets/portraits/${id}.png`] ?? STRIPS['../assets/portraits/gennaro.png'];
}

interface PixelAvatarProps {
  characterId?: string;
  emotion?: OpponentEmotion;
  /** Side of the square, in CSS pixels. The art is 144. */
  size?: number;
  className?: string;
}

/** Whoever is sitting there: a bust with five moods, who also blinks. */
export const PixelAvatar: React.FC<PixelAvatarProps> = ({
  characterId = 'gennaro',
  emotion = 'idle',
  size = 144,
  className = '',
}) => {
  const reduceMotion = useReducedMotion();
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (reduceMotion) return;
    let timer = 0;
    const wait = () => {
      timer = window.setTimeout(() => {
        setBlinking(true);
        timer = window.setTimeout(() => {
          setBlinking(false);
          wait();
        }, 130);
      }, 1800 + Math.random() * 3600);
    };
    wait();
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  const canBlink = emotion === 'idle' || emotion === 'thinking';
  const frame = FRAMES.indexOf(blinking && canBlink ? 'blink' : emotion);

  return (
    <div
      aria-hidden
      className={`pixelated shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        backgroundImage: `url(${stripUrl(characterId)})`,
        backgroundSize: `${FRAMES.length * 100}% 100%`,
        backgroundPosition: `${(frame / (FRAMES.length - 1)) * 100}% 0`,
      }}
    />
  );
};
