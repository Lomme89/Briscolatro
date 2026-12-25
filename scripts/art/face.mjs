import { at, el, fl, INK, ln, tone, vol } from './kit.mjs';

export const EMOTIONS = ['idle', 'happy', 'angry', 'shocked', 'thinking', 'blink'];

/**
 * One eye. `lid` 0 is wide open, 1 shut; `tilt` slants the lid the angry way.
 */
function eye(x, y, r, side, e, o) {
  const open = { idle: o.lid ?? 0.28, happy: 0.12, angry: 0.3, shocked: -0.1, thinking: 0.12, blink: 1 }[e];
  const R = e === 'shocked' ? r * 1.28 : r;
  const look = { idle: [side * -1.2, 1.6], happy: [0, 0], angry: [side * -2, 0.5], shocked: [side * 1, 0], thinking: [3, -4], blink: [0, 0] }[e];
  const skin = o.skin;
  if (e === 'blink') {
    return vol(el(x, y, R, R * 1.05), tone(skin, -0.12), { dots: 0, line: 2.2 }) + ln(`M${x - R} ${y + 2}q${R} ${R * 0.8} ${R * 2} 0`, 2.4) + (o.lashes ? ln(`M${x - R} ${y + 3}l-3 3M${x} ${y + R * 0.6}l0 4M${x + R} ${y + 3}l3 3`, 1.6) : '');
  }
  const pr = e === 'shocked' ? 1.7 : e === 'happy' ? 3.2 : 2.7;
  const id = `e${Math.random().toString(36).slice(2)}`;
  const slant = e === 'angry' ? side * -5 : e === 'thinking' ? side * 1 : side * (o.sad ?? 1.5);
  const ly = y - R * 1.15 + R * 2.2 * open;
  let s = `<clipPath id="${id}"><path d="${el(x, y, R, R * 1.08)}"/></clipPath><path d="${el(x, y, R, R * 1.08)}" fill="#f6efdc"/><g clip-path="url(#${id})">`;
  s += `<path d="${el(x + 2, y + R * 1.25, R, R)}" fill="#d9c9ac"/>`;
  if (e === 'angry' || e === 'shocked' || o.veins) s += ln(`M${x + side * R} ${y + 2}l${-side * 4} -1l${-side * 2} 2M${x + side * R * 0.8} ${y - 4}l${-side * 4} 1`, 1, '#b8322a');
  s += `<circle cx="${x + look[0]}" cy="${y + look[1]}" r="${pr + 1.7}" fill="${o.iris ?? '#6b4a26'}"/><circle cx="${x + look[0]}" cy="${y + look[1]}" r="${pr}" fill="${INK}"/><rect x="${x + look[0] - 2}" y="${y + look[1] - 2.4}" width="1.6" height="1.6" fill="#fff"/>`;
  if (open > -0.05) s += `<path d="M${x - R - 3} ${y - R - 6}H${x + R + 3}V${ly + slant * (1)}L${x - R - 3} ${ly - slant}Z" fill="${o.lidColor ?? tone(skin, -0.16)}" stroke="${INK}" stroke-width="2"/>`;
  if (e === 'happy') s += `<path d="M${x - R - 3} ${y + R + 6}H${x + R + 3}V${y + R * 0.55}Q${x} ${y + R * 0.2} ${x - R - 3} ${y + R * 0.55}Z" fill="${tone(skin, -0.1)}" stroke="${INK}" stroke-width="1.6"/>`;
  s += `</g><path d="${el(x, y, R, R * 1.08)}" fill="none" stroke="${INK}" stroke-width="2.4"/>`;
  s += ln(`M${x - R * 0.8} ${y + R * 1.35}q${R * 0.8} ${R * 0.45} ${R * 1.6} 0`, 1.3, tone(skin, -0.5));
  if (o.lashes) s += ln(`M${x + side * R * 0.7} ${y - R * 0.8}l${side * 4} -4M${x + side * R} ${y - R * 0.3}l${side * 5} -2M${x + side * R * 0.2} ${y - R}l${side * 2} -5`, 2);
  return s;
}

function brow(x, y, r, side, e, o) {
  if (o.brow === 'none') return '';
  const dy = { idle: 0, happy: -3, angry: 4, shocked: -9, thinking: side > 0 ? -7 : 1, blink: 0 }[e];
  const a = { idle: side * 4, happy: side * 8, angry: side * -24, shocked: side * 12, thinking: side * -8, blink: side * 4 }[e];
  const w = r * 1.35;
  const t = o.browW ?? 4;
  const c = o.brow ?? '#3a2618';
  return at(x, y - r * 1.35 + dy, fl(`M${-w} ${t * 0.4}Q${-w * 0.3} ${-t * 1.5} ${w} ${-t * 0.3}Q${w * 1.1} ${t * 0.6} ${w * 0.7} ${t * 0.5}Q0 ${-t * 0.2} ${-w * 0.8} ${t}Z`, c, 1.6), { r: a, sx: side, s: 1 });
}

