/* Perhitungan gerak pemain dan konsumsi energi saat berlari. */
import { KONFIG } from '../config.js';
export function hitungGerak(arah,lari,dt){return arah*(lari?KONFIG.gerak.lari:KONFIG.gerak.jalan)*dt}
