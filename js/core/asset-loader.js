/* Pemuatan aset gambar dengan cache dan fallback yang aman. */
const cache=new Map();
export function muatGambar(url){if(cache.has(url))return cache.get(url);const promise=new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=url});cache.set(url,promise);return promise}
export async function muatDaftarAset(daftar){return Object.fromEntries(await Promise.all(Object.entries(daftar).map(async([k,v])=>[k,await muatGambar(v)])))}
