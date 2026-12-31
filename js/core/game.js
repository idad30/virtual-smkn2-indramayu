/* Game runtime: mengatur status, update, dan render secara terpusat. */
import { pemain, dunia } from '../state.js';
import { perbaruiPemain } from '../player.js';
import { perbaruiWaktu } from '../events.js';
import { perbaruiLokasi } from '../world.js';
import { gambarDunia } from '../render.js';
import { perbaruiHUD } from '../ui.js';
import { simpanPermainan } from '../save.js';
let waktuSebelumnya=0, simpanAkumulasi=0;
export function langkahGame(waktu){const dt=Math.min(.05,(waktu-waktuSebelumnya)/1000||0);waktuSebelumnya=waktu;if(pemain.gameAktif&&!pemain.jeda){perbaruiPemain(dt);perbaruiLokasi();perbaruiWaktu(dt);gambarDunia();perbaruiHUD();simpanAkumulasi+=dt;if(simpanAkumulasi>8){simpanPermainan();simpanAkumulasi=0}}requestAnimationFrame(langkahGame)}
