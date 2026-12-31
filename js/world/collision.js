/* Deteksi jarak pemain terhadap zona interaksi. */
export function dalamZona(x,zona,jarak=70){return x>=zona.x-jarak&&x<=zona.x+zona.w+jarak}
