export function initTKJLifeSimulator({ profile, uid }) {
  const key = "tkj-life-sim-v1:" + uid;
  const defaults = { money: 50000, energy: 100, hunger: 85, level: 1, xp: 0, day: 1, tasks: [], inventory: ["Buku catatan"], attendance: 0 };
  let state;
  try { state = { ...defaults, ...JSON.parse(localStorage.getItem(key) || "{}") }; }
  catch { state = { ...defaults }; }
  const tasks = [
    { id:"class", title:"Masuk kelas TKJ", desc:"Ikuti pelajaran dasar komputer di kelas.", reward:15000, xp:25 },
    { id:"lab", title:"Praktik di Lab TKJ", desc:"Selesaikan praktik pengenalan perangkat komputer.", reward:20000, xp:35 },
    { id:"cable", title:"Misi kabel jaringan", desc:"Pelajari urutan warna kabel UTP melalui simulasi.", reward:25000, xp:45 },
    { id:"ip", title:"Konfigurasi IP Address", desc:"Jawab tantangan dasar jaringan komputer.", reward:25000, xp:45 },
    { id:"canteen", title:"Istirahat di kantin", desc:"Isi energi sebelum melanjutkan kegiatan.", reward:5000, xp:10 }
  ];
  const style = document.createElement("style");
  style.textContent = `
    #tkj-hud{position:fixed;left:14px;top:14px;z-index:18;width:250px;padding:12px 14px;border:1px solid #d4af37;border-radius:13px;background:#071827eF;color:#fff;font:11px/1.5 Arial;box-shadow:0 6px 22px #0005;pointer-events:none}
    #tkj-hud .brand{font-size:11px;font-weight:900;letter-spacing:1px;color:#f2cf72}
    #tkj-hud .meta{color:#c0d0db;margin:3px 0 8px}
    #tkj-hud .stat{display:grid;grid-template-columns:54px 1fr 28px;align-items:center;gap:6px;margin:5px 0}
    #tkj-hud .track{height:7px;border-radius:9px;background:#34495a;overflow:hidden}
    #tkj-hud .fill{height:100%;background:#6fd39a}
    #tkj-hud .money{color:#f2cf72;font-weight:900;font-size:13px;margin-top:8px}
    #tkj-menu{position:fixed;right:14px;bottom:14px;z-index:19;display:flex;gap:7px;flex-wrap:wrap;justify-content:flex-end;max-width:390px}
    #tkj-menu button,#tkj-panel button{border:1px solid #d4af37;border-radius:9px;padding:10px 12px;background:#102b43ed;color:#fff;font-weight:800;font-size:11px;cursor:pointer}
    #tkj-menu button.primary,#tkj-panel button.primary{background:#e4bd58;color:#102b43}
    #tkj-panel{display:none;position:fixed;right:14px;bottom:66px;z-index:22;width:min(390px,calc(100vw - 28px));max-height:min(68vh,560px);overflow:auto;padding:16px;border:1px solid #d4af37;border-radius:14px;background:#091d2df5;color:#fff;font:12px/1.55 Arial;box-shadow:0 10px 35px #0008}
    #tkj-panel h2{margin:0 0 10px;color:#f2cf72;font-size:18px}
    #tkj-panel .task{padding:11px;margin:8px 0;border:1px solid #ffffff25;border-radius:10px;background:#ffffff09}
    #tkj-panel .muted{color:#a9bdcb}
    #tkj-panel .row{display:flex;align-items:center;justify-content:space-between;gap:10px}
    #tkj-panel button{margin-top:8px}
    #tkj-panel button:disabled{opacity:.45;cursor:not-allowed}
    @media(max-width:700px){#tkj-hud{top:9px;left:9px;width:205px;padding:9px;font-size:9px}#tkj-menu{right:8px;bottom:155px;max-width:160px;display:grid;grid-template-columns:1fr 1fr}#tkj-menu button{padding:9px 5px;font-size:9px}#tkj-panel{right:8px;bottom:250px;max-height:38vh}}
  `;
  document.head.appendChild(style);
  const hud=document.createElement("aside");hud.id="tkj-hud";
  const menu=document.createElement("nav");menu.id="tkj-menu";
  const panel=document.createElement("section");panel.id="tkj-panel";
  document.body.append(hud,menu,panel);
  let active="";
  const money=n=>"Rp"+Math.round(n).toLocaleString("id-ID");
  function save(){localStorage.setItem(key,JSON.stringify(state));renderHud();}
  function renderHud(){
    const percent=Math.min(100,Math.round(state.xp/Math.max(100,state.level*100)*100));
    hud.innerHTML=`<div class="brand">TKJ LIFE SIMULATOR</div><div class="meta">${profile.fullName||"Siswa"} · ${profile.grade||"XI"} TKJ ${profile.classNumber||1}</div>
      <div class="stat"><span>ENERGI</span><div class="track"><div class="fill" style="width:${state.energy}%"></div></div><b>${state.energy}</b></div>
      <div class="stat"><span>KENYANG</span><div class="track"><div class="fill" style="width:${state.hunger}%"></div></div><b>${state.hunger}</b></div>
      <div class="row"><b>LEVEL ${state.level}</b><span>XP ${state.xp}</span></div><div class="track"><div class="fill" style="width:${percent}%"></div></div>
      <div class="money">${money(state.money)}</div>`;
  }
  function button(label,fn,primary=false){const b=document.createElement("button");b.textContent=label;if(primary)b.className="primary";b.addEventListener("click",fn);return b;}
  function open(tab){active=active===tab?"":tab;panel.style.display=active?"block":"none";renderPanel();}
  [["MISSIONS","missions"],["STATUS","status"],["INVENTARIS","inventory"],["TOKO","shop"]].forEach(([label,tab])=>menu.append(button(label,()=>open(tab))));
  function complete(id){
    if(state.tasks.includes(id))return;
    const task=tasks.find(t=>t.id===id);if(!task)return;
    state.tasks.push(id);state.money+=task.reward;state.xp+=task.xp;
    if(state.xp>=state.level*100){state.xp-=state.level*100;state.level++;}
    save();renderPanel();toast("MISI SELESAI",task.title+" · +"+money(task.reward));
  }
  function renderPanel(){
    if(!active)return;
    panel.replaceChildren();
    const head=document.createElement("div");head.className="row";
    const h=document.createElement("h2");h.textContent=({missions:"MISI HARI INI",status:"STATUS KARAKTER",inventory:"INVENTARIS",shop:"TOKO KANTIN"})[active];
    head.append(h,button("✕",()=>open(active)));panel.append(head);
    if(active==="missions"){
      tasks.forEach(t=>{const card=document.createElement("div");card.className="task";
        const title=document.createElement("b");title.textContent=(state.tasks.includes(t.id)?"✓ ":"○ ")+t.title;
        const desc=document.createElement("div");desc.className="muted";desc.textContent=t.desc;
        const reward=document.createElement("div");reward.textContent="Hadiah: "+money(t.reward)+" · "+t.xp+" XP";
        const action=button(state.tasks.includes(t.id)?"SELESAI":"MULAI MISI",()=>startTask(t.id),true);action.disabled=state.tasks.includes(t.id);
        card.append(title,desc,reward,action);panel.append(card);
      });
    } else if(active==="status"){
      const p=document.createElement("p");p.textContent="Hari ke-"+state.day+" · Level "+state.level+" · "+state.attendance+" kegiatan kelas selesai.";
      const tip=document.createElement("p");tip.className="muted";tip.textContent="Jaga energi dan rasa kenyang dengan beristirahat serta membeli makanan di kantin.";
      panel.append(p,tip);
    } else if(active==="inventory"){
      const list=document.createElement("p");list.textContent=state.inventory.length?state.inventory.join(" · "):"Inventaris kosong.";
      panel.append(list);
    } else if(active==="shop"){
      [["Roti","Roti untuk mengisi energi",8000,12],["Nasi goreng","Makanan kantin",15000,25],["Air mineral","Minuman",4000,8],["Buku jaringan","Perlengkapan belajar",18000,0]].forEach(([name,desc,cost,boost])=>{
        const card=document.createElement("div");card.className="task";
        const title=document.createElement("b");title.textContent=name;
        const detail=document.createElement("div");detail.className="muted";detail.textContent=desc+" · "+money(cost);
        const buy=button("BELI",()=>{if(state.money<cost){toast("UANG TIDAK CUKUP","Selesaikan misi untuk mendapat uang.");return;}state.money-=cost;state.inventory.push(name);state.hunger=Math.min(100,state.hunger+boost);state.energy=Math.min(100,state.energy+Math.floor(boost/2));save();renderPanel();},true);
        card.append(title,detail,buy);panel.append(card);
      });
    }
  }
  function startTask(id){
    const task=tasks.find(t=>t.id===id);if(!task)return;
    if(id==="ip"){
      const answer=prompt("TANTANGAN TKJ\nPerangkat apa yang digunakan untuk menghubungkan beberapa komputer dalam satu LAN?\nA. Switch\nB. Monitor\nC. Printer");
      if(answer&&answer.trim().toUpperCase()==="A"){complete(id);state.attendance++;save();}
      else toast("BELUM TEPAT","Pelajari kembali fungsi perangkat jaringan.");
    } else if(id==="cable"){
      const answer=prompt("SIMULASI KABEL UTP\nPada standar T568B, warna kabel pertama adalah?\nA. Putih-oranye\nB. Putih-hijau\nC. Biru");
      if(answer&&answer.trim().toUpperCase()==="A")complete(id);
      else toast("BELUM TEPAT","Coba pelajari urutan warna kabel UTP.");
    } else {
      if(state.energy<10){toast("ENERGI RENDAH","Istirahat atau beli makanan di kantin.");return;}
      state.energy=Math.max(0,state.energy-10);state.hunger=Math.max(0,state.hunger-5);
      if(id==="class"||id==="lab")state.attendance++;
      save();complete(id);
    }
  }
  function toast(title,message){
    let el=document.querySelector("#tkj-toast");if(!el){el=document.createElement("div");el.id="tkj-toast";el.style.cssText="position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:40;padding:12px 18px;border:1px solid #d4af37;border-radius:11px;background:#102b43f5;color:white;font:12px/1.5 Arial;text-align:center;box-shadow:0 6px 22px #0007";document.body.append(el);}
    el.textContent=title+" — "+message;el.style.display="block";clearTimeout(el.timer);el.timer=setTimeout(()=>el.style.display="none",2600);
  }
  renderHud();
  // Kebutuhan berkurang perlahan saat sesi bermain berlangsung.
  setInterval(()=>{if(document.hidden)return;state.hunger=Math.max(0,state.hunger-1);if(state.hunger===0)state.energy=Math.max(0,state.energy-1);save();},90000);
  window.addEventListener("beforeunload",save);
  return { destroy(){save();hud.remove();menu.remove();panel.remove();style.remove();} };
}
