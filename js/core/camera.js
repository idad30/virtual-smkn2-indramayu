/* Kamera horizontal dengan dead-zone agar gerakan pemain tidak terasa kaku. */
import { pemain,dunia } from '../state.js';
export function perbaruiKamera(lebarLayar,lebarDunia){const target=pemain.x-lebarLayar*.42;dunia.kameraX=Math.max(0,Math.min(lebarDunia-lebarLayar,target));return dunia.kameraX}
