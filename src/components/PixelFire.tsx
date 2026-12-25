import { useEffect, useRef } from 'react';

const WIDTH = 72;
const HEIGHT = 26;
const RAMP = ['#0000', '#5c1512', '#8f2016', '#c23a18', '#e2661f', '#f09a33', '#f6c659', '#fdeeb0'];

/** Le fiamme sopra il conto, quando una presa basta a chiudere la manche. */
export function PixelFire() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const heat = new Uint8Array(WIDTH * HEIGHT).fill(0);
    heat.fill(RAMP.length * 3 - 1, WIDTH * (HEIGHT - 1));
    const burn = () => {
      for (let x = 0; x < WIDTH; x++) {
        for (let y = 1; y < HEIGHT; y++) {
          const drift = Math.floor(Math.random() * 3) - 1;
          const to = (y - 1) * WIDTH + Math.max(0, Math.min(WIDTH - 1, x + drift));
          heat[to] = Math.max(0, heat[y * WIDTH + x] - Math.floor(Math.random() * 3));
        }
      }
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      heat.forEach((value, i) => {
        if (value < 3) return;
        ctx.fillStyle = RAMP[Math.floor(value / 3)];
        ctx.fillRect(i % WIDTH, Math.floor(i / WIDTH), 1, 1);
      });
    };
    for (let i = 0; i < 6; i++) burn();
    const timer = window.setInterval(burn, 50);
    return () => window.clearInterval(timer);
  }, []);
  return <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className="pixel-fire pixelated" aria-hidden />;
}
