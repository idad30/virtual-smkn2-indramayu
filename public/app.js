import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-functions.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const functions = getFunctions(app);
const registerPlayer = httpsCallable(functions, "registerPlayer");
const getMyRegistration = httpsCallable(functions, "getMyRegistration");
const $ = selector => document.querySelector(selector);
const msg = $("#message");
const connection = $("#connection");
let currentUser = null;
let signingIn = false;
let busy = false;

onAuthStateChanged(auth, async user => {
  if (user) {
    currentUser = user;
    connection.textContent = "Terhubung";
    await loadStatus();
  } else {
    currentUser = null;
    connection.textContent = "Menghubungkan...";
    if (signingIn) return;
    signingIn = true;
    try {
      await signInAnonymously(auth);
    } catch (error) {
      console.error(error);
      connection.textContent = "Tidak terhubung";
      showMessage("Gagal terhubung ke Firebase. Periksa konfigurasi dan Anonymous Authentication.", true);
    } finally {
      signingIn = false;
    }
  }
});

$("#registration").addEventListener("submit", async event => {
  event.preventDefault();
  if (busy) return;
  if (!currentUser) {
    showMessage("Menyiapkan sesi pemain. Coba lagi sebentar.", true);
    return;
  }

  const button = $("#submitBtn");
  const data = {
    fullName: $("#fullName").value.trim(),
    instagram: $("#instagram").value.trim().replace(/^@/, ""),
    gender: $("#gender").value,
    followed: $("#followed").checked,
    grade: $("#grade").value,
    major: $("#major").value
  };

  if (data.fullName.length < 3 || data.fullName.length > 70) return showMessage("Nama harus terdiri dari 3 sampai 70 karakter.", true);
  if (!/^[A-Za-z0-9._]{2,30}$/.test(data.instagram)) return showMessage("Username Instagram tidak valid.", true);
  if (!["L", "P"].includes(data.gender)) return showMessage("Silakan pilih jenis kelamin.", true);
  if (!["X", "XI", "XII"].includes(data.grade)) return showMessage("Silakan pilih tingkat kelas.", true);
  if (!["NKPI", "APHPI", "TKJ", "RPL", "TAB", "KULINER", "APAPL", "TP"].includes(data.major)) return showMessage("Silakan pilih jurusan.", true);
  if (!data.followed) return showMessage("Centang pernyataan mengikuti akun Instagram sekolah.", true);

  busy = true;
  button.disabled = true;
  button.textContent = "Mengirim registrasi...";
  try {
    const result = await registerPlayer(data);
    showMessage(
      "Registrasi berhasil dikirim. Kelas sementara: " + (result.data.className || "-") + ". Akun menunggu verifikasi admin sekolah.",
      false
    );
    await loadStatus();
  } catch (error) {
    console.error("Registrasi gagal:", error);
    const messages = {
      "already-exists": "Akun ini sudah pernah melakukan registrasi. Hubungi admin jika perlu bantuan.",
      "permission-denied": "Permintaan ditolak. Periksa konfigurasi Cloud Functions dan Firebase.",
      "failed-precondition": error.message
    };
    showMessage(messages[error.code] || error.message || "Registrasi gagal. Silakan coba lagi.", true);
    await loadStatus();
  } finally {
    busy = false;
    button.disabled = false;
    button.textContent = "Daftar & masuk";
  }
});

$("#refreshBtn").addEventListener("click", loadStatus);

async function loadStatus() {
  if (!currentUser) return;
  try {
    const result = await getMyRegistration();
    const panelRegister = $("#registerPanel");
    const panelStatus = $("#statusPanel");
    const panelCampus = $("#campusPanel");

    if (!result.data.exists) {
      panelRegister.classList.remove("hidden");
      panelStatus.classList.add("hidden");
      panelCampus.classList.add("hidden");
      return;
    }

    const player = result.data;
    panelRegister.classList.add("hidden");
    if (player.status === "approved") {
      panelCampus.classList.remove("hidden");
      panelStatus.classList.add("hidden");
      $("#playerSummary").textContent =
        `${player.fullName} · ${player.schoolStatus || (player.gender === "P" ? "Taruni" : "Taruna")} · ${player.grade} ${player.major} ${player.classNumber}`;
    } else {
      panelCampus.classList.add("hidden");
      panelStatus.classList.remove("hidden");
      $("#statusContent").textContent = player.status === "suspended"
        ? "Akun sedang ditangguhkan. Hubungi pengelola sekolah virtual."
        : "Registrasi diterima dan sedang menunggu verifikasi admin sekolah.";
    }
  } catch (error) {
    console.error("Gagal membaca status:", error);
    showMessage("Tidak dapat mengambil status akun. Pastikan Cloud Functions sudah di-deploy.", true);
  }
}

function showMessage(message, bad) {
  if (!msg) return;
  msg.textContent = message;
  msg.style.color = bad ? "#ff9b9b" : "#8de0ad";
}
