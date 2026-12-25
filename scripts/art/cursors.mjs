// La mano sul tavolo: tre cursori a pixel.
import { createRequire } from 'node:module';
const sharp = createRequire(import.meta.url)('sharp');

const COLORS = { '#': [23, 16, 12], o: [247, 240, 220], s: [201, 182, 146] };
const HANDS = {
  freccia: ['##', '#o#', '#oo#', '#ooo#', '#oooo#', '#ooooo#', '#oooooo#', '#ooooooo#', '#oooo####', '#oo#oo#', '#o# #oo#', '##  #oo#', '     ##'],
  indica: ['   ##', '  #oo#', '  #oo#', '  #oo#', '  #oo###', '  #oo#oo###', '  #oo#oo#oo#', '###oo#oo#oo#', '#oooooooooo#', '#oooooooooo#', ' #ooooooooo#', '  #oooooooo#', '  #ssssssss#', '   ########'],
  prende: ['', '', '', '   ## ## ##', '  #oo#oo#oo#', '  #oo#oo#oo#', '  #oooooooo##', ' ##ooooooooo#', '#oooooooooo#', '#oooooooooo#', ' #ooooooooo#', '  #oooooooo#', '  #ssssssss#', '   ########'],
};

export async function drawCursors(folder) {
  await Promise.all(Object.entries(HANDS).map(([name, rows]) => {
    const side = 16;
    const pixels = Buffer.alloc(side * side * 4);
    rows.forEach((row, y) => [...row].forEach((mark, x) => {
      if (COLORS[mark]) pixels.set([...COLORS[mark], 255], (y * side + x) * 4);
    }));
    return sharp(pixels, { raw: { width: side, height: side, channels: 4 } })
      .resize(32, 32, { kernel: 'nearest' }).png().toFile(`${folder}/${name}.png`);
  }));
}
