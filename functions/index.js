const {onCall,HttpsError}=require("firebase-functions/v2/https");
const admin=require("firebase-admin");
admin.initializeApp();
const db=admin.firestore();
const MAJORS={NKPI:2,APHPI:2,TKJ:3,RPL:2,TAB:3,KULINER:3,APAPL:1,TP:2};
const clean=s=>String(s||"").trim();

exports.registerPlayer=onCall(async request=>{
 if(!request.auth)throw new HttpsError("unauthenticated","Sesi pemain tidak ditemukan.");
 const uid=request.auth.uid,d=request.data||{};
 const fullName=clean(d.fullName),instagram=clean(d.instagram).replace(/^@/,"");
 const grade=clean(d.grade),major=clean(d.major),gender=clean(d.gender);
 if(fullName.length<3||fullName.length>70)throw new HttpsError("invalid-argument","Nama lengkap tidak valid.");
 if(!/^[A-Za-z0-9._]{2,30}$/.test(instagram))throw new HttpsError("invalid-argument","Username Instagram tidak valid.");
 if(!["X","XI","XII"].includes(grade)||!Object.hasOwn(MAJORS,major))throw new HttpsError("invalid-argument","Tingkat atau jurusan tidak valid.");
 if(!["L","P"].includes(gender))throw new HttpsError("invalid-argument","Jenis kelamin tidak valid.");
 if(d.followed!==true)throw new HttpsError("failed-precondition","Centang pernyataan sudah mengikuti akun sekolah.");
 const playerRef=db.collection("players").doc(uid);
 return await db.runTransaction(async tx=>{
  const existing=await tx.get(playerRef);
  if(existing.exists)throw new HttpsError("already-exists","Akun ini sudah pernah mendaftar. Hubungi admin jika perlu bantuan.");
  const refs=Array.from({length:MAJORS[major]},(_,i)=>db.collection("classCounts").doc(`${grade}_${major}_${i+1}`));
  const counts=[];
  for(const ref of refs)counts.push(await tx.get(ref));
  let chosen=0,min=Number.MAX_SAFE_INTEGER;
  counts.forEach((snap,i)=>{
   const count=snap.exists&&Number.isInteger(snap.data().count)?snap.data().count:0;
   if(count<min){min=count;chosen=i+1;}
  });
  const countRef=refs[chosen-1],old=counts[chosen-1];
  tx.set(countRef,{grade,major,classNumber:chosen,count:(old.exists?(old.data().count||0):0)+1},{merge:true});
  tx.create(playerRef,{
   uid,fullName,instagram,gender,grade,major,classNumber:chosen,
   status:"approved",schoolStatus:gender==="L"?"Taruna":"Taruni",
   position:"Anggota",followDeclaration:true,
   createdAt:admin.firestore.FieldValue.serverTimestamp()
  });
  return {status:"approved",className:`${grade} ${major} ${chosen}`};
 });
});

exports.getMyRegistration=onCall(async request=>{
 if(!request.auth)throw new HttpsError("unauthenticated","Tidak terautentikasi.");
 const snap=await db.collection("players").doc(request.auth.uid).get();
 if(!snap.exists)return {exists:false};
 const p=snap.data();
 return {exists:true,fullName:p.fullName,gender:p.gender,grade:p.grade,major:p.major,classNumber:p.classNumber,status:p.status,schoolStatus:p.schoolStatus};
});