const TEETH = '#efe3bd';
function teeth(x, y, w, h, n, gold, gap) {
  let s = `<rect x="${x - w}" y="${y}" width="${w * 2}" height="${h}" fill="${TEETH}"/>`;
  for (let i = 1; i < n; i++) s += ln(`M${x - w + (i * 2 * w) / n} ${y}v${h}`, 1.2);
  if (gold != null) s += `<rect x="${x - w + (gold * 2 * w) / n + 0.6}" y="${y}" width="${(2 * w) / n - 1.2}" height="${h}" fill="#e2a72e"/>`;
  if (gap != null) s += `<rect x="${x - w + (gap * 2 * w) / n + 0.6}" y="${y}" width="${(2 * w) / n - 1.2}" height="${h}" fill="#3a0f12"/>`;
  return s;
}

function mouth(x, y, w, e, o) {
  const lip = o.lip;
  const id = `m${Math.random().toString(36).slice(2)}`;
  const inside = (d, body, stroke = 2.4) => `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#3a0f12" ${lip ? `stroke="${lip}" stroke-width="6"` : ''}/><g clip-path="url(#${id})">${body}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${stroke}" stroke-linejoin="round"/>`;
  if (o.silent) {
    const d = { idle: `M${x - w} ${y}h${w * 2}`, blink: `M${x - w} ${y}h${w * 2}`, happy: `M${x - w} ${y}q${w * 1.3} 3 ${w * 2} -4`, angry: `M${x - w} ${y + 3}q${w} -7 ${w * 2} 0`, thinking: `M${x - w * 0.6} ${y}q${w * 0.7} -3 ${w * 1.5} 1`, shocked: el(x, y + 2, 3.4, 4.4) }[e];
    return e === 'shocked' ? fl(d, '#3a0f12') : ln(d, 2.8);
  }
  if (e === 'happy') return inside(`M${x - w * 1.25} ${y - 4}Q${x} ${y + 3} ${x + w * 1.25} ${y - 5}Q${x + w} ${y + 13} ${x} ${y + 14}Q${x - w} ${y + 13} ${x - w * 1.25} ${y - 4}Z`, teeth(x, y - 5, w * 1.3, 9.5, 7, o.gold, o.gap) + `<path d="${el(x + 2, y + 15, w * 0.6, 6)}" fill="#c8463e"/>`);
  if (e === 'angry') return inside(`M${x - w * 1.05} ${y + 6}Q${x - w * 0.7} ${y - 6} ${x} ${y - 4}Q${x + w * 0.8} ${y - 7} ${x + w * 1.05} ${y + 6}Q${x} ${y + 10} ${x - w * 1.05} ${y + 6}Z`, teeth(x, y - 8, w * 1.1, 9, 7, o.gold, o.gap) + teeth(x, y + 1.6, w * 1.1, 9, 6));
  if (e === 'shocked') return inside(`M${x - w * 0.7} ${y - 3}Q${x} ${y - 9} ${x + w * 0.7} ${y - 3}Q${x + w * 0.85} ${y + 17} ${x} ${y + 18}Q${x - w * 0.85} ${y + 17} ${x - w * 0.7} ${y - 3}Z`, teeth(x, y - 8, w * 0.8, 6.5, 5, o.gold, o.gap) + `<path d="${el(x, y + 16, w * 0.5, 7)}" fill="#c8463e"/>`);
  if (e === 'thinking') return (lip ? ln(`M${x - w * 0.5} ${y + 2}q${w * 0.6} -5 ${w * 1.2} -1`, 6, lip) : '') + ln(`M${x - w * 0.6} ${y + 2}q${w * 0.6} -5 ${w * 1.4} -1l2 -3`, 2.6);
  // Idle is a smirk, never a blank line: they think they are winning.
  return (lip ? ln(`M${x - w * 0.75} ${y}Q${x} ${y + 6} ${x + w * 0.8} ${y - 2}`, 7, INK) + ln(`M${x - w * 0.75} ${y}Q${x} ${y + 6} ${x + w * 0.8} ${y - 2}`, 4.6, lip) : '') + ln(`M${x - w * 0.9} ${y - 1}Q${x} ${y + 6} ${x + w} ${y - 3}l2 -3`, 2.6);
}

