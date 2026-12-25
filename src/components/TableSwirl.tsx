import { useEffect, useRef } from 'react';

type Rgb = [number, number, number];

/** Fondo, macchia, riflesso: i tre colori che girano sotto il tavolo di ogni locale. */
const PALETTES: Record<string, [Rgb, Rgb, Rgb]> = {
  theme_rustic_bar: [[38, 17, 14], [104, 30, 34], [158, 74, 38]],
  theme_bocciodromo: [[24, 28, 12], [74, 84, 28], [156, 122, 44]],
  theme_variety_theatre: [[26, 12, 38], [92, 32, 104], [176, 62, 92]],
  theme_clandestine_den: [[16, 14, 20], [66, 24, 34], [112, 54, 50]],
  theme_swords_armory: [[10, 20, 34], [28, 70, 102], [84, 134, 142]],
  theme_oak_tavern: [[32, 18, 8], [106, 58, 20], [178, 116, 42]],
  theme_pawn_shop: [[8, 26, 28], [20, 82, 80], [150, 122, 50]],
  theme_royal_casino: [[38, 8, 16], [126, 20, 36], [186, 134, 50]],
  bottega: [[14, 28, 24], [34, 88, 66], [172, 118, 46]],
};
const BOSS: [Rgb, Rgb, Rgb] = [[22, 6, 10], [118, 18, 26], [190, 72, 30]];

const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }';

// Vino che gira nel bicchiere: un vortice piegato su se stesso cinque volte,
// tagliato in bande nette perche' resti pixel art e non una sfumatura.
const FRAGMENT = `
precision mediump float;
uniform vec2 size;
uniform float time;
uniform vec3 deep;
uniform vec3 mid;
uniform vec3 glint;
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * size) / length(size);
  float r = length(p);
  float a = atan(p.y, p.x) + 1.5 * r - time * 0.05;
  p = vec2(cos(a), sin(a)) * r * 13.0;
  vec2 q = vec2(p.x + p.y);
  for (int i = 0; i < 5; i++) {
    q += sin(max(p.x, p.y)) + p;
    p += 0.5 * vec2(cos(5.1 + 0.35 * q.y + time * 0.13), sin(q.x - time * 0.11));
    p -= cos(p.x + p.y) - sin(p.x * 0.7 - p.y);
  }
  float v = clamp(length(p) * 0.075, 0.0, 1.0);
  float wine = floor(smoothstep(0.95, 0.15, v) * 6.0) / 6.0;
  float light = floor(smoothstep(0.34, 0.06, v) * 4.0) / 4.0;
  vec3 color = mix(mix(deep, mid, wine), glint, light * 0.62);
  gl_FragColor = vec4(color, 1.0);
}`;

/** Un pixel del fondo vale tanti pixel dello schermo: si vede la grana e costa poco. */
const PIXEL = 5;
const FRAME_MS = 1000 / 24;

function start(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = { size: uniform('size'), time: uniform('time'), colors: [uniform('deep'), uniform('mid'), uniform('glint')] };
  return (seconds: number, colors: number[][]) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(at.size, canvas.width, canvas.height);
    gl.uniform1f(at.time, seconds);
    at.colors.forEach((slot, i) => gl.uniform3f(slot, colors[i][0] / 255, colors[i][1] / 255, colors[i][2] / 255));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

interface TableSwirlProps {
  place: string;
  boss: boolean;
  /** Quanto forte ha appena colpito l'ultima presa, 0-3: il vortice accelera. */
  hit: number;
  still: boolean;
}

/** Il fondo vivo dietro a tutto. Senza WebGL resta il legno del tavolo. */
export function TableSwirl({ place, boss, hit, still }: TableSwirlProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wanted = useRef({ colors: PALETTES.theme_rustic_bar, hit: 0 });
  wanted.current = { colors: boss ? BOSS : PALETTES[place] ?? PALETTES.theme_rustic_bar, hit };

  useEffect(() => {
    const canvas = canvasRef.current;
    const draw = canvas && start(canvas);
    if (!canvas || !draw) return;
    const colors = wanted.current.colors.map((color) => [...color]);
    let seconds = 40;
    let speed = 1;
    let last = 0;
    let frame = 0;

    const resize = () => {
      canvas.width = Math.ceil(window.innerWidth / PIXEL);
      canvas.height = Math.ceil(window.innerHeight / PIXEL);
      draw(seconds, colors);
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < FRAME_MS) return;
      const step = Math.min(0.1, (now - last) / 1000);
      last = now;
      speed += (1 + wanted.current.hit * 5 - speed) * 0.12;
      if (!still) seconds += step * speed;
      let moving = !still;
      colors.forEach((color, i) => color.forEach((value, c) => {
        const gap = wanted.current.colors[i][c] - value;
        if (Math.abs(gap) > 0.3) { color[c] += gap * 0.07; moving = true; }
      }));
      if (moving) draw(seconds, colors);
    };
    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [still]);

  return <canvas ref={canvasRef} className="table-swirl pixelated" aria-hidden />;
}
