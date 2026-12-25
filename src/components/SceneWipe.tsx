import { CSSProperties } from 'react';
import cardBackUrl from '../assets/cards/dorso.png';

const COLUMNS = 8;
const ROWS = 5;

/**
 * Il cambio di scena: il tavolo si copre di carte, e le carte volano via.
 * Va montato con una `key` nuova a ogni scena; non prende mai i tocchi.
 */
export function SceneWipe() {
  return (
    <div className="scene-wipe" aria-hidden>
      {Array.from({ length: COLUMNS * ROWS }, (_, i) => {
        const column = i % COLUMNS;
        const row = Math.floor(i / COLUMNS);
        return (
          <span
            key={i}
            style={{
              backgroundImage: `url(${cardBackUrl})`,
              '--wait': `${(column + (ROWS - 1 - row)) * 26}ms`,
              '--lean': `${((i * 37) % 24) - 12}deg`,
            } as CSSProperties}
          />
        );
      })}
    </div>
  );
}