const NOSES = {
  ball: (x, y, s, c) => vol(`M${x - 5 * s} ${y - 14 * s}Q${x - 6 * s} ${y - 4 * s} ${x - 11 * s} ${y}Q${x - 12 * s} ${y + 9 * s} ${x} ${y + 9 * s}Q${x + 12 * s} ${y + 9 * s} ${x + 11 * s} ${y}Q${x + 6 * s} ${y - 5 * s} ${x + 4 * s} ${y - 14 * s}`, c, { dots: 34, box: [x - 12 * s, y - 10, x + 12 * s, y + 9 * s], line: 0 }) + ln(`M${x - 6 * s} ${y - 9 * s}Q${x - 6 * s} ${y - 4 * s} ${x - 11 * s} ${y}Q${x - 12 * s} ${y + 9 * s} ${x} ${y + 9 * s}Q${x + 12 * s} ${y + 9 * s} ${x + 11 * s} ${y}Q${x + 8 * s} ${y - 4 * s} ${x + 6 * s} ${y - 5 * s}`, 2.4) + `<path d="${el(x - 4 * s, y + 1, 2 * s, 1.6 * s)}" fill="${tone(c, 0.5)}"/>`,
  long: (x, y, s, c) => vol(`M${x - 4 * s} ${y - 20 * s}Q${x - 5 * s} ${y - 4 * s} ${x - 7 * s} ${y + 2 * s}Q${x - 4 * s} ${y + 11 * s} ${x + 2 * s} ${y + 10 * s}Q${x + 8 * s} ${y + 8 * s} ${x + 6 * s} ${y}L${x + 4 * s} ${y - 20 * s}`, c, { dots: 16, box: [x - 8, y - 20, x + 8, y + 10], line: 0 }) + ln(`M${x - 4 * s} ${y - 14 * s}Q${x - 5 * s} ${y - 4 * s} ${x - 7 * s} ${y + 2 * s}Q${x - 4 * s} ${y + 11 * s} ${x + 2 * s} ${y + 10 * s}Q${x + 8 * s} ${y + 8 * s} ${x + 6 * s} ${y}`, 2.4),
  small: (x, y, s, c) => vol(el(x, y, 6 * s, 5 * s), c, { dots: 6, box: [x - 6, y - 5, x + 6, y + 5], line: 2 }),
};

/** Everything on the front of a head, in the order it stacks. */
export function features(x, y, e, o) {
  const gap = o.gapX ?? 15;
  const r = o.eyeR ?? 10;
  const eyY = y + (o.eyeY ?? -8);
  const r2 = r * (o.odd ?? 0.84);
  let s = '';
  if (o.cheeks) s += `<path d="${el(x - gap - 8, y + 9, 7, 5)}" fill="${o.cheeks}" opacity=".55"/><path d="${el(x + gap + 8, y + 9, 7, 5)}" fill="${o.cheeks}" opacity=".55"/>`;
  if (o.wrinkles) s += ln(`M${x - 12} ${y - 32}q12 -4 24 0M${x - 9} ${y - 37}q9 -3 18 0M${x - gap - r - 3} ${eyY + 6}l-4 3M${x + gap + r2 + 3} ${eyY + 6}l4 3M${x - 15} ${y + 11}q-6 7 -3 14M${x + 15} ${y + 11}q6 7 3 14`, 1.4, tone(o.skin, -0.45));
  if (o.under) s += o.under(x, y, e);
  if (!o.hideMouth) s += mouth(x + (o.mouthX ?? 0), y + (o.mouthY ?? 22), o.mouthW ?? 13, e, o);
  if (o.covered && e !== 'shocked') s += o.covered(x, eyY, e);
  else {
    s += eye(x - gap, eyY, r, -1, e, o) + eye(x + gap, eyY - 1, r2, 1, e, o);
  }
  s += brow(x - gap, eyY, r, -1, e, o) + brow(x + gap, eyY, r2, 1, e, o);
  if (o.mid) s += o.mid(x, y, e);
  s += NOSES[o.nose ?? 'ball'](x, y + (o.noseY ?? 5), o.noseS ?? 1, o.noseC ?? tone(o.skin, -0.05));
  if (o.over) s += o.over(x, y, e);
  if (e === 'shocked') {
    const drop = (dx, dy, a) => at(x + dx, y + dy, fl('M0 -6Q5 2 0 5Q-5 2 0 -6Z', '#d8ecf0', 1.6), { r: a });
    s += drop(-(o.sweat ?? 46), -24, -40) + drop(o.sweat ?? 46, -30, 40) + drop((o.sweat ?? 46) + 7, -10, 65);
  }
  if (e === 'angry') s += ln(`M${x + 24} ${y - 38}l5 4l-1 -7M${x + 33} ${y - 33}l-5 1l6 3`, 2, '#a3271f');
  return s;
}
