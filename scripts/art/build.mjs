// npm run art: redraws every generated sprite. Deterministic, safe to rerun.
import { drawCursors } from './cursors.mjs';
import { drawJolly } from './jolly.mjs';
import { drawPlaces } from './places.mjs';
import { drawPortraits } from './portraits.mjs';

await Promise.all([drawPortraits('src/assets/portraits'), drawJolly('src/assets/jokers'), drawPlaces('src/assets/places'), drawCursors('src/assets/ui')]);
