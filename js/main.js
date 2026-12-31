const canvas=document.querySelector('#world'),ctx=canvas.getContext('2d');const $=s=>document.querySelector(s);
let W=innerWidth,H=innerHeight,dpr=1;function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}addEventListener('resize',resize);resize();
const places=[{x:0,w:520,name:'Kos Taruna',type:'kos',color:'#b77b50'},{x:600,w:760,name:'Gerbang SMKN 2 Indramayu',type:'gate',color:'#d7b45e'},{x:1450,w:900,name:'Lapangan Apel',type:'field',color:'#72a66c'},{x:2500,w:760,name:'Gedung TKJ',type:'class',color:'#d5d0bd'},{x:3400,w:800,name:'Laboratorium Jaringan TKJ',type:'lab',color:'#aebac4'},{x:4300,w:650,name:'Kantin Sekolah',type:'canteen',color:'#d8a65c'}];
const state={x:180,y:0,gender:'taruna',outfit:'putih',money:15000,health:100,energy:100,hunger:90,thirst:90,focus:100,discipline:100,minute:390,day:1,started:false,walking:false,run:false,last:0,near:null,crimp:0,insideRoom:null};
const ground=()=>H*.78;state.y=ground()-54;let keys={},camera=0;
function text(t,x,y,size=16,color='#fff',align='center'){ctx.font='800 '+size+'px system-ui';ctx.textAlign=align;ctx.lineWidth=3;ctx.strokeStyle='#17202b';ctx.strokeText(t,x,y);ctx.fillStyle=color;ctx.fillText(t,x,y)}
function poly(points,fill,stroke='#24313b',line=3){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke()}
function isoBuilding(p){const x=p.x-camera+W*.38,g=H*.72,wide=Math.min(260,p.w*.42),deep=100,high=105;const topY=g-65;
 const A=[x-wide/2,topY],B=[x,topY-deep/2],C=[x+wide/2,topY],D=[x,topY+deep/2];
 const E=[A[0],A[1]+high],F=[B[0],B[1]+high],G=[C[0],C[1]+high],I=[D[0],D[1]+high];
 const wall=p.type==='lab'?'#c8d4d9':p.type==='canteen'?'#d8ae70':p.type==='kos'?'#bd875f':'#d9c78e';
 poly([A,D,I,E],wall);poly([D,C,G,I],p.type==='gate'?'#b99a55':'#a97755');poly([A,B,C,D],p.type==='gate'?'#e6cb78':'#a85f43');
 if(p.type==='gate'){poly([[x-65,topY-6],[x,topY-42],[x+65,topY-6],[x,topY+28]],'#d9bb68');text('SMKN 2 INDRAMAYU',x,topY-48,14,'#fff0b3')}
 else {for(let k=0;k<3;k++){const wx=x-65+k*48;poly([[wx,topY-15],[wx+22,topY-26],[wx+22,topY+8],[wx,topY+19]],'#78b9ce','#263d4c',2)}}
 if(p.type==='lab'){poly([[x+25,topY-28],[x+72,topY-50],[x+72,topY+5],[x+25,topY+28]],'#243c52');for(let q=0;q<3;q++){ctx.fillStyle='#55e18a';ctx.fillRect(x+42,topY-22+q*12,5,5)}}
 if(p.type==='canteen'){poly([[x-30,topY+5],[x+32,topY-26],[x+32,topY+8],[x-30,topY+39]],'#f3d7a1')}
 text(p.name,x,topY-high-12,13,'#fff')}
