import fs from 'fs/promises';
import sharp from 'sharp';
import { EMOTIONS, features } from './face.mjs';
import { at, el, fl, INK, ln, pixelate, tone, vol } from './kit.mjs';

const W = 160;
const S = 144;

export const head = (x, y, w, h, skin, jaw = 0.8, seed = 3) =>
  vol(`M${x} ${y - h}C${x + w * 0.75} ${y - h} ${x + w} ${y - h * 0.55} ${x + w} ${y - h * 0.1}C${x + w} ${y + h * 0.35} ${x + w * jaw} ${y + h * 0.75} ${x + w * 0.35} ${y + h}Q${x} ${y + h * 1.12} ${x - w * 0.35} ${y + h}C${x - w * jaw} ${y + h * 0.75} ${x - w} ${y + h * 0.35} ${x - w} ${y - h * 0.1}C${x - w} ${y - h * 0.55} ${x - w * 0.75} ${y - h} ${x} ${y - h}Z`, skin, { dots: 70, box: [x - w * 0.6, y - h * 0.7, x + w, y + h], seed });
export const ears = (x, y, w, skin, s = 1) =>
  [-1, 1].map((k) => vol(el(x + k * (w + 3 * s), y, 7 * s, 10 * s), skin, { dots: 5, box: [x + k * w - 6, y - 10, x + k * w + 8, y + 10] }) + ln(`M${x + k * (w + 4 * s)} ${y - 4}q${k * 4} 4 ${-k * 1} 8`, 1.6)).join('');
export const torso = (color, { w = 58, top = 112, neck = 17, seed = 5, extra = '', dots = 60, slope = 16 } = {}) =>
  vol(`M${80 - neck} ${top}Q${80 - w * 0.75} ${top + slope * 0.4} ${80 - w} ${top + slope}Q${80 - w - 10} ${top + 30} ${80 - w - 12} 172H${80 + w + 12}Q${80 + w + 10} ${top + 30} ${80 + w} ${top + slope}Q${80 + w * 0.75} ${top + slope * 0.4} ${80 + neck} ${top}Z`, color, { dots, seed, box: [30, top, 80 + w + 12, 162], extra, hatch: true });
export const neck = (skin, w = 13, y = 98) => vol(`M${80 - w} ${y}V122Q80 130 ${80 + w} 122V${y}Z`, tone(skin, -0.14), { dots: 10, box: [70, y, 95, 122] });
/** A closed fist resting on the edge of the table. */
export const fist = (x, y, skin, k = 1) =>
  vol(`M${x - 12 * k} ${y + 12}Q${x - 15 * k} ${y - 6} ${x - 3 * k} ${y - 9}Q${x + 11 * k} ${y - 10} ${x + 13 * k} ${y}Q${x + 14 * k} ${y + 12} ${x + 8 * k} ${y + 14}Z`, skin, { dots: 14, box: [x - 12, y - 8, x + 13, y + 14] }) + ln(`M${x - 5 * k} ${y + 12}v-9M${x + 2 * k} ${y + 13}v-10M${x + 8 * k} ${y + 12}v-8`, 1.7);
export const stripes = (color, step = 9, w = 4) => { let s = ''; for (let x = 0; x < 160; x += step) s += `<rect x="${x}" y="100" width="${w}" height="62" fill="${color}"/>`; return s; };
export const button = (x, y, c = '#d9b45a') => fl(el(x, y, 2.4), c, 1.4);
export const shirt = (c = '#efe6cf') => fl('M66 112L80 134L94 112L104 162H56Z', c, 2.2);
export const lapels = (c) => vol('M64 110L46 128L58 134L54 142L76 162H40L36 120Z', c, { dots: 10, box: [40, 110, 76, 162] }) + vol('M96 110L114 128L102 134L106 142L84 162H120L124 120Z', c, { dots: 10, box: [84, 110, 124, 162] });
export const cards = (x, y, r, n = 3) => { let s = ''; for (let i = 0; i < n; i++) s += at(0, 0, fl('M-7 -22H7V0H-7Z', '#f3ead2', 1.8) + fl(el(0, -12, 3), ['#a3271f', '#1d6b4a', '#c98f22'][i % 3], 1), { r: (i - (n - 1) / 2) * 20 }); return at(x, y, s, { r }); };

