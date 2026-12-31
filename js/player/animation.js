/* Pemilih frame animasi berdasarkan kecepatan dan arah pemain. */
export function pilihPose(bergerak,lari,waktu){if(!bergerak)return'poseBerdiri';if(lari)return'poseLari';return Math.floor(waktu*7)%2?'poseJalan1':'poseJalan2'}
