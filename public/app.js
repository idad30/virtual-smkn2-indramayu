import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const $ = selector => document.querySelector(selector);
let currentUser = null;
let busy = false;

const limits = { NKPI:2, APHPI:2, TKJ:3, RPL:2, TAB:3, KULINER:3, APAPL:1, TP:2 };

$("#openCharacter").addEventListener("click", () => {
  $("#characterPanel").classList.add("visible");
  $("#characterPanel").scrollIntoView({behavior:"smooth",block:"center"});
});
$("#closeCharacter").addEventListener("click", () => $("#characterPanel").classList.remove("visible"));

onAuthStateChanged(auth, async user => {
  if (!user) {
    $("#connection").innerHTML = "<i></i> MENYIAPKAN GAME";
    try { await signInAnonymously(auth); }
    catch (error) {
      console.error(error);
      $("#connection").textContent = "KONEKSI GAGAL";
      showMessage("Tidak dapat terhubung ke server game. Coba muat ulang halaman.", true);
    }
    return;
  }
  currentUser = user;
  $("#connection").innerHTML = "<i></i> GAME ONLINE";
  await loadPlayer();
});

$("#registration").addEventListener("submit", async event => {
  event.preventDefault();
  if (busy) return;
  if (!currentUser) return showMessage("Menyiapkan permainan. Coba lagi sebentar.", true);
  const data = {
    fullName: $("#fullName").value.trim(),
    instagram: $("#instagram").value.trim().replace(/^@/,""),
    gender: $("#gender").value,
    grade: $("#grade").value,
    major: $("#major").value
  };
  if (data.fullName.length < 3 || data.fullName.length > 70) return showMessage("Nama karakter harus 3–70 karakter.", true);
  if (data.instagram && !/^[A-Za-z0-9._]{2,30}$/.test(data.instagram)) return showMessage("Username Instagram tidak valid.", true);
  if (!["L","P"].includes(data.gender)) return showMessage("Pilih karakter Taruna atau Taruni.", true);
  if (!["X","XI","XII"].includes(data.grade)) return showMessage("Pilih tingkat kelas.", true);
  if (!Object.hasOwn(limits,data.major)) return showMessage("Pilih jurusan.", true);

  busy = true;
  const button = $("#submitBtn");
  button.disabled = true;
  button.textContent = "MENYIAPKAN KARAKTER...";
  try {
    const hash = [...currentUser.uid].reduce((sum,ch)=>sum+ch.charCodeAt(0),0);
    const classNumber = (hash % limits[data.major]) + 1;
    const profile = {
      uid: currentUser.uid,
      fullName: data.fullName,
      instagram: data.instagram,
      gender: data.gender,
      grade: data.grade,
      major: data.major,
      classNumber,
      status: "approved",
      schoolStatus: data.gender === "L" ? "Taruna" : "Taruni",
      position: "Anggota",
      avatarId: data.gender === "L" ? "taruna" : "taruni",
      createdAt: serverTimestamp()
    };
    await setDoc(doc(db,"players",currentUser.uid),profile);
    showPlayer({...profile});
  } catch (error) {
    console.error("Gagal menyimpan karakter:",error);
    showMessage(error.code === "permission-denied"
      ? "Akses database belum diperbarui. Terapkan Firestore Rules terbaru dari repository."
      : "Karakter gagal disimpan: " + (error.message || "periksa koneksi Firebase"), true);
  } finally {
    busy = false;
    button.disabled = false;
    button.textContent = "SIMPAN KARAKTER & MAIN";
  }
});

async function loadPlayer() {
  try {
    const snap = await getDoc(doc(db,"players",currentUser.uid));
    if (!snap.exists()) return;
    const player = snap.data();
    if (player.status === "suspended") {
      showMessage("Karakter ini sedang dinonaktifkan oleh pengelola.",true);
      return;
    }
    showPlayer(player);
  } catch (error) {
    console.error("Gagal memuat karakter:",error);
    showMessage("Profil pemain belum dapat dimuat. Periksa koneksi Firebase.",true);
  }
}
function showPlayer(player) {
  $("#characterPanel").classList.remove("visible");
  $("#characterPanel").classList.add("hidden");
  $("#campusPanel").classList.remove("hidden");
  $("#welcomeTitle").textContent = "HAI, " + (player.fullName || "PEMAIN").toUpperCase();
  $("#playerSummary").textContent = (player.schoolStatus || (player.gender==="P"?"Taruni":"Taruna")) + " · " + player.grade + " " + player.major + " " + (player.classNumber || 1);
  $("#openCharacter").textContent = "▶ LANJUTKAN BERMAIN";
  $("#openCharacter").onclick = () => location.href = "campus.html";
}
function showMessage(message,bad) {
  const el=$("#message");
  if (!el) return;
  el.textContent=message;
  el.style.color=bad?"#ffaaa5":"#9ae6b4";
}