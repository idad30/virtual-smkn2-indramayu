/* sprites.js — memuat sprite sheet, membersihkan putih, dan menggambar karakter Canvas 2D bila aset belum tersedia. */
const file={utama:'assets/karakter-utama.png',putih:'assets/pose-taruna-putih.png',warpack:'assets/pose-warpack.png'};
export const KOORDINAT_POSE={
 tarunaPutih:{poseBerdiri:[0,0,1,1],poseJalan1:[0,0,1,1],poseJalan2:[0,0,1,1],poseLari:[0,0,1,1]},
 taruniPutih:{poseBerdiri:[0,0,1,1],poseJalan1:[0,0,1,1],poseJalan2:[0,0,1,1],poseLari:[0,0,1,1]},
 tarunaWarpack:{poseBerdiri:[0,0,1,1],poseJalan1:[0,0,1,1],poseJalan2:[0,0,1,1],poseLari:[0,0,1,1]},
 taruniWarpack:{poseBerdiri:[0,0,1,1],poseJalan1:[0,0,1,1],poseJalan2:[0,0,1,1],poseLari:[0,0,1,1]}
};
const gambar={};
function transparan(im){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4){const r=d.data[i],g=d.data[i+1],b=d.data[i+2];if(r>238&&g>238&&b>238)d.data[i+3]=0;else if(r>218&&g>218&&b>218)d.data[i+3]*=Math.max(0,(255-Math.min(r,g,b))/37)}x.putImageData(d,0,0);return c}
export async function muatSprite(){for(const[k,p]of Object.entries(file)){try{const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=p});gambar[k]=transparan(im)}catch(e){console.warn('Sprite belum tersedia, memakai karakter Canvas:',p)}}}
export function gambarPose(ctx,jenis,pose,x,y,w,h){const im=jenis.toLowerCase().includes('warpack')?gambar.warpack:gambar.putih;if(!im)return false;const group=KOORDINAT_POSE[jenis];const[sx,sy,sw,sh]=KOORDINAT_POSE[group]?.[pose]||[0,0,im.width,im.height];ctx.drawImage(im,sx,sy,sw,sh,x-w/2,y-h,w,h);return true}
function jalur(ctx,points,fill,stroke='#171717',line=3){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke()}
function oval(ctx,x,y,rx,ry,fill,stroke='#171717',line=3){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke()}
function garis(ctx,x1,y1,x2,y2,color='#171717',line=3){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=line;ctx.lineCap='round';ctx.stroke()}
function teks(ctx,s,x,y,size=8,color='#fff'){ctx.font='900 '+size+'px system-ui';ctx.textAlign='center';ctx.lineWidth=2.5;ctx.strokeStyle='#17202b';ctx.strokeText(s,x,y);ctx.fillStyle=color;ctx.fillText(s,x,y)}
/* Gambar karakter semi-chibi lengkap sebagai fallback sampai sprite PNG tersedia. */
export function gambarTaruniCanvas(ctx,x,y,w,h,kostum,gerak=0){gambarKarakterCanvas(ctx,x,y,w,h,kostum,true,gerak)}
export function gambarKarakterCanvas(ctx,x,y,w,h,kostum='putih',taruni=false,gerak=0){
 const s=w/100, ay=y-h, navy='#102b55', putih='#f7f7f2', kulit='#bd805d', outline='#171717', baju=kostum==='putih'?putih:navy;
 ctx.save();ctx.translate(x,0);ctx.scale(s,s);const top=ay/s;
 oval(ctx,0,y/s-3/s,24,6,'#0005','none',0);
 const langkah=gerak?Math.sin(gerak)*5:0;
 // kaki dan sepatu
 jalur(ctx,[[-12,top+112],[-4,top+112],[-7+langkah,top+160],[-18+langkah,top+160]],putih,outline,3);
 jalur(ctx,[[5,top+112],[14,top+112],[20-langkah,top+158],[9-langkah,top+158]],putih,outline,3);
 oval(ctx,-15+langkah,top+160,13,5,'#17191c');oval(ctx,13-langkah,top+158,14,5,'#17191c');
 // lengan
 jalur(ctx,[[-20,top+35],[-29,top+43],[-26,top+91],[-18,top+91],[-15,top+58]],baju,outline,4);
 jalur(ctx,[[20,top+35],[29,top+43],[26,top+91],[18,top+91],[15,top+58]],baju,outline,4);
 oval(ctx,-23,top+93,6,7,kulit);oval(ctx,23,top+93,6,7,kulit);
 // badan kemeja
 jalur(ctx,[[-19,top+31],[19,top+31],[22,top+112],[-22,top+112]],baju,outline,4);
 if(kostum==='putih'){garis(ctx,-19,top+106,19,top+106,'#171717',4);garis(ctx,-19,top+111,19,top+111,'#171717',3);teks(ctx,'TKJ',10,top+54,7,'#bd8b27');teks(ctx,'NAMA',-9,top+54,4,'#17202b')}
 else{garis(ctx,-19,top+47,19,top+47,'#080f20',4);garis(ctx,-19,top+52,19,top+52,'#080f20',3);ctx.strokeStyle=outline;ctx.lineWidth=2;ctx.strokeRect(-16,top+61,12,13);ctx.strokeRect(4,top+61,12,13);teks(ctx,'TKJ',10,top+70,6,'#fff')}
 garis(ctx,0,top+35,0,top+106,'#222',1.5);
 // kepala
 oval(ctx,0,top+14,21,24,kulit,outline,4);oval(ctx,-21,top+17,4,7,kulit);oval(ctx,21,top+17,4,7,kulit);
 if(taruni){oval(ctx,0,top+10,25,29,putih,outline,4);ctx.fillStyle=kulit;ctx.beginPath();ctx.ellipse(0,top+15,14,17,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle=outline;ctx.lineWidth=2;ctx.stroke();jalur(ctx,[[-18,top+25],[-16,top+43],[-11,top+47],[11,top+47],[16,top+43],[18,top+25],[12,top+30],[0,top+33],[-12,top+30]],putih,outline,2.5);oval(ctx,0,top-8,6,5,putih,outline,2)}
 else{ctx.fillStyle='#181513';ctx.beginPath();ctx.moveTo(-19,top+8);ctx.quadraticCurveTo(-20,top-14,-3,top-12);ctx.quadraticCurveTo(15,top-17,20,top+5);ctx.lineTo(13,top+1);ctx.lineTo(6,top+4);ctx.lineTo(-2,top+1);ctx.lineTo(-12,top+5);ctx.closePath();ctx.fill();ctx.strokeStyle=outline;ctx.lineWidth=3;ctx.stroke()}
 oval(ctx,-8,top+14,3,4,'#fff',outline,1);oval(ctx,8,top+14,3,4,'#fff',outline,1);oval(ctx,-8,top+15,1.5,2.5,'#171717','none',0);oval(ctx,8,top+15,1.5,2.5,'#171717','none',0);garis(ctx,-4,top+27,4,top+27,'#713e35',1.5);
 if(kostum==='putih'){jalur(ctx,[[-21,top-5],[-17,top-18],[17,top-18],[21,top-5]],'#f4f5f3',outline,3);oval(ctx,0,top-17,20,4,'#fff',outline,2);oval(ctx,0,top-18,5,4,'#d8ad36',outline,1)}
 else{jalur(ctx,[[-22,top-4],[-17,top-13],[17,top-13],[22,top-4]],navy,outline,3);teks(ctx,'TKJ',0,top-6,5,'#fff')}
 if(kostum!=='putih'){oval(ctx,31,top+89,7,6,'#bd805d');garis(ctx,29,top+87,36,top+81,'#151515',4);oval(ctx,39,top+102,14,20,'none','#168bd0',4)}
 ctx.restore();
}
