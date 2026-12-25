/**
 * ============================================================================
 * LOGIKA UTAMA APLIKASI (VERSI 3) — PORTAL SBA INFORMATIKA SMP (KELAS 8 & 9)
 * ============================================================================
 * Fitur Lengkap:
 * - Autentikasi Siswa (Data_Siswa_K8 / Data_Siswa_K9) & Guru (Data_Guru)
 * - Satu Aplikasi Dua Kelas (Switcher Kelas 8 & 9 untuk Guru)
 * - Materi & LKPD Per Bab (Bisa Edit & Cetak)
 * - 7 Game Edukasi Per Bab + Sinkronisasi Game_Edukasi & Bank_Misi_Game
 * - Sumatif Per Bab (35 Soal C1-C4), STS, & SAS (Kunci Eksklusif Guru)
 * - Manajemen Akun Siswa & Guru + Rekap Nilai & Skor Game + Unduh CSV
 */

(function () {
  const CFG = window.APP_CONFIG;
  const LOCAL_STORAGE_NILAI = "sba_informatika_rekap_nilai_v3";
  const LOCAL_STORAGE_GAME = "sba_informatika_rekap_game_v3";
  const LOCAL_STORAGE_MATERI = "sba_informatika_materi_override_v3";
  const LOCAL_STORAGE_USERS = "sba_informatika_users_local_v3";

  const state = {
    user: null, // { role, nama, nis, rombel, username, nip, jabatan, aksesKelas, kelas, pin }
    activeClass: "kelas8",
    activeNav: "Bab 1", // 'ringkasan' | 'Bab 1'..'Bab 4' | 'STS' | 'SAS' | 'rekap' | 'akun'
    activeBabSubTab: "materi", // 'materi' | 'game' | 'sumatif'
    activeUserTab: "siswaK8", // 'siswaK8' | 'siswaK9' | 'guru'
    userSearchQuery: "",
    dataCache: { kelas8: null, kelas9: null },
    rekapCache: { kelas8: { nilai: [], game: [] }, kelas9: { nilai: [], game: [] } },
    usersCache: null, // { siswaK8: [], siswaK9: [], guru: [] }
    guruShowKey: true,
    filterKat: "ALL",
    filterLvl: "ALL",
    studentAnswers: {},
    studentSubmitted: {},
    isSyncing: false,
    connectionMode: CFG.GAS_WEB_APP_URL ? "Online (Google Sheets)" : "Mode Lokal (Data Bawaan)"
  };

  // ---------- UTILITAS ----------
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function nl2br(str) {
    return esc(str).replace(/\n/g, "<br>");
  }

  function showToast(msg, type) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.className = "toast show " + (type || "info");
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.className = "toast"; }, 3400);
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitizeClassDataForStudent(raw) {
    const clean = deepClone(raw);
    const strip = (arr) => (arr || []).map(q => ({
      no: q.no, bab: q.bab, elemen: q.elemen, kategori: q.kategori,
      level: q.level, bobot: q.bobot, pertanyaan: q.pertanyaan,
      opsiA: q.opsiA, opsiB: q.opsiB, opsiC: q.opsiC, opsiD: q.opsiD
    }));
    Object.keys(clean.sumatif || {}).forEach(b => {
      clean.sumatif[b] = strip(clean.sumatif[b]);
    });
    clean.sts = strip(clean.sts);
    clean.sas = strip(clean.sas);
    return clean;
  }

  function getLocalUsersStore() {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_USERS);
      if (saved) return JSON.parse(saved);
    } catch (e) { /* ignore */ }
    return deepClone(window.SBA_DEFAULT_USERS || { siswaK8: [], siswaK9: [], guru: [] });
  }

  function saveLocalUsersStore(usersObj) {
    try { localStorage.setItem(LOCAL_STORAGE_USERS, JSON.stringify(usersObj)); }
    catch (e) { /* ignore */ }
  }

  function getLocalOverrides() {
    try { return JSON.parse(localStorage.getItem(LOCAL_STORAGE_MATERI) || "{}"); }
    catch (e) { return {}; }
  }

  function applyLocalMateriOverrides(kelas, dataObj) {
    const ov = getLocalOverrides();
    if (!ov[kelas] || !dataObj || !dataObj.materi) return dataObj;
    dataObj.materi = dataObj.materi.map(m => {
      return ov[kelas][m.bab] ? Object.assign({}, m, ov[kelas][m.bab]) : m;
    });
    return dataObj;
  }

  function getLocalRecords(key, kelas) {
    try {
      const all = JSON.parse(localStorage.getItem(key) || "{}");
      return all[kelas] || [];
    } catch (e) { return []; }
  }

  function saveLocalRecord(key, kelas, record) {
    try {
      const all = JSON.parse(localStorage.getItem(key) || "{}");
      if (!all[kelas]) all[kelas] = [];
      all[kelas].unshift(record);
      localStorage.setItem(key, JSON.stringify(all));
    } catch (e) { /* ignore */ }
  }

  function downloadCSV(rows, filename) {
    if (!rows || !rows.length) return showToast("Belum ada data untuk diunduh.", "warn");
    const cols = Object.keys(rows[0]);
    const lines = [cols.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")];
    rows.forEach(r => {
      lines.push(cols.map(c => `"${String(r[c] == null ? "" : r[c]).replace(/"/g, '""')}"`).join(","));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  }

  function guruCanAccessClass(kelas) {
    if (!state.user || state.user.role !== "guru") return false;
    const akses = String(state.user.aksesKelas || "Semua Kelas").toLowerCase();
    if (akses.includes("semua") || (akses.includes("8") && akses.includes("9"))) return true;
    if (kelas === "kelas8") return akses.includes("8");
    if (kelas === "kelas9") return akses.includes("9");
    return true;
  }

  // ---------- KOMUNIKASI GOOGLE APPS SCRIPT ----------
  async function postToGAS(payload) {
    const url = (CFG.GAS_WEB_APP_URL || "").trim();
    if (!url) return null;
    try {
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      return await resp.json();
    } catch (err) {
      console.warn("POST GAS gagal:", err);
      return null;
    }
  }

  async function loadClassData(kelas, forceRemote) {
    if (!forceRemote && state.dataCache[kelas]) {
      return state.dataCache[kelas];
    }

    const isGuru = state.user && state.user.role === "guru";
    const url = (CFG.GAS_WEB_APP_URL || "").trim();

    if (url) {
      try {
        state.isSyncing = true;
        updateConnectionBadge("Menyinkronkan Google Sheets...");
        const qs = new URLSearchParams({
          action: "getAllData",
          kelas: kelas,
          role: isGuru ? "guru" : "siswa",
          username: isGuru ? (state.user.username || "") : "",
          pin: isGuru ? (state.user.pin || "") : ""
        });
        const resp = await fetch(url + "?" + qs.toString(), { method: "GET" });
        const json = await resp.json();
        if (json.status === "ok" && json.data) {
          state.dataCache[kelas] = isGuru ? json.data : sanitizeClassDataForStudent(json.data);
          state.connectionMode = "Online (Google Sheets)";
          updateConnectionBadge(state.connectionMode);
          return state.dataCache[kelas];
        }
        throw new Error(json.message || "Respon tidak valid");
      } catch (err) {
        console.warn("Gagal sinkron GAS, memakai data bawaan:", err);
        state.connectionMode = "Mode Lokal (Fallback)";
        updateConnectionBadge(state.connectionMode);
        showToast("Gagal terhubung ke Apps Script, menggunakan data bawaan lokal.", "warn");
      } finally {
        state.isSyncing = false;
      }
    }

    const base = applyLocalMateriOverrides(kelas, deepClone(window.SBA_FALLBACK_DATA[kelas]));
    state.dataCache[kelas] = isGuru ? base : sanitizeClassDataForStudent(base);
    return state.dataCache[kelas];
  }

  async function loadRekapData(kelas) {
    const localNilai = getLocalRecords(LOCAL_STORAGE_NILAI, kelas);
    const localGame = getLocalRecords(LOCAL_STORAGE_GAME, kelas);
    const url = (CFG.GAS_WEB_APP_URL || "").trim();

    if (url && state.user && state.user.role === "guru") {
      try {
        const qs = new URLSearchParams({
          action: "getRekap",
          kelas: kelas,
          username: state.user.username || "",
          pin: state.user.pin || ""
        });
        const resp = await fetch(url + "?" + qs.toString());
        const json = await resp.json();
        if (json.status === "ok") {
          state.rekapCache[kelas] = {
            nilai: json.rekapNilai || [],
            game: json.rekapGame || []
          };
          return state.rekapCache[kelas];
        }
      } catch (err) {
        console.warn("Rekap GAS gagal, pakai lokal:", err);
      }
    }

    state.rekapCache[kelas] = { nilai: localNilai, game: localGame };
    return state.rekapCache[kelas];
  }

  async function loadUsersData(forceRemote) {
    if (!forceRemote && state.usersCache) return state.usersCache;
    const url = (CFG.GAS_WEB_APP_URL || "").trim();

    if (url && state.user && state.user.role === "guru") {
      try {
        const qs = new URLSearchParams({
          action: "getUsers",
          username: state.user.username || "",
          pin: state.user.pin || ""
        });
        const resp = await fetch(url + "?" + qs.toString());
        const json = await resp.json();
        if (json.status === "ok" && json.users) {
          state.usersCache = json.users;
          return state.usersCache;
        }
      } catch (err) {
        console.warn("getUsers GAS gagal, pakai data lokal:", err);
      }
    }

    state.usersCache = getLocalUsersStore();
    return state.usersCache;
  }

  function updateConnectionBadge(text) {
    document.querySelectorAll(".js-conn-badge").forEach(el => {
      el.textContent = text;
    });
  }

  // ---------- BERANDA LOGIN (TERVERIFIKASI SPREADSHEET) ----------
  function initLoginPage() {
    document.getElementById("loginAppName").textContent = CFG.APP_NAME;
    document.getElementById("loginSchoolName").textContent = CFG.SCHOOL_NAME;
    document.getElementById("loginSemesterLabel").textContent = CFG.SEMESTER_LABEL;
    updateConnectionBadge(state.connectionMode);

    // Toggle lihat/sembunyikan password
    document.querySelectorAll(".pass-toggle").forEach(btn => {
      btn.addEventListener("click", () => {
        const inp = document.getElementById(btn.dataset.target);
        if (!inp) return;
        const isPass = inp.type === "password";
        inp.type = isPass ? "text" : "password";
        btn.textContent = isPass ? "🙈" : "👁️";
      });
    });

    // Render petunjuk demo (jika diaktifkan di config.js)
    const authCfg = CFG.AUTH_SETTINGS || {};
    const hintSiswa = document.getElementById("demoHintSiswa");
    const hintGuru = document.getElementById("demoHintGuru");
    if (authCfg.showDemoHint) {
      hintSiswa.innerHTML = `
        <strong>Contoh Akun Siswa (dari Spreadsheet):</strong><br>
        • Kelas 8: NISN <code>${esc(authCfg.demoSiswaK8.nisn)}</code> | Pass <code>${esc(authCfg.demoSiswaK8.password)}</code>
        <button type="button" class="demo-fill-btn" id="fillDemoK8">Isi K8</button><br>
        • Kelas 9: NISN <code>${esc(authCfg.demoSiswaK9.nisn)}</code> | Pass <code>${esc(authCfg.demoSiswaK9.password)}</code>
        <button type="button" class="demo-fill-btn" id="fillDemoK9">Isi K9</button>
      `;
      hintGuru.innerHTML = `
        <strong>Contoh Akun Guru (dari tab <code>Data_Guru</code>):</strong><br>
        Username: <code>${esc(authCfg.demoGuru.username)}</code> &bull; Password: <code>${esc(authCfg.demoGuru.password)}</code>
        <button type="button" class="demo-fill-btn" id="fillDemoGuru">Isi Guru</button>
      `;
      document.getElementById("fillDemoK8").addEventListener("click", () => {
        document.getElementById("siswaKelas").value = "kelas8";
        document.getElementById("siswaNisn").value = authCfg.demoSiswaK8.nisn;
        document.getElementById("siswaPass").value = authCfg.demoSiswaK8.password;
      });
      document.getElementById("fillDemoK9").addEventListener("click", () => {
        document.getElementById("siswaKelas").value = "kelas9";
        document.getElementById("siswaNisn").value = authCfg.demoSiswaK9.nisn;
        document.getElementById("siswaPass").value = authCfg.demoSiswaK9.password;
      });
      document.getElementById("fillDemoGuru").addEventListener("click", () => {
        document.getElementById("guruUser").value = authCfg.demoGuru.username;
        document.getElementById("guruPass").value = authCfg.demoGuru.password;
      });
    } else {
      hintSiswa.textContent = "Masukkan NISN/Username dan Password yang diberikan oleh Guru Informatika.";
      hintGuru.textContent = "Masuk menggunakan akun yang terdaftar di tab Data_Guru pada Spreadsheet.";
    }

    // Tab switcher Login Siswa / Guru
    const tabBtns = document.querySelectorAll(".login-tab-btn");
    tabBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        tabBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const mode = btn.dataset.mode;
        document.getElementById("formLoginSiswa").classList.toggle("hidden", mode !== "siswa");
        document.getElementById("formLoginGuru").classList.toggle("hidden", mode !== "guru");
      });
    });

    // Submit Login Siswa
    document.getElementById("formLoginSiswa").addEventListener("submit", async (e) => {
      e.preventDefault();
      const kelas = document.getElementById("siswaKelas").value;
      const nisn = document.getElementById("siswaNisn").value.trim();
      const password = document.getElementById("siswaPass").value.trim();
      const btn = document.getElementById("btnSubmitSiswa");

      if (!nisn || !password) return showToast("NISN/Username dan Password wajib diisi.", "warn");
      btn.disabled = true;
      btn.textContent = "Memverifikasi akun...";

      try {
        let verifiedUser = null;
        if ((CFG.GAS_WEB_APP_URL || "").trim()) {
          const res = await postToGAS({ action: "loginSiswa", kelas, nisn, password });
          if (res && res.status === "ok" && res.user) {
            verifiedUser = res.user;
          } else if (res && res.status === "error") {
            showToast(res.message || "Login gagal.", "err");
            return;
          }
        }

        // Fallback / Mode Lokal (verifikasi terhadap SBA_DEFAULT_USERS / localStorage)
        if (!verifiedUser) {
          const users = getLocalUsersStore();
          const list = kelas === "kelas9" ? (users.siswaK9 || []) : (users.siswaK8 || []);
          const found = list.find(s => String(s.nisn).toLowerCase() === nisn.toLowerCase());
          if (!found || String(found.password) !== password) {
            showToast(`NISN/Username atau Password salah untuk ${kelas === "kelas9" ? "Kelas 9" : "Kelas 8"}!`, "err");
            return;
          }
          if (String(found.status || "Aktif").toLowerCase() !== "aktif") {
            showToast("Akun siswa ini berstatus Nonaktif. Hubungi guru.", "err");
            return;
          }
          verifiedUser = {
            role: "siswa",
            kelas: kelas,
            nisn: found.nisn,
            nis: found.nisn,
            nama: found.nama,
            rombel: found.rombel || ""
          };
        }

        state.user = Object.assign({ pin: "" }, verifiedUser);
        state.activeClass = kelas;
        state.activeNav = "Bab 1";
        state.activeBabSubTab = "materi";
        sessionStorage.setItem("sba_user_session_v3", JSON.stringify(state.user));
        await enterApp();
      } finally {
        btn.disabled = false;
        btn.textContent = "Masuk Beranda Siswa →";
      }
    });

    // Submit Login Guru
    document.getElementById("formLoginGuru").addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = document.getElementById("guruUser").value.trim();
      const password = document.getElementById("guruPass").value.trim();
      const kelasAwal = document.getElementById("guruKelasAwal").value;
      const btn = document.getElementById("btnSubmitGuru");

      if (!username || !password) return showToast("Username dan Password Guru wajib diisi.", "warn");
      btn.disabled = true;
      btn.textContent = "Memverifikasi akun guru...";

      try {
        let verifiedGuru = null;
        if ((CFG.GAS_WEB_APP_URL || "").trim()) {
          const res = await postToGAS({ action: "loginGuru", username, password });
          if (res && res.status === "ok" && res.user) {
            verifiedGuru = res.user;
          } else if (res && res.status === "error") {
            showToast(res.message || "Login Guru gagal.", "err");
            return;
          }
        }

        if (!verifiedGuru) {
          const users = getLocalUsersStore();
          const found = (users.guru || []).find(g => String(g.username).toLowerCase() === username.toLowerCase());
          if (!found || String(found.password) !== password) {
            showToast("Username atau Password Guru salah!", "err");
            return;
          }
          if (String(found.status || "Aktif").toLowerCase() !== "aktif") {
            showToast("Akun Guru ini berstatus Nonaktif.", "err");
            return;
          }
          verifiedGuru = {
            role: "guru",
            username: found.username,
            nama: found.nama,
            nip: found.nip || "-",
            jabatan: found.jabatan || "Guru Informatika",
            aksesKelas: found.aksesKelas || "Semua Kelas (8 & 9)"
          };
        }

        state.user = Object.assign({ nis: "GURU", pin: password, kelas: kelasAwal }, verifiedGuru);
        // Pastikan kelas awal sesuai hak akses guru
        if (!guruCanAccessClass(kelasAwal)) {
          state.activeClass = guruCanAccessClass("kelas9") ? "kelas9" : "kelas8";
        } else {
          state.activeClass = kelasAwal;
        }
        state.activeNav = "ringkasan";
        state.activeBabSubTab = "materi";
        sessionStorage.setItem("sba_user_session_v3", JSON.stringify(state.user));
        await enterApp();
      } finally {
        btn.disabled = false;
        btn.textContent = "Masuk Dashboard Guru →";
      }
    });

    // Cek sesi tersimpan
    const saved = sessionStorage.getItem("sba_user_session_v3");
    if (saved) {
      try {
        state.user = JSON.parse(saved);
        state.activeClass = state.user.kelas || "kelas8";
        if (state.user.role === "guru" && !guruCanAccessClass(state.activeClass)) {
          state.activeClass = guruCanAccessClass("kelas9") ? "kelas9" : "kelas8";
        }
        state.activeNav = state.user.role === "guru" ? "ringkasan" : "Bab 1";
        enterApp();
      } catch (e) {
        sessionStorage.removeItem("sba_user_session_v3");
      }
    }
  }

  async function enterApp() {
    document.getElementById("loginView").classList.add("hidden");
    document.getElementById("appView").classList.remove("hidden");

    state.dataCache = { kelas8: null, kelas9: null };
    state.usersCache = null;
    await loadClassData(state.activeClass, false);

    renderHeader();
    renderNav();
    renderMainContent();
    showToast(`Selamat datang, ${state.user.nama}!`, "ok");
  }

  function logout() {
    sessionStorage.removeItem("sba_user_session_v3");
    state.user = null;
    state.dataCache = { kelas8: null, kelas9: null };
    state.usersCache = null;
    document.getElementById("appView").classList.add("hidden");
    document.getElementById("loginView").classList.remove("hidden");
    showToast("Anda telah keluar dari portal.", "info");
  }

  // ---------- HEADER & NAVIGASI ----------
  function renderHeader() {
    const isGuru = state.user.role === "guru";
    const clsMeta = CFG.CLASSES[state.activeClass];

    document.getElementById("hdrAppTitle").textContent = CFG.APP_NAME;
    document.getElementById("hdrSubTitle").textContent = `${CFG.SCHOOL_NAME} • ${clsMeta.name}`;
    document.getElementById("hdrUserBadge").innerHTML = isGuru
      ? `👨‍🏫 <strong>${esc(state.user.nama)}</strong> <span class="role-pill guru">Mode Guru</span>`
      : `🎓 <strong>${esc(state.user.nama)}</strong> <span class="role-pill siswa">${esc(state.user.rombel || clsMeta.shortName)} • NISN: ${esc(state.user.nis)}</span>`;

    const switcher = document.getElementById("guruClassSwitcher");
    if (isGuru) {
      switcher.classList.remove("hidden");
      const canK8 = guruCanAccessClass("kelas8");
      const canK9 = guruCanAccessClass("kelas9");
      switcher.innerHTML = `
        ${canK8 ? `<button class="cls-btn ${state.activeClass === "kelas8" ? "active" : ""}" data-cls="kelas8">📘 Kelas 8 (4 Bab)</button>` : ""}
        ${canK9 ? `<button class="cls-btn ${state.activeClass === "kelas9" ? "active" : ""}" data-cls="kelas9">📗 Kelas 9 (3 Bab)</button>` : ""}
        <button class="btn btn-sm btn-outline" id="btnSyncSheet" title="Muat ulang data dari Google Spreadsheet">🔄 Sinkron</button>
      `;
      switcher.querySelectorAll(".cls-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const target = btn.dataset.cls;
          if (target === state.activeClass) return;
          state.activeClass = target;
          const babList = CFG.CLASSES[target].babList;
          if (state.activeNav.startsWith("Bab") && !babList.includes(state.activeNav)) {
            state.activeNav = "Bab 1";
          }
          await loadClassData(state.activeClass, false);
          if (state.activeNav === "rekap") await loadRekapData(state.activeClass);
          renderHeader();
          renderNav();
          renderMainContent();
        });
      });
      switcher.querySelector("#btnSyncSheet").addEventListener("click", async () => {
        await loadClassData(state.activeClass, true);
        if (state.activeNav === "rekap") await loadRekapData(state.activeClass);
        if (state.activeNav === "akun") await loadUsersData(true);
        renderMainContent();
        showToast("Sinkronisasi data selesai!", "ok");
      });
    } else {
      switcher.classList.add("hidden");
      switcher.innerHTML = "";
    }
  }

  function renderNav() {
    const isGuru = state.user.role === "guru";
    const clsData = state.dataCache[state.activeClass];
    const babList = (clsData && clsData.materi && clsData.materi.length)
      ? clsData.materi.map(m => ({ bab: m.bab, elemen: m.elemen, tema: m.tema }))
      : CFG.CLASSES[state.activeClass].babList.map(b => ({ bab: b, elemen: "", tema: "" }));

    const navEl = document.getElementById("mainNav");
    let html = "";

    if (isGuru) {
      html += `<div class="nav-group-label">Panel Guru (${esc(CFG.CLASSES[state.activeClass].shortName)})</div>`;
      html += `<button class="nav-item ${state.activeNav === "ringkasan" ? "active" : ""}" data-nav="ringkasan">📊 Ringkasan SBA & Peta Bab</button>`;
    }

    html += `<div class="nav-group-label">Materi, Game & Sumatif Per Bab</div>`;
    babList.forEach(item => {
      const active = state.activeNav === item.bab ? "active" : "";
      html += `
        <button class="nav-item ${active}" data-nav="${esc(item.bab)}">
          <span class="nav-bab-title">📘 ${esc(item.bab)}</span>
          <small class="nav-bab-sub">${esc(item.tema || item.elemen)}</small>
        </button>
      `;
    });

    html += `<div class="nav-group-label">Evaluasi Semester</div>`;
    html += `<button class="nav-item ${state.activeNav === "STS" ? "active" : ""}" data-nav="STS">📑 Latihan STS (PTS)${isGuru ? " + Kunci" : ""}</button>`;
    html += `<button class="nav-item ${state.activeNav === "SAS" ? "active" : ""}" data-nav="SAS">📑 Latihan SAS (PAS)${isGuru ? " + Kunci" : ""}</button>`;

    if (isGuru) {
      html += `<div class="nav-group-label">Administrasi & Monitoring</div>`;
      html += `<button class="nav-item ${state.activeNav === "akun" ? "active" : ""}" data-nav="akun">👥 Data Siswa & Guru</button>`;
      html += `<button class="nav-item ${state.activeNav === "rekap" ? "active" : ""}" data-nav="rekap">📈 Rekap Nilai & Skor Game</button>`;
    }

    navEl.innerHTML = html;
    navEl.querySelectorAll(".nav-item").forEach(btn => {
      btn.addEventListener("click", async () => {
        state.activeNav = btn.dataset.nav;
        state.filterKat = "ALL";
        state.filterLvl = "ALL";
        if (state.activeNav === "rekap") await loadRekapData(state.activeClass);
        if (state.activeNav === "akun") await loadUsersData(false);
        renderNav();
        renderMainContent();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  // ---------- ROUTER KONTEN UTAMA ----------
  function renderMainContent() {
    const main = document.getElementById("mainContent");
    const clsData = state.dataCache[state.activeClass];
    if (!clsData) {
      main.innerHTML = `<div class="empty-state">Memuat data ${esc(state.activeClass)}...</div>`;
      return;
    }

    if (state.activeNav === "ringkasan" && state.user.role === "guru") {
      renderGuruRingkasan(main, clsData);
    } else if (state.activeNav.startsWith("Bab")) {
      renderBabWorkspace(main, clsData, state.activeNav);
    } else if (state.activeNav === "STS" || state.activeNav === "SAS") {
      const soalList = state.activeNav === "STS" ? clsData.sts : clsData.sas;
      const title = state.activeNav === "STS"
        ? `Latihan Sumatif Tengah Semester (STS / PTS) — ${clsData.label}`
        : `Latihan Sumatif Akhir Semester (SAS / PAS) — ${clsData.label}`;
      if (state.user.role === "guru") {
        renderGuruBankSoal(main, title, state.activeNav, soalList);
      } else {
        renderSiswaUjian(main, title, state.activeNav, soalList);
      }
    } else if (state.activeNav === "akun" && state.user.role === "guru") {
      renderGuruManajemenAkun(main);
    } else if (state.activeNav === "rekap" && state.user.role === "guru") {
      renderGuruRekap(main);
    }
  }

  // ---------- 1. RINGKASAN GURU ----------
  function renderGuruRingkasan(container, clsData) {
    const totalSumatif = Object.values(clsData.sumatif || {}).reduce((acc, arr) => acc + arr.length, 0);
    const totalSoal = totalSumatif + (clsData.sts || []).length + (clsData.sas || []).length;

    container.innerHTML = `
      <div class="page-banner">
        <div>
          <span class="badge-soft">${esc(clsData.semester)} • ${esc(clsData.label)} • Akses: ${esc(state.user.aksesKelas || "Semua Kelas")}</span>
          <h2>Tema Payung: "${esc(clsData.temaPayung)}"</h2>
          <p>Kelola materi per bab, pratinjau & aktifkan game edukasi, akses bank soal Sumatif/STS/SAS beserta kunci jawaban, kelola akun login siswa & guru, serta pantau rekap nilai dalam satu aplikasi.</p>
        </div>
      </div>

      <div class="stat-grid">
        <div class="stat-card"><span>Total Bab Materi</span><strong>${clsData.materi.length} Bab</strong></div>
        <div class="stat-card"><span>Alokasi Waktu</span><strong>${clsData.totalJP} JP</strong></div>
        <div class="stat-card"><span>Game Edukasi</span><strong>${clsData.materi.length} Game</strong></div>
        <div class="stat-card"><span>Total Bank Soal</span><strong>${totalSoal} Soal</strong></div>
      </div>

      <div class="card">
        <div class="card-head">
          <h3>Peta Distribusi Materi, Game & Sumatif Per Bab (${esc(clsData.label)})</h3>
          <span class="conn-pill js-conn-badge">${esc(state.connectionMode)}</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Bab</th>
                <th>Elemen</th>
                <th>Tema Bab / Proyek</th>
                <th>JP</th>
                <th>Game Khusus Bab</th>
                <th>Soal Sumatif</th>
                <th>Aksi Cepat</th>
              </tr>
            </thead>
            <tbody>
              ${clsData.materi.map(m => {
                const gMeta = window.SBAGames.getMetaWithConfig(state.activeClass, m.bab, clsData.gameConfig);
                const qCount = (clsData.sumatif[m.bab] || []).length;
                return `
                  <tr>
                    <td><strong>${esc(m.bab)}</strong></td>
                    <td>${esc(m.elemen)}</td>
                    <td>${esc(m.tema)}</td>
                    <td>${esc(m.jp)} JP</td>
                    <td>🎮 ${esc(gMeta ? gMeta.title : "-")} <span class="tag-pill ${gMeta && gMeta.status === "Nonaktif" ? "bobot" : "bab"}">${esc(gMeta ? gMeta.status : "Aktif")}</span></td>
                    <td>📝 ${qCount} soal (20 PG, 10 Esai, 5 Uraian)</td>
                    <td>
                      <button class="btn btn-sm btn-primary js-open-bab" data-bab="${esc(m.bab)}" data-sub="materi">Buka Bab</button>
                      <button class="btn btn-sm btn-outline js-open-bab" data-bab="${esc(m.bab)}" data-sub="sumatif">Soal & Kunci</button>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelectorAll(".js-open-bab").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activeNav = btn.dataset.bab;
        state.activeBabSubTab = btn.dataset.sub || "materi";
        renderNav();
        renderMainContent();
      });
    });
  }

  // ---------- 2. RUANG KERJA PER BAB (MATERI + GAME + SUMATIF BAB) ----------
  function renderBabWorkspace(container, clsData, babKey) {
    const isGuru = state.user.role === "guru";
    const materiObj = (clsData.materi || []).find(m => m.bab === babKey);
    const soalBab = (clsData.sumatif && clsData.sumatif[babKey]) ? clsData.sumatif[babKey] : [];
    const gameMeta = window.SBAGames.getMetaWithConfig(state.activeClass, babKey, clsData.gameConfig);

    if (!materiObj) {
      container.innerHTML = `<div class="empty-state">Data ${esc(babKey)} tidak ditemukan.</div>`;
      return;
    }

    container.innerHTML = `
      <div class="bab-header-card">
        <div class="bab-header-top">
          <span class="badge-soft">${esc(clsData.label)} • ${esc(materiObj.elemen)} • ${esc(materiObj.jp)} JP</span>
          ${isGuru ? `<button class="btn btn-sm btn-outline no-print" id="btnPrintBab">🖨️ Cetak Halaman</button>` : ""}
        </div>
        <h2>${esc(materiObj.bab)}: ${esc(materiObj.tema)}</h2>
        <div class="subtab-bar no-print">
          <button class="subtab-btn ${state.activeBabSubTab === "materi" ? "active" : ""}" data-sub="materi">📖 Materi & LKPD</button>
          <button class="subtab-btn ${state.activeBabSubTab === "game" ? "active" : ""}" data-sub="game">🎮 Game Bab: ${esc(gameMeta ? gameMeta.title : "Main")}</button>
          <button class="subtab-btn ${state.activeBabSubTab === "sumatif" ? "active" : ""}" data-sub="sumatif">
            📝 Sumatif ${esc(materiObj.bab)} (${soalBab.length} Soal)${isGuru ? " + Kunci" : ""}
          </button>
        </div>
      </div>
      <div id="babSubContent"></div>
    `;

    container.querySelectorAll(".subtab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activeBabSubTab = btn.dataset.sub;
        state.filterKat = "ALL";
        state.filterLvl = "ALL";
        renderBabWorkspace(container, clsData, babKey);
      });
    });

    const btnPrint = container.querySelector("#btnPrintBab");
    if (btnPrint) btnPrint.addEventListener("click", () => window.print());

    const subEl = container.querySelector("#babSubContent");
    if (state.activeBabSubTab === "materi") {
      renderMateriDetail(subEl, materiObj, isGuru);
    } else if (state.activeBabSubTab === "game") {
      renderGamePanel(subEl, state.activeClass, babKey, gameMeta, clsData);
    } else if (state.activeBabSubTab === "sumatif") {
      const paketName = "Sumatif " + babKey;
      const title = `Latihan ${paketName} — ${materiObj.elemen} (${clsData.label})`;
      if (isGuru) {
        renderGuruBankSoal(subEl, title, paketName, soalBab);
      } else {
        renderSiswaUjian(subEl, title, paketName, soalBab);
      }
    }
  }

  function renderMateriDetail(container, m, isGuru) {
    container.innerHTML = `
      <div class="materi-grid">
        <div class="card materi-card accent-blue">
          <h3>🎯 Tujuan Pembelajaran (TP)</h3>
          <p>${nl2br(m.tp)}</p>
        </div>
        <div class="card materi-card accent-amber">
          <h3>💡 Pemantik Masalah (Hook)</h3>
          <p>${nl2br(m.pemantik)}</p>
        </div>
        <div class="card materi-card full-span">
          <div class="card-head">
            <h3>📘 Uraian Materi Inti</h3>
            ${isGuru ? `<button class="btn btn-sm btn-outline no-print" id="btnEditMateri">✏️ Edit Materi Bab Ini</button>` : ""}
          </div>
          <div class="materi-body">${nl2br(m.materiInti)}</div>
        </div>
        <div class="card materi-card">
          <h3>🧩 Aktivitas Unplugged (Tanpa Komputer)</h3>
          <p>${nl2br(m.unplugged)}</p>
        </div>
        <div class="card materi-card">
          <h3>💻 Aktivitas Plugged (Praktik Perangkat)</h3>
          <p>${nl2br(m.plugged)}</p>
        </div>
        <div class="card materi-card accent-teal">
          <h3>📋 Tugas LKPD & Target Output</h3>
          <p>${nl2br(m.lkpd)}</p>
        </div>
        <div class="card materi-card">
          <h3>⚖️ Rubrik Penilaian</h3>
          <p>${nl2br(m.rubrik)}</p>
        </div>
        <div class="card materi-card full-span accent-purple">
          <h3>🪞 Refleksi Peserta Didik</h3>
          <p>${nl2br(m.refleksi)}</p>
        </div>
      </div>
      <div id="editMateriModal" class="modal hidden"></div>
    `;

    const editBtn = container.querySelector("#btnEditMateri");
    if (editBtn) {
      editBtn.addEventListener("click", () => openEditMateriModal(container.querySelector("#editMateriModal"), m));
    }
  }

  function openEditMateriModal(modalEl, m) {
    modalEl.classList.remove("hidden");
    modalEl.innerHTML = `
      <div class="modal-box">
        <div class="modal-head">
          <h3>✏️ Edit Materi ${esc(m.bab)} (${esc(CFG.CLASSES[state.activeClass].shortName)})</h3>
          <button class="btn btn-sm btn-outline" id="btnCloseModal">✕</button>
        </div>
        <form id="formEditMateri" class="modal-form">
          <label>Tema Bab / Proyek<input type="text" name="tema" value="${esc(m.tema)}"></label>
          <label>Alokasi Waktu (JP)<input type="text" name="jp" value="${esc(m.jp)}"></label>
          <label>Tujuan Pembelajaran (TP)<textarea name="tp" rows="2">${esc(m.tp)}</textarea></label>
          <label>Pemantik Masalah<textarea name="pemantik" rows="2">${esc(m.pemantik)}</textarea></label>
          <label>Uraian Materi Inti<textarea name="materiInti" rows="4">${esc(m.materiInti)}</textarea></label>
          <label>Aktivitas Unplugged<textarea name="unplugged" rows="2">${esc(m.unplugged)}</textarea></label>
          <label>Aktivitas Plugged<textarea name="plugged" rows="2">${esc(m.plugged)}</textarea></label>
          <label>Tugas LKPD<textarea name="lkpd" rows="2">${esc(m.lkpd)}</textarea></label>
          <label>Rubrik Penilaian<textarea name="rubrik" rows="2">${esc(m.rubrik)}</textarea></label>
          <label>Refleksi Siswa<textarea name="refleksi" rows="2">${esc(m.refleksi)}</textarea></label>
          <div class="modal-actions">
            <button type="button" class="btn btn-outline" id="btnCancelEdit">Batal</button>
            <button type="submit" class="btn btn-primary">💾 Simpan Perubahan</button>
          </div>
        </form>
      </div>
    `;
    const close = () => modalEl.classList.add("hidden");
    modalEl.querySelector("#btnCloseModal").addEventListener("click", close);
    modalEl.querySelector("#btnCancelEdit").addEventListener("click", close);
    modalEl.querySelector("#formEditMateri").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const updated = {
        bab: m.bab,
        tema: fd.get("tema"), jp: fd.get("jp"), tp: fd.get("tp"),
        pemantik: fd.get("pemantik"), materiInti: fd.get("materiInti"),
        unplugged: fd.get("unplugged"), plugged: fd.get("plugged"),
        lkpd: fd.get("lkpd"), rubrik: fd.get("rubrik"), refleksi: fd.get("refleksi")
      };

      const ov = getLocalOverrides();
      if (!ov[state.activeClass]) ov[state.activeClass] = {};
      ov[state.activeClass][m.bab] = updated;
      localStorage.setItem(LOCAL_STORAGE_MATERI, JSON.stringify(ov));

      const clsData = state.dataCache[state.activeClass];
      clsData.materi = clsData.materi.map(item => item.bab === m.bab ? Object.assign({}, item, updated) : item);

      if (CFG.GAS_WEB_APP_URL) {
        const res = await postToGAS(Object.assign({
          action: "saveMateri",
          kelas: state.activeClass,
          authUsername: state.user.username,
          pin: state.user.pin
        }, updated));
        if (res && res.status === "ok") {
          showToast("Materi diperbarui di Google Spreadsheet (Materi_LKPD)!", "ok");
        } else {
          showToast("Materi tersimpan lokal (cek koneksi Apps Script).", "warn");
        }
      } else {
        showToast("Materi tersimpan di penyimpanan browser!", "ok");
      }
      close();
      renderNav();
      renderMainContent();
    });
  }

  // ---------- 3. PANEL GAME PER BAB ----------
  function renderGamePanel(container, kelas, bab, gameMeta, clsData) {
    const isGuru = state.user && state.user.role === "guru";
    const isActive = !gameMeta || gameMeta.status !== "Nonaktif";
    const sheetMissions = clsData && clsData.gameMissions && clsData.gameMissions[bab];
    const hasSheetMissions = Array.isArray(sheetMissions) && sheetMissions.length > 0 && !(kelas === "kelas8" && bab === "Bab 2");

    if (!isGuru && !isActive) {
      container.innerHTML = `
        <div class="card">
          <div class="empty-state">
            <h3>🔒 Game Sedang Dinonaktifkan Sementara</h3>
            <p>Guru belum mengaktifkan game <strong>${esc(gameMeta ? gameMeta.title : bab)}</strong> untuk kelas ini. Silakan pelajari materi atau kerjakan latihan sumatif terlebih dahulu.</p>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="card">
        <div class="game-intro-bar">
          <div>
            <h3>🎮 ${esc(gameMeta ? gameMeta.title : "Game Edukasi")}
              <span class="tag-pill ${isActive ? "bab" : "bobot"}">${isActive ? "Aktif" : "Nonaktif"}</span>
            </h3>
            <p>${esc(gameMeta ? gameMeta.desc : "")}</p>
            ${gameMeta && gameMeta.panduan ? `<small class="muted">📌 Panduan: ${esc(gameMeta.panduan)}</small>` : ""}
          </div>
          <div class="toolbar-actions">
            ${isGuru ? `
              <button class="btn btn-sm ${isActive ? "btn-outline" : "btn-success"}" id="btnToggleGameStatus">
                ${isActive ? "⏸️ Nonaktifkan Game" : "▶️ Aktifkan Game"}
              </button>
            ` : ""}
            <button class="btn btn-primary" id="btnStartGameNow">▶ Mulai / Ulangi Game</button>
          </div>
        </div>
        ${hasSheetMissions ? `
          <div class="filter-bar" style="margin-top:0;">
            <div class="filter-group">
              <span>Sumber Misi Game:</span>
              <button class="chip-btn active" id="btnModeDefaultGame">✨ Mode Interaktif Penuh</button>
              <button class="chip-btn" id="btnModeSheetGame">📊 Mode Bank_Misi_Game Spreadsheet (${sheetMissions.length} Misi)</button>
            </div>
          </div>
        ` : ""}
        <div id="gameArena" class="game-arena"></div>
      </div>
    `;

    const arena = container.querySelector("#gameArena");
    let useSheetMode = false;

    const handleSave = async (scoreObj, doneCb) => {
      const rec = {
        Waktu: new Date().toLocaleString("id-ID"),
        Kelas: CFG.CLASSES[kelas].shortName,
        "Nama Siswa": state.user.nama,
        "NIS/Absen": state.user.nis,
        Bab: scoreObj.bab,
        "Nama Game": scoreObj.namaGame,
        Skor: String(scoreObj.skor),
        Predikat: scoreObj.predikat
      };
      saveLocalRecord(LOCAL_STORAGE_GAME, kelas, rec);
      if (CFG.GAS_WEB_APP_URL) {
        const res = await postToGAS({
          action: "submitGame",
          kelas: kelas,
          nama: state.user.nama,
          nis: state.user.nis,
          bab: scoreObj.bab,
          namaGame: scoreObj.namaGame,
          skor: scoreObj.skor,
          predikat: scoreObj.predikat
        });
        if (res && res.status === "ok") {
          doneCb("✅ Skor berhasil dikirim & tersimpan ke Google Spreadsheet (Rekap_Game)!");
          return;
        }
      }
      doneCb("✅ Skor tersimpan di perangkat ini!");
    };

    const launch = () => window.SBAGames.mountGameSmart(kelas, bab, arena, handleSave, {
      gameConfig: clsData ? clsData.gameConfig : null,
      gameMissions: clsData ? clsData.gameMissions : null,
      useSheetMissions: useSheetMode
    });

    container.querySelector("#btnStartGameNow").addEventListener("click", launch);

    const btnDefault = container.querySelector("#btnModeDefaultGame");
    const btnSheet = container.querySelector("#btnModeSheetGame");
    if (btnDefault && btnSheet) {
      btnDefault.addEventListener("click", () => {
        useSheetMode = false;
        btnDefault.classList.add("active");
        btnSheet.classList.remove("active");
        launch();
      });
      btnSheet.addEventListener("click", () => {
        useSheetMode = true;
        btnSheet.classList.add("active");
        btnDefault.classList.remove("active");
        launch();
      });
    }

    const btnToggle = container.querySelector("#btnToggleGameStatus");
    if (btnToggle) {
      btnToggle.addEventListener("click", async () => {
        const nextStatus = isActive ? "Nonaktif" : "Aktif";
        if (!clsData.gameConfig) clsData.gameConfig = {};
        if (!clsData.gameConfig[bab]) clsData.gameConfig[bab] = { title: gameMeta.title, desc: gameMeta.desc };
        clsData.gameConfig[bab].status = nextStatus;

        if (CFG.GAS_WEB_APP_URL) {
          const res = await postToGAS({
            action: "toggleGameStatus",
            kelas: kelas,
            bab: bab,
            status: nextStatus,
            authUsername: state.user.username,
            pin: state.user.pin
          });
          if (res && res.status === "ok") {
            showToast(`Status game ${bab} diubah menjadi ${nextStatus} di Google Spreadsheet!`, "ok");
          } else {
            showToast(`Status diubah lokal ke ${nextStatus} (cek koneksi Apps Script).`, "warn");
          }
        } else {
          showToast(`Status game ${bab} diubah menjadi ${nextStatus} (Mode Lokal).`, "ok");
        }
        renderMainContent();
      });
    }

    launch();
  }

  // ---------- 4. BANK SOAL GURU (DENGAN KUNCI JAWABAN & PEMBAHASAN) ----------
  function renderGuruBankSoal(container, title, paketName, soalList) {
    const filtered = (soalList || []).filter(q => {
      const okKat = state.filterKat === "ALL" || q.kategori.toLowerCase().indexOf(state.filterKat.toLowerCase()) !== -1;
      const okLvl = state.filterLvl === "ALL" || q.level.toUpperCase().indexOf(state.filterLvl) !== -1;
      return okKat && okLvl;
    });

    const cntPG = soalList.filter(q => q.kategori.toLowerCase().includes("pilihan ganda")).length;
    const cntEsai = soalList.filter(q => q.kategori.toLowerCase().includes("esai")).length;
    const cntUraian = soalList.filter(q => q.kategori.toLowerCase().includes("uraian")).length;
    const totBobot = soalList.reduce((a, q) => a + (Number(q.bobot) || 0), 0);

    container.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div>
            <h3>${esc(title)}</h3>
            <p class="muted">Total: ${soalList.length} soal (PG: ${cntPG} • Esai: ${cntEsai} • Uraian: ${cntUraian}) • Bobot Total: ${totBobot} poin</p>
          </div>
          <div class="toolbar-actions no-print">
            <button class="btn btn-sm ${state.guruShowKey ? "btn-success" : "btn-outline"}" id="btnToggleKey">
              ${state.guruShowKey ? "👁️ Kunci & Pembahasan: AKTIF" : "🙈 Kunci Disembunyikan"}
            </button>
            <button class="btn btn-sm btn-outline" id="btnPrintSoal">🖨️ Cetak Soal</button>
          </div>
        </div>

        <div class="filter-bar no-print">
          <div class="filter-group">
            <span>Kategori:</span>
            ${["ALL", "Pilihan Ganda", "Esai", "Uraian"].map(k => `
              <button class="chip-btn ${state.filterKat === k ? "active" : ""}" data-kat="${k}">${k === "ALL" ? "Semua" : k}</button>
            `).join("")}
          </div>
          <div class="filter-group">
            <span>Level Kognitif:</span>
            ${["ALL", "C1", "C2", "C3", "C4"].map(l => `
              <button class="chip-btn ${state.filterLvl === l ? "active" : ""}" data-lvl="${l}">${l === "ALL" ? "Semua" : l}</button>
            `).join("")}
          </div>
        </div>

        <div class="soal-list">
          ${filtered.length === 0 ? `<div class="empty-state">Tidak ada soal pada filter yang dipilih.</div>` : filtered.map(q => {
            const isPG = q.kategori.toLowerCase().includes("pilihan ganda");
            return `
              <div class="soal-card">
                <div class="soal-meta">
                  <span class="soal-num">No. ${q.no}</span>
                  <span class="tag-pill kat">${esc(q.kategori)}</span>
                  <span class="tag-pill lvl">${esc(q.level)}</span>
                  ${q.bab ? `<span class="tag-pill bab">${esc(q.bab)}</span>` : ""}
                  <span class="tag-pill bobot">Bobot: ${q.bobot} poin</span>
                </div>
                <div class="soal-text">${nl2br(q.pertanyaan)}</div>
                ${isPG ? `
                  <div class="opsi-list">
                    ${["A", "B", "C", "D"].map(opt => {
                      const val = q["opsi" + opt];
                      const isKey = state.guruShowKey && String(q.kunci || "").trim().toUpperCase() === opt;
                      return `<div class="opsi-item ${isKey ? "is-correct-key" : ""}"><strong>${opt}.</strong> ${esc(val)} ${isKey ? " ✅" : ""}</div>`;
                    }).join("")}
                  </div>
                ` : ""}
                ${state.guruShowKey ? `
                  <div class="guru-key-box">
                    <div><strong>🔑 Kunci Jawaban:</strong> ${nl2br(q.kunci || "-")}</div>
                    <div><strong>💡 Pembahasan:</strong> ${nl2br(q.pembahasan || "-")}</div>
                  </div>
                ` : ""}
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;

    container.querySelector("#btnToggleKey").addEventListener("click", () => {
      state.guruShowKey = !state.guruShowKey;
      renderGuruBankSoal(container, title, paketName, soalList);
    });
    container.querySelector("#btnPrintSoal").addEventListener("click", () => window.print());
    container.querySelectorAll("[data-kat]").forEach(b => {
      b.addEventListener("click", () => {
        state.filterKat = b.dataset.kat;
        renderGuruBankSoal(container, title, paketName, soalList);
      });
    });
    container.querySelectorAll("[data-lvl]").forEach(b => {
      b.addEventListener("click", () => {
        state.filterLvl = b.dataset.lvl;
        renderGuruBankSoal(container, title, paketName, soalList);
      });
    });
  }

  // ---------- 5. LATIHAN SOAL SISWA (TANPA KUNCI JAWABAN) ----------
  function renderSiswaUjian(container, title, paketName, soalList) {
    const storeKey = `${state.activeClass}_${paketName}`;
    if (!state.studentAnswers[storeKey]) state.studentAnswers[storeKey] = {};
    const ansMap = state.studentAnswers[storeKey];
    const submitted = state.studentSubmitted[storeKey];

    const filtered = (soalList || []).filter(q => {
      return state.filterKat === "ALL" || q.kategori.toLowerCase().indexOf(state.filterKat.toLowerCase()) !== -1;
    });

    const answeredCount = soalList.filter(q => (ansMap[q.no] || "").trim() !== "").length;
    const pct = soalList.length ? Math.round((answeredCount / soalList.length) * 100) : 0;

    container.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div>
            <h3>✏️ ${esc(title)}</h3>
            <p class="muted">Kerjakan seluruh soal dengan jujur. Kunci jawaban tidak ditampilkan pada mode siswa.</p>
          </div>
          <div class="progress-pill">Terjawab: <strong>${answeredCount}/${soalList.length}</strong> (${pct}%)</div>
        </div>

        ${submitted ? `
          <div class="submit-banner">
            <div class="submit-icon">✅</div>
            <div>
              <h4>Jawaban ${esc(paketName)} Berhasil Dikirim!</h4>
              <p>Terima kasih <strong>${esc(state.user.nama)}</strong>. Hasil Pilihan Ganda: <strong>${submitted.skorPG} / ${submitted.maxPG} poin</strong> (${submitted.pgBenar}/${submitted.pgTotal} PG benar), Esai/Uraian terjawab: <strong>${submitted.esaiTerisi} soal</strong> (menunggu koreksi guru).</p>
              <small class="muted">Catatan: Kunci jawaban dan pembahasan hanya dapat diakses oleh guru.</small>
            </div>
            <button class="btn btn-sm btn-outline" id="btnRetryQuiz">🔄 Kerjakan Ulang</button>
          </div>
        ` : ""}

        <div class="filter-bar">
          <div class="filter-group">
            <span>Tampilkan Bagian:</span>
            ${["ALL", "Pilihan Ganda", "Esai", "Uraian"].map(k => `
              <button class="chip-btn ${state.filterKat === k ? "active" : ""}" data-kat="${k}">${k === "ALL" ? "Semua Soal" : k}</button>
            `).join("")}
          </div>
        </div>

        <div class="soal-list">
          ${filtered.map(q => {
            const isPG = q.kategori.toLowerCase().includes("pilihan ganda");
            const curVal = ansMap[q.no] || "";
            return `
              <div class="soal-card ${curVal ? "is-answered" : ""}">
                <div class="soal-meta">
                  <span class="soal-num">No. ${q.no}</span>
                  <span class="tag-pill kat">${esc(q.kategori)}</span>
                  <span class="tag-pill lvl">${esc(q.level)}</span>
                  <span class="tag-pill bobot">Bobot: ${q.bobot}</span>
                </div>
                <div class="soal-text">${nl2br(q.pertanyaan)}</div>
                ${isPG ? `
                  <div class="opsi-list">
                    ${["A", "B", "C", "D"].map(opt => `
                      <label class="opsi-radio ${curVal === opt ? "selected" : ""}">
                        <input type="radio" name="q_${q.no}" value="${opt}" ${curVal === opt ? "checked" : ""} ${submitted ? "disabled" : ""}>
                        <span><strong>${opt}.</strong> ${esc(q["opsi" + opt])}</span>
                      </label>
                    `).join("")}
                  </div>
                ` : `
                  <textarea class="esai-input" data-qno="${q.no}" rows="${q.kategori.toLowerCase().includes("uraian") ? 4 : 2}"
                    placeholder="Ketik jawaban ${esc(q.kategori)} kamu di sini..." ${submitted ? "disabled" : ""}>${esc(curVal)}</textarea>
                `}
              </div>
            `;
          }).join("")}
        </div>

        ${!submitted ? `
          <div class="submit-footer">
            <button class="btn btn-primary btn-lg" id="btnSubmitUjian">📤 Kumpulkan Jawaban ${esc(paketName)}</button>
          </div>
        ` : ""}
      </div>
    `;

    container.querySelectorAll("[data-kat]").forEach(b => {
      b.addEventListener("click", () => {
        state.filterKat = b.dataset.kat;
        renderSiswaUjian(container, title, paketName, soalList);
      });
    });

    container.querySelectorAll('input[type="radio"]').forEach(inp => {
      inp.addEventListener("change", () => {
        const no = inp.name.replace("q_", "");
        ansMap[no] = inp.value;
        const card = inp.closest(".soal-card");
        card.classList.add("is-answered");
        card.querySelectorAll(".opsi-radio").forEach(l => l.classList.remove("selected"));
        inp.closest(".opsi-radio").classList.add("selected");
        const count = soalList.filter(q => (ansMap[q.no] || "").trim() !== "").length;
        const p = soalList.length ? Math.round((count / soalList.length) * 100) : 0;
        const pill = container.querySelector(".progress-pill");
        if (pill) pill.innerHTML = `Terjawab: <strong>${count}/${soalList.length}</strong> (${p}%)`;
      });
    });

    container.querySelectorAll(".esai-input").forEach(ta => {
      ta.addEventListener("input", () => {
        ansMap[ta.dataset.qno] = ta.value;
        ta.closest(".soal-card").classList.toggle("is-answered", ta.value.trim() !== "");
      });
    });

    const btnRetry = container.querySelector("#btnRetryQuiz");
    if (btnRetry) {
      btnRetry.addEventListener("click", () => {
        delete state.studentSubmitted[storeKey];
        state.studentAnswers[storeKey] = {};
        renderSiswaUjian(container, title, paketName, soalList);
      });
    }

    const btnSub = container.querySelector("#btnSubmitUjian");
    if (btnSub) {
      btnSub.addEventListener("click", async () => {
        const count = soalList.filter(q => (ansMap[q.no] || "").trim() !== "").length;
        if (count === 0) return showToast("Belum ada soal yang dijawab!", "warn");
        if (!confirm(`Yakin ingin mengumpulkan ${paketName}? (${count}/${soalList.length} soal terjawab)`)) return;

        btnSub.disabled = true;
        btnSub.textContent = "Mengirim jawaban...";

        let resultObj = null;

        if (CFG.GAS_WEB_APP_URL) {
          const res = await postToGAS({
            action: "submitUjian",
            kelas: state.activeClass,
            paket: paketName,
            nama: state.user.nama,
            nis: state.user.nis,
            jawaban: ansMap
          });
          if (res && res.status === "ok" && res.result) {
            resultObj = res.result;
          }
        }

        if (!resultObj) {
          const rawClass = window.SBA_FALLBACK_DATA[state.activeClass];
          let sourceList = [];
          if (paketName === "STS") sourceList = rawClass.sts;
          else if (paketName === "SAS") sourceList = rawClass.sas;
          else {
            const babKey = paketName.replace("Sumatif ", "");
            sourceList = (rawClass.sumatif && rawClass.sumatif[babKey]) || [];
          }

          let pgBenar = 0, pgTotal = 0, skorPG = 0, maxPG = 0, esaiTerisi = 0;
          const esaiNotes = [];
          sourceList.forEach(q => {
            const ans = String(ansMap[q.no] || "").trim();
            if (q.kategori.toLowerCase().includes("pilihan ganda")) {
              pgTotal++;
              maxPG += Number(q.bobot) || 0;
              if (ans && ans.toUpperCase() === String(q.kunci || "").trim().toUpperCase()) {
                pgBenar++;
                skorPG += Number(q.bobot) || 0;
              }
            } else if (ans) {
              esaiTerisi++;
              esaiNotes.push(`No.${q.no}: ${ans.slice(0, 80)}`);
            }
          });
          resultObj = { pgBenar, pgTotal, skorPG, maxPG, esaiTerisi, esaiRingkas: esaiNotes.join(" | ") };
        }

        saveLocalRecord(LOCAL_STORAGE_NILAI, state.activeClass, {
          "Waktu Kirim": new Date().toLocaleString("id-ID"),
          Kelas: CFG.CLASSES[state.activeClass].shortName,
          "Nama Siswa": state.user.nama,
          "NIS/Absen": state.user.nis,
          "Paket Soal": paketName,
          "PG Benar": `${resultObj.pgBenar}/${resultObj.pgTotal}`,
          "Skor PG": `${resultObj.skorPG}/${resultObj.maxPG}`,
          "Esai/Uraian Terisi": String(resultObj.esaiTerisi),
          "Ringkasan Jawaban Esai/Uraian": resultObj.esaiRingkas || "-"
        });

        state.studentSubmitted[storeKey] = resultObj;
        showToast("Jawaban berhasil dikumpulkan!", "ok");
        renderSiswaUjian(container, title, paketName, soalList);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  // ---------- 6. MANAJEMEN DATA SISWA & GURU (KHUSUS GURU) ----------
  function renderGuruManajemenAkun(container) {
    const users = state.usersCache || getLocalUsersStore();
    const tab = state.activeUserTab;
    const isGuruTab = (tab === "guru");
    const list = users[tab] || [];
    const q = state.userSearchQuery.trim().toLowerCase();

    const filtered = list.filter(item => {
      if (!q) return true;
      return Object.values(item).some(v => String(v || "").toLowerCase().includes(q));
    });

    const totalK8 = (users.siswaK8 || []).length;
    const totalK9 = (users.siswaK9 || []).length;
    const totalGuru = (users.guru || []).length;
    const aktifNow = list.filter(x => String(x.status || "Aktif").toLowerCase() === "aktif").length;

    container.innerHTML = `
      <div class="stat-grid">
        <div class="stat-card"><span>Siswa Kelas 8</span><strong>${totalK8} Akun</strong></div>
        <div class="stat-card"><span>Siswa Kelas 9</span><strong>${totalK9} Akun</strong></div>
        <div class="stat-card"><span>Akun Guru / Proktor</span><strong>${totalGuru} Akun</strong></div>
        <div class="stat-card"><span>Aktif di Tab Ini</span><strong>${aktifNow}/${list.length}</strong></div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h3>👥 Manajemen Data Akun Login (Siswa Kelas 8, Kelas 9 & Guru)</h3>
            <p class="muted">Sinkron dengan tab <code>Data_Siswa_K8</code>, <code>Data_Siswa_K9</code>, dan <code>Data_Guru</code> pada Google Spreadsheet.</p>
          </div>
          <div class="toolbar-actions no-print">
            <button class="btn btn-sm btn-primary" id="btnAddAccount">+ Tambah ${isGuruTab ? "Akun Guru" : "Siswa"}</button>
            <button class="btn btn-sm btn-outline" id="btnExportUsersCSV">⬇️ Unduh CSV Kartu Login</button>
          </div>
        </div>

        <div class="subtab-bar no-print" style="border-top:none; padding-top:0;">
          <button class="subtab-btn ${tab === "siswaK8" ? "active" : ""}" data-utab="siswaK8">📘 Siswa Kelas 8 (${totalK8})</button>
          <button class="subtab-btn ${tab === "siswaK9" ? "active" : ""}" data-utab="siswaK9">📗 Siswa Kelas 9 (${totalK9})</button>
          <button class="subtab-btn ${tab === "guru" ? "active" : ""}" data-utab="guru">👨‍🏫 Akun Guru (${totalGuru})</button>
        </div>

        <div class="user-toolbar no-print">
          <input type="text" id="userSearchInput" class="search-input" placeholder="🔎 Cari NISN, nama, rombel, atau username..." value="${esc(state.userSearchQuery)}" />
          <span class="conn-pill js-conn-badge">${esc(state.connectionMode)}</span>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              ${isGuruTab ? `
                <tr>
                  <th>No</th><th>Username</th><th>Nama Lengkap</th><th>NIP / Kode</th><th>Jabatan / Mapel</th><th>Password</th><th>Akses Kelas</th><th>Status</th><th class="no-print">Aksi</th>
                </tr>
              ` : `
                <tr>
                  <th>No</th><th>NISN / Username</th><th>Nama Lengkap</th><th>Rombel</th><th>Password</th><th>Status</th><th class="no-print">Aksi</th>
                </tr>
              `}
            </thead>
            <tbody>
              ${filtered.length === 0 ? `<tr><td colspan="9" class="empty-state">Tidak ada data akun yang cocok.</td></tr>` : filtered.map((u, idx) => {
                const isAktif = String(u.status || "Aktif").toLowerCase() === "aktif";
                const key = isGuruTab ? u.username : u.nisn;
                if (isGuruTab) {
                  return `
                    <tr>
                      <td>${idx + 1}</td>
                      <td class="mono-cell">${esc(u.username)}</td>
                      <td><strong>${esc(u.nama)}</strong></td>
                      <td>${esc(u.nip)}</td>
                      <td>${esc(u.jabatan)}</td>
                      <td class="mono-cell">${esc(u.password)}</td>
                      <td>${esc(u.aksesKelas)}</td>
                      <td><span class="status-badge ${isAktif ? "aktif" : "nonaktif"}">${esc(u.status || "Aktif")}</span></td>
                      <td class="no-print">
                        <button class="btn btn-sm btn-outline js-toggle-user" data-key="${esc(key)}" data-next="${isAktif ? "Nonaktif" : "Aktif"}">${isAktif ? "Nonaktifkan" : "Aktifkan"}</button>
                        ${u.username !== state.user.username ? `<button class="btn btn-sm btn-danger js-del-user" data-key="${esc(key)}">Hapus</button>` : ""}
                      </td>
                    </tr>
                  `;
                }
                return `
                  <tr>
                    <td>${idx + 1}</td>
                    <td class="mono-cell">${esc(u.nisn)}</td>
                    <td><strong>${esc(u.nama)}</strong></td>
                    <td>${esc(u.rombel)}</td>
                    <td class="mono-cell">${esc(u.password)}</td>
                    <td><span class="status-badge ${isAktif ? "aktif" : "nonaktif"}">${esc(u.status || "Aktif")}</span></td>
                    <td class="no-print">
                      <button class="btn btn-sm btn-outline js-toggle-user" data-key="${esc(key)}" data-next="${isAktif ? "Nonaktif" : "Aktif"}">${isAktif ? "Nonaktifkan" : "Aktifkan"}</button>
                      <button class="btn btn-sm btn-danger js-del-user" data-key="${esc(key)}">Hapus</button>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
      <div id="userModal" class="modal hidden"></div>
    `;

    // Pindah sub-tab akun
    container.querySelectorAll("[data-utab]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activeUserTab = btn.dataset.utab;
        state.userSearchQuery = "";
        renderGuruManajemenAkun(container);
      });
    });

    // Pencarian
    const sInp = container.querySelector("#userSearchInput");
    sInp.addEventListener("input", () => {
      state.userSearchQuery = sInp.value;
      renderGuruManajemenAkun(container);
      const ref = container.querySelector("#userSearchInput");
      if (ref) { ref.focus(); ref.setSelectionRange(ref.value.length, ref.value.length); }
    });

    // Export CSV
    container.querySelector("#btnExportUsersCSV").addEventListener("click", () => {
      const exportRows = list.map((u, i) => isGuruTab
        ? { No: i + 1, Username: u.username, "Nama Lengkap": u.nama, "NIP/Kode": u.nip, Jabatan: u.jabatan, Password: u.password, "Akses Kelas": u.aksesKelas, Status: u.status }
        : { No: i + 1, "NISN/Username": u.nisn, "Nama Lengkap": u.nama, Rombel: u.rombel, Password: u.password, Status: u.status }
      );
      downloadCSV(exportRows, `Kartu_Login_${tab}.csv`);
    });

    // Tambah akun
    container.querySelector("#btnAddAccount").addEventListener("click", () => {
      openAddAccountModal(container.querySelector("#userModal"), tab, container);
    });

    // Toggle status Aktif / Nonaktif
    container.querySelectorAll(".js-toggle-user").forEach(btn => {
      btn.addEventListener("click", async () => {
        const key = btn.dataset.key;
        const nextStatus = btn.dataset.next;
        const target = list.find(u => (isGuruTab ? u.username : u.nisn) === key);
        if (target) target.status = nextStatus;
        saveLocalUsersStore(users);

        if (CFG.GAS_WEB_APP_URL) {
          const res = await postToGAS({
            action: "manageUser",
            targetGroup: tab,
            operation: "toggleStatus",
            key: key,
            status: nextStatus,
            authUsername: state.user.username,
            pin: state.user.pin
          });
          if (res && res.status === "ok") {
            showToast(`Status akun ${key} diubah menjadi ${nextStatus} di Spreadsheet!`, "ok");
          } else {
            showToast(`Status diubah lokal (cek koneksi Apps Script).`, "warn");
          }
        } else {
          showToast(`Status akun ${key} diubah menjadi ${nextStatus}.`, "ok");
        }
        renderGuruManajemenAkun(container);
      });
    });

    // Hapus akun
    container.querySelectorAll(".js-del-user").forEach(btn => {
      btn.addEventListener("click", async () => {
        const key = btn.dataset.key;
        if (!confirm(`Yakin ingin menghapus akun "${key}"?`)) return;
        users[tab] = list.filter(u => (isGuruTab ? u.username : u.nisn) !== key);
        saveLocalUsersStore(users);

        if (CFG.GAS_WEB_APP_URL) {
          const res = await postToGAS({
            action: "manageUser",
            targetGroup: tab,
            operation: "delete",
            key: key,
            authUsername: state.user.username,
            pin: state.user.pin
          });
          if (res && res.status === "ok") {
            showToast(`Akun ${key} dihapus dari Google Spreadsheet!`, "ok");
          } else {
            showToast(`Akun dihapus lokal (cek koneksi Apps Script).`, "warn");
          }
        } else {
          showToast(`Akun ${key} dihapus.`, "ok");
        }
        renderGuruManajemenAkun(container);
      });
    });
  }

  function openAddAccountModal(modalEl, tab, parentContainer) {
    const isGuruTab = (tab === "guru");
    const labelTab = tab === "siswaK8" ? "Siswa Kelas 8" : tab === "siswaK9" ? "Siswa Kelas 9" : "Akun Guru";
    modalEl.classList.remove("hidden");
    modalEl.innerHTML = `
      <div class="modal-box">
        <div class="modal-head">
          <h3>+ Tambah ${esc(labelTab)}</h3>
          <button class="btn btn-sm btn-outline" id="btnCloseUM">✕</button>
        </div>
        <form id="formAddUser" class="modal-form">
          ${isGuruTab ? `
            <label>Username Login<input type="text" name="username" placeholder="Contoh: guru8" required></label>
            <label>Nama Lengkap<input type="text" name="nama" placeholder="Nama lengkap guru" required></label>
            <label>NIP / Kode<input type="text" name="nip" placeholder="Contoh: G-INF-03"></label>
            <label>Jabatan / Mapel<input type="text" name="jabatan" value="Guru Mapel Informatika"></label>
            <label>Password<input type="text" name="password" placeholder="Password login guru" required></label>
            <label>Akses Kelas
              <select name="aksesKelas">
                <option value="Semua Kelas (8 & 9)">Semua Kelas (8 & 9)</option>
                <option value="Kelas 8">Kelas 8</option>
                <option value="Kelas 9">Kelas 9</option>
              </select>
            </label>
          ` : `
            <label>NISN / Username<input type="text" name="nisn" placeholder="${tab === "siswaK9" ? "Contoh: 0093001" : "Contoh: 0083001"}" required></label>
            <label>Nama Lengkap Siswa<input type="text" name="nama" placeholder="Nama lengkap siswa" required></label>
            <label>Rombel / Kelas<input type="text" name="rombel" value="${tab === "siswaK9" ? "9A" : "8A"}" required></label>
            <label>Password Siswa<input type="text" name="password" placeholder="${tab === "siswaK9" ? "Contoh: k9-3001" : "Contoh: k8-3001"}" required></label>
          `}
          <label>Status
            <select name="status"><option value="Aktif">Aktif</option><option value="Nonaktif">Nonaktif</option></select>
          </label>
          <div class="modal-actions">
            <button type="button" class="btn btn-outline" id="btnCancelUM">Batal</button>
            <button type="submit" class="btn btn-primary">💾 Simpan Akun</button>
          </div>
        </form>
      </div>
    `;
    const close = () => modalEl.classList.add("hidden");
    modalEl.querySelector("#btnCloseUM").addEventListener("click", close);
    modalEl.querySelector("#btnCancelUM").addEventListener("click", close);
    modalEl.querySelector("#formAddUser").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const users = state.usersCache || getLocalUsersStore();
      const list = users[tab] || [];

      let newObj;
      if (isGuruTab) {
        const uname = String(fd.get("username") || "").trim();
        if (list.some(g => g.username.toLowerCase() === uname.toLowerCase())) {
          return showToast(`Username "${uname}" sudah ada!`, "err");
        }
        newObj = {
          no: list.length + 1,
          username: uname,
          nama: String(fd.get("nama") || "").trim(),
          nip: String(fd.get("nip") || "-").trim(),
          jabatan: String(fd.get("jabatan") || "").trim(),
          password: String(fd.get("password") || "").trim(),
          aksesKelas: String(fd.get("aksesKelas") || "Semua Kelas (8 & 9)").trim(),
          status: String(fd.get("status") || "Aktif").trim()
        };
      } else {
        const nisn = String(fd.get("nisn") || "").trim();
        if (list.some(s => s.nisn.toLowerCase() === nisn.toLowerCase())) {
          return showToast(`NISN/Username "${nisn}" sudah ada!`, "err");
        }
        newObj = {
          no: list.length + 1,
          nisn: nisn,
          nama: String(fd.get("nama") || "").trim(),
          rombel: String(fd.get("rombel") || "").trim(),
          password: String(fd.get("password") || "").trim(),
          status: String(fd.get("status") || "Aktif").trim()
        };
      }

      list.push(newObj);
      users[tab] = list;
      state.usersCache = users;
      saveLocalUsersStore(users);

      if (CFG.GAS_WEB_APP_URL) {
        const res = await postToGAS(Object.assign({
          action: "manageUser",
          targetGroup: tab,
          operation: "add",
          authUsername: state.user.username,
          pin: state.user.pin
        }, newObj));
        if (res && res.status === "ok") {
          showToast("Akun baru berhasil disimpan ke Google Spreadsheet!", "ok");
        } else {
          showToast((res && res.message) ? res.message : "Tersimpan lokal (cek Apps Script).", "warn");
        }
      } else {
        showToast("Akun baru berhasil ditambahkan (Mode Lokal)!", "ok");
      }
      close();
      renderGuruManajemenAkun(parentContainer);
    });
  }

  // ---------- 7. REKAP NILAI & SKOR GAME (KHUSUS GURU) ----------
  function renderGuruRekap(container) {
    const rec = state.rekapCache[state.activeClass] || { nilai: [], game: [] };
    const clsName = CFG.CLASSES[state.activeClass].name;

    function buildTable(rows) {
      if (!rows || rows.length === 0) {
        return `<div class="empty-state">Belum ada data rekaman untuk ${esc(clsName)}. Data akan otomatis muncul setelah siswa mengumpulkan latihan atau menyimpan skor game.</div>`;
      }
      const cols = Object.keys(rows[0]);
      return `
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead>
            <tbody>
              ${rows.map(r => `<tr>${cols.map(c => `<td>${esc(r[c])}</td>`).join("")}</tr>`).join("")}
            </tbody>
          </table>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div>
            <h3>📈 Rekap Nilai Latihan Sumatif / STS / SAS — ${esc(clsName)}</h3>
            <p class="muted">Sumber: ${esc(state.connectionMode)}</p>
          </div>
          <div class="toolbar-actions">
            <button class="btn btn-sm btn-primary" id="btnExportNilaiCSV">⬇️ Unduh CSV Nilai</button>
          </div>
        </div>
        ${buildTable(rec.nilai)}
      </div>

      <div class="card" style="margin-top:18px;">
        <div class="card-head">
          <h3>🎮 Rekap Skor Game Edukasi Per Bab — ${esc(clsName)}</h3>
          <button class="btn btn-sm btn-outline" id="btnExportGameCSV">⬇️ Unduh CSV Game</button>
        </div>
        ${buildTable(rec.game)}
      </div>
    `;

    container.querySelector("#btnExportNilaiCSV").addEventListener("click", () => {
      downloadCSV(rec.nilai, `Rekap_Nilai_${state.activeClass}.csv`);
    });
    container.querySelector("#btnExportGameCSV").addEventListener("click", () => {
      downloadCSV(rec.game, `Rekap_Game_${state.activeClass}.csv`);
    });
  }

  // ---------- INISIALISASI ----------
  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btnLogout").addEventListener("click", logout);
    initLoginPage();
  });
})();
