import * as THREE from "three";
const $=id=>document.getElementById(id);
const probe=document.createElement("canvas");
const supportsWebGL2=!!probe.getContext("webgl2",{failIfMajorPerformanceCaveat:false});
if(!supportsWebGL2){
  // Low-end graphics fallback for devices such as Intel HD 4000: playable 2D/isometric mode.
  const canvas=$("world"),ctx=canvas.getContext("2d");
  if(!ctx)throw new Error("Browser tidak mendukung Canvas 2D.");
  const saveKey="tkj-life-save-v2";
  const state={money:50000,level:1,xp:0,day:1,clock:420,tutorial:0,done:[],inventory:["Buku catatan","HP"]};
  try{Object.assign(state,JSON.parse(localStorage.getItem(saveKey)||"{}"))}catch{}
  const save=()=>localStorage.setItem(saveKey,JSON.stringify(state));
  const goals=[["teacher","Temui Pak Deni","Bicara dengan guru TKJ di dekat Lab TKJ.",5000],["lab","Masuk ke Lab TKJ","Datangi pintu laboratorium TKJ.",10000],["friend","Sapa teman sekelas","Temukan Raka di depan gedung sekolah.",5000]];
  let goal=Math.min(state.tutorial||0,3),px=0,pz=-5,paused=true,keys={},joy={x:0,y:0},running=false,nearest=null,last=performance.now(),toastTimer=0;
  const places=[
    {id:"school",x:0,z:-48,w:27,d:17,name:"SMKN 2 INDRAMAYU",color:"#e6e0d1"},
    {id:"lab",x:23,z:-23,w:17,d:13,name:"LAB TKJ",color:"#cbd8d8"},
    {id:"canteen",x:-24,z:-22,w:14,d:11,name:"KANTIN",color:"#dfbd83"},
    {id:"store",x:27,z:9,w:15,d:12,name:"TOKO KOMPUTER",color:"#d7d1c3"},
    {id:"kos",x:-26,z:13,w:15,d:13,name:"RUMAH KOS",color:"#d9c3a5"},
    {id:"hall",x:0,z:46,w:18,d:14,name:"BALAI WARGA",color:"#d8d8ca"},{id:"classroom",x:-19,z:-49,w:15,d:12,name:"RUANG KELAS TKJ",color:"#d4dce0"},{id:"library",x:43,z:-45,w:14,d:12,name:"PERPUSTAKAAN",color:"#c9d6c6"}
  ];
  const people=[{id:"teacher",x:17,z:-17,name:"Pak Deni · Guru TKJ",color:"#923e35"},{id:"friend",x:-5,z:-40,name:"Raka · Teman sekelas",color:"#28648a"},{id:"canteen",x:-20,z:-14,name:"Penjaga kantin",color:"#477c55"},{id:"store",x:29,z:4,name:"Penjaga toko",color:"#70549a"},{id:"classroom",x:-15,z:-40,name:"Ketua kelas · Dimas",color:"#276b70"},{id:"library",x:39,z:-38,name:"Petugas perpustakaan",color:"#805b37"}];
  function resize(){const dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.floor(innerWidth*dpr);canvas.height=Math.floor(innerHeight*dpr);canvas.style.width=innerWidth+"px";canvas.style.height=innerHeight+"px";ctx.setTransform(dpr,0,0,dpr,0,0)}
  addEventListener("resize",resize);resize();
  function toast(t){const el=$("toast");el.textContent=t;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2300)}
  function updateMission(){const g=goals[goal];$("mission-title").textContent=g?g[1]:"Hari pertama selesai!";$("mission-desc").textContent=g?g[2]:"Eksplorasi sekolah dan lingkungan kota."; $("mission-progress").style.width=(goal/3*100)+"%";$("mission-step").textContent=goal+" / 3 tujuan"}
  function updateHud(){const h=Math.floor(state.clock/60)%24,m=state.clock%60;$("clock").textContent=String(h).padStart(2,"0")+":"+String(m).padStart(2,"0");$("money").textContent="Rp"+state.money.toLocaleString("id-ID");$("day").textContent=["SENIN","SELASA","RABU","KAMIS","JUMAT","SABTU","MINGGU"][(state.day-1)%7]+" · "+String(state.day).padStart(2,"0")}
  function openPanel(title,html){$("panel-title").textContent=title;$("panel-content").innerHTML=html;$("panel").classList.add("open")}
  function closePanel(){$("panel").classList.remove("open")}
  function complete(id){const g=goals[goal];if(!g||g[0]!==id)return;state.done.push(id);state.money+=g[3];state.xp+=25;goal=Math.min(goal+1,3);state.tutorial=goal;updateMission();updateHud();save();toast(g[1]+" selesai · +Rp"+g[3].toLocaleString("id-ID"))}
  function interact(){if(!nearest){toast("Dekati guru, teman, atau bangunan untuk berinteraksi.");return}
    if(nearest.id==="teacher"){openPanel("Pak Deni · Guru TKJ",'<p>“Selamat datang di jurusan TKJ! Hari ini kita akan mengenal sekolah dan laboratorium.”</p><button class="panel-action" id="ok">MENGERTI</button>');$("ok").onclick=()=>{closePanel();complete("teacher")}}
    else if(nearest.id==="lab"){openPanel("Laboratorium TKJ",'<p>Tempat praktik komputer dan jaringan.</p><div class="row"><span>Router & Switch</span><b>Perangkat jaringan</b></div><div class="row"><span>Kabel UTP</span><b>Media LAN</b></div><button class="panel-action" id="practice">MULAI PRAKTIK</button>');$("practice").onclick=()=>{closePanel();complete("lab");toast("Modul praktik lanjutan akan hadir pada update berikutnya.")}}
    else if(nearest.id==="classroom"){openPanel("Ruang Kelas TKJ",'<p>Pelajaran hari ini: Dasar-Dasar Teknik Jaringan Komputer dan Telekomunikasi.</p><div class="row"><span>Materi</span><b>Topologi LAN</b></div><button class="panel-action" id="attend">IKUTI PELAJARAN</button>');$("attend").onclick=()=>{state.xp+=20;closePanel();save();toast("Pelajaran selesai · +20 XP")}}
    else if(nearest.id==="library"){openPanel("Perpustakaan",'<p>Belajar mandiri untuk menambah pengalaman.</p><button class="panel-action" id="readbook">BACA BUKU JARINGAN</button>');$("readbook").onclick=()=>{state.xp+=15;closePanel();save();toast("Belajar mandiri · +15 XP")}}
    else if(nearest.id==="friend"){openPanel("Raka · Teman sekelas",'<p>“Eh, kamu anak baru TKJ juga? Yuk belajar jaringan bareng!”</p><button class="panel-action" id="hi">SAPA RAKA</button>');$("hi").onclick=()=>{closePanel();complete("friend");toast("Raka: Sampai ketemu di kelas!")}}
    else{openPanel(nearest.name,'<p>Selamat datang! Air mineral tersedia seharga Rp4.000.</p><button class="panel-action" id="buy">BELI AIR MINERAL · Rp4.000</button>');$("buy").onclick=()=>{if(state.money<4000){toast("Uang belum cukup.");return}state.money-=4000;state.inventory.push("Air mineral");save();updateHud();closePanel();toast("Air mineral dibeli.")}}
  }
  $("interact").onclick=interact;$("panel-close").onclick=closePanel;
  $("pause").onclick=()=>{paused=true;$("pause-screen").classList.remove("hidden")};$("continue").onclick=()=>{paused=false;$("pause-screen").classList.add("hidden")};
  $("restart").onclick=()=>{goal=0;state.tutorial=0;state.done=[];updateMission();save();paused=false;$("pause-screen").classList.add("hidden");toast("Tutorial dimulai ulang.")};
  addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==="e"&&!paused)interact();if(e.key==="Escape")$("pause").click()});
  addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
  $("run").addEventListener("pointerdown",()=>running=true);["pointerup","pointercancel","pointerleave"].forEach(ev=>$("run").addEventListener(ev,()=>running=false));
  const joyEl=$("joystick"),stick=$("stick");let joyId=null;
  joyEl.addEventListener("pointerdown",e=>{joyId=e.pointerId;joyEl.setPointerCapture(joyId);moveJoy(e)});joyEl.addEventListener("pointermove",e=>{if(e.pointerId===joyId)moveJoy(e)});
  function moveJoy(e){const r=joyEl.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,len=Math.hypot(dx,dy),s=Math.min(1,42/(len||1));joy.x=dx*s/42;joy.y=dy*s/42;stick.style.transform="translate("+dx*s+"px,"+dy*s+"px)"}
  function resetJoy(){joyId=null;joy={x:0,y:0};stick.style.transform="translate(0,0)"}joyEl.addEventListener("pointerup",resetJoy);joyEl.addEventListener("pointercancel",resetJoy);
  document.querySelectorAll(".quickbar button").forEach(b=>b.onclick=()=>{const type=b.dataset.panel;if(type==="map")openPanel("PETA LINGKUNGAN","<p>SMKN 2 Indramayu · Lab TKJ · Ruang Kelas TKJ · Perpustakaan · Kantin · Toko komputer · Rumah kos · Balai warga.</p>");if(type==="bag")openPanel("TAS SEKOLAH",state.inventory.map(x=>'<div class="row"><span>'+x+'</span><b>Dimiliki</b></div>').join(""));if(type==="status")openPanel("STATUS KARAKTER",'<div class="row"><span>Level</span><b>'+state.level+'</b></div><div class="row"><span>XP</span><b>'+state.xp+'</b></div><div class="row"><span>Saldo</span><b>Rp'+state.money.toLocaleString("id-ID")+'</b></div>');if(type==="phone")openPanel("PONSEL",'<p>Jam simulasi: '+$("clock").textContent+'</p><p>Selamat menjalani hari sebagai siswa TKJ!</p>')});
  function rounded(x,y,w,h,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
  function draw(now){
    const w=innerWidth,h=innerHeight;
    const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,"#83b8cc");sky.addColorStop(.48,"#b9d3c8");sky.addColorStop(1,"#719064");ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    const S=Math.max(4,Math.min(w/155,h/82)),cx=w*.5,cy=h*.54;
    function p(x,z){const ax=x-px,az=z-pz;return [cx+(ax-az)*S*.72,cy+(ax+az)*S*.34]}
    function poly(points,fill,stroke){ctx.beginPath();points.forEach((v,i)=>{const q=p(v[0],v[1]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
    // ground and distant tropical skyline
    ctx.fillStyle="#91a982";ctx.fillRect(0,h*.38,w,h*.62);
    for(let i=0;i<20;i++){const x=(i*137+31)%w,y=h*.35+(i%4)*13;ctx.fillStyle=i%2?"#547d69":"#668d72";ctx.fillRect(x,y,18+(i%3)*8,34+(i%4)*8)}
    // school district blocks and broad asphalt roads
    poly([[-95,-95],[95,-95],[95,95],[-95,95]],"#91a982");
    poly([[-8,-95],[8,-95],[8,95],[-8,95]],"#c1bba9");
    poly([[-95,-7],[95,-7],[95,7],[-95,7]],"#c1bba9");
    poly([[-5,-95],[5,-95],[5,95],[-5,95]],"#414a4e");
    poly([[-95,-4],[95,-4],[95,4],[-95,4]],"#414a4e");
    ctx.save();ctx.strokeStyle="#e8c96d";ctx.lineWidth=2;ctx.setLineDash([12,10]);let a=p(0,-95),b=p(0,95);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);a=p(-95,0);b=p(95,0);ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.restore();
    // campus boundary, paved yard and landscaping
    poly([[-48,-72],[5,-72],[5,-20],[-48,-20]],"#7d9b70");
    poly([[-44,-68],[1,-68],[1,-24],[-44,-24]],"#c5c0a9");
    // parking bays
    for(let i=0;i<5;i++){poly([[-40+i*7,-22],[-37+i*7,-22],[-37+i*7,-17],[-40+i*7,-17]],"#e8e2cf")}
    // buildings and NPCs sorted by depth
    const objects=[...places.map(o=>({kind:"building",...o})),...people.map(o=>({kind:"person",...o}))].sort((a,b)=>(a.x+a.z)-(b.x+b.z));
    function building(o){
      const x=o.x,z=o.z,hw=o.w/2,hd=o.d/2,H=o.id==="school"?8:o.id==="lab"?6:4.5;
      const A=[x-hw,z-hd],B=[x+hw,z-hd],C=[x+hw,z+hd],D=[x-hw,z+hd];
      const lift=q=>[q[0],q[1]-H*1.6];
      // shadow, front and side walls, roof
      poly([A,B,C,D],"#00000022");
      poly([D,C,lift(C),lift(D)],shade(o.color,-18));
      poly([B,C,lift(C),lift(B)],shade(o.color,-35));
      poly([A,B,lift(B),lift(A)],o.color);
      poly([lift(A),lift(B),lift(C),lift(D)],shade(o.color,16),"#52656a");
      // windows and main entrance on front face
      for(let i=0;i<Math.max(2,Math.floor(o.w/7));i++){
        const xx=x-hw+4+i*(o.w-8)/Math.max(1,Math.floor(o.w/7)-1);
        poly([[xx,z-hd-.1],[xx+2.2,z-hd-.1],[xx+2.2,z-hd-.1-H*.7],[xx,z-hd-.1-H*.7]],"#6dabb8");
      }
      poly([[x-2,z-hd-.3],[x+2,z-hd-.3],[x+2,z-hd-.3-H*.78],[x-2,z-hd-.3-H*.78]],"#33495a");
      const label=p(x,z);ctx.fillStyle="#f7f4e8";ctx.font="800 10px Arial";ctx.textAlign="center";ctx.shadowColor="#23313b";ctx.shadowBlur=4;ctx.fillText(o.name,label[0],label[1]-H*S*.65-7);ctx.shadowBlur=0;
    }
    function shade(hex,amt){const n=parseInt(hex.slice(1),16),r=Math.max(0,Math.min(255,(n>>16)+amt)),g=Math.max(0,Math.min(255,((n>>8)&255)+amt)),b=Math.max(0,Math.min(255,(n&255)+amt));return "#"+(1<<24|r<<16|g<<8|b).toString(16).slice(1)}
    for(const o of objects){
      const [x,y]=p(o.x,o.z);
      if(o.kind==="building")building(o);
      else{
        ctx.fillStyle="#0004";ctx.beginPath();ctx.ellipse(x,y+4,8,4,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle=o.color;ctx.beginPath();ctx.moveTo(x-6,y-18);ctx.lineTo(x+6,y-18);ctx.lineTo(x+8,y+2);ctx.lineTo(x-8,y+2);ctx.closePath();ctx.fill();
        ctx.fillStyle="#b98260";ctx.beginPath();ctx.arc(x,y-24,6,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="#202b35";ctx.fillRect(x-6,y-29,12,4);
        ctx.fillStyle="#fff";ctx.font="bold 10px Arial";ctx.textAlign="center";ctx.shadowColor="#152433";ctx.shadowBlur=4;ctx.fillText(o.name.split(" · ")[0],x,y-36);ctx.shadowBlur=0;
      }
    }
    // tropical trees around the campus road
    for(let i=0;i<13;i++){const tx=-52+i*8,tz=-77;const [x,y]=p(tx,tz);ctx.fillStyle="#72583c";ctx.fillRect(x-2,y-18,4,20);ctx.fillStyle=i%2?"#397b58":"#4d8b5b";ctx.beginPath();ctx.arc(x,y-23,11,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(x-7,y-18,7,0,Math.PI*2);ctx.fill()}
    // player with shadow and school uniform
    const [x,y]=p(0,0),moving=(!paused&&Math.hypot((keys.d?1:0)-(keys.a?1:0)+joy.x,(keys.s?1:0)-(keys.w?1:0)+joy.y)>.08),step=moving?Math.sin(now*.014):0,bob=moving?Math.abs(step)*2:0;ctx.fillStyle="#0005";ctx.beginPath();ctx.ellipse(x,y+5,11,5,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#202f43";ctx.fillRect(x-7,y-19+ bob,5,10+step*3);ctx.fillRect(x+2,y-19+bob,5,10-step*3);ctx.fillStyle="#f3f0e5";ctx.fillRect(x-8,y-37+bob,16,19);ctx.fillStyle="#bd8c6b";ctx.beginPath();ctx.arc(x,y-43+bob,7,0,Math.PI*2);ctx.fill();ctx.fillStyle="#27313a";ctx.fillRect(x-7,y-50+bob,14,5);ctx.fillStyle="#d8b14f";ctx.fillRect(x-2,y-34+bob,4,7);
    nearest=[...people.map(o=>({...o,d:Math.hypot(px-o.x,pz-o.z)})),...places.filter(o=>["lab","canteen","store"].includes(o.id)).map(o=>({...o,id:o.id,d:Math.hypot(px-o.x,pz-o.z)}))].sort((a,b)=>a.d-b.d)[0];
    const can=nearest&&nearest.d<10;$("hint").classList.toggle("show",!!can);$("hint").textContent=can?"E · "+nearest.name:"";
    $("location").textContent=pz<-34?"AREA SEKOLAH":px>12&&pz<0?"LAB & TOKO KOMPUTER":px<-12?"KANTIN & WARUNG":"LINGKUNGAN INDRAMAYU";$("location").classList.add("show");
  }
  function frame(now){const dt=Math.min((now-last)/1000,.04);last=now;if(!paused){const dx=(keys.d?1:0)-(keys.a?1:0)+joy.x,dz=(keys.s?1:0)-(keys.w?1:0)+joy.y;const len=Math.hypot(dx,dz);if(len>.08){const speed=(running||keys.shift?8:4.2)*dt;px+=dx/len*speed;pz+=dz/len*speed}px=Math.max(-70,Math.min(70,px));pz=Math.max(-70,Math.min(70,pz));state.clock=(420+Math.floor((now/1000)*2))%1440;updateHud();}draw(now);requestAnimationFrame(frame)}
  updateMission();updateHud();$("pause-screen").classList.remove("hidden");requestAnimationFrame(frame);

}else{
const $=id=>document.getElementById(id);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9dc7d7);scene.fog=new THREE.Fog(0x9dc7d7,48,150);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,260);
const renderer=new THREE.WebGLRenderer({canvas:$("world"),antialias:true,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
scene.add(new THREE.HemisphereLight(0xdff4ff,0x6d7655,2));
const sun=new THREE.DirectionalLight(0xffe0ad,3.1);sun.position.set(-35,55,25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-65;sun.shadow.camera.right=65;sun.shadow.camera.top=65;sun.shadow.camera.bottom=-65;scene.add(sun);
const mats={grass:new THREE.MeshStandardMaterial({color:0x67945d}),road:new THREE.MeshStandardMaterial({color:0x343b42,roughness:.95}),side:new THREE.MeshStandardMaterial({color:0xc8bda5}),white:new THREE.MeshStandardMaterial({color:0xe9e5d9}),navy:new THREE.MeshStandardMaterial({color:0x18344b}),blue:new THREE.MeshStandardMaterial({color:0x347da2}),gold:new THREE.MeshStandardMaterial({color:0xe4b64f}),window:new THREE.MeshStandardMaterial({color:0x91c6d5,metalness:.25,roughness:.25}),dark:new THREE.MeshStandardMaterial({color:0x26323b}),skin:new THREE.MeshStandardMaterial({color:0xb98260}),leaf:new THREE.MeshStandardMaterial({color:0x3f7548}),trunk:new THREE.MeshStandardMaterial({color:0x765037})};
const box=(w,h,d,mat,x,y,z,parent=scene)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),mats.grass);ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
function road(x,z,w,d){box(w,.12,d,mats.road,x,.0,z);if(d>w){for(let i=-d/2+2;i<d/2;i+=6)box(.13,.025,2.4,mats.gold,x,.07,z+i)}else{for(let i=-w/2+2;i<w/2;i+=6)box(2.4,.025,.13,mats.gold,x+i,.07,z)}}
road(0,0,13,180);road(0,-37,180,11);road(0,34,180,10);road(-45,0,10,180);road(48,0,10,180);
function tree(x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18*s,.28*s,2.1*s,7),mats.trunk);trunk.position.y=1*s;trunk.castShadow=true;g.add(trunk);for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05*s,1),mats.leaf);crown.position.set((i-1)*.42*s,2.2*s+(i%2)*.3*s,0);crown.castShadow=true;g.add(crown)}}
function building({x,z,w,d,h,name,color=0xe8dfca,sign="#17334b",floors=1}){const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);const wall=new THREE.MeshStandardMaterial({color,roughness:.9});box(w,h,d,wall,0,h/2,0,group);box(w+0.5,.32,d+.5,mats.navy,0,h+.16,0,group);box(w+.7,.2,d+.7,mats.gold,0,.1,0,group);const winMat=new THREE.MeshStandardMaterial({color:0x6d9da8,metalness:.15,roughness:.3});const count=Math.max(2,Math.floor(w/2.3));for(let i=0;i<count;i++){const xx=-w/2+1+(i*(w-2)/(count-1));for(let y=1.2;y<h-0.2;y+=2.0){box(.85,1.05,.08,winMat,xx,y,d/2+.045,group);box(.08,1.1,.1,mats.white,xx,y,d/2+.1,group)}}box(1.25,2.1,.15,mats.dark,0,1.05,d/2+.09,group);box(w*.76,.75,.12,new THREE.MeshStandardMaterial({color:sign}),0,h-.72,d/2+.12,group);const canvas=document.createElement("canvas");canvas.width=512;canvas.height=128;const ctx=canvas.getContext("2d");ctx.fillStyle="#"+sign.replace("#","");ctx.fillRect(0,0,512,128);ctx.fillStyle="#f4d37c";ctx.font="bold 54px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(name,256,64);const tex=new THREE.CanvasTexture(canvas);const label=new THREE.Mesh(new THREE.PlaneGeometry(w*.72,.62),new THREE.MeshBasicMaterial({map:tex}));label.position.set(0,h-.72,d/2+.19);group.add(label);return group}
building({x:0,z:-47,w:27,d:17,h:8,name:"SMKN 2 INDRAMAYU",color:0xe5e1d5});
building({x:22,z:-24,w:16,d:12,h:5,name:"LAB TKJ",color:0xcbd6d9});
building({x:-24,z:-22,w:12,d:10,h:4,name:"KANTIN",color:0xe5c18a,sign:"#69432c"});
building({x:26,z:9,w:13,d:11,h:5,name:"TOKO KOMPUTER",color:0xd7d2c6});
building({x:-26,z:13,w:15,d:12,h:5,name:"RUMAH KOS",color:0xd8c5a8});
building({x:0,z:46,w:18,d:13,h:6,name:"BALAI WARGA",color:0xd9d8ca});
building({x:-19,z:-49,w:15,d:12,h:5,name:"RUANG KELAS TKJ",color:0xd4dce0});
building({x:43,z:-45,w:14,d:12,h:5,name:"PERPUSTAKAAN",color:0xc9d6c6});
for(let z=-72;z<=72;z+=12){tree(-10,z,.9);tree(10,z,.9);tree(-37,z,1.1);tree(38,z,1.1)}
for(let x=-70;x<=70;x+=14){tree(x,-31,.85);tree(x,27,.9)}
// Warung tables, bus stop, parked scooters and details
for(let x of [-3,3]){box(1.8,.75,1.1,mats.trunk,x,.4,-25);for(let dx of [-.65,.65])box(.12,.8,.12,mats.dark,x+dx,.4,-25)}
function scooter(x,z,color=0x243b55){const m=new THREE.MeshStandardMaterial({color});const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);for(const dx of [-.65,.65]){const wheel=new THREE.Mesh(new THREE.TorusGeometry(.32,.11,8,16),mats.dark);wheel.rotation.y=Math.PI/2;wheel.position.set(dx,.34,0);g.add(wheel)}box(.55,.45,.9,m,0,.8,0,g);box(.35,.25,.4,mats.dark,0,1.1,-.12,g);return g}
scooter(-5,-12);scooter(5,-12,0x8d3030);scooter(32,16,0x254e44);
const interactables=[{id:"teacher",name:"Pak Deni · Guru TKJ",pos:new THREE.Vector3(17,0,-17),type:"npc"},{id:"lab",name:"Pintu Lab TKJ",pos:new THREE.Vector3(22,0,-16),type:"lab"},{id:"canteen",name:"Kantin sekolah",pos:new THREE.Vector3(-24,0,-16),type:"shop"},{id:"computer",name:"Toko komputer",pos:new THREE.Vector3(26,0,1),type:"shop"},{id:"friend",name:"Raka · Teman sekelas",pos:new THREE.Vector3(-5,0,-40),type:"npc"},{id:"classroom",name:"Ruang Kelas TKJ",pos:new THREE.Vector3(-15,0,-40),type:"class"},{id:"library",name:"Perpustakaan",pos:new THREE.Vector3(39,0,-38),type:"library"}];
function makePerson(x,z,shirt=0x1e4e6b){const g=new THREE.Group();g.position.set(x,0,z);const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.72,4,8),new THREE.MeshStandardMaterial({color:shirt}));torso.position.y=1.05;torso.castShadow=true;g.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.25,16,12),mats.skin);head.position.y=1.78;head.castShadow=true;g.add(head);const hair=new THREE.Mesh(new THREE.SphereGeometry(.26,12,8,0,Math.PI*2,0,Math.PI/2),mats.dark);hair.position.y=1.91;g.add(hair);for(const x2 of [-.16,.16]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.17,.55,.2),mats.dark);leg.position.set(x2,.35,0);g.add(leg)}return g}
const npcs=[makePerson(17, -17,0x8b3030),makePerson(-5,-40,0x1b5b8a),makePerson(-20,-14,0x477c55),makePerson(29,4,0x7b5b9c)];
const player=new THREE.Group();scene.add(player);const body=new THREE.Group();player.add(body);
const uniform=new THREE.MeshStandardMaterial({color:0xf1f0e8});const pants=new THREE.MeshStandardMaterial({color:0x25374b});const skin=mats.skin;
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.8,5,10),uniform);torso.position.y=1.12;torso.castShadow=true;body.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.28,20,16),skin);head.position.y=1.95;head.castShadow=true;body.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.29,16,10,0,Math.PI*2,0,Math.PI/2),mats.dark);hair.position.y=2.09;body.add(hair);
const cap=box(.66,.1,.66,mats.navy,0,2.24,0,body);
const legs=[],arms=[];for(const x of [-.18,.18]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.19,.65,.23),pants);leg.position.set(x,.4,0);body.add(leg);legs.push(leg)}
for(const x of [-.48,.48]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.11,.55,4,8),uniform);arm.position.set(x,1.2,0);arm.rotation.z=x*.7;body.add(arm);arms.push(arm)}
player.position.set(0,0,-5);
const state={money:50000,energy:100,hunger:90,level:1,xp:0,day:1,done:[],started:false,clock:7*60,inventory:["Buku catatan","HP"],tutorial:0};
try{Object.assign(state,JSON.parse(localStorage.getItem("tkj-life-save-v2")||"{}"))}catch{}
const save=()=>localStorage.setItem("tkj-life-save-v2",JSON.stringify(state));
const goals=[{id:"teacher",title:"Temui Pak Deni",desc:"Bicara dengan guru TKJ di dekat Lab TKJ.",reward:5000},{id:"lab",title:"Masuk ke Lab TKJ",desc:"Datangi pintu laboratorium TKJ.",reward:10000},{id:"friend",title:"Sapa teman sekelas",desc:"Temukan Raka di depan gedung sekolah.",reward:5000}];
let goalIndex=Math.min(state.tutorial,3),nearest=null,toastTimer=0,keys={},move={x:0,y:0},running=false,paused=true,last=performance.now(),elapsed=0;
function money(n){return "Rp"+Math.round(n).toLocaleString("id-ID")}
function showToast(t){const el=$("toast");el.textContent=t;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2400)}
function updateMission(){const g=goals[goalIndex];$("mission-title").textContent=g?g.title:"Hari pertama selesai!";$("mission-desc").textContent=g?g.desc:"Eksplorasi kota dan nikmati kehidupan sekolah."; $("mission-progress").style.width=(goalIndex/3*100)+"%";$("mission-step").textContent=goalIndex+" / 3 tujuan"}
function completeGoal(g){if(state.done.includes(g.id))return;state.done.push(g.id);state.money+=g.reward;state.xp+=25;if(state.xp>=state.level*100){state.xp-=state.level*100;state.level++;showToast("LEVEL NAIK! Sekarang level "+state.level)}goalIndex=Math.min(goalIndex+1,3);state.tutorial=goalIndex;updateMission();showToast(g.title+" selesai · +"+money(g.reward));save()}
function doInteract(){if(!nearest){showToast("Belum ada yang bisa diinteraksikan di dekatmu.");return}if(nearest.id==="teacher"){openPanel("Pak Deni · Guru TKJ",'<p>“Selamat datang di jurusan TKJ! Hari ini kamu akan mengenal lingkungan sekolah dan laboratorium.”</p><button class="panel-action" id="accept">MENGERTI</button>');$("accept").onclick=()=>{closePanel();if(goalIndex===0)completeGoal(goals[0])}}else if(nearest.id==="lab"){openPanel("Laboratorium TKJ",'<p>Lab TKJ adalah tempat praktik komputer dan jaringan. Hari ini kamu akan mengenal perangkat dasar.</p><div class="row"><span>Router</span><b>Perangkat jaringan</b></div><div class="row"><span>Switch</span><b>Penghubung LAN</b></div><div class="row"><span>Crimping tool</span><b>Alat terminasi kabel</b></div><p><b>Tantangan praktik:</b> Perangkat apa yang menghubungkan beberapa komputer dalam satu jaringan LAN?</p><button class="panel-action" id="answer1">SWITCH</button><button class="panel-action" id="answer2">MONITOR</button><button class="panel-action" id="answer3">PRINTER</button>');$("answer1").onclick=()=>{state.xp+=40;state.money+=7500;if(state.xp>=state.level*100){state.xp-=state.level*100;state.level++}if(goalIndex===1)completeGoal(goals[1]);save();updateHud();closePanel();showToast("Jawaban benar! +40 XP · +Rp7.500")};["answer2","answer3"].forEach(id=>$(id).onclick=()=>showToast("Belum tepat. Coba lagi!"))}else if(nearest.id==="classroom"){openPanel("Ruang Kelas TKJ",'<p>Pelajaran hari ini: Dasar-Dasar Teknik Jaringan Komputer dan Telekomunikasi.</p><div class="row"><span>Materi</span><b>Topologi LAN</b></div><button class="panel-action" id="attend">IKUTI PELAJARAN</button>');$("attend").onclick=()=>{state.xp+=20;state.energy=Math.max(0,state.energy-5);if(state.xp>=state.level*100){state.xp-=state.level*100;state.level++}save();closePanel();showToast("Pelajaran selesai · +20 XP")}}else if(nearest.id==="library"){openPanel("Perpustakaan",'<p>Belajar mandiri untuk menambah pengalaman.</p><button class="panel-action" id="readbook">BACA BUKU JARINGAN</button>');$("readbook").onclick=()=>{state.xp+=15;save();closePanel();showToast("Belajar mandiri · +15 XP")}}else if(nearest.id==="friend"){openPanel("Raka · Teman sekelas",'<p>“Eh, kamu anak baru TKJ juga? Yuk, nanti kita belajar jaringan bareng!”</p><button class="panel-action" id="sayhi">SAPA RAKA</button>');$("sayhi").onclick=()=>{closePanel();if(goalIndex===2)completeGoal(goals[2]);else showToast("Raka: Sampai ketemu di kelas!")}}else{openPanel(nearest.name,'<p>Pilih barang untuk kebutuhan sehari-hari.</p><div class="row"><span>Air mineral</span><b>Rp4.000</b></div><button class="panel-action" id="buywater">BELI AIR MINERAL</button>');$("buywater").onclick=()=>{if(state.money<4000){showToast("Uangmu belum cukup.");return}state.money-=4000;state.hunger=Math.min(100,state.hunger+5);state.inventory.push("Air mineral");save();updateHud();showToast("Air mineral dibeli.");closePanel()}}}
function openPanel(title,html){$("panel-title").textContent=title;$("panel-content").innerHTML=html;$("panel").classList.add("open")}
function closePanel(){$("panel").classList.remove("open")}
function updateHud(){const h=Math.floor(state.clock/60)%24,m=state.clock%60;$("clock").textContent=String(h).padStart(2,"0")+":"+String(m).padStart(2,"0");$("money").textContent=money(state.money);$("day").textContent=["SENIN","SELASA","RABU","KAMIS","JUMAT","SABTU","MINGGU"][(state.day-1)%7]+" · "+String(state.day).padStart(2,"0")}
function panelAction(type){if(type==="phone")openPanel("PONSEL",'<div class="row"><span>Jam simulasi</span><b id="phoneclock">07:00</b></div><div class="row"><span>Saldo</span><b>'+money(state.money)+'</b></div><p>Gunakan ponsel untuk melihat status dan kabar kegiatan sekolah.</p>');if(type==="bag")openPanel("TAS SEKOLAH",state.inventory.map(x=>'<div class="row"><span>▣ '+x+'</span><b>Dimiliki</b></div>').join("")||"<p>Tas masih kosong.</p>");if(type==="status")openPanel("STATUS KARAKTER",'<div class="row"><span>Level</span><b>'+state.level+'</b></div><div class="row"><span>Pengalaman</span><b>'+state.xp+' XP</b></div><div class="row"><span>Energi</span><b>'+state.energy+'%</b></div><div class="row"><span>Rasa kenyang</span><b>'+state.hunger+'%</b></div><div class="row"><span>Uang</span><b>'+money(state.money)+'</b></div>');if(type==="map")openPanel("PETA LINGKUNGAN",'<p>Area yang tersedia:</p><ul><li>SMKN 2 Indramayu</li><li>Laboratorium TKJ</li><li>Kantin sekolah</li><li>Toko komputer</li><li>Rumah kos</li><li>Balai warga</li><li>Ruang Kelas TKJ</li><li>Perpustakaan</li></ul><p class="muted">Ikuti jalan utama untuk menjelajahi area.</p>')}
document.querySelectorAll(".quickbar button").forEach(b=>b.addEventListener("click",()=>panelAction(b.dataset.panel)));$("panel-close").onclick=closePanel;
$("interact").onclick=doInteract;$("pause").onclick=()=>{paused=true;$("pause-screen").classList.remove("hidden")};$("continue").onclick=()=>{paused=false;$("pause-screen").classList.add("hidden")};$("restart").onclick=()=>{state.tutorial=0;state.done=[];goalIndex=0;updateMission();save();paused=false;$("pause-screen").classList.add("hidden");showToast("Tutorial dimulai ulang.")};
window.addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==="e"&&!paused)doInteract();if(e.key==="Escape"){$("pause").click()}});window.addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
$("run").addEventListener("pointerdown",()=>running=true);["pointerup","pointercancel","pointerleave"].forEach(ev=>$("run").addEventListener(ev,()=>running=false));
const joy=$("joystick"),stick=$("stick");let joyId=null;joy.addEventListener("pointerdown",e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);moveJoy(e)});joy.addEventListener("pointermove",e=>{if(e.pointerId===joyId)moveJoy(e)});function moveJoy(e){const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),scale=Math.min(1,42/(len||1));move.x=dx*scale/42;move.y=-dy*scale/42;stick.style.transform="translate("+dx*scale+"px,"+dy*scale+"px)"}function resetJoy(){joyId=null;move={x:0,y:0};stick.style.transform="translate(0,0)"}joy.addEventListener("pointerup",resetJoy);joy.addEventListener("pointercancel",resetJoy);
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;if(!paused){elapsed+=dt;state.clock=(7*60+Math.floor(elapsed*2))%1440;if(Math.floor(elapsed)%60===0&&elapsed>0){state.hunger=Math.max(0,state.hunger-.02)}const ix=(keys.d?1:0)-(keys.a?1:0)+move.x,iz=(keys.w?1:0)-(keys.s?1:0)+move.y;const v=new THREE.Vector3(ix,0,iz);if(v.lengthSq()>.01){v.normalize();const speed=running||keys.shift?8:4.2;player.position.addScaledVector(v,speed*dt);player.rotation.y=Math.atan2(v.x,v.z);const swing=Math.sin(now*.014)*.55;legs[0].rotation.x=swing;legs[1].rotation.x=-swing;arms[0].rotation.x=-swing*.65;arms[1].rotation.x=swing*.65;body.position.y=Math.abs(swing)*.035}else{legs.forEach(l=>l.rotation.x=0);arms.forEach(a=>a.rotation.x=0);body.position.y=0}player.position.x=THREE.MathUtils.clamp(player.position.x,-82,82);player.position.z=THREE.MathUtils.clamp(player.position.z,-82,82);camera.position.lerp(new THREE.Vector3(player.position.x+8,7.5,player.position.z+10),1-Math.pow(.001,dt));camera.lookAt(player.position.x,1.2,player.position.z);
nearest=interactables.map(o=>({...o,d:player.position.distanceTo(o.pos)})).sort((a,b)=>a.d-b.d)[0];const can=nearest&&nearest.d<3.8;$("hint").classList.toggle("show",!!can);$("hint").textContent=can?"E · "+nearest.name:"";const zone=player.position.z<-34?"AREA SEKOLAH":player.position.x>15&&player.position.z<0?"LAB & TOKO KOMPUTER":player.position.x<-12?"KANTIN & WARUNG":"LINGKUNGAN INDRAMAYU";$("location").textContent=zone;$("location").classList.add("show");updateHud();if(Math.floor(now/1000)%5===0)save()}
renderer.render(scene,camera)}
camera.position.set(8,7.5,5);camera.lookAt(0,1,-5);updateMission();updateHud();requestAnimationFrame(animate);
$("pause-screen").classList.remove("hidden");
window.addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));

}
