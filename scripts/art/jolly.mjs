import fs from 'fs/promises';
import { features } from './face.mjs';
import { at, el, fl, INK, ln, pixelate, tone, vol } from './kit.mjs';
import { ears, fist, head, neck } from './portraits.mjs';

// Same canvas as the painted set: 216x296 on cream paper.
const PAPER = '#f3eedd';
const V = [160, 219];
const drops = (...p) => p.map(([x, y, r]) => at(x, y, fl('M0 -6Q5 2 0 5Q-5 2 0 -6Z', '#f7f3e6', 1.7), { r })).join('');
const arm = (d, c, w = 17) => ln(d, w + 5) + ln(d, w, c) + ln(d, 3, tone(c, 0.2));
const body = (d, c, o = {}) => vol(d, c, { dots: 90, box: [20, 100, 150, 219], hatch: true, ...o });

export const JOLLY = {
  j_tirchio() {
    const skin = '#cfae7c';
    const moth = (x, y, r) => at(x, y, fl('M0 0Q-9 -9 -11 -1Q-9 5 0 1Q9 5 11 -1Q9 -9 0 0Z', '#b9a988', 1.8) + ln('M0 -3V5', 2.4), { r });
    return moth(26, 60, -20) + moth(138, 44, 15) + moth(130, 96, -10)
      + body('M44 122Q80 106 116 122L128 219H32Z', '#5d6b4a') + fl('M102 150H120V168H102Z', '#8a5a34') + ln('M100 154l4 0M100 162l4 0M118 154l4 0M118 162l4 0', 1.6)
      + neck(skin, 9, 96) + ears(80, 74, 27, skin, 1.1) + head(80, 74, 27, 43, skin, 0.6) + ln('M66 34q-4 -10 -12 -10M78 31q0 -12 -4 -16M92 33q6 -8 12 -9', 2)
      + features(80, 76, 'angry', { skin, nose: 'long', noseS: 1.15, mouthY: 26, mouthW: 10, eyeR: 11, odd: 0.7, gapX: 13, brow: '#6b5a3a', wrinkles: true, veins: true, gap: 2 })
      + arm('M42 134Q26 168 52 178', '#5d6b4a') + arm('M118 134Q134 168 108 178', '#5d6b4a')
      + vol('M56 158Q40 200 58 208Q80 216 102 208Q120 200 104 158Q80 150 56 158Z', '#7a3f22', { dots: 70, box: [46, 158, 114, 212], hatch: true }) + vol('M54 152H106V163H54Z', '#d9a53a', { dots: 8, box: [54, 152, 106, 163] }) + fl(el(74, 150, 4), '#e8c15a') + fl(el(86, 150, 4), '#e8c15a')
      + ln('M72 182v-8a8 8 0 0 1 16 0v8', 4.4) + ln('M72 182v-8a8 8 0 0 1 16 0v8', 2, '#a9b0b5') + vol('M67 181H93V201H67Z', '#a9b0b5', { dots: 12, box: [67, 181, 93, 201] }) + fl(el(80, 189, 2.6), INK, 0) + ln('M80 189v6', 2.4)
      + fist(50, 180, skin, 1) + fist(110, 180, skin, 1) + drops([40, 40, -40], [122, 66, 40]);
  },
  j_sottobicchiere() {
    const skin = '#d8b06a';
    return fl(el(80, 205, 62, 8), '#c9b78f', 0)
      + vol(el(80, 136, 60, 62), skin, { dots: 160, box: [30, 80, 140, 198], hatch: true }) + ln(el(80, 136, 52, 54), 2, '#a3271f') + ln(el(80, 136, 48, 50), 1.4, '#a3271f')
      + features(80, 138, 'thinking', { skin, nose: 'ball', noseS: 1.2, mouthY: 29, mouthW: 16, eyeR: 14, odd: 0.8, gapX: 19, brow: '#7a4a1e', sad: 4, veins: true })
      + `<path d="${el(80, 88, 36, 10)}" fill="none" stroke="#8f5a2a" stroke-width="3" opacity=".7"/>`
      + vol('M50 14H102L98 88Q78 94 54 88Z', '#dfe9e2', { dots: 6, box: [50, 14, 102, 88] }) + fl('M53 36H100L97 84Q78 89 56 84Z', '#d9962e', 0) + vol('M48 14Q54 2 66 10Q78 -2 88 9Q104 4 104 18Q108 32 98 34Q94 46 88 34Q70 40 62 34Q48 36 48 14Z', '#f7f3e6', { dots: 10, box: [48, 6, 104, 38] }) + ln('M50 14L54 88Q78 94 98 88L102 14', 2.6) + ln('M102 28Q124 24 122 48Q120 70 100 66', 7) + ln('M102 28Q124 24 122 48Q120 70 100 66', 3, '#dfe9e2') + ln('M62 48v28M70 50v14', 2, '#f3cf7a')
      + drops([22, 74, -30], [138, 88, 30], [18, 108, -50], [60, 100, 10], [104, 102, -10]);
  },
  j_due_di_picche() {
    const spade = (x, y, k, r = 0) => at(x, y, fl('M0 -14Q4 -6 11 0Q16 8 8 11Q3 12 1.5 7Q2 13 5 16H-5Q-2 13 -1.5 7Q-3 12 -8 11Q-16 8 -11 0Q-4 -6 0 -14Z', '#2a2530', 1.5), { s: k, r });
    const p = '#f7f2e2';
    return arm('M36 120Q12 116 14 88', p, 8) + arm('M124 120Q150 134 138 160', p, 8) + arm('M62 190V210H48', '#2a2530', 7) + arm('M98 190V210H112', '#2a2530', 7)
      + at(80, 110, vol('M-46 -84Q-46 -92 -38 -92H38Q46 -92 46 -84V80Q46 88 38 88H-38Q-46 88 -46 80Z', p, { dots: 60, box: [-46, -92, 46, 88] }) + ln('M-39 -85H39V81H-39Z', 1.2, '#b9ad8f'), { r: -4 })
      + spade(76, 46, 1.1, -4) + spade(86, 178, 1.1, 176) + `<text x="43" y="48" font-family="Georgia" font-weight="bold" font-size="23" fill="#2a2530" transform="rotate(-4 43 48)">2</text>`
      + features(80, 108, 'shocked', { skin: '#efe4c8', nose: 'ball', noseS: 1.1, noseC: '#d8a08a', mouthY: 20, mouthW: 15, eyeR: 13, odd: 0.8, gapX: 18, brow: '#2a2530', gap: 2, sweat: 56 })
      + at(14, 78, fl('M0 6L-12 -5Q-15 -14 -7 -15Q-2 -15 0 -9Q2 -15 7 -15Q15 -14 12 -5Z', '#b3352a') + ln('M0 -9l-4 5l7 3l-4 7', 2)) + fist(14, 92, '#efe4c8', 0.8) + fist(138, 160, '#efe4c8', 0.8);
  },
  j_vecchio_volpone() {
    const f = '#c8622a';
    const cr = '#f0e2c2';
    return vol('M118 212Q160 196 146 150Q140 128 128 136Q134 168 104 190Z', f, { dots: 40, box: [110, 130, 152, 212], hatch: true }) + vol('M146 150Q140 128 128 136Q132 150 130 160Q142 162 146 150Z', cr, { dots: 6, box: [128, 132, 148, 162] })
      + body('M44 128Q80 112 114 128L124 219H34Z', '#3a4a3a') + fl('M66 122L80 156L94 122L100 219H60Z', '#efe6cf') + fl('M80 128L70 122V136Z', '#a3271f') + fl('M80 128L90 122V136Z', '#a3271f') + button3(80)
      + vol('M44 60L34 14L66 34Z', f, { dots: 8, box: [36, 16, 66, 60] }) + fl('M46 48L41 26L57 36Z', '#5a2a22', 1.4) + vol('M116 60L126 14L94 34Z', f, { dots: 8, box: [94, 16, 126, 60] }) + fl('M114 48L119 26L103 36Z', '#5a2a22', 1.4)
      + vol('M80 28Q118 28 124 66Q132 88 108 98Q92 126 80 128Q68 126 52 98Q28 88 36 66Q42 28 80 28Z', f, { dots: 110, box: [36, 30, 126, 126], hatch: true }) + vol('M36 82Q58 78 72 92Q80 84 88 92Q102 78 124 82Q118 98 106 100Q92 126 80 128Q68 126 54 100Q42 98 36 82Z', cr, { dots: 26, box: [40, 80, 122, 126] })
      + features(80, 78, 'idle', { skin: f, nose: 'small', noseS: 1.3, noseC: '#2a1c1a', noseY: 22, mouthY: 34, mouthW: 14, eyeR: 11, odd: 0.9, gapX: 19, lid: 0.45, brow: cr, browW: 7, iris: '#c98f22', mid: (x, y) => ln(el(x + 19, y - 9, 14), 3, '#d9a53a') + ln(`M${x + 32} ${y - 4}Q${x + 40} ${y + 30} ${x + 30} ${y + 60}`, 1.7, '#d9a53a') })
      + ln('M44 92l-22 -4M44 97l-22 5M116 92l22 -4M116 97l22 5', 1.6)
      + arm('M46 140Q22 164 34 188', '#3a4a3a', 15) + at(34, 190, [0, 1, 2].map((i) => at(0, 0, fl('M-11 -36H11V0H-11Z', '#f7f2e2', 2) + fl(['M0 -26L5 -18L0 -10L-5 -18Z', el(0, -18, 5), 'M-3 -26H3V-10H-3Z'][i], ['#c98f22', '#a3271f', '#1d6b4a'][i], 1.4), { r: -30 + i * 26 })).join('')) + fist(34, 190, f, 1);
  },
  j_contropiede() {
    const skin = '#e0a878';
    return ln('M8 40h26M4 56h20M10 74h16', 3, '#b9ad8f') + body('M52 104Q82 92 112 104L116 150H48Z', '#2f5590', { extra: '<g fill="#efe6cf"><rect x="60" y="90" width="9" height="70"/><rect x="78" y="90" width="9" height="70"/><rect x="96" y="90" width="9" height="70"/></g>', box: [48, 100, 116, 150] })
      + arm('M54 112Q30 110 22 90', skin, 10) + arm('M110 112Q136 116 146 96', skin, 10) + fist(22, 88, skin, 0.8) + fist(146, 92, skin, 0.8)
      + neck(skin, 9, 82) + ears(82, 58, 26, skin, 0.9) + head(82, 58, 27, 33, skin, 0.8) + vol('M54 52Q50 18 84 20Q116 20 110 54Q104 36 84 38Q62 36 54 52Z', '#2b1c14', { dots: 12, box: [52, 20, 112, 52], light: 0.4 }) + vol('M54 40Q82 28 111 40V47Q82 36 53 48Z', '#c5303a', { dots: 4, box: [54, 32, 111, 47] })
      + features(82, 62, 'happy', { skin, nose: 'ball', noseS: 0.95, mouthY: 16, mouthW: 13, eyeR: 10, brow: '#2b1c14', gap: 3 })
      + arm('M64 146Q52 174 30 176', skin, 13) + arm('M98 146Q110 158 104 170', skin, 15)
      + vol('M70 168Q92 152 120 162Q146 170 142 194Q138 214 104 214Q66 216 62 194Q60 178 70 168Z', '#26221f', { dots: 30, box: [62, 160, 144, 214], light: 0.4 }) + ln('M72 178Q100 164 132 178', 2, '#6b5a55') + [[78, 188], [96, 182], [116, 184], [132, 194], [84, 204], [104, 202], [122, 206]].map(([x, y]) => vol(el(x, y, 6, 5), '#d9c9a0', { dots: 2, box: [x - 5, y - 4, x + 5, y + 4], line: 2.2 })).join('')
      + vol(el(24, 186, 17), '#f7f2e2', { dots: 16, box: [10, 172, 40, 202] }) + fl('M24 178l7 5l-3 8h-8l-3 -8Z', INK, 0) + ln('M24 178v-8M31 183l8 -3M28 191l5 7M20 191l-5 7M17 183l-8 -3', 2) + drops([44, 20, -35], [124, 26, 35]);
  },
  j_temerario() {
    const skin = '#e3a27c';
    return body('M36 128Q80 110 124 128L134 219H26Z', '#efe6cf', { extra: '<path d="M58 100L80 219L102 100L92 100L80 170L68 100Z" fill="#b3352a"/><path d="M30 190l12 -4l-2 12Z" fill="#2f5590"/>' }) + [0, 1, 2, 3].map((i) => fl(el(48 + i * 3, 150 + i * 14, 2.4), '#2f5590', 1.2) + fl(el(112 - i * 3, 150 + i * 14, 2.4), '#2f5590', 1.2)).join('')
      + neck(skin, 13, 100) + head(80, 80, 34, 39, skin, 0.9)
      + features(80, 84, 'happy', { skin, nose: 'ball', noseS: 1.15, noseC: '#d8795c', mouthY: 20, mouthW: 16, eyeR: 13, odd: 0.7, gapX: 17, brow: '#6b3f1e', gap: 2, veins: true, over: (x, y) => at(x - 24, y + 14, fl('M-9 -3.5H9V3.5H-9Z', '#ecd3a8', 1.7), { r: 30 }) + at(x - 24, y + 14, fl('M-9 -3.5H9V3.5H-9Z', '#ecd3a8', 1.7), { r: -40 }) })
      + vol('M40 78Q34 22 80 20Q126 22 120 78L112 76Q114 58 104 54Q80 48 56 54Q46 58 48 76Z', '#b3352a', { dots: 50, box: [40, 20, 122, 78], hatch: true }) + vol('M72 20Q80 18 88 20L90 50Q80 48 70 50Z', '#efe6cf', { dots: 6, box: [70, 20, 90, 50] }) + fl('M80 25l3 7h7l-6 5l2 7l-6 -4l-6 4l2 -7l-6 -5h7Z', '#2f5590', 1.6) + ln('M46 78Q48 116 66 122', 4, '#3a2416')
      + arm('M122 140Q146 150 136 116', '#efe6cf', 15) + at(136, 104, vol('M-8 -34H8V8H-8Z', '#c5303a', { dots: 14, box: [-8, -34, 8, 8] }) + ln('M0 -34Q8 -46 0 -54', 2.6) + fl('M0 -68L4 -59L13 -61L8 -53L14 -46L5 -46L0 -38L-4 -47L-13 -47L-7 -54L-11 -62L-3 -60Z', '#e8b53a'), { r: 12 }) + fist(136, 110, skin, 1.05) + drops([30, 40, -40], [20, 62, -60]);
  },
  j_restauratore() {
    const skin = '#d9a07a';
    return body('M40 126Q80 110 120 126L130 219H30Z', '#6d7f8c') + vol('M58 126H102L108 219H52Z', '#c9b78f', { dots: 30, box: [54, 126, 108, 219] }) + ln('M58 126L66 112M102 126L94 112', 4, '#c9b78f')
      + vol('M46 90Q36 46 80 42Q124 46 114 90L106 100H54Z', '#b9b4ab', { dots: 30, box: [42, 44, 118, 100], hatch: true }) + neck(skin, 11, 98) + head(80, 80, 31, 37, skin, 0.75)
      + vol('M48 60Q54 40 80 42Q106 40 112 60Q96 50 80 54Q62 50 48 60Z', '#b9b4ab', { dots: 10, box: [48, 42, 112, 60] }) + vol('M50 50L58 24L80 34L102 24L110 50Q80 38 50 50Z', '#e6dcc2', { dots: 12, box: [50, 26, 110, 50] }) + ln('M58 40h14M86 38h16M62 34h8', 1.4, '#8a7f68')
      + features(80, 80, 'thinking', { skin, nose: 'small', noseS: 1.1, mouthY: 23, mouthW: 11, eyeR: 13, odd: 0.62, gapX: 16, brow: '#8a857c', wrinkles: true, lashes: true, lip: '#a8483c', mid: (x, y) => ln(el(x - 16, y - 8, 17), 5) + ln(el(x - 16, y - 8, 17), 2.4, '#d9a53a') + ln(el(x + 16, y - 9, 11), 4) + ln(el(x + 16, y - 9, 11), 2, '#d9a53a') })
      + arm('M42 140Q22 176 50 186', '#6d7f8c', 14) + arm('M118 140Q140 172 114 180', '#6d7f8c', 14)
      + at(78, 178, vol('M-26 -34H26V34H-26Z', '#f7f2e2', { dots: 24, box: [-26, -34, 26, 34] }) + ln('M-26 6L-12 -2L-4 8L10 -4L26 4', 2.6) + fl(el(0, -16, 9), '#d9a53a') + fl(el(0, 20, 9), '#d9a53a') + ln('M-20 -4l8 8M12 -8l6 9', 4, '#e8c15a'), { r: -8 }) + fist(48, 186, skin, 1) + at(112, 176, ln('M0 0L-22 -8', 6) + ln('M0 0L-22 -8', 3, '#8a5a34') + fl('M-22 -12L-34 -10L-22 -3Z', '#e8c15a', 1.8)) + fist(116, 176, skin, 1);
  },
  j_conto_sospeso() {
    const p = '#f7f2e2';
    const row = (y, w) => ln(`M46 ${y}h${w}M100 ${y}h13`, 2, '#8a7f68');
    return vol(el(80, 12, 9, 6), '#8d959a', { dots: 4, box: [72, 6, 89, 18] }) + ln('M80 14v14', 5) + ln('M80 14v12', 2.4, '#a9b0b5')
      + vol('M34 26Q56 20 80 26Q104 32 126 26L122 120Q128 150 118 176Q130 190 124 208L112 200L102 210L92 200L80 210L68 200L58 210L48 200L36 208Q30 190 40 174Q32 150 38 120Z', p, { dots: 110, box: [34, 26, 126, 208], hatch: true })
      + row(42, 30) + row(50, 38) + ln('M46 58h24', 2, '#8a7f68')
      + features(80, 98, 'angry', { skin: '#ece2c6', nose: 'ball', noseS: 1.25, noseC: '#dcae90', mouthY: 27, mouthW: 17, eyeR: 14, odd: 0.78, gapX: 20, brow: '#4a3a28', browW: 7, gap: 4, gold: 2, veins: true })
      + row(150, 34) + row(158, 26) + row(166, 40) + at(82, 184, `<g opacity=".95">${ln('M-34 -11H34V10H-34Z', 3, '#b3352a')}<text x="0" y="6" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="15" fill="#b3352a">SEGNA</text></g>`, { r: -9 })
      + arm('M36 118Q12 128 16 152', p, 7) + arm('M124 118Q150 112 146 84', p, 7) + fist(16, 154, '#ece2c6', 0.85) + at(146, 78, ln('M0 6V-14', 7) + ln('M0 6V-14', 3.4, '#ece2c6')) + fist(146, 86, '#ece2c6', 0.85);
  },
  j_contacarte() {
    const skin = '#c9a27c';
    return `<g opacity=".9">${[['7', 18, 40, -14], ['3', 136, 34, 12], ['1', 14, 92, 10], ['10', 134, 88, -10], ['4', 32, 14, 6], ['2', 122, 12, -8]].map(([t, x, y, r]) => `<text x="${x}" y="${y}" font-family="Georgia" font-weight="bold" font-size="20" fill="#a3271f" transform="rotate(${r} ${x} ${y})">${t}</text>`).join('')}</g>`
      + body('M46 128Q80 112 114 128L122 219H38Z', '#4a3f63') + fl('M70 120L80 150L90 120Z', '#efe6cf') + fl('M77 128H83L85 156L80 162L75 156Z', '#c98f22')
      + neck(skin, 9, 98) + ears(80, 86, 27, skin, 0.9) + vol('M80 14Q124 12 122 52Q120 78 106 92Q100 118 80 120Q60 118 54 92Q40 78 38 52Q36 12 80 14Z', skin, { dots: 110, box: [40, 16, 122, 120], hatch: true }) + ln('M50 40q8 -10 18 -4q4 -12 14 -4q10 -10 16 2q12 -4 12 8M56 26q8 -6 14 0M90 24q8 -4 14 4', 2, tone(skin, -0.45))
      + features(80, 84, 'shocked', { skin, nose: 'long', noseS: 0.9, mouthY: 24, mouthW: 8, eyeR: 13, odd: 1, gapX: 16, brow: '#3a2618', browW: 3.5, sweat: 60, iris: '#a3271f', mid: (x, y) => ln(`${el(x - 16, y - 8, 17)}${el(x + 16, y - 9, 17)}`, 4) })
      + arm('M46 140Q20 160 40 184', '#4a3f63', 14) + arm('M114 140Q140 160 120 184', '#4a3f63', 14)
      + at(80, 188, vol('M-46 -22H46V24H-46Z', '#8a5a34', { dots: 30, box: [-46, -22, 46, 24] }) + fl('M-39 -15H39V17H-39Z', '#efe0bd', 2) + [-8, 1, 10].map((y, k) => ln(`M-39 ${y}H39`, 1.6) + [0, 1, 2, 3, 4, 5].map((i) => fl(el(-31 + i * 9 + (i > 2 + k - 1 ? 18 : 0), y, 4.2, 4), ['#a3271f', '#1d6b4a', '#c98f22'][k], 1.6)).join('')).join('')) + fist(38, 184, skin, 0.95) + fist(122, 184, skin, 0.95);
  },
  j_segnapunti() {
    const w = '#f1ead8';
    const slate = '#3b4a46';
    const tally = (x, y, n) => { let d = ''; for (let i = 0; i < Math.min(n, 4); i++) d += `M${x + i * 6} ${y}l1 14`; if (n > 4) d += `M${x - 4} ${y + 12}l28 -10`; return ln(d, 2.4, w); };
    return arm('M56 196V212H42', '#8a5a34', 7) + arm('M104 196V212H118', '#8a5a34', 7) + arm('M30 120Q10 134 18 160', '#8a5a34', 8)
      + vol('M26 22H134V196H26Z', '#9a6a3a', { dots: 90, box: [26, 22, 134, 196], hatch: true }) + vol('M36 32H124V186H36Z', slate, { dots: 90, box: [36, 32, 124, 186], light: 0.15 }) + ln('M80 34V74M80 142V184M40 50H120', 2, w)
      + `<text x="58" y="46" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="13" fill="${w}">NOI</text><text x="102" y="46" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="13" fill="${w}">LORO</text>` + tally(48, 55, 2) + tally(92, 55, 5) + tally(48, 156, 3) + tally(92, 156, 5)
      + features(80, 104, 'angry', { skin: '#5d716b', nose: 'ball', noseS: 1.2, noseC: '#6f857e', mouthY: 26, mouthW: 18, eyeR: 14, odd: 0.8, gapX: 20, brow: w, browW: 7, gap: 1, veins: true })
      + arm('M130 116Q152 108 146 76', '#8a5a34', 8) + at(144, 68, vol('M-4 -24H4V6H-4Z', w, { dots: 4, box: [-4, -24, 4, 6] }), { r: -14 }) + fist(145, 76, '#c98f5a', 0.95) + fist(18, 162, '#c98f5a', 0.95) + drops([16, 60, -40], [20, 90, -60]);
  },
};
function button3(x) { return [150, 166, 182].map((y) => fl(el(x, y, 2.4), '#d9b45a', 1.4)).join(''); }

export async function drawJolly(out) {
  await Promise.all(Object.entries(JOLLY).map(async ([id, draw]) => fs.writeFile(`${out}/${id}.png`, await pixelate(draw(), 216, 296, { vw: V[0], vh: V[1], colors: 48, background: PAPER }))));
}
