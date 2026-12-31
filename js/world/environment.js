/* Palet lingkungan pesisir Indramayu untuk waktu harian. */
export function paletWaktu(jam){if(jam<5.5||jam>=19)return{atas:'#152746',bawah:'#536b89',laut:'#285b7c'};if(jam<8)return{atas:'#e9a17c',bawah:'#b8dfe9',laut:'#58a9c2'};if(jam<16.5)return{atas:'#5bbbe7',bawah:'#d8f2fa',laut:'#3199bb'};return{atas:'#df826b',bawah:'#f2c49a',laut:'#397f9c'}}