function drawInterior(p){const night=state.minute<330||state.minute>1080;const bg=p.type==='lab'?'#b9c9ce':p.type==='canteen'?'#e8c88d':p.type==='kos'?'#d8b995':'#d8d4c7';ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.fillStyle='#b5d3df';ctx.fillRect(0,0,W,H*.38);
 // floor plane and wall corner for an explorable room view
 poly([[0,H*.38],[W*.5,H*.18],[W,H*.38],[W,H],[W*.5,H*.78],[0,H]],'#d5c6a5','#39434b',4);
 poly([[0,H*.38],[W*.5,H*.18],[W*.5,H*.78],[0,H]],'#e9dfc9','#39434b',4);
 poly([[W*.5,H*.18],[W,H*.38],[W,H],[W*.5,H*.78]],'#c9bda8','#39434b',4);
 // windows
 for(let i=0;i<2;i++){let x=W*.12+i*W*.2;poly([[x,H*.28],[x+W*.12,H*.23],[x+W*.12,H*.42],[x,H*.47]],'#83c5dc','#35424a',4);ctx.strokeStyle='#35424a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x+W*.06,H*.255);ctx.lineTo(x+W*.06,H*.445);ctx.stroke()}
 if(p.type==='lab'){for(let i=0;i<3;i++){let x=W*.12+i*W*.24,y=H*.52;poly([[x,y],[x+W*.13,y-H*.07],[x+W*.13,y+H*.06],[x,y+H*.13]],'#4b5964');poly([[x+8,y-8],[x+W*.12,y-H*.075],[x+W*.12,y-H*.015],[x+8,y+.04*H]],'#233b52');ctx.fillStyle='#55e18a';ctx.fillRect(x+W*.075,y-H*.045,8,8)}poly([[W*.68,H*.26],[W*.9,H*.18],[W*.9,H*.48],[W*.68,H*.56]],'#263e53');text('SERVER RACK',W*.79,H*.22,13,'#fff');}
 else if(p.type==='class'){poly([[W*.58,H*.25],[W*.9,H*.16],[W*.9,H*.42],[W*.58,H*.52]],'#39745d');text('JARINGAN KOMPUTER',W*.74,H*.3,15,'#fff');for(let i=0;i<3;i++){let x=W*.12+i*W*.23;poly([[x,H*.62],[x+W*.16,H*.55],[x+W*.16,H*.61],[x,H*.69]],'#8a5939');poly([[x+W*.02,H*.69],[x+W*.04,H*.69],[x+W*.04,H*.82],[x+W*.02,H*.82]],'#5b4130')}}
 else if(p.type==='canteen'){poly([[W*.55,H*.48],[W*.91,H*.34],[W*.91,H*.64],[W*.55,H*.78]],'#9a6340');for(let i=0;i<5;i++){ctx.fillStyle='#dba74e';ctx.beginPath();ctx.ellipse(W*.62+i*W*.055,H*.48-i*H*.025,12,8,0,0,7);ctx.fill()}text('ETALASE MAKANAN',W*.73,H*.31,15,'#fff')}
 else if(p.type==='kos'){poly([[W*.15,H*.57],[W*.48,H*.45],[W*.62,H*.52],[W*.29,H*.66]],'#6b91aa');poly([[W*.15,H*.57],[W*.29,H*.66],[W*.29,H*.79],[W*.15,H*.7]],'#e9e2d6');poly([[W*.29,H*.66],[W*.62,H*.52],[W*.62,H*.65],[W*.29,H*.79]],'#b8a6a0');poly([[W*.68,H*.35],[W*.83,H*.3],[W*.83,H*.64],[W*.68,H*.69]],'#8b6547');text('KAMAR TARUNA',W*.76,H*.27,14,'#fff')}
 else {poly([[W*.6,H*.42],[W*.88,H*.32],[W*.88,H*.7],[W*.6,H*.8]],'#536b83');text('AREA SEKOLAH',W*.75,H*.28,14,'#fff')}
 drawPlayer(W*.48+(state.roomX||0),H*.68+(state.roomY||0));ctx.fillStyle='#071522dd';ctx.fillRect(0,0,W,52);text(p.name+' — INTERIOR',W/2,33,18,'#fff');
}
function drawWorld(){if(state.insideRoom){drawInterior(state.insideRoom);return}let g=H*.72,minute=state.minute,night=minute<330||minute>1080;let sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,night?'#172b49':minute>960?'#e98d67':'#78bde0');sky.addColorStop(1,night?'#59657a':'#d8e8df');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 // laut dan garis pantai sebagai lapisan parallax
 ctx.fillStyle=night?'#244e70':'#48a9c2';ctx.fillRect(0,H*.38,W,H*.2);for(let i=0;i<10;i++){let xx=((i*170-camera*.18)%(W+170)+W+170)%(W+170)-70;ctx.strokeStyle='#c4eef0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(xx,H*.52+i%3*8);ctx.lineTo(xx+60,H*.52+i%3*8);ctx.stroke()}
 ctx.fillStyle='#6e9d68';ctx.fillRect(0,H*.57,W,H*.18);
 // bidang tanah isometrik
 poly([[0,g-70],[W*.5,g-190],[W,g-70],[W,g+120],[W*.5,g+5],[0,g+120]],'#8eaa75','#526e58',2);
 // paving jalan isometrik
 poly([[0,g+8],[W*.5,g-95],[W,g+8],[W,g+78],[W*.5,g-25],[0,g+78]],'#737b7e','#40484d',2);
 for(let i=-2;i<8;i++){let xx=i*190-(camera*.45%190);poly([[xx,g+20],[xx+95,g-27],[xx+120,g-14],[xx+25,g+34]],'#d5c89b','none',0)}
 // bangunan tersusun dalam ruang, belakang ke depan
 for(const p of places)isoBuilding(p);
 // pohon isometrik
 for(let i=0;i<8;i++){let x=(i*190-camera*.65)%(W+150);ctx.fillStyle='#704b31';ctx.fillRect(x,g-10,9,43);ctx.fillStyle='#397b50';ctx.beginPath();ctx.ellipse(x+4,g-20,25,32,0,0,Math.PI*2);ctx.fill()}
 drawPlayer(state.x-camera,g-30)}
function drawPlayer(x,y){let bob=state.walking?Math.sin(performance.now()/110)*2:0;ctx.save();ctx.translate(x,y+bob);ctx.scale(.9,.9);ctx.lineWidth=3;ctx.strokeStyle='#17202b';
 // shadow
 ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(0,34,18,7,0,0,Math.PI*2);ctx.fill();
 // legs
 ctx.fillStyle='#f5f3e9';ctx.fillRect(-12,4,10,25);ctx.strokeRect(-12,4,10,25);ctx.fillRect(3,4,10,25);ctx.strokeRect(3,4,10,25);ctx.fillStyle='#17191d';ctx.fillRect(-15,27,14,7);ctx.fillRect(2,27,14,7);
 // torso
 const outfitColors={putih:'#f6f5ed',warpack:'#172c50',pramuka:'#80552f',olahraga:'#173e79'};ctx.fillStyle=outfitColors[state.outfit]||outfitColors.putih;ctx.fillRect(-17,-30,34,37);ctx.strokeRect(-17,-30,34,37);
 if(state.outfit==='warpack'){ctx.fillStyle='#080e18';ctx.fillRect(-17,-13,34,7);ctx.strokeRect(-12,-25,10,10);ctx.strokeRect(3,-25,10,10);ctx.fillStyle='#fff';ctx.font='bold 6px Arial';ctx.fillText('TKJ',4,-18)}
 else if(state.outfit==='pramuka'){ctx.fillStyle='#e2c58b';ctx.fillRect(-13,-23,7,5);ctx.fillRect(5,-23,7,5);ctx.fillStyle='#8d2020';ctx.fillRect(-2,-27,4,24)}
 else if(state.outfit==='olahraga'){ctx.fillStyle='#fff';ctx.fillRect(-2,-27,4,29);ctx.fillStyle='#d9b64e';ctx.fillRect(-13,-23,7,5)}
 else{ctx.fillStyle='#d9b64e';ctx.fillRect(-13,-23,7,5);ctx.fillStyle='#222';ctx.fillRect(4,-23,8,5)}
 // head and face
 ctx.fillStyle='#bd805d';ctx.beginPath();ctx.arc(0,-43,16,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.fillStyle=state.gender==='taruni'?'#f5f3ed':'#17191d';ctx.beginPath();ctx.arc(0,-49,17,Math.PI,Math.PI*2);ctx.fill();if(state.gender==='taruni'){ctx.fillRect(-17,-48,34,20);ctx.fillStyle='#bd805d';ctx.beginPath();ctx.ellipse(0,-43,11,13,0,0,Math.PI*2);ctx.fill()}
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(5,-44,3,0,7);ctx.fill();ctx.fillStyle='#171717';ctx.beginPath();ctx.arc(6,-44,1.5,0,7);ctx.fill();ctx.restore()}
function updateHud(){for(const [id,v] of [['health',state.health],['energy',state.energy],['hunger',state.hunger],['thirst',state.thirst],['focus',state.focus]]){$('#'+id).textContent=Math.round(v);$('#'+id+'bar').style.width=v+'%'}$('#money').textContent='Rp'+state.money.toLocaleString('id-ID');$('#clock').textContent=String(Math.floor(state.minute/60)%24).padStart(2,'0')+':'+String(Math.floor(state.minute%60)).padStart(2,'0');$('#day').textContent=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'][(state.day-1)%7];$('#discipline').textContent=Math.round(state.discipline);$('#outfit').textContent=({putih:'PDH Putih',warpack:'Warpack TKJ',pramuka:'Seragam Pramuka',olahraga:'Seragam Olahraga'})[state.outfit]||'PDH Putih';$('#schedule').textContent=state.minute<420?'Persiapan apel':state.minute<600?'Pembelajaran':state.minute<900?'Kegiatan sekolah':'Waktu pulang'}
function nearPlace(){return places.find(p=>Math.abs(state.x-(p.x+p.w/2))<=Math.min(150,Math.max(65,p.w*.18)))}
function show(title,msg,buttons=[]){$('#dialogTitle').textContent=title;$('#dialogText').textContent=msg;$('#dialogChoices').replaceChildren();for(const b of buttons){let el=document.createElement('button');el.textContent=b.label;el.onclick=()=>{$('#dialog').hidden=true;b.run()};$('#dialogChoices').append(el)}$('#dialog').hidden=false}
function enterRoom(p){state.insideRoom=p;state.roomX=0;state.roomY=0;state.walking=false;$('#exitRoom').hidden=false;$('#location').textContent=p.name+' (di dalam)';}
function leaveRoom(){state.insideRoom=null;state.walking=false;$('#exitRoom').hidden=true;updateHud()}
function roomAction(){const p=state.insideRoom;if(!p)return;
 if(p.type==='kos'){show('Kos Taruna','Kamar kos adalah tempat beristirahat dan mengatur persiapan sekolah.',[{label:'Tidur / istirahat',run:()=>{state.energy=100;state.health=Math.min(100,state.health+20);state.minute=360;save();updateHud()}},{label:'Keluar ruangan',run:leaveRoom}]);return}
 if(p.type==='class'){show('Kelas TKJ','Belajar teori jaringan komputer untuk meningkatkan fokus dan kemampuan.',[{label:'Belajar teori',run:()=>{state.focus=Math.min(100,state.focus+12);state.energy=Math.max(0,state.energy-8);state.minute=Math.min(1439,state.minute+45);save();updateHud()}},{label:'Keluar ruangan',run:leaveRoom}]);return}
 if(p.type==='lab'){show('Laboratorium Jaringan',state.outfit!=='warpack'?'Praktik membutuhkan Warpack TKJ. Ganti kostum terlebih dahulu.':'Pilih aktivitas praktik jaringan.',[{label:'Latihan crimping T568B',run:()=>{if(state.outfit!=='warpack'){show('Kostum belum sesuai','Ganti ke Warpack TKJ sebelum praktik.');return}crimp()}},{label:'Keluar ruangan',run:leaveRoom}]);return}
 if(p.type==='canteen'){show('Kantin sekolah','Pilih makanan atau minuman.',[{label:'Es teh — Rp3.000',run:()=>buy(3000,'thirst',35)},{label:'Gorengan — Rp1.000',run:()=>buy(1000,'hunger',12)},{label:'Nasi ayam — Rp10.000',run:()=>buy(10000,'hunger',45)},{label:'Keluar ruangan',run:leaveRoom}]);return}
}
function action(){if(state.insideRoom){roomAction();return}const p=nearPlace();if(!p){show('Tidak ada interaksi','Dekati pintu atau area depan gedung untuk berinteraksi.');return}
 if(['kos','class','lab','canteen'].includes(p.type)){enterRoom(p);show('Memasuki '+p.name,'Kamu sudah masuk. Tekan E untuk berinteraksi dengan fasilitas ruangan, atau gunakan tombol KELUAR RUANGAN.');return}
 if(p.type==='gate')show('Gerbang sekolah','Selamat datang di SMKN 2 Indramayu. Pastikan seragam sesuai jadwal.');
 if(p.type==='field')show('Lapangan apel',state.outfit!=='putih'?'Apel pagi wajib menggunakan PDH putih. Ganti seragam terlebih dahulu.':'Kamu mengikuti apel pagi. Disiplin terjaga.',[{label:'Ikut apel',run:()=>{if(state.outfit==='putih'){state.discipline=Math.min(100,state.discipline+2);state.focus=Math.min(100,state.focus+5)}else state.discipline=Math.max(0,state.discipline-10);save();updateHud()}}]);
}
function changeOutfit(){show('Lemari Seragam','Pilih seragam yang ingin dipakai. Warpack TKJ digunakan untuk praktik di laboratorium jaringan.',[{label:'PDH Putih',run:()=>setOutfit('putih')},{label:'Warpack TKJ',run:()=>setOutfit('warpack')},{label:'Seragam Pramuka',run:()=>setOutfit('pramuka')},{label:'Seragam Olahraga',run:()=>setOutfit('olahraga')}]);}
function setOutfit(name){state.outfit=name;updateHud();save();show('Seragam diganti','Sekarang kamu memakai '+({putih:'PDH Putih',warpack:'Warpack TKJ',pramuka:'Seragam Pramuka',olahraga:'Seragam Olahraga'})[name]+'.');}
function buy(price,stat,amount){if(state.money<price){show('Uang tidak cukup','Uang saku kamu belum cukup untuk membeli ini.');return}state.money-=price;state[stat]=Math.min(100,state[stat]+amount);save()}
function crimp(){const colors=['Putih Oranye','Oranye','Putih Hijau','Biru','Putih Biru','Hijau','Putih Coklat','Coklat'];crimpStep(colors,0,0)}
function crimpStep(colors,idx,errors){if(idx>=colors.length){state.focus=Math.min(100,state.focus+8);state.energy=Math.max(0,state.energy-5);state.crimp=(state.crimp||0)+1;save();updateHud();show('Mini game selesai!','Kabel berhasil disusun dengan urutan T568B. Benar: 8/8 • Kesalahan: '+errors+'. Fokus +8, energi -5.',[{label:'Main lagi',run:crimp},{label:'Selesai',run:()=>{}}]);return}const options=colors.slice().sort((a,b)=>((a.charCodeAt(0)*31+idx*17)%13)-((b.charCodeAt(0)*31+idx*17)%13));show('Mini game: Crimping T568B','Pilih warna kabel untuk pin '+(idx+1)+' dari 8.'+(errors?' Kesalahan: '+errors+'. Coba lagi.':''),options.map(color=>({label:color,run:()=>{if(color===colors[idx])crimpStep(colors,idx+1,errors);else crimpStep(colors,idx,errors+1)}})))}
function save(){try{const data={x:state.x,gender:state.gender,outfit:state.outfit,money:state.money,health:state.health,energy:state.energy,hunger:state.hunger,thirst:state.thirst,focus:state.focus,discipline:state.discipline,minute:state.minute,day:state.day,started:true};localStorage.setItem('tkj-simulator-save',JSON.stringify(data))}catch(err){console.warn('Penyimpanan tidak tersedia',err)}}
function load(){try{let d=JSON.parse(localStorage.getItem('tkj-simulator-save'));if(d){Object.assign(state,d);state.last=0;state.walking=false;state.run=false;state.minute=Math.max(0,Math.min(1439,Number(state.minute)||390));state.day=Math.max(1,Number(state.day)||1)}}catch{}}
function start(){state.last=0;state.started=true;$('#menu').hidden=true;$('#hud').hidden=false;$('#touch').hidden=!('ontouchstart'in window);updateHud();save()}
$('#start').onclick=start;$('#continue').onclick=()=>{load();start()};document.querySelectorAll('[data-gender]').forEach(b=>b.onclick=()=>{state.gender=b.dataset.gender;document.querySelectorAll('[data-gender]').forEach(x=>x.classList.toggle('selected',x===b))});$('#closeDialog').onclick=()=>$('#dialog').hidden=true;$('#exitRoom').onclick=leaveRoom;$('#act').onclick=action;$('#change').onclick=changeOutfit;$('#run').onpointerdown=()=>state.run=true;$('#run').onpointerup=()=>state.run=false;$('#run').onpointerleave=()=>state.run=false;
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key==='Shift')state.run=true;if((e.key.toLowerCase()==='e'||e.key==='Escape')&&$('#menu').hidden&&!e.repeat)action();if(e.key.toLowerCase()==='c'&&state.started&&!e.repeat)changeOutfit();});addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;if(e.key==='Shift')state.run=false});
let stick={x:0,y:0};const el=$('#stick');el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);stick.active=true;};el.onpointermove=e=>{if(!stick.active)return;let r=el.getBoundingClientRect();stick.x=Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/(r.width/2)));};el.onpointerup=el.onpointercancel=()=>{stick.active=false;stick.x=0};
function loop(t){let dt=Math.min((t-state.last)/1000||0,.05);state.last=t;if(state.started&&$('#dialog').hidden){let dir=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stick.x;let depth=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);state.walking=!!(dir||depth);if(state.insideRoom){state.roomX=Math.max(-W*.30,Math.min(W*.30,(state.roomX||0)+dir*(state.run?260:150)*dt));state.roomY=Math.max(-H*.12,Math.min(H*.12,(state.roomY||0)+depth*(state.run?220:120)*dt));}else{state.x=Math.max(40,Math.min(places[places.length-1].x+places[places.length-1].w-30,state.x+dir*(state.run?260:150)*dt));}const oldMinute=state.minute;state.minute+=dt*0.5;if(state.minute>=1440){state.minute-=1440;state.day++;state.money+=15000;show('Hari baru','Uang saku harian Rp15.000 sudah diterima.')} if(Math.floor(state.minute)!==Math.floor(oldMinute)){state.hunger=Math.max(0,state.hunger-.025);state.thirst=Math.max(0,state.thirst-.04);state.energy=Math.max(0,state.energy-(state.run ? .05 : .015));state.focus=Math.max(0,state.focus-.01);if(state.hunger===0||state.thirst===0){state.health=Math.max(0,state.health-.03)}if(state.health===0){state.x=180;state.health=60;state.energy=70;show('Dibawa ke UKS','Kamu beristirahat di UKS sebelum kembali beraktivitas.')}}let p=nearPlace();state.near=p;$('#location').textContent=state.insideRoom?state.insideRoom.name+' (di dalam)':(p?.name||'Jalan sekolah');updateHud();if(t%5000<30)save()}camera=Math.max(0,state.x-W*.43);drawWorld();requestAnimationFrame(loop)}requestAnimationFrame(loop);
if('ontouchstart'in window)$('#touch').hidden=false;
