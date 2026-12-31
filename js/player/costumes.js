/* Daftar kostum dan validasi seragam sesuai aktivitas sekolah. */
export const KOSTUM={putih:{nama:'PDH Putih',wajib:['apel','teori']},warpack:{nama:'Warpack TKJ',wajib:['praktik']}};
export function kostumSesuai(kostum,aktivitas){return KOSTUM[kostum]?.wajib.includes(aktivitas)??false}
