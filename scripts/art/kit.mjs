/**
 * The drawing kit behind every generated sprite.
 *
 * Shapes are written as SVG, thick black line and all, then crushed down to the
 * pixel grid with a small palette. The look to match is the painted jolly set:
 * bulging eyes, wobbly outlines, stippled shadows.
 */
import sharp from 'sharp';

export const INK = '#17100c';

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** Towards a warm dark (negative) or a warm light (positive). */
export function tone(color, amount) {
  const to = amount < 0 ? [38, 14, 22] : [255, 240, 205];
  const k = Math.abs(amount);
  return `#${hex(color)
    .map((v, i) => Math.round(v + (to[i] - v) * k).toString(16).padStart(2, '0'))
    .join('')}`;
}

let uid = 0;
/** A solid thing: base, shadow away from the lamp, light towards it, stipple, line. */
export function vol(d, color, opt = {}) {
  const { line = 2.6, sx = -5, sy = -5, shade = 0.34, light = 0.22, dots = 26, box = [0, 0, 160, 160], extra = '', seed = 1, hatch = false } = opt;
  const id = `c${uid++}`;
  const r = rng(seed * 7919 + d.length);
  const dark = tone(color, -shade);
  let speck = '';
  for (let i = 0; i < dots; i++) {
    const x = box[0] + (box[2] - box[0]) * Math.sqrt(r());
    const y = box[1] + (box[3] - box[1]) * r();
    speck += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="1.3" height="1.3" fill="${r() > 0.25 ? tone(color, -shade * 1.35) : tone(color, light)}"/>`;
  }
  let lines = '';
  if (hatch) for (let y = box[1]; y < box[3]; y += 5) lines += `<path d="M${box[2]} ${y}l-${14 + r() * 10} 4" stroke="${tone(color, -shade * 1.3)}" stroke-width="1" fill="none"/>`;
  return `<g><clipPath id="${id}"><path d="${d}"/></clipPath>
<g clip-path="url(#${id})"><path d="${d}" fill="${dark}"/><path d="${d}" fill="${color}" transform="translate(${sx} ${sy})"/>
<path d="${d}" fill="none" stroke="${tone(color, light)}" stroke-width="3" transform="translate(${-sx * 0.55} ${-sy * 0.55})" stroke-dasharray="26 400"/>${speck}${lines}${extra}</g>
${line ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"/>` : ''}</g>`;
}

export const ln = (d, w = 1.8, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const fl = (d, c, w = 2.2) => `<path d="${d}" fill="${c}" ${w ? `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"` : ''}/>`;
export const el = (x, y, rx, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
export const at = (x, y, body, { s = 1, sx = s, r = 0 } = {}) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${sx} ${s})">${body}</g>`;

/** SVG down to the grid: hard edges, few colours. */
export async function pixelate(body, w, h, { vw = w, vh = h, colors = 40, background = null } = {}) {
  const k = 4;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * k}" height="${h * k}" viewBox="0 0 ${vw} ${vh}">${background ? `<rect width="${vw}" height="${vh}" fill="${background}"/>` : ''}${body}</svg>`;
  const { data } = await sharp(Buffer.from(svg)).resize(w, h, { kernel: 'cubic' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    data[i + 3] = data[i + 3] > 120 ? 255 : 0;
    if (!data[i + 3]) data[i] = data[i + 1] = data[i + 2] = 0;
  }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } }).png({ palette: true, colours: colors, dither: 0, effort: 10 }).toBuffer();
}