export const CAST = {
  gennaro(e) {
    const skin = '#e0a070';
    return neck(skin) + torso('#e9dcc0', { extra: stripes('#4f6f8f') }) + vol('M62 110L36 124L32 172H74L72 134Z', '#6b3f27', { box: [34, 112, 74, 162] }) + vol('M98 110L124 124L128 172H86L88 134Z', '#6b3f27', { box: [86, 112, 128, 162] }) + button(80, 144) + button(80, 156)
      + ears(80, 74, 35, skin) + head(80, 74, 35, 40, skin, 0.9)
      + features(80, 72, e, {
        skin, nose: 'ball', noseS: 1.25, noseC: '#d8795c', noseY: 6, mouthY: 27, eyeR: 10, lid: 0.42, veins: true, gap: 4, brow: '#4a3324', browW: 5.5, cheeks: '#c9543f',
        under: (x, y) => `<path d="M${x - 33} ${y + 10}Q${x - 26} ${y + 40} ${x} ${y + 43}Q${x + 26} ${y + 40} ${x + 33} ${y + 10}Q${x + 18} ${y + 14} ${x} ${y + 14}Q${x - 18} ${y + 14} ${x - 33} ${y + 10}Z" fill="#8a6a55" opacity=".55"/>`,
        over: (x, y) => (e === 'shocked' ? '' : ln(`M${x + 13} ${y + 27}l15 -5`, 2.4, '#e8cf94')),
      })
      + vol('M38 56Q34 26 78 24Q124 22 122 52Q126 60 112 58Q80 48 46 60Q36 62 38 56Z', '#59636b', { dots: 60, box: [38, 24, 124, 60], hatch: true }) + vol('M36 60Q32 52 60 50Q96 46 104 56Q82 66 44 66Q38 66 36 60Z', '#474f56', { dots: 14, box: [36, 50, 104, 66] }) + button(80, 25, '#59636b');
  },
  assunta(e) {
    const skin = '#ecc0a0';
    const hair = '#c9c6c2';
    return vol(el(80, 24, 17, 15), hair, { dots: 20, box: [64, 10, 98, 38] }) + ln('M66 14L98 34M94 12L68 36', 2.4, '#8a5c34')
      + neck(skin, 11) + torso('#5a3f63', { w: 52, slope: 20 }) + vol('M62 106Q34 116 26 172H70Q58 140 80 128Q102 140 90 172H134Q126 116 98 106Q92 122 80 124Q68 122 62 106Z', '#a8486a', { dots: 90, box: [26, 108, 134, 162], hatch: true }) + [0, 1, 2, 3, 4, 5, 6].map((i) => fl(el(65 + i * 5, 113 + Math.sin((i / 6) * Math.PI) * 9, 3), '#f5efe2', 1.4)).join('')
      + vol('M42 78Q34 34 80 32Q126 34 118 78Q112 60 104 54Q80 60 56 54Q48 62 42 78Z', hair, { dots: 40, box: [40, 32, 120, 78] })
      + ears(80, 78, 32, skin, 0.9) + head(80, 74, 33, 36, skin, 0.82) + vol('M46 66Q46 40 80 38Q114 40 114 66Q102 48 80 50Q58 48 46 66Z', hair, { dots: 30, box: [46, 38, 114, 66] })
      + features(80, 74, e, {
        skin, nose: 'ball', noseS: 0.85, mouthY: 22, mouthW: 11, eyeR: 9.5, odd: 1, gapX: 16, wrinkles: true, brow: '#a9a5a0', browW: 4, cheeks: '#d8705f', gap: 2, lip: '#b0413c', sad: 2.5,
        mid: (x, y) => { const d = e === 'shocked' ? 13 : e === 'thinking' ? -2 : 0; return at(0, d, `<path d="${el(x - 16, y - 8, 14)}" fill="#cfe6ea" opacity=".22"/><path d="${el(x + 16, y - 8, 14)}" fill="#cfe6ea" opacity=".22"/>` + ln(`${el(x - 16, y - 8, 14)}${el(x + 16, y - 8, 14)}M${x - 3} ${y - 8}q3 -3 6 0M${x - 30} ${y - 10}l-6 -2M${x + 30} ${y - 10}l6 -2`, 2.6, '#8a5a1e')); },
      }) + ln('M30 160L58 134', 3.4, '#d8d3c8') + ln('M66 160L40 132', 3.4, '#d8d3c8') + fl(el(59, 133, 3), '#a3271f', 1.4) + fl(el(39, 131, 3), '#a3271f', 1.4);
  },
  mimi(e) {
    const skin = '#f0c2a2';
    const hair = '#8e2323';
    const feather = (x, y, r, c) => at(x, y, vol('M0 0Q-13 -20 -4 -42Q8 -50 10 -34Q12 -14 0 0Z', c, { dots: 16, box: [-10, -46, 12, 0] }) + ln('M0 0Q-2 -20 3 -38', 1.6, tone(c, -0.5)), { r });
    let boa = '';
    for (let i = 0; i < 15; i++) { const t = i / 14; boa += vol(el(28 + t * 104, 124 + Math.sin(t * Math.PI) * 18 + (i % 2) * 4, 11, 10), i % 2 ? '#c03f78' : '#d95a90', { dots: 8, box: [20 + t * 104, 110, 42 + t * 104, 156], seed: i + 2 }); }
    return feather(64, 34, -34, '#2f8f86') + feather(96, 34, 34, '#2f8f86') + feather(72, 30, -14, '#e0a83a') + feather(88, 30, 14, '#e0a83a') + feather(80, 30, 0, '#d95a90')
      + vol('M38 96Q26 40 80 30Q134 40 122 96Q118 108 106 104L54 104Q42 108 38 96Z', hair, { dots: 60, box: [36, 30, 126, 104], hatch: true })
      + neck(skin, 11) + torso('#3b1d4d', { w: 48, slope: 14 }) + boa + head(80, 74, 31, 37, skin, 0.72)
      + vol('M46 78Q42 36 80 36Q118 36 114 78Q110 58 98 52Q74 64 54 56Q48 64 46 78Z', hair, { dots: 30, box: [46, 36, 114, 78] })
      + vol('M48 46Q80 26 112 46L110 53Q80 36 50 53Z', '#e0a83a', { dots: 12, box: [48, 34, 112, 53] }) + fl('M80 30l5 7l-5 7l-5 -7Z', '#c5303a', 1.8)
      + features(80, 76, e, { skin, nose: 'small', noseS: 0.9, noseY: 5, mouthY: 21, mouthW: 11, eyeR: 10.5, odd: 0.95, lashes: true, lidColor: '#3a8f88', brow: '#5a1717', browW: 3, lip: '#c5243a', cheeks: '#e0637a', iris: '#2f7f5f', lid: 0.32, over: (x, y) => `<circle cx="${x + 16}" cy="${y + 15}" r="1.7" fill="${INK}"/>` })
      + fl(el(47, 92, 4), '#e0a83a', 1.6) + fl(el(113, 92, 4), '#e0a83a', 1.6);
  },
  o_muto(e) {
    const skin = '#b98f74';
    return neck(skin, 12) + torso('#2b2d36', { w: 56, slope: 10, top: 108 }) + shirt('#7d1f1f')
      + head(80, 78, 29, 40, skin, 0.7) + ears(80, 80, 28, skin, 0.8) + head(80, 78, 29, 40, skin, 0.7)
      + features(80, 78, e, {
        skin, nose: 'long', noseS: 0.95, noseY: 4, silent: true, mouthY: 25, mouthW: 9, eyeR: 8.5, gapX: 13, lid: 0.55, brow: '#1b1512', browW: 5, iris: '#5b7f8a', sweat: 40,
        under: (x, y) => `<path d="M${x - 29} ${y - 40}H${x + 29}V${y - 14}Q${x} ${y - 4} ${x - 29} ${y - 14}Z" fill="#5c4238"/>` + ln(`M${x + 8} ${y + 8}l13 22M${x + 9} ${y + 17}l7 -4M${x + 14} ${y + 25}l7 -4`, 1.7, '#7a3a34'),
      })
      + vol('M54 100L40 92Q30 104 26 172H64Q50 132 54 100Z', '#1f2129', { dots: 30, box: [26, 92, 66, 162] }) + vol('M106 100L120 92Q130 104 134 172H96Q110 132 106 100Z', '#1f2129', { dots: 30, box: [96, 92, 134, 162] })
      + at(80, e === 'shocked' ? 40 : 52, vol('M-32 0Q-34 -38 -10 -38Q0 -32 10 -38Q34 -38 32 0Z', '#25262e', { dots: 40, box: [-32, -38, 32, 0], hatch: true }) + vol('M-33 -10H33V0H-33Z', '#7d1f1f', { dots: 6, box: [-33, -10, 33, 0] }) + vol('M-54 4Q0 -12 54 4Q50 14 0 6Q-50 14 -54 4Z', '#1d1e25', { dots: 24, box: [-54, -4, 54, 12] }));
  },
  salvatore(e) {
    const skin = '#f0bd94';
    const hair = '#d9a13c';
    const up = e === 'shocked' ? -7 : 0;
    return neck(skin, 12) + torso('#ece6d6', { w: 50, dots: 40 }) + ln('M80 116V162', 2.4) + [128, 140, 152].map((y) => button(87, y)).join('') + vol('M64 104Q80 118 96 104L100 118Q80 130 60 118Z', '#2f5590', { box: [60, 104, 100, 128] })
      + [-1, 1].map((k) => at(80 + k * 50, 126, vol('M-15 0Q0 -12 15 0L13 7H-13Z', '#d9a53a', { dots: 8, box: [-15, -8, 15, 7] }) + ln('M-11 8v6M-5 8v7M1 8v7M7 8v7M12 8v6', 2.6, '#d9a53a'))).join('')
      + ears(80, 78, 30, skin, 0.9) + head(80, 76, 31, 36, skin, 0.72)
      + features(80, 78, e, { skin, nose: 'small', noseS: 1.05, noseY: 5, mouthY: 21, mouthW: 12, eyeR: 11, odd: 0.92, lid: 0.2, brow: '#a86f1f', browW: 5, iris: '#3f78a8', cheeks: '#e08a6a', over: (x, y) => at(x - 23, y + 14, fl('M-8 -3H8V3H-8Z', '#e8cfa6', 1.6) + `<rect x="-2" y="-2" width="4" height="4" fill="#c9a877"/>`, { r: -20 }) })
      + at(0, up, vol('M46 66Q38 44 54 40Q50 18 84 16Q118 8 124 34Q128 46 112 44Q116 56 114 66Q106 52 94 50Q70 58 58 48Q50 54 46 66Z', hair, { dots: 50, box: [44, 14, 124, 66], hatch: true }) + ln('M60 40Q74 28 100 30M66 32Q84 20 112 26', 1.8, '#8f5f1a'))
      + at(26, 162, vol('M-3 -62H3V-8H-3Z', '#d6dbe0', { dots: 0 }) + fl('M0 -76L4 -60H-4Z', '#d6dbe0') + vol('M-13 -10Q0 -20 13 -10L11 -4H-11Z', '#d9a53a', { dots: 4, box: [-13, -14, 13, -4] }) + fl('M-3 -4H3V10H-3Z', '#7a2a22'), { r: -10 }) + fist(33, 152, '#ece6d6', 1);
  },
  rocco(e) {
    const skin = '#d99468';
    const beard = '#a8431f';
    let plaid = stripes('#2a1a18', 18, 7); for (let y = 108; y < 162; y += 16) plaid += `<rect x="0" y="${y}" width="160" height="6" fill="#2a1a18" opacity=".65"/>`;
    return at(128, 150, vol('M-4 -110H4V20H-4Z', '#9a6a3a', { dots: 20, box: [-4, -110, 4, 20] }) + vol('M-6 -112Q-34 -116 -36 -86Q-22 -94 -6 -90Z', '#a9b0b5', { dots: 14, box: [-36, -112, -6, -88] }) + vol('M-6 -114H9V-88H-6Z', '#6d747a', { dots: 4, box: [-6, -114, 9, -88] }), { r: 12 })
      + neck(skin, 20) + torso('#b3352a', { w: 66, extra: plaid, top: 108, slope: 12 })
      + ears(80, 70, 37, skin) + head(80, 70, 37, 38, skin, 0.95)
      + vol('M42 66Q40 124 62 138Q70 150 80 142Q90 152 100 138Q122 122 118 66Q110 86 98 82Q80 74 62 82Q50 86 42 66Z', beard, { dots: 120, box: [42, 68, 118, 146], hatch: true }) + ln('M56 100q4 14 10 22M70 116q2 12 6 20M104 100q-4 14 -10 22M90 116q-2 12 -6 20', 1.8, tone(beard, -0.5))
      + features(80, 70, e, { skin, nose: 'ball', noseS: 1.15, noseC: '#cf7a55', noseY: 5, mouthY: 31, mouthW: 13, eyeR: 9.5, brow: beard, browW: 7, lid: 0.3, gap: 3, mid: (x, y) => vol(`M${x} ${y + 14}Q${x - 14} ${y + 8} ${x - 28} ${y + 20}Q${x - 14} ${y + 28} ${x} ${y + 20}Q${x + 14} ${y + 28} ${x + 28} ${y + 20}Q${x + 14} ${y + 8} ${x} ${y + 14}Z`, tone(beard, 0.08), { dots: 20, box: [x - 28, y + 10, x + 28, y + 26] }) })
      + vol('M42 50Q38 14 80 14Q122 14 118 50Z', '#2f5d46', { dots: 50, box: [42, 14, 118, 50], hatch: true }) + vol('M39 44H121V57H39Z', '#24483a', { dots: 14, box: [39, 44, 121, 57] }) + ln('M50 45v11M61 45v11M72 45v11M83 45v11M94 45v11M105 45v11', 1.6) + vol(el(80, 12, 8, 7), '#d8c49a', { dots: 8, box: [72, 5, 88, 19] }) + fist(38, 150, skin, 1.35);
  },
  esposito(e) {
    const skin = '#dfb493';
    return neck(skin, 9) + torso('#ddd4be', { w: 44, extra: stripes('#a9b4b0', 10, 2) }) + vol('M66 112L50 122L52 172H74L73 136Z', '#4a4238', { box: [50, 112, 76, 162] }) + vol('M94 112L110 122L108 172H86L87 136Z', '#4a4238', { box: [86, 112, 110, 162] })
      + fl('M80 122L64 114V131Z', '#1f6b52') + fl('M80 122L96 114V131Z', '#1f6b52') + fl('M76 118H84V127H76Z', '#2c8a6a')
      + ears(80, 74, 27, skin, 1.05) + head(80, 74, 28, 43, skin, 0.62)
      + fl('M53 66Q50 44 60 40L58 70Z', '#3b302a') + fl('M107 66Q110 44 100 40L102 70Z', '#3b302a')
      + features(80, 74, e, {
        skin, nose: 'long', noseS: 1.1, noseY: 6, mouthY: 28, mouthW: 9, eyeR: 8, odd: 1, gapX: 12, wrinkles: true, brow: '#3b302a', browW: 3, lid: 0.35, sweat: 40,
        mid: (x, y) => at(0, e === 'shocked' ? 8 : 0, ln(`M${x - 23} ${y - 14}H${x - 3}V${y}Q${x - 13} ${y + 7} ${x - 23} ${y}ZM${x + 3} ${y - 14}H${x + 23}V${y}Q${x + 13} ${y + 7} ${x + 3} ${y}ZM${x - 3} ${y - 11}H${x + 3}`, 2.4, '#26211d')),
        over: (x, y) => ln(`M${x - 13} ${y + 22}Q${x - 6} ${y + 18} ${x - 1} ${y + 21}M${x + 1} ${y + 21}Q${x + 7} ${y + 18} ${x + 13} ${y + 22}`, 3, '#3b302a'),
      })
      + at(0, e === 'shocked' ? -5 : 0, vol('M50 44Q80 20 110 44L108 51Q80 34 52 51Z', '#24483a', { dots: 8, box: [50, 30, 110, 51] }) + `<path d="M44 58Q80 30 116 58Q82 48 44 58Z" fill="#3f9a72" fill-opacity=".85" stroke="${INK}" stroke-width="2.4"/>`)
      + at(112, 62, fl('M-2 -16H3V14H-2Z', '#e0a83a', 1.8) + fl('M-2 14L0.5 21L3 14Z', '#efe3bd', 1.4), { r: 24 }) + vol('M22 146H66V170H22Z', '#7a3428', { box: [22, 146, 66, 162] }) + fl('M26 142H64V148H26Z', '#efe6cf', 1.8);
  },
  boss_ante_1(e) {
    const skin = '#e3a578';
    const mou = '#2b1c14';
    return neck(skin, 16) + torso('#ece4d2', { w: 58, dots: 40 }) + vol('M58 124H102V172H54Z', '#7a2a22', { dots: 26, box: [54, 124, 104, 162] }) + ln('M58 124L64 108M102 124L96 108', 4, '#7a2a22') + fl('M80 118L66 111V126Z', INK) + fl('M80 118L94 111V126Z', INK)
      + ears(80, 74, 35, skin) + head(80, 74, 36, 38, skin, 0.95) + fl('M44 70Q42 50 52 46L52 74Z', mou) + fl('M116 70Q118 50 108 46L108 74Z', mou)
      + features(80, 74, e, {
        skin, nose: 'ball', noseS: 1.2, noseC: '#d3795a', noseY: 3, mouthY: 29, mouthW: 13, eyeR: 11, odd: 0.8, lid: 0.25, brow: mou, browW: 6, cheeks: '#cf5b44',
        mid: (x, y) => { const k = e === 'shocked' ? -10 : e === 'angry' ? 4 : 0; return vol(`M${x} ${y + 12}Q${x - 14} ${y + 4} ${x - 28} ${y + 16}Q${x - 44} ${y + 24} ${x - 47} ${y + 6 + k}Q${x - 54} ${y + 26 + k} ${x - 36} ${y + 31}Q${x - 12} ${y + 34} ${x} ${y + 20}Q${x + 12} ${y + 34} ${x + 36} ${y + 31}Q${x + 54} ${y + 26 + k} ${x + 47} ${y + 6 + k}Q${x + 44} ${y + 24} ${x + 28} ${y + 16}Q${x + 14} ${y + 4} ${x} ${y + 12}Z`, '#3d281b', { dots: 40, box: [x - 48, y + 6, x + 48, y + 32], light: 0.35 }); },
      })
      + vol('M44 48L50 22Q80 12 110 22L116 48Q80 36 44 48Z', '#f4eee0', { dots: 26, box: [44, 16, 116, 48] }) + vol('M43 50L45 41Q80 29 115 41L117 50Q80 38 43 50Z', '#b3352a', { dots: 8, box: [43, 34, 117, 50] })
      + at(128, 150, vol('M-17 -14H13Q12 8 -2 9Q-16 8 -17 -14Z', '#f4eee0', { dots: 10, box: [-17, -14, 13, 9] }) + ln('M13 -9q11 1 8 9q-3 6 -12 5', 3) + `<path d="${el(-2, -14, 14, 3)}" fill="#4a2413" stroke="${INK}" stroke-width="2"/>` + ln('M-8 -22q-4 -6 1 -11q4 -5 0 -10M3 -22q-4 -6 1 -11q4 -5 0 -10', 2.2, '#d9cdb6')) + fist(112, 154, skin);
  },
  boss_ante_2(e) {
    const skin = '#dba183';
    const w = '#e4dfd6';
    return torso('#33302f', { w: 68, top: 104, neck: 26, slope: 14, extra: stripes('#4b4643', 8, 1.6) }) + shirt() + fl('M80 118L73 128L80 166L87 128Z', '#7a1f26') + lapels('#3d3937') + fl('M108 134l5 -5l5 5l-5 5Z', '#a3271f', 1.8)
      + vol(el(80, 100, 36, 18), tone(skin, -0.08), { dots: 26, box: [44, 84, 116, 118] }) + ln('M54 104Q80 118 106 104', 1.8)
      + ears(80, 74, 40, skin, 1.2) + head(80, 70, 41, 42, skin, 1.02) + vol('M38 78Q30 52 44 40Q50 58 48 80Z', w, { dots: 10, box: [34, 40, 50, 80] }) + vol('M122 78Q130 52 116 40Q110 58 112 80Z', w, { dots: 10, box: [110, 40, 126, 80] }) + ln('M62 34Q66 30 72 31M88 31q6 -1 9 2', 1.6, tone(skin, 0.5))
      + features(80, 72, e, {
        skin, nose: 'ball', noseS: 1.45, noseC: '#cc7c62', noseY: 4, mouthY: 30, mouthW: 15, eyeR: 9.5, gapX: 18, lid: 0.55, brow: w, browW: 8, wrinkles: true, sweat: 54, veins: true,
        mid: (x, y) => vol(`M${x} ${y + 14}Q${x - 18} ${y + 10} ${x - 27} ${y + 28}Q${x - 12} ${y + 29} ${x} ${y + 22}Q${x + 12} ${y + 29} ${x + 27} ${y + 28}Q${x + 18} ${y + 10} ${x} ${y + 14}Z`, w, { dots: 18, box: [x - 27, y + 12, x + 27, y + 30] }),
      })
      + at(30, 158, vol('M-4 -40H4V20H-4Z', '#3a2416', { dots: 6, box: [-4, -40, 4, 20] }) + vol(el(0, -44, 9, 8), '#d9a53a', { dots: 8, box: [-9, -52, 9, -36] })) + fist(32, 146, skin, 1.2);
  },
  boss_ante_3(e) {
    const skin = '#c98e66';
    const f = (x, y, r, c) => at(x, y, fl('M-9 -13H9V13H-9Z', '#f3ead2', 2) + fl('M0 -7L5 0L0 7L-5 0Z', c, 1.2), { r });
    return vol('M40 90Q26 40 80 34Q134 40 120 90L128 130H32Z', '#231820', { dots: 50, box: [30, 36, 130, 130], hatch: true })
      + neck(skin, 11) + torso('#5b2a78', { w: 52 }) + vol('M62 112Q80 142 98 112L108 120Q80 162 52 120Z', '#d9a53a', { dots: 20, box: [52, 112, 108, 150] }) + [58, 68, 80, 92, 102].map((x, i) => fl(el(x, [131, 140, 143, 140, 131][i], 3.4), '#e8c15a', 1.4)).join('')
      + head(80, 76, 31, 37, skin, 0.72)
      + features(80, 77, e, { skin, nose: 'long', noseS: 0.9, noseY: 5, mouthY: 22, mouthW: 11, eyeR: 11, odd: 0.95, lashes: true, lidColor: '#7a4aa8', brow: '#1d1318', browW: 4, lip: '#a01f4a', iris: '#5fae4a', lid: 0.35, over: (x, y) => `<circle cx="${x - 17}" cy="${y + 14}" r="1.7" fill="${INK}"/>` })
      + vol('M44 80Q38 34 80 32Q122 34 116 80Q112 56 92 50Q66 60 52 58Q46 66 44 80Z', '#231820', { dots: 30, box: [42, 32, 118, 80], light: 0.35 })
      + at(98, e === 'shocked' ? 22 : 34, vol('M-20 0L-23 -30Q0 -38 23 -30L20 0Z', '#7a2f9a', { dots: 24, box: [-22, -34, 23, 0] }) + fl('M-21 -9H21V0H-21Z', '#d9a53a', 2) + vol('M-33 1Q0 -8 33 1Q28 9 0 4Q-28 9 -33 1Z', '#5b2a78', { dots: 6, box: [-33, -4, 33, 8] }) + at(12, -10, fl('M-6 -17H6V0H-6Z', '#f3ead2', 1.8) + fl('M0 -13L3.4 -8.5L0 -4L-3.4 -8.5Z', '#a3271f', 1), { r: 18 }), { r: 14 })
      + fl('M46 88L51 97L46 107L41 97Z', '#a3271f') + fl('M114 88L119 97L114 107L109 97Z', '#a3271f')
      + f(18, e === 'shocked' ? 40 : 66, -24, '#a3271f') + f(26, 104, -8, '#1d6b4a') + f(142, e === 'shocked' ? 34 : 62, 22, '#c98f22') + f(136, 102, 10, '#2f5590');
  },
  boss_ante_4(e) {
    const skin = '#cf935f';
    const slide = { happy: -1, angry: 2, thinking: 4, shocked: 17 }[e] ?? 0;
    return neck(skin, 15) + torso('#7a1f2b', { w: 58, extra: '<g fill="#a63a3f"><path d="M36 130l6 8l-6 8l-6 -8ZM58 150l6 8l-6 8l-6 -8ZM124 130l6 8l-6 8l-6 -8ZM102 150l6 8l-6 8l-6 -8Z"/></g>' }) + fl('M66 108L80 150L94 108Z', skin) + fl('M66 106L50 116L64 138Z', '#8f2a35') + fl('M94 106L110 116L96 138Z', '#8f2a35') + ln('M68 116Q80 146 92 116', 3.6, '#e0ad3a') + fl('M80 132l5 6l-5 7l-5 -7Z', '#e0ad3a', 1.8) + ln('M76 126l-3 4M83 124l2 4', 1.4)
      + ears(80, 76, 33, skin) + head(80, 74, 34, 39, skin, 0.88)
      + features(80, 76, e, {
        skin, nose: 'ball', noseS: 1.1, noseY: 5, mouthY: 23, mouthW: 14, eyeR: 10, brow: '#17100c', browW: 5, gold: 2, sweat: 48, covered: () => '',
        under: (x, y) => `<path d="M${x - 32} ${y + 10}Q${x - 24} ${y + 34} ${x} ${y + 37}Q${x + 24} ${y + 34} ${x + 32} ${y + 10}Q${x} ${y + 18} ${x - 32} ${y + 10}Z" fill="#6b4a3a" opacity=".5"/>`,
        mid: (x, y) => at(x, y - 8 + slide, vol('M-32 -9H-2Q0 -6 2 -9H32Q32 12 17 12Q4 12 2 -1H-2Q-4 12 -17 12Q-32 12 -32 -9Z', '#1c1a22', { dots: 0, line: 2.6 }) + ln('M-27 -4l8 0M-26 0l4 0M7 -4l8 0M8 0l4 0', 2, '#8fa7b8') + ln('M-32 -7l-5 -3M32 -7l5 -3', 3), { r: e === 'thinking' ? -4 : 0 }),
      })
      + vol('M44 66Q34 24 82 20Q128 20 118 64Q112 48 102 44Q74 40 56 46Q48 52 44 66Z', '#1d1512', { dots: 20, box: [42, 20, 120, 66], light: 0.5 }) + ln('M56 38Q80 24 108 34M62 32Q84 20 104 27M52 46Q58 42 64 41', 2, '#6b5a55')
      + cards(126, 158, 14) + fist(126, 156, skin, 1.05) + vol('M110 164H146V172H110Z', '#7a1f2b') + at(30, 160, fl('M-8 -18H8V6H-8Z', '#f3ead2', 2) + fl(el(0, -8, 3.4), '#a3271f', 1.2), { r: -22 }) + vol('M14 154H48V172H14Z', '#7a1f2b', { box: [14, 154, 48, 170] });
  },
  boss_ante_5(e) {
    const skin = '#dcd0c4';
    const hair = '#8f98a5';
    let ruff = ''; for (let i = 0; i < 11; i++) { const a = Math.PI * (i / 10); ruff += vol(el(80 - Math.cos(a) * 36, 112 + Math.sin(a) * 13, 8, 10), '#f1ecdf', { dots: 4, box: [80 - Math.cos(a) * 36 - 4, 106, 80 - Math.cos(a) * 36 + 8, 134], seed: i + 1 }); }
    return at(136, 172, vol('M-2.6 -128L0 -138L2.6 -128V-30H-2.6Z', '#cfd8de', { dots: 0 }) + vol('M-15 -32Q0 -44 15 -32Q0 -24 -15 -32Z', '#d9a53a', { dots: 4, box: [-15, -40, 15, -26] }) + fl('M-3 -28H3V6H-3Z', '#3a2416'), { r: 8 })
      + vol('M46 60Q30 100 44 122L58 116L56 60Z', hair, { dots: 14, box: [38, 60, 58, 122] }) + vol('M114 60Q130 100 116 122L102 116L104 60Z', hair, { dots: 14, box: [102, 60, 124, 122] })
      + torso('#22344f', { w: 54, extra: '<path d="M66 110L80 172L94 110Z" fill="#16243a"/>' }) + ln('M66 132l28 0M68 142l24 0M71 152l18 0', 3, '#c9a24a') + ruff
      + head(80, 72, 28, 45, skin, 0.6)
      + features(80, 72, e, {
        skin, nose: 'long', noseS: 1.15, noseY: 6, mouthY: 27, mouthW: 9, eyeR: 9, odd: 1, gapX: 13, lid: 0.5, brow: '#5b6470', browW: 5, iris: '#4a7fa8', sweat: 42,
        under: (x, y) => vol(`M${x - 8} ${y + 33}Q${x} ${y + 30} ${x + 8} ${y + 33}Q${x + 5} ${y + 52} ${x} ${y + 60}Q${x - 5} ${y + 52} ${x - 8} ${y + 33}Z`, hair, { dots: 6, box: [x - 8, y + 32, x + 8, y + 58] }) + ln(`M${x + 14} ${y - 26}l-5 14M${x + 5} ${y + 6}l-2 0`, 1.6, '#a0564c'),
        mid: (x, y) => (e === 'shocked' ? at(x + 32, y + 22, ln(el(0, 0, 10), 2.8, '#d9a53a') + ln('M0 10q-6 12 -10 14', 1.6, '#d9a53a'), { r: 20 }) : ln(el(x + 13, y - 9, 12), 2.8, '#d9a53a') + ln(`M${x + 24} ${y - 4}Q${x + 34} ${y + 20} ${x + 28} ${y + 40}`, 1.6, '#d9a53a')),
        over: (x, y) => ln(`M${x - 1} ${y + 21}Q${x - 10} ${y + 18} ${x - 17} ${y + 25}Q${x - 20} ${y + 20} ${x - 18} ${y + 16}M${x + 1} ${y + 21}Q${x + 10} ${y + 18} ${x + 17} ${y + 25}Q${x + 20} ${y + 20} ${x + 18} ${y + 16}`, 3.2, '#6b7480'),
      })
      + vol('M50 68Q42 24 80 22Q118 24 110 68Q106 46 92 40L80 52L68 40Q54 46 50 68Z', hair, { dots: 26, box: [48, 22, 112, 68], hatch: true });
  },
  boss_ante_6(e) {
    const bark = '#bd9354';
    const leaf = (x, y, r, c = '#4f7a35') => at(x, y, vol('M0 0Q-9 -8 0 -20Q9 -8 0 0Z', c, { dots: 3, box: [-6, -18, 6, 0], line: 2 }) + ln('M0 0V-14', 1, tone(c, -0.5)), { r });
    return at(126, 168, vol('M-5 10L-8 -40Q-20 -70 -12 -100Q0 -112 12 -100Q20 -70 8 -40L5 10Z', '#6f4826', { dots: 50, box: [-16, -106, 16, 8] }) + [[-7, -88], [6, -80], [-4, -64], [8, -96]].map(([x, y]) => fl(el(x, y, 3.4), '#4a2d16', 1.6)).join('') + leaf(12, -100, 40), { r: 14 })
      + torso('#4a5a2c', { w: 74, top: 98, neck: 24, slope: 10, dots: 90 }) + ln('M30 118q12 12 8 44M126 118q-10 12 -8 44M58 134q22 14 44 0', 2, '#2c3a18') + vol('M58 100Q80 122 102 100L108 114Q80 138 52 114Z', '#6f4826', { dots: 20, box: [54, 100, 108, 130] })
      + head(80, 68, 35, 41, bark, 1.02) + ln('M50 46q5 20 1 46M55 40q4 14 2 24M110 46q-5 20 -1 46M105 40q-4 14 -2 24M64 29q-4 9 0 18M72 28q-2 8 0 14M88 28q2 8 0 14M96 29q4 9 0 18M56 90q8 8 6 16M104 90q-8 8 -6 16M62 92q5 6 4 14M98 92q-5 6 -4 14', 1.8, tone(bark, -0.5)) + ln(`${el(98, 98, 6, 4)}${el(98, 98, 3, 1.8)}`, 1.5, tone(bark, -0.5)) + fl(el(58, 100, 3.5, 4.5), tone(bark, -0.4), 1.6)
      + features(80, 70, e, { skin: bark, nose: 'ball', noseS: 1.15, noseC: tone(bark, -0.12), noseY: 5, mouthY: 27, mouthW: 16, eyeR: 9, gapX: 16, lid: 0.4, brow: '#3f6428', browW: 9, iris: '#c98f22', gap: 4 })
      + [[46, 44, -70], [52, 34, -48], [62, 27, -28], [74, 24, -10], [86, 24, 10], [98, 27, 28], [108, 34, 48], [114, 44, 70]].map(([x, y, r], i) => leaf(x, y + 6, r, i % 3 === 1 ? '#7a9a3a' : '#4f7a35')).join('') + [[56, 112, 200], [66, 118, 185], [80, 120, 178], [94, 118, 172], [104, 112, 160]].map(([x, y, r]) => leaf(x, y - 8, r, '#5d8a3a')).join('') + fist(30, 146, bark, 1.5);
  },
  boss_ante_7(e) {
    const skin = '#eab58f';
    return neck(skin, 18) + torso('#1f5a4c', { w: 64, top: 106 }) + shirt() + lapels('#28705f') + ln('M62 146Q80 160 104 144', 3, '#e0ad3a') + fl(el(104, 146, 6), '#e0ad3a', 2) + fl('M80 120L68 113V128Z', '#c98f22') + fl('M80 120L92 113V128Z', '#c98f22')
      + ears(80, 78, 38, skin, 0.9) + head(80, 76, 40, 36, skin, 1.02) + vol('M42 74Q40 58 48 52L52 76Z', '#c98a3a', { dots: 4, box: [40, 52, 52, 76] }) + vol('M118 74Q120 58 112 52L108 76Z', '#c98a3a', { dots: 4, box: [108, 52, 120, 76] })
      + features(80, 78, e, {
        skin, nose: 'small', noseS: 1.15, noseC: '#dd8a6c', noseY: 5, mouthY: 21, mouthW: 14, eyeR: 10, odd: 1, gapX: 17, lid: 0.25, brow: '#a86f24', browW: 4.5, cheeks: '#dd6a55', gold: 3, sweat: 52,
        mid: (x, y) => (e === 'shocked' ? '' : at(x + 17, y - 9, vol('M-11 -11H11L8 13H-8Z', '#3a3a40', { dots: 0, line: 2.4 }) + `<path d="${el(0, -2, 6.5)}" fill="#9fd6de" stroke="${INK}" stroke-width="2"/><rect x="-3" y="-5" width="2.4" height="2.4" fill="#fff"/>`) + ln(`M${x + 28} ${y - 14}Q${x + 42} ${y - 20} ${x + 40} ${y - 30}`, 2.2)),
        over: (x, y) => ln(`M${x - 1} ${y + 14}Q${x - 8} ${y + 10} ${x - 13} ${y + 14}q-3 -1 -2 -4M${x + 1} ${y + 14}Q${x + 8} ${y + 10} ${x + 13} ${y + 14}q3 -1 2 -4`, 3, '#a86f24'),
      })
      + at(80, e === 'shocked' ? 42 : 52, vol('M-27 0L-30 -44Q0 -54 30 -44L27 0Z', '#26242b', { dots: 26, box: [-30, -48, 30, 0], light: 0.4 }) + vol('M-28 -13H28V-1H-28Z', '#c98f22', { dots: 6, box: [-28, -13, 28, 0] }) + vol('M-46 2Q0 -10 46 2Q42 11 0 4Q-42 11 -46 2Z', '#1e1c23', { dots: 8, box: [-46, -4, 46, 9] }) + fl(el(0, -8, 8), '#f0c552') + ln('M0 -13v10M-3 -10h5M-3 -5h5', 1.6))
      + [0, 1, 2, 3, 4].map((i) => fl(`M20 ${158 - i * 6}a11 4 0 1 0 22 0a11 4 0 1 0 -22 0v5a11 4 0 1 0 22 0v-5`, '#e0ad3a', 1.8)).join('') + fl(el(31, 134, 11, 4), '#f6d67a', 1.8);
  },
  boss_ante_8(e) {
    const skin = '#dca079';
    const b = '#5a3420';
    let fur = ''; for (let i = 0; i < 12; i++) fur += `<path d="${el(24 + ((i * 37) % 112), 122 + ((i * 13) % 20), 1.8, 4)}" fill="${INK}"/>`;
    return at(24, 170, vol('M-4 -112H4V10H-4Z', '#d9a53a', { dots: 12, box: [-4, -112, 4, 10] }) + vol(el(0, -118, 11), '#a3271f', { dots: 8, box: [-10, -128, 11, -108] }) + fl('M-11 -108H11V-102H-11Z', '#e8c15a') + ln('M-3 -122l3 -3', 2, '#f3a59a'), { r: -8 })
      + torso('#8f1f2c', { w: 70, top: 104, slope: 14, extra: '<g fill="#c9962e"><path d="M40 146l5 7l-5 7l-5 -7ZM120 146l5 7l-5 7l-5 -7ZM80 150l5 7l-5 7l-5 -7Z"/></g>' }) + vol('M56 104Q28 110 18 128Q44 140 80 142Q116 140 142 128Q132 110 104 104Q92 122 80 122Q68 122 56 104Z', '#f1ead8', { dots: 14, box: [18, 106, 142, 142], extra: fur })
      + vol('M42 60Q28 92 40 116Q52 122 56 108L54 60Z', b, { dots: 20, box: [34, 60, 58, 118] }) + vol('M118 60Q132 92 120 116Q108 122 104 108L106 60Z', b, { dots: 20, box: [102, 60, 126, 118] })
      + head(80, 74, 34, 40, skin, 0.9)
      + vol('M46 76Q44 112 60 122Q66 138 76 124L80 118L84 124Q94 138 100 122Q116 112 114 76Q106 92 96 88Q80 82 64 88Q54 92 46 76Z', b, { dots: 60, box: [46, 78, 114, 132], hatch: true })
      + features(80, 75, e, {
        skin, nose: 'ball', noseS: 1.15, noseY: 5, mouthY: 29, mouthW: 13, eyeR: 12, odd: 0.72, gapX: 16, lid: 0.16, veins: true, brow: b, browW: 6.5, gold: 4, iris: '#c98f22', sweat: 50,
        mid: (x, y) => vol(`M${x} ${y + 14}Q${x - 14} ${y + 8} ${x - 30} ${y + 22}Q${x - 34} ${y + 12} ${x - 30} ${y + 8}Q${x - 44} ${y + 20} ${x - 30} ${y + 28}Q${x - 12} ${y + 30} ${x} ${y + 20}Q${x + 12} ${y + 30} ${x + 30} ${y + 28}Q${x + 44} ${y + 20} ${x + 30} ${y + 8}Q${x + 34} ${y + 12} ${x + 30} ${y + 22}Q${x + 14} ${y + 8} ${x} ${y + 14}Z`, tone(b, 0.1), { dots: 14, box: [x - 32, y + 8, x + 32, y + 28] }),
      })
      + at(80, e === 'shocked' ? 40 : 48, vol('M-38 4L-44 -34L-24 -16L-14 -42L0 -18L14 -42L24 -16L44 -34L38 4Q0 -8 -38 4Z', '#e0ad3a', { dots: 40, box: [-40, -40, 44, 4] }) + vol('M-38 4Q0 -9 38 4L37 -7Q0 -19 -37 -7Z', '#b3352a', { dots: 4, box: [-37, -14, 38, 4] }) + [[-44, -35], [-14, -43], [14, -43], [44, -35]].map(([x, y]) => fl(el(x, y, 4), '#f1ead8', 2)).join('') + fl(el(0, -8, 5), '#2f9a86', 2) + fl(el(-20, -5, 3.4), '#3f6fb0', 1.6) + fl(el(20, -5, 3.4), '#3f6fb0', 1.6));
  },
};

export async function drawPortraits(out, only) {
  await fs.mkdir(out, { recursive: true });
  await Promise.all(Object.entries(CAST).filter(([id]) => !only || only.includes(id)).map(async ([id, draw]) => {
    const frames = await Promise.all(EMOTIONS.map((e) => pixelate(draw(e), S, S, { vw: W, vh: W, colors: 48 })));
    await sharp({ create: { width: S * EMOTIONS.length, height: S, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite(frames.map((input, i) => ({ input, left: i * S, top: 0 })))
      .png({ palette: true, colours: 64, dither: 0, effort: 10 })
      .toFile(`${out}/${id}.png`);
  }));
}
