/**
 * ============================================================================
 * MODUL 7 GAME EDUKASI INTERAKTIF — 1 GAME KHUSUS PER BAB (KELAS 8 & KELAS 9)
 * ============================================================================
 */

window.SBAGames = (function () {
  function getPredikat(skor) {
    if (skor >= 90) return "Master Informatika";
    if (skor >= 75) return "Kreator Andal";
    if (skor >= 60) return "Cukup Baik";
    return "Perlu Latihan Lagi";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderFinishScreen(container, info, onReplay, onSave) {
    const predikat = getPredikat(info.skor);
    container.innerHTML = `
      <div class="game-finish-card">
        <div class="game-trophy">${info.skor >= 80 ? "🏆" : info.skor >= 60 ? "🌟" : "🎯"}</div>
        <h3>Misi Selesai: ${escapeHtml(info.namaGame)}</h3>
        <div class="game-final-score">${info.skor}<span>/100</span></div>
        <div class="game-badge-predikat">${escapeHtml(predikat)}</div>
        <p class="game-finish-note">${escapeHtml(info.ringkasan || "Kerja bagus! Terus asah kemampuan Informatikamu.")}</p>
        <div class="game-finish-actions">
          <button class="btn btn-primary" id="btnReplayGame">🔄 Main Lagi</button>
          <button class="btn btn-success" id="btnSaveGameScore">💾 Simpan Skor</button>
        </div>
        <div id="gameSaveStatus" class="game-save-status"></div>
      </div>
    `;
    container.querySelector("#btnReplayGame").addEventListener("click", onReplay);
    container.querySelector("#btnSaveGameScore").addEventListener("click", function () {
      const btn = this;
      btn.disabled = true;
      btn.textContent = "Menyimpan...";
      if (typeof onSave === "function") {
        onSave({
          bab: info.bab,
          namaGame: info.namaGame,
          skor: info.skor,
          predikat: predikat
        }, function (msg) {
          const el = container.querySelector("#gameSaveStatus");
          if (el) el.textContent = msg;
          btn.textContent = "✅ Skor Tersimpan";
        });
      }
    });
  }

  // ==========================================================================
  // GAME 1: KELAS 8 BAB 1 — DETEKTIF RUMUS SPREADSHEET
  // ==========================================================================
  function startKelas8Bab1(container, onSave) {
    const namaGame = "Detektif Rumus Spreadsheet";
    const missions = [
      {
        title: "Misi 1: Hitung Peminat Ekskul",
        clue: "Cari berapa banyak siswa pada kolom C (C2:C6) yang memilih ekstrakurikuler Robotika!",
        table: [
          ["", "A (Nama)", "B (Kelas)", "C (Ekskul)", "D (Iuran)"],
          ["2", "Alya", "8A", "Robotika", "25000"],
          ["3", "Bagas", "8B", "Futsal", "20000"],
          ["4", "Citra", "8A", "Robotika", "25000"],
          ["5", "Dimas", "8C", "Pramuka", "15000"],
          ["6", "Eka", "8B", "Robotika", "25000"]
        ],
        options: [
          '=COUNTIF(C2:C6;"Robotika")',
          '=SUMIF(C2:C6;"Robotika")',
          '=VLOOKUP("Robotika";C2:C6;1;FALSE)',
          '=MATCH("Robotika";D2:D6;0)'
        ],
        correct: 0,
        explain: "COUNTIF menghitung banyaknya kemunculan kriteria 'Robotika' pada rentang C2:C6 (hasil: 3)."
      },
      {
        title: "Misi 2: Total Iuran Khusus Kelas 8A",
        clue: "Bendahara ingin menjumlahkan iuran di kolom D (D2:D6) KHUSUS untuk siswa kelas 8A (kolom B).",
        table: [
          ["", "A (Nama)", "B (Kelas)", "C (Ekskul)", "D (Iuran)"],
          ["2", "Alya", "8A", "Robotika", "25000"],
          ["3", "Bagas", "8B", "Futsal", "20000"],
          ["4", "Citra", "8A", "Robotika", "25000"],
          ["5", "Dimas", "8C", "Pramuka", "15000"]
        ],
        options: [
          '=COUNTIF(B2:B6;"8A";D2:D6)',
          '=SUMIF(B2:B6;"8A";D2:D6)',
          '=SUM(B2:B6;"8A")',
          '=HLOOKUP("8A";B2:D6;3;FALSE)'
        ],
        correct: 1,
        explain: "SUMIF(rentang_kriteria; kriteria; rentang_jumlah) menjumlahkan iuran baris yang kelasnya '8A'."
      },
      {
        title: "Misi 3: Tarik Nama Pembina (Tabel Vertikal)",
        clue: "Tabel referensi F2:G5 disusun VERTIKAL (Kolom F=Kode, Kolom G=Pembina). Kode di A2. Rumus aman disalin ke bawah?",
        table: [
          ["", "F (Kode)", "G (Pembina)"],
          ["2", "RBT", "Pak Andi"],
          ["3", "FUT", "Pak Budi"],
          ["4", "PRM", "Bu Sari"],
          ["5", "PMR", "Bu Nina"]
        ],
        options: [
          '=HLOOKUP(A2;$F$2:$G$5;2;FALSE)',
          '=VLOOKUP(A2;F2:G5;2;TRUE)',
          '=VLOOKUP(A2;$F$2:$G$5;2;FALSE)',
          '=VLOOKUP(A2;$F$2:$G$5;3;FALSE)'
        ],
        correct: 2,
        explain: "VLOOKUP dengan kunci absolut $F$2:$G$5, indeks kolom 2, dan FALSE (exact match) aman disalin ke bawah."
      },
      {
        title: "Misi 4: Cari Posisi Urutan Data",
        clue: "Ingin mengetahui di urutan ke berapakah teks 'Pramuka' pada rentang A2:A5 (Futsal, Basket, Pramuka, PMR)?",
        table: [
          ["", "A (Daftar Ekskul)"],
          ["2", "Futsal"],
          ["3", "Basket"],
          ["4", "Pramuka"],
          ["5", "PMR"]
        ],
        options: [
          '=MATCH("Pramuka";A2:A5;0)',
          '=VLOOKUP("Pramuka";A2:A5;2;FALSE)',
          '=SUMIF(A2:A5;"Pramuka")',
          '=COUNT(A2:A5)'
        ],
        correct: 0,
        explain: "MATCH mengembalikan nomor posisi relatif suatu data (Pramuka berada di urutan ke-3)."
      },
      {
        title: "Misi 5: Tabel Referensi Mendatar (Horizontal)",
        clue: "Tabel tarif disusun menyamping: Baris 1 = Kode, Baris 2 = Nama, Baris 3 = Biaya. Fungsi pencarian mana yang tepat?",
        table: [
          ["", "B", "C", "D"],
          ["1", "K01", "K02", "K03"],
          ["2", "Buku", "Pena", "Tas"],
          ["3", "15000", "5000", "90000"]
        ],
        options: [
          '=VLOOKUP(A5;$B$1:$D$3;3;FALSE)',
          '=HLOOKUP(A5;$B$1:$D$3;3;FALSE)',
          '=COUNTIF($B$1:$D$3;A5)',
          '=MATCH(A5;$B$1:$D$3;3)'
        ],
        correct: 1,
        explain: "HLOOKUP (Horizontal Lookup) mencari pada baris teratas lalu mengambil nilai di baris ke-3."
      },
      {
        title: "Misi 6: Detektif Galat #N/A",
        clue: "Rumus =VLOOKUP(A2;$F$2:$G$5;2;FALSE) muncul #N/A padahal di A2 tertulis 'RBT '. Apa penyebab utamanya?",
        table: [
          ["", "Sel A2", "Tabel F2"],
          ["Isi", "'RBT ' (ada spasi di akhir)", "'RBT' (tanpa spasi)"]
        ],
        options: [
          "Kolom kurang lebar",
          "Ada karakter spasi ekstra di akhir teks sehingga tidak cocok persis (exact match)",
          "Spreadsheet kehabisan baris",
          "Tanda dolar ($) tidak boleh dipakai"
        ],
        correct: 1,
        explain: "Spasi ekstra membuat string berbeda; bersihkan spasi (TRIM/hapus spasi) agar exact match berhasil."
      },
      {
        title: "Misi 7: Pilih Grafik Proporsi 100%",
        clue: "Kamu ingin menampilkan persentase pengeluaran kas kelas: Kebersihan 45%, Perlengkapan 35%, Sosial 20%. Grafik terbaik?",
        table: [
          ["", "Kategori", "Persentase"],
          ["2", "Kebersihan", "45%"],
          ["3", "Perlengkapan", "35%"],
          ["4", "Sosial", "20%"]
        ],
        options: [
          "Grafik Lingkaran (Pie Chart)",
          "Grafik Sebar (Scatter Plot)",
          "Grafik Garis (Line Chart)",
          "Grafik Stok Saham"
        ],
        correct: 0,
        explain: "Pie Chart paling efektif memvisualisasikan porsi persentase dari 100% untuk 3–5 kategori."
      },
      {
        title: "Misi 8: Pilih Grafik Tren Bulanan",
        clue: "Bendahara ingin menunjukkan naik-turunnya saldo kas dari Januari hingga Juni. Jenis grafik mana yang paling tepat?",
        table: [
          ["", "Bulan", "Saldo Kas"],
          ["2", "Januari", "120000"],
          ["3", "Februari", "180000"],
          ["4", "Maret", "150000"]
        ],
        options: [
          "Grafik Lingkaran (Pie Chart)",
          "Grafik Garis (Line Chart)",
          "Diagram Venn",
          "Tabel Polos Tanpa Label"
        ],
        correct: 1,
        explain: "Line Chart paling jelas menampilkan perkembangan dan tren perubahan data sepanjang waktu."
      }
    ];

    let idx = 0, benar = 0, nyawa = 3, locked = false;

    function render() {
      if (idx >= missions.length || nyawa <= 0) {
        const skor = Math.round((benar / missions.length) * 100);
        renderFinishScreen(container, {
          bab: "Bab 1",
          namaGame,
          skor,
          ringkasan: `Kamu memecahkan ${benar} dari ${missions.length} kasus Detektif Data!`
        }, () => startKelas8Bab1(container, onSave), onSave);
        return;
      }
      locked = false;
      const m = missions[idx];
      const tableHtml = `
        <div class="mini-sheet-wrap">
          <table class="mini-sheet">
            ${m.table.map((row, rIdx) => `
              <tr>${row.map((cell, cIdx) => (rIdx === 0 || cIdx === 0)
                ? `<th>${escapeHtml(cell)}</th>`
                : `<td>${escapeHtml(cell)}</td>`).join("")}</tr>
            `).join("")}
          </table>
        </div>
      `;
      container.innerHTML = `
        <div class="game-box">
          <div class="game-hud">
            <span class="hud-pill">🔍 ${escapeHtml(namaGame)}</span>
            <span class="hud-pill">Misi ${idx + 1}/${missions.length}</span>
            <span class="hud-pill">❤️ ${"♥".repeat(nyawa)}${"♡".repeat(3 - nyawa)}</span>
            <span class="hud-pill">⭐ ${Math.round((benar / missions.length) * 100)}</span>
          </div>
          <h4 class="game-q-title">${escapeHtml(m.title)}</h4>
          <p class="game-q-desc">${escapeHtml(m.clue)}</p>
          ${tableHtml}
          <div class="game-options-grid">
            ${m.options.map((opt, i) => `
              <button class="game-opt-btn" data-i="${i}"><code>${escapeHtml(opt)}</code></button>
            `).join("")}
          </div>
          <div id="gameFeedback" class="game-feedback hidden"></div>
        </div>
      `;
      container.querySelectorAll(".game-opt-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          if (locked) return;
          locked = true;
          const pick = Number(btn.dataset.i);
          const fb = container.querySelector("#gameFeedback");
          if (pick === m.correct) {
            benar++;
            btn.classList.add("correct");
            fb.className = "game-feedback ok";
            fb.innerHTML = `✅ <strong>Tepat!</strong> ${escapeHtml(m.explain)} <button class="btn btn-sm btn-primary" id="btnNextG">Lanjut →</button>`;
          } else {
            nyawa--;
            btn.classList.add("wrong");
            container.querySelectorAll(".game-opt-btn")[m.correct].classList.add("correct");
            fb.className = "game-feedback err";
            fb.innerHTML = `❌ <strong>Kurang tepat!</strong> ${escapeHtml(m.explain)} <button class="btn btn-sm btn-primary" id="btnNextG">Lanjut →</button>`;
          }
          fb.querySelector("#btnNextG").addEventListener("click", () => { idx++; render(); });
        });
      });
    }
    render();
  }

  // ==========================================================================
  // GAME 2: KELAS 8 BAB 2 — MISI ROBOT BLOK (VISUAL CODE MAZE)
  // ==========================================================================
  function startKelas8Bab2(container, onSave) {
    const namaGame = "Misi Robot Blok (Visual Code Maze)";
    // dir: 0=Up, 1=Right, 2=Down, 3=Left
    const levels = [
      {
        title: "Level 1: Gerak Sekuensial",
        hint: "Susun blok agar Robot 🤖 melangkah lurus ke Bendera Finis 🏁.",
        size: 5, start: { x: 0, y: 2, dir: 1 }, goal: { x: 3, y: 2 },
        walls: ["1,1", "2,1", "1,3", "2,3"], stars: ["2,2"], maxBlocks: 6
      },
      {
        title: "Level 2: Belok & Kumpulkan Bintang",
        hint: "Ambil bintang ⭐ lalu belok kanan menuju bendera 🏁!",
        size: 5, start: { x: 0, y: 0, dir: 1 }, goal: { x: 2, y: 2 },
        walls: ["0,1", "1,1", "3,0", "3,1"], stars: ["2,0"], maxBlocks: 8
      },
      {
        title: "Level 3: Efisiensi Loop (Ulangi 2x)",
        hint: "Gunakan blok 'Ulangi 2x Maju' agar skripmu lebih ringkas dan rapi!",
        size: 5, start: { x: 0, y: 4, dir: 0 }, goal: { x: 2, y: 0 },
        walls: ["1,4", "1,3", "1,2", "1,1", "3,0", "3,1"], stars: ["0,2", "0,0"], maxBlocks: 7
      },
      {
        title: "Level 4: Hindari Rintangan Zig-Zag",
        hint: "Rancang rute zig-zag melewati tembok 🧱 untuk mencapai bendera 🏁.",
        size: 5, start: { x: 0, y: 3, dir: 1 }, goal: { x: 4, y: 1 },
        walls: ["2,3", "2,2", "1,0", "3,1", "3,2"], stars: ["1,1", "4,2"], maxBlocks: 12
      },
      {
        title: "Level 5: Tantangan Studio Game",
        hint: "Kumpulkan bintang ⭐ di jalur atas lalu turun ke bendera 🏁!",
        size: 5, start: { x: 0, y: 1, dir: 1 }, goal: { x: 4, y: 3 },
        walls: ["1,2", "2,2", "3,2", "2,0", "0,3"], stars: ["3,1"], maxBlocks: 12
      }
    ];

    const dirArrows = ["⬆️", "➡️", "⬇️", "⬅️"];
    let lvlIdx = 0, solved = 0, queue = [], running = false;

    function renderLevel() {
      if (lvlIdx >= levels.length) {
        const skor = Math.round((solved / levels.length) * 100);
        renderFinishScreen(container, {
          bab: "Bab 2",
          namaGame,
          skor,
          ringkasan: `Kamu menuntaskan ${solved} dari ${levels.length} level labirin pemrograman blok!`
        }, () => startKelas8Bab2(container, onSave), onSave);
        return;
      }

      const lv = levels[lvlIdx];
      let robot = { ...lv.start };
      let collected = new Set();

      function drawBoard() {
        const board = container.querySelector("#mazeBoard");
        if (!board) return;
        let html = "";
        for (let y = 0; y < lv.size; y++) {
          for (let x = 0; x < lv.size; x++) {
            const key = `${x},${y}`;
            const isWall = lv.walls.includes(key);
            const isGoal = (lv.goal.x === x && lv.goal.y === y);
            const isRobot = (robot.x === x && robot.y === y);
            const isStar = lv.stars.includes(key) && !collected.has(key);
            let cls = "maze-cell";
            if (isWall) cls += " wall";
            if (isGoal) cls += " goal";
            let content = "";
            if (isRobot) content = `<span class="robot-ico">🤖<small>${dirArrows[robot.dir]}</small></span>`;
            else if (isGoal) content = "🏁";
            else if (isWall) content = "🧱";
            else if (isStar) content = "⭐";
            html += `<div class="${cls}">${content}</div>`;
          }
        }
        board.innerHTML = html;
      }

      function drawQueue() {
        const qEl = container.querySelector("#blockQueue");
        if (!qEl) return;
        if (queue.length === 0) {
          qEl.innerHTML = `<span class="queue-empty">Klik blok perintah di atas untuk menyusun skrip (maks ${lv.maxBlocks} blok)...</span>`;
        } else {
          qEl.innerHTML = queue.map((cmd, i) => {
            const labels = {
              FWD: "🟦 Maju 1 Langkah",
              LEFT: "🟪 Belok Kiri",
              RIGHT: "🟪 Belok Kanan",
              REP2: "🟧 Ulangi 2x [Maju]"
            };
            return `<span class="code-chip" data-idx="${i}" title="Klik untuk hapus">${i + 1}. ${labels[cmd]} ×</span>`;
          }).join("");
          qEl.querySelectorAll(".code-chip").forEach(ch => {
            ch.addEventListener("click", () => {
              if (running) return;
              queue.splice(Number(ch.dataset.idx), 1);
              drawQueue();
            });
          });
        }
      }

      container.innerHTML = `
        <div class="game-box">
          <div class="game-hud">
            <span class="hud-pill">🤖 ${escapeHtml(namaGame)}</span>
            <span class="hud-pill">Level ${lvlIdx + 1}/${levels.length}</span>
            <span class="hud-pill">⭐ Skor: ${Math.round((solved / levels.length) * 100)}</span>
          </div>
          <h4 class="game-q-title">${escapeHtml(lv.title)}</h4>
          <p class="game-q-desc">${escapeHtml(lv.hint)}</p>
          <div class="maze-layout">
            <div id="mazeBoard" class="maze-board"></div>
            <div class="maze-controls">
              <div class="block-palette">
                <button class="blk-btn blk-blue" data-cmd="FWD">🟦 Maju</button>
                <button class="blk-btn blk-purple" data-cmd="LEFT">🟪 Belok Kiri</button>
                <button class="blk-btn blk-purple" data-cmd="RIGHT">🟪 Belok Kanan</button>
                <button class="blk-btn blk-orange" data-cmd="REP2">🟧 Ulangi 2x Maju</button>
              </div>
              <div class="queue-label">Skrip Blok Kamu (klik blok untuk hapus):</div>
              <div id="blockQueue" class="block-queue"></div>
              <div class="maze-actions">
                <button class="btn btn-success" id="btnRunMaze">▶ Jalankan (Bendera Hijau)</button>
                <button class="btn btn-outline" id="btnResetMaze">🔄 Reset</button>
                <button class="btn btn-outline" id="btnSkipMaze">Lewati Level →</button>
              </div>
              <div id="mazeMsg" class="game-feedback hidden"></div>
            </div>
          </div>
        </div>
      `;

      drawBoard();
      drawQueue();

      container.querySelectorAll(".blk-btn").forEach(b => {
        b.addEventListener("click", () => {
          if (running) return;
          if (queue.length >= lv.maxBlocks) {
            const msg = container.querySelector("#mazeMsg");
            msg.className = "game-feedback err";
            msg.textContent = `Batas maksimal ${lv.maxBlocks} blok! Coba pakai blok Ulangi 2x Maju.`;
            return;
          }
          queue.push(b.dataset.cmd);
          drawQueue();
        });
      });

      container.querySelector("#btnResetMaze").addEventListener("click", () => {
        if (running) return;
        queue = [];
        robot = { ...lv.start };
        collected = new Set();
        drawBoard();
        drawQueue();
        container.querySelector("#mazeMsg").className = "game-feedback hidden";
      });

      container.querySelector("#btnSkipMaze").addEventListener("click", () => {
        if (running) return;
        queue = [];
        lvlIdx++;
        renderLevel();
      });

      container.querySelector("#btnRunMaze").addEventListener("click", () => {
        if (running || queue.length === 0) return;
        running = true;
        robot = { ...lv.start };
        collected = new Set();
        drawBoard();
        const msg = container.querySelector("#mazeMsg");
        msg.className = "game-feedback hidden";

        // Expand REP2 into 2 FWD steps
        const steps = [];
        queue.forEach(c => {
          if (c === "REP2") { steps.push("FWD", "FWD"); }
          else steps.push(c);
        });

        let s = 0;
        const timer = setInterval(() => {
          if (s >= steps.length) {
            clearInterval(timer);
            running = false;
            if (robot.x === lv.goal.x && robot.y === lv.goal.y) {
              solved++;
              msg.className = "game-feedback ok";
              msg.innerHTML = `✅ <strong>Berhasil!</strong> Robot mencapai bendera finis! <button class="btn btn-sm btn-primary" id="btnNextLvl">Level Berikutnya →</button>`;
              msg.querySelector("#btnNextLvl").addEventListener("click", () => {
                queue = [];
                lvlIdx++;
                renderLevel();
              });
            } else {
              msg.className = "game-feedback err";
              msg.textContent = "Robot belum sampai bendera finis 🏁. Coba perbaiki urutan blokmu lalu jalankan lagi!";
            }
            return;
          }
          const cmd = steps[s++];
          if (cmd === "LEFT") robot.dir = (robot.dir + 3) % 4;
          else if (cmd === "RIGHT") robot.dir = (robot.dir + 1) % 4;
          else if (cmd === "FWD") {
            const dx = [0, 1, 0, -1][robot.dir];
            const dy = [-1, 0, 1, 0][robot.dir];
            const nx = robot.x + dx;
            const ny = robot.y + dy;
            if (nx < 0 || ny < 0 || nx >= lv.size || ny >= lv.size || lv.walls.includes(`${nx},${ny}`)) {
              clearInterval(timer);
              running = false;
              msg.className = "game-feedback err";
              msg.textContent = "💥 Ups! Robot menabrak tembok/batas arena. Klik Reset atau hapus blok yang salah.";
              return;
            }
            robot.x = nx;
            robot.y = ny;
            const k = `${nx},${ny}`;
            if (lv.stars.includes(k)) collected.add(k);
          }
          drawBoard();
        }, 320);
      });
    }
    renderLevel();
  }

  // ==========================================================================
  // GAME 3: KELAS 8 BAB 3 — RADAR CEK FAKTA & ANTI-HOAKS
  // ==========================================================================
  function startKelas8Bab3(container, onSave) {
    const namaGame = "Radar Cek Fakta & Anti-Hoaks";
    const cases = [
      {
        source: "Grup WA 'Info Viral Cepat' • Diteruskan berkali-kali",
        headline: "SEBARKAN SEGERA! Minum air garam hangat menyembuhkan semua jenis penyakit dalam 10 menit!",
        meta: "Tautan: http://sehat-ajaib-banget.blogspot.com • Tanpa nama dokter/lembaga resmi",
        isSafe: false,
        reason: "HOAKS! Menggunakan desakan 'SEBARKAN SEGERA', klaim kesehatan ekstrem tanpa bukti ilmiah, dan situs blog pribadi bukan kanal kesehatan resmi."
      },
      {
        source: "Situs Resmi BMKG (bmkg.go.id) • Terverifikasi",
        headline: "Prakiraan Cuaca Jawa Tengah Hari Ini: Waspada Hujan Sedang Disertai Angin pada Sore Hari",
        meta: "Tanggal hari ini • Dicantumkan nama prakirawan & data radar resmi",
        isSafe: true,
        reason: "FAKTA / AMAN! Berasal dari domain resmi pemerintah (.go.id), tanggal relevan, dan mencantumkan sumber terverifikasi."
      },
      {
        source: "Komentar Media Sosial (Akun Anonim @user9981)",
        headline: "Haha lihat nih foto Budi lagi tidur di kelas, nomor HP-nya 0812xxxx dan alamat rumahnya di Jl. Melati No. 5, ayo serbu!",
        meta: "Menyebarkan foto tanpa izin, nomor HP, dan alamat rumah pribadi teman",
        isSafe: false,
        reason: "CYBERBULLYING (DOXING)! Menyebarkan data pribadi dan foto memalukan tanpa izin melanggar privasi dan etika digital. Langkah tepat: Screenshot, Block, Report!"
      },
      {
        source: "Pengumuman Resmi Web Sekolah (.sch.id) & Wali Kelas",
        headline: "Jadwal Penilaian Tengah Semester Genap Dimulai Senin Depan Pukul 07.30 WIB",
        meta: "Dikonfirmasi oleh wali kelas di grup resmi orang tua & situs sekolah",
        isSafe: true,
        reason: "FAKTA / AMAN! Sudah lolos uji silang (cross-check) ke saluran resmi sekolah dan wali kelas."
      },
      {
        source: "Postingan Viral Media Sosial • Judul Huruf Kapital Semua",
        headline: "GEMPAR!! BESOK SELURUH SEKOLAH DILIBURKAN 2 MINGGU KARENA MATAHARI PADAM!!",
        meta: "Tidak diberitakan satu pun media resmi nasional maupun Dinas Pendidikan",
        isSafe: false,
        reason: "HOAKS & CLICKBAIT! Judul provokatif berlebihan, isi tidak masuk akal, dan tidak ada konfirmasi dari media/instansi resmi."
      },
      {
        source: "Tangkapan Layar Grup Chat",
        headline: "Foto banjir besar diklaim terjadi pagi ini di sekolah kita, padahal saat dicek Reverse Image Search foto itu kejadian tahun 2018 di kota lain.",
        meta: "Foto lama didaur ulang dengan narasi baru yang menimbulkan kepanikan",
        isSafe: false,
        reason: "HOAKS (KONTEN SALAH KONTEKS)! Teknik Reverse Image Search membuktikan foto lama dipelintir menjadi kabar palsu."
      },
      {
        source: "Akun Edukasi Literasi Digital • Kolaborasi TurnBackHoax.id",
        headline: "Tips Aman Bermedsos: Selalu cek sumber, baca isi utuh, dan jaga kesantunan komentar untuk jejak digital positif.",
        meta: "Mencantumkan referensi jelas dan sumber ilustrasi berlisensi Creative Commons",
        isSafe: true,
        reason: "AMAN & EDUKATIF! Pesan bermanfaat, tidak memprovokasi, dan menghormati hak cipta sumber."
      },
      {
        source: "Grup Chat Kelas • Aksi Pengucilan",
        headline: "Ayo kita buat grup rahasia baru tanpa mengundang Sari, lalu semua foto tugasnya kita ejek ramai-ramai di sana!",
        meta: "Ajakan mengucilkan dan mengejek teman secara sengaja di ruang digital",
        isSafe: false,
        reason: "CYBERBULLYING (EXCLUSION)! Pengucilan dan perundungan terencana di grup chat harus ditolak dan dilaporkan ke guru BK/wali kelas."
      }
    ];

    let idx = 0, benar = 0, locked = false;

    function render() {
      if (idx >= cases.length) {
        const skor = Math.round((benar / cases.length) * 100);
        renderFinishScreen(container, {
          bab: "Bab 3",
          namaGame,
          skor,
          ringkasan: `Kamu berhasil memvonis ${benar} dari ${cases.length} kasus literasi digital & anti-hoaks secara akurat!`
        }, () => startKelas8Bab3(container, onSave), onSave);
        return;
      }
      locked = false;
      const c = cases[idx];
      container.innerHTML = `
        <div class="game-box">
          <div class="game-hud">
            <span class="hud-pill">🛡️ ${escapeHtml(namaGame)}</span>
            <span class="hud-pill">Kasus ${idx + 1}/${cases.length}</span>
            <span class="hud-pill">⭐ Skor: ${Math.round((benar / cases.length) * 100)}</span>
          </div>
          <div class="social-card">
            <div class="social-src">${escapeHtml(c.source)}</div>
            <div class="social-headline">"${escapeHtml(c.headline)}"</div>
            <div class="social-meta">🔎 Petunjuk: ${escapeHtml(c.meta)}</div>
          </div>
          <div class="verdict-row">
            <button class="btn btn-success btn-lg" id="btnSafe">✅ FAKTA / AMAN</button>
            <button class="btn btn-danger btn-lg" id="btnHoax">🚨 HOAKS / CYBERBULLYING</button>
          </div>
          <div id="gameFeedback" class="game-feedback hidden"></div>
        </div>
      `;

      function judge(choiceSafe) {
        if (locked) return;
        locked = true;
        const fb = container.querySelector("#gameFeedback");
        if (choiceSafe === c.isSafe) {
          benar++;
          fb.className = "game-feedback ok";
          fb.innerHTML = `✅ <strong>Vonis Tepat!</strong> ${escapeHtml(c.reason)} <button class="btn btn-sm btn-primary" id="btnNextG">Kasus Berikutnya →</button>`;
        } else {
          fb.className = "game-feedback err";
          fb.innerHTML = `❌ <strong>Hati-hati!</strong> ${escapeHtml(c.reason)} <button class="btn btn-sm btn-primary" id="btnNextG">Kasus Berikutnya →</button>`;
        }
        fb.querySelector("#btnNextG").addEventListener("click", () => { idx++; render(); });
      }
      container.querySelector("#btnSafe").addEventListener("click", () => judge(true));
      container.querySelector("#btnHoax").addEventListener("click", () => judge(false));
    }
    render();
  }

  // ==========================================================================
  // GAME 4: KELAS 8 BAB 4 — ARSITEK PROYEK & STORYBOARD CHALLENGE
  // ==========================================================================
  function startKelas8Bab4(container, onSave) {
    const namaGame = "Arsitek Proyek & Storyboard Challenge";
    const correctOrder = [
      "1. Identifikasi Masalah & Topik Lintas Mapel",
      "2. Perancangan Kanvas Proyek & Storyboard",
      "3. Produksi Konten, Aset Visual & Pemrograman",
      "4. Uji Coba Sebaya (Peer Testing) & Revisi Bug",
      "5. Pameran Karya Digital & Jurnal Refleksi"
    ];
    const shuffled = [correctOrder[2], correctOrder[0], correctOrder[4], correctOrder[1], correctOrder[3]];

    const roleScenarios = [
      {
        q: "Proyek media interaktif 'Sistem Pencernaan IPA' memerlukan teks penjelasan organ yang akurat sesuai buku paket. Peran tim mana yang paling bertanggung jawab?",
        opts: ["Penulis/Periset Konten Mapel", "Desainer Visual", "Pemrogram Interaksi", "Penguji Kualitas (QA)"],
        ans: 0,
        exp: "Penulis/Periset Konten memastikan substansi materi mata pelajaran IPA akurat dan bebas salah konsep."
      },
      {
        q: "Tombol kuis di Scratch ternyata menambah skor terus-menerus jika diklik berkali-kali. Siapa yang bertugas menemukan bug ini lewat skenario uji sebelum pameran?",
        opts: ["Penulis Konten", "Penguji Kualitas (Tester / QA)", "Penonton Pameran", "Bendahara"],
        ans: 1,
        exp: "Penguji (Tester) menguji seluruh tombol dan alur agar bug ditemukan dan diperbaiki sebelum pameran."
      },
      {
        q: "Tim ingin mengambil ilustrasi organ paru-paru dari internet untuk dimasukkan ke karya pameran. Tindakan paling etis adalah...",
        opts: ["Menghapus watermark pemilik gambar", "Memakai gambar berlisensi Creative Commons & mencantumkan kredit sumber", "Mengklaim digambar sendiri", "Mengambil gambar berbayar diam-diam"],
        ans: 1,
        exp: "Menghormati hak cipta dengan aset lisensi terbuka + atribusi sumber adalah standar etika PLB."
      },
      {
        q: "Dua hari menjelang pameran, 1 anggota tim sakit dan 2 level bonus belum selesai, padahal Level 1 sudah berjalan mulus. Keputusan manajemen tim terbaik?",
        opts: ["Batal ikut pameran", "Sempurnakan Level 1 agar bebas bug sebagai karya inti (MVP), lalu anggota lain bantu slide presentasi", "Menyalahkan teman di depan guru", "Menyalin karya kelompok lain"],
        ans: 1,
        exp: "Prioritas fitur inti yang stabil dan saling mem-backup adalah kunci keberhasilan kolaborasi tim."
      },
      {
        q: "Saat demo 3 menit di depan kelas, penguji bertanya alur kerja variabel skor. Jawaban terbaik presenter adalah...",
        opts: ["'Tidak tahu, itu tugas teman saya'", "Menjelaskan alur variabel & percabangan if-else sambil mendemonstrasikan langsung", "Mengalihkan ke warna tema saja", "Membaca buku paket"],
        ans: 1,
        exp: "Setiap anggota tim perlu memahami garis besar logika karya bersama agar siap saat sesi tanya jawab."
      }
    ];

    let stage = 1;
    let pickedOrder = [];
    let stage1Score = 0;
    let scIdx = 0;
    let scBenar = 0;
    let locked = false;

    function renderStage1() {
      const remaining = shuffled.filter(item => !pickedOrder.includes(item));
      container.innerHTML = `
        <div class="game-box">
          <div class="game-hud">
            <span class="hud-pill">🎨 ${escapeHtml(namaGame)}</span>
            <span class="hud-pill">Babak 1/2: Susun Urutan Proyek</span>
          </div>
          <h4 class="game-q-title">Susun 5 Tahapan Proyek Pameran Karya Digital secara Berurutan!</h4>
          <p class="game-q-desc">Klik kartu acak di bawah ini satu per satu dari tahap pertama hingga tahap terakhir.</p>
          <div class="order-slots">
            ${[0, 1, 2, 3, 4].map(i => `
              <div class="order-slot ${pickedOrder[i] ? "filled" : ""}">
                <span>Tahap ${i + 1}:</span> ${pickedOrder[i] ? escapeHtml(pickedOrder[i].replace(/^\d+\.\s*/, "")) : "<em>(klik kartu di bawah)</em>"}
              </div>
            `).join("")}
          </div>
          <div class="order-pool">
            ${remaining.map(item => `
              <button class="order-card-btn" data-val="${escapeHtml(item)}">${escapeHtml(item.replace(/^\d+\.\s*/, ""))}</button>
            `).join("")}
          </div>
          <div class="maze-actions" style="margin-top:12px;">
            <button class="btn btn-outline" id="btnResetOrder">🔄 Ulangi Susunan</button>
            <button class="btn btn-primary" id="btnCheckOrder" ${pickedOrder.length < 5 ? "disabled" : ""}>✅ Periksa Urutan</button>
          </div>
          <div id="orderFb" class="game-feedback hidden"></div>
        </div>
      `;
      container.querySelectorAll(".order-card-btn").forEach(b => {
        b.addEventListener("click", () => {
          pickedOrder.push(b.dataset.val);
          renderStage1();
        });
      });
      container.querySelector("#btnResetOrder").addEventListener("click", () => {
        pickedOrder = [];
        renderStage1();
      });
      container.querySelector("#btnCheckOrder").addEventListener("click", () => {
        let match = 0;
        for (let i = 0; i < 5; i++) if (pickedOrder[i] === correctOrder[i]) match++;
        stage1Score = Math.round((match / 5) * 50);
        const fb = container.querySelector("#orderFb");
        fb.className = match === 5 ? "game-feedback ok" : "game-feedback err";
        fb.innerHTML = `${match === 5 ? "✅ <strong>Urutan Sempurna! (+50 poin)</strong>" : `Kamu tepat di ${match}/5 posisi (+${stage1Score} poin). Urutan benar: Identifikasi → Perancangan/Storyboard → Produksi → Peer Testing → Pameran & Refleksi.`}
          <button class="btn btn-sm btn-primary" id="btnToStage2">Lanjut Babak 2 →</button>`;
        fb.querySelector("#btnToStage2").addEventListener("click", () => {
          stage = 2;
          renderStage2();
        });
      });
    }

    function renderStage2() {
      if (scIdx >= roleScenarios.length) {
        const total = stage1Score + scBenar * 10;
        renderFinishScreen(container, {
          bab: "Bab 4",
          namaGame,
          skor: total,
          ringkasan: `Babak 1 (Urutan Proyek): ${stage1Score}/50 • Babak 2 (Manajemen Tim): ${scBenar * 10}/50.`
        }, () => startKelas8Bab4(container, onSave), onSave);
        return;
      }
      locked = false;
      const sc = roleScenarios[scIdx];
      container.innerHTML = `
        <div class="game-box">
          <div class="game-hud">
            <span class="hud-pill">🎨 ${escapeHtml(namaGame)}</span>
            <span class="hud-pill">Babak 2/2: Skenario ${scIdx + 1}/${roleScenarios.length}</span>
            <span class="hud-pill">⭐ Skor: ${stage1Score + scBenar * 10}</span>
          </div>
          <h4 class="game-q-title">${escapeHtml(sc.q)}</h4>
          <div class="game-options-grid">
            ${sc.opts.map((o, i) => `<button class="game-opt-btn" data-i="${i}">${escapeHtml(o)}</button>`).join("")}
          </div>
          <div id="gameFeedback" class="game-feedback hidden"></div>
        </div>
      `;
      container.querySelectorAll(".game-opt-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          if (locked) return;
          locked = true;
          const pick = Number(btn.dataset.i);
          const fb = container.querySelector("#gameFeedback");
          if (pick === sc.ans) {
            scBenar++;
            btn.classList.add("correct");
            fb.className = "game-feedback ok";
            fb.innerHTML = `✅ <strong>Tepat!</strong> ${escapeHtml(sc.exp)} <button class="btn btn-sm btn-primary" id="btnNextG">Lanjut →</button>`;
          } else {
            btn.classList.add("wrong");
            container.querySelectorAll(".game-opt-btn")[sc.ans].classList.add("correct");
            fb.className = "game-feedback err";
            fb.innerHTML = `❌ <strong>Kurang tepat!</strong> ${escapeHtml(sc.exp)} <button class="btn btn-sm btn-primary" id="btnNextG">Lanjut →</button>`;
          }
          fb.querySelector("#btnNextG").addEventListener("click", () => { scIdx++; renderStage2(); });
        });
      });
    }
    renderStage1();
  }

  // ==========================================================================
  // GAME 5: KELAS 9 BAB 1 — BUG HUNTER & KONVERTER KODE
  // ==========================================================================
  function startKelas9Bab1(container, onSave) {
    const namaGame = "Bug Hunter & Konverter Kode";
    const challenges = [
      {
        badge: "Konversi Blok → Python",
        prompt: "Manakah padanan kode Python yang tepat untuk blok Scratch: repeat (5) { say [Halo] }?",
        code: "Scratch:  repeat (5)\n            say [Halo]",
        opts: [
          'if i == 5: print("Halo")',
          'for i in range(5):\n    print("Halo")',
          'def Halo(5): return',
          'while 5: print("Halo")'
        ],
        ans: 1,
        exp: "for i in range(5) menjalankan perintah berindentasi tepat sebanyak 5 kali."
      },
      {
        badge: "Bug Hunter — Syntax Error",
        prompt: "Program fungsi Python ini gagal berjalan sejak awal. Perbaikan sintaks yang tepat adalah...",
        code: "def hitung_luas(p, l)\n    return p * l",
        opts: [
          "Tambahkan tanda titik dua (:) di akhir baris def hitung_luas(p, l):",
          "Ganti return menjadi input",
          "Hapus spasi indentasi sebelum return",
          "Ubah p * l menjadi p + l"
        ],
        ans: 0,
        exp: "Syntax Error: setiap kepala fungsi (def), if, atau for di Python wajib diakhiri tanda titik dua (:)."
      },
      {
        badge: "Trace Table — Prediksi Output",
        prompt: "Telusuri kode Python berikut! Angka berapakah yang tampil di layar?",
        code: "total = 0\nfor i in range(1, 5):\n    total = total + i\nprint(total)",
        opts: ["15", "10", "5", "4"],
        ans: 1,
        exp: "range(1, 5) menghasilkan 1, 2, 3, 4. Jumlahnya 1 + 2 + 3 + 4 = 10."
      },
      {
        badge: "Bug Hunter — Logic Error",
        prompt: "Fungsi rata-rata ini berjalan mulus tanpa error, tetapi rata(80, 90) menghasilkan 125 (seharusnya 85). Mengapa?",
        code: "def rata(a, b):\n    return a + b / 2",
        opts: [
          "Runtime Error karena angka terlalu besar",
          "Logic Error: pembagian didahulukan! Harusnya return (a + b) / 2",
          "Syntax Error karena kurang titik koma",
          "Python tidak bisa membagi angka genap"
        ],
        ans: 1,
        exp: "Urutan operasi menghitung 90/2=45 lalu +80=125. Tanda kurung memperbaiki Logic Error."
      },
      {
        badge: "Bug Hunter — TypeError",
        prompt: "Saat kode berikut dijalankan dan pengguna mengetik 14, muncul TypeError. Apa solusinya?",
        code: 'umur = input("Umur: ")\nprint(umur + 5)',
        opts: [
          'Konversi input menjadi angka dengan int(input("Umur: "))',
          'Hapus tanda + menjadi =',
          'Ganti print menjadi def',
          'Tambahkan tanda # di depan print'
        ],
        ans: 0,
        exp: "Fungsi input() selalu mengembalikan string; gunakan int() atau float() sebelum operasi aritmetika."
      },
      {
        badge: "Bug Hunter — Runtime Error",
        prompt: "Kalkulator pembagian a / b berhenti mendadak (ZeroDivisionError) saat b = 0. Termasuk jenis error apa & bagaimana mencegahnya?",
        code: "def bagi(a, b):\n    return a / b\nprint(bagi(10, 0))",
        opts: [
          "Syntax Error; ganti tanda /",
          "Runtime Error; tambahkan validasi if b == 0 sebelum membagi",
          "Logic Error; hapus parameter b",
          "Hardware Error; restart laptop"
        ],
        ans: 1,
        exp: "Pembagian oleh nol adalah Runtime Error; cegah dengan percabangan if b == 0."
      },
      {
        badge: "Konversi ke JavaScript",
        prompt: "Manakah penulisan percabangan JavaScript yang benar untuk menampilkan 'Lulus' jika nilai >= 75?",
        code: "Logika: JIKA nilai >= 75 MAKA tampilkan 'Lulus'",
        opts: [
          'if (nilai >= 75) { console.log("Lulus"); }',
          'if nilai >= 75: console.log("Lulus")',
          'def nilai >= 75 { print("Lulus") }',
          'repeat (nilai >= 75) alert("Lulus")'
        ],
        ans: 0,
        exp: "JavaScript memakai tanda kurung kondisi () dan blok kurung kurawal {}."
      },
      {
        badge: "Bug Hunter — Urutan Percabangan",
        prompt: "Saat nilai = 95, kode di bawah malah mencetak 'Cukup' bukan 'Sangat Baik'. Apa penyebabnya?",
        code: 'if nilai >= 60:\n    print("Cukup")\nelif nilai >= 85:\n    print("Sangat Baik")',
        opts: [
          "Kondisi batas bawah (>= 60) ditaruh lebih dulu sehingga 95 langsung tertangkap di cabang pertama",
          "elif tidak boleh dipakai di Python",
          "Angka 95 terlalu besar",
          "Harusnya memakai operator =="
        ],
        ans: 0,
        exp: "Percabangan rentang bertingkat harus diurutkan dari batas tertinggi (>= 85) ke terendah (>= 60)."
      }
    ];

    let idx = 0, benar = 0, locked = false;

    function render() {
      if (idx >= challenges.length) {
        const skor = Math.round((benar / challenges.length) * 100);
        renderFinishScreen(container, {
          bab: "Bab 1",
          namaGame,
          skor,
          ringkasan: `Kamu berhasil menumpas ${benar} dari ${challenges.length} tantangan Bug Hunter & Konversi Kode!`
        }, () => startKelas9Bab1(container, onSave), onSave);
        return;
      }
      locked = false;
      const ch = challenges[idx];
      container.innerHTML = `
        <div class="game-box">
          <div class="game-hud">
            <span class="hud-pill">🐞 ${escapeHtml(namaGame)}</span>
            <span class="hud-pill">${escapeHtml(ch.badge)}</span>
            <span class="hud-pill">Soal ${idx + 1}/${challenges.length}</span>
            <span class="hud-pill">⭐ ${Math.round((benar / challenges.length) * 100)}</span>
          </div>
          <h4 class="game-q-title">${escapeHtml(ch.prompt)}</h4>
          <pre class="code-terminal"><code>${escapeHtml(ch.code)}</code></pre>
          <div class="game-options-grid">
            ${ch.opts.map((o, i) => `<button class="game-opt-btn" data-i="${i}"><code>${escapeHtml(o)}</code></button>`).join("")}
          </div>
          <div id="gameFeedback" class="game-feedback hidden"></div>
        </div>
      `;
      container.querySelectorAll(".game-opt-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          if (locked) return;
          locked = true;
          const pick = Number(btn.dataset.i);
          const fb = container.querySelector("#gameFeedback");
          if (pick === ch.ans) {
            benar++;
            btn.classList.add("correct");
            fb.className = "game-feedback ok";
            fb.innerHTML = `✅ <strong>Bug Teratasi!</strong> ${escapeHtml(ch.exp)} <button class="btn btn-sm btn-primary" id="btnNextG">Lanjut →</button>`;
          } else {
            btn.classList.add("wrong");
            container.querySelectorAll(".game-opt-btn")[ch.ans].classList.add("correct");
            fb.className = "game-feedback err";
            fb.innerHTML = `❌ <strong>Belum tepat!</strong> ${escapeHtml(ch.exp)} <button class="btn btn-sm btn-primary" id="btnNextG">Lanjut →</button>`;
          }
          fb.querySelector("#btnNextG").addEventListener("click", () => { idx++; render(); });
        });
      });
    }
    render();
  }

  // ==========================================================================
  // GAME 6: KELAS 9 BAB 2 — PERISAI SIBER: PHISHING, LISENSI CC & ETIKA AI
  // ==========================================================================
  function startKelas9Bab2(container, onSave) {
    const namaGame = "Perisai Siber: Phishing, CC & Etika AI";
    const missions = [
      {
        cat: "Inspeksi URL Phishing",
        cardTitle: "Email Masuk: 'Verifikasi Akun Belajar.id Anda Segera!'",
        cardBody: "Tautan tombol: http://akun-belajar-verifikasi.security-login.xyz\nPesan: 'Batas waktu 10 menit atau akun dihapus permanen!'",
        opts: [
          "🚨 PHISHING — Non-HTTPS, domain .xyz mencurigakan, dan memakai ancaman urgensi palsu",
          "✅ AMAN — Segera klik dan masukkan kata sandi akun belajar.id"
        ],
        ans: 0,
        exp: "Domain resmi pendidikan Indonesia berakhiran .go.id / .id serta memakai HTTPS; urgensi palsu adalah ciri social engineering."
      },
      {
        cat: "Keamanan Lampiran",
        cardTitle: "Pesan WhatsApp dari Nomor Asing",
        cardBody: "Lampiran: Undangan_Kelulusan_Resmi.apk (3.2 MB)\nPesan: 'Silakan instal untuk melihat lokasi acara.'",
        opts: [
          "🚨 BAHAYA MALWARE — Jangan unduh/instal file .apk, hapus pesan & blokir nomor",
          "✅ AMAN — File .apk adalah dokumen undangan biasa"
        ],
        ans: 0,
        exp: "File .apk adalah paket instalasi Android yang sering disalahgunakan untuk menanam malware pencuri SMS/OTP."
      },
      {
        cat: "Kekuatan Kata Sandi & 2FA",
        cardTitle: "Audit Keamanan Akun Media Sosial Siswa",
        cardBody: "Pilih konfigurasi akun yang memberikan perlindungan Perisai Siber terkuat:",
        opts: [
          "Sandi 'budi2011' dipakai di semua akun agar mudah diingat",
          "Frasa sandi unik 'K!p4s_Biru#92Loka' berbeda tiap akun + aktifkan 2FA (Autentikasi Dua Faktor)"
        ],
        ans: 1,
        exp: "Sandi unik mencegah serangan Credential Stuffing, dan 2FA melindungi akun meski sandi sempat bocor."
      },
      {
        cat: "Kode OTP Rahasia",
        cardTitle: "Telepon Mengaku Petugas Bank / Dompet Digital",
        cardBody: "'Halo, akun Anda mendapat hadiah Rp5 juta. Tolong sebutkan 6 digit kode OTP yang baru masuk ke SMS Anda.'",
        opts: [
          "🚨 PENIPUAN SOCIAL ENGINEERING — Tutup telepon, jangan pernah berikan kode OTP ke siapa pun!",
          "✅ AMAN — Sebutkan saja karena petugas resmi memang butuh OTP"
        ],
        ans: 0,
        exp: "Pihak resmi tidak pernah meminta OTP. Memberikan OTP sama dengan menyerahkan kunci penuh akun kepada penipu."
      },
      {
        cat: "Lisensi Creative Commons",
        cardTitle: "Proyek Video Tugas Sekolah (Non-Komersial)",
        cardBody: "Kamu menemukan lagu latar berlisensi 'CC BY-NC'. Bolehkah dipakai untuk video tugas sekolah dengan menyebut nama pencipta?",
        opts: [
          "✅ BOLEH — Memenuhi syarat BY (sebut pencipta) dan NC (tujuan non-komersial/edukasi)",
          "❌ DILARANG — Lagu berlisensi CC tidak boleh dipakai sama sekali"
        ],
        ans: 0,
        exp: "CC BY-NC mengizinkan penggunaan non-komersial selama atribusi/nama pencipta dicantumkan."
      },
      {
        cat: "Lisensi Creative Commons (ND)",
        cardTitle: "Modifikasi Foto untuk Poster",
        cardBody: "Sebuah ilustrasi berlisensi 'CC BY-ND'. Kamu berencana memotong, mengubah warnanya, dan memposting versi remix-nya.",
        opts: [
          "✅ BOLEH — Asalkan mencantumkan nama pencipta",
          "❌ TIDAK BOLEH — Simbol ND (NoDerivatives) melarang distribusi karya hasil modifikasi/turunan"
        ],
        ans: 1,
        exp: "ND (Tanpa Turunan) hanya memperbolehkan penggunaan karya secara utuh apa adanya."
      },
      {
        cat: "Etika & Halusinasi AI",
        cardTitle: "Menulis Laporan Ilmiah Menggunakan Chatbot AI",
        cardBody: "Manakah kebiasaan penggunaan AI yang ETIS dan menjaga integritas akademik?",
        opts: [
          "Menyalin 100% jawaban AI tanpa dicek lalu dikumpulkan atas nama sendiri",
          "Memakai AI untuk diskusi konsep/brainstorming, memverifikasi fakta ke sumber kredibel (cegah halusinasi AI), dan menulis ulang dengan pemahaman sendiri"
        ],
        ans: 1,
        exp: "AI bisa mengalami halusinasi fakta; penggunaan etis menempatkan siswa tetap sebagai pemikir dan verifikator utama."
      },
      {
        cat: "Privasi Prompt AI",
        cardTitle: "Merapikan Data Siswa dengan Bantuan AI",
        cardBody: "Kamu ingin AI membantu membuat contoh format surat izin. Data mana yang AMAN dimasukkan ke prompt AI?",
        opts: [
          "Data samaran / anonim seperti [Nama Siswa], [Alamat], [Nomor Kontak]",
          "Foto Kartu Pelajar asli, NIK, alamat rumah lengkap, dan nomor HP orang tua"
        ],
        ans: 0,
        exp: "Selalu lakukan anonimisasi data sebelum dimasukkan ke layanan AI publik agar privasi tetap terlindungi."
      }
    ];

    let idx = 0, benar = 0, shield = 100, locked = false;

    function render() {
      if (idx >= missions.length) {
        const skor = Math.round((benar / missions.length) * 100);
        renderFinishScreen(container, {
          bab: "Bab 2",
          namaGame,
          skor,
          ringkasan: `Perisai Siber tersisa: ${Math.max(0, shield)}% • Kamu menjawab benar ${benar} dari ${missions.length} misi keamanan & etika AI!`
        }, () => startKelas9Bab2(container, onSave), onSave);
        return;
      }
      locked = false;
      const m = missions[idx];
      container.innerHTML = `
        <div class="game-box">
          <div class="game-hud">
            <span class="hud-pill">🔐 ${escapeHtml(namaGame)}</span>
            <span class="hud-pill">${escapeHtml(m.cat)}</span>
            <span class="hud-pill">Misi ${idx + 1}/${missions.length}</span>
            <span class="hud-pill">🛡️ Perisai: ${Math.max(0, shield)}%</span>
          </div>
          <div class="cyber-card">
            <div class="cyber-title">${escapeHtml(m.cardTitle)}</div>
            <pre class="cyber-body">${escapeHtml(m.cardBody)}</pre>
          </div>
          <div class="game-options-grid single-col">
            ${m.opts.map((o, i) => `<button class="game-opt-btn" data-i="${i}">${escapeHtml(o)}</button>`).join("")}
          </div>
          <div id="gameFeedback" class="game-feedback hidden"></div>
        </div>
      `;
      container.querySelectorAll(".game-opt-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          if (locked) return;
          locked = true;
          const pick = Number(btn.dataset.i);
          const fb = container.querySelector("#gameFeedback");
          if (pick === m.ans) {
            benar++;
            btn.classList.add("correct");
            fb.className = "game-feedback ok";
            fb.innerHTML = `✅ <strong>Perisai Kokoh!</strong> ${escapeHtml(m.exp)} <button class="btn btn-sm btn-primary" id="btnNextG">Misi Berikutnya →</button>`;
          } else {
            shield -= 15;
            btn.classList.add("wrong");
            container.querySelectorAll(".game-opt-btn")[m.ans].classList.add("correct");
            fb.className = "game-feedback err";
            fb.innerHTML = `⚠️ <strong>Perisai Terkena Serangan (-15%)!</strong> ${escapeHtml(m.exp)} <button class="btn btn-sm btn-primary" id="btnNextG">Misi Berikutnya →</button>`;
          }
          fb.querySelector("#btnNextG").addEventListener("click", () => { idx++; render(); });
        });
      });
    }
    render();
  }

  // ==========================================================================
  // GAME 7: KELAS 9 BAB 3 — SIMULASI KANBAN & MVP CAPSTONE STUDIO
  // ==========================================================================
  function startKelas9Bab3(container, onSave) {
    const namaGame = "Simulasi Kanban & MVP Capstone Studio";
    const features = [
      { name: "Kalkulator konversi berat sampah ke poin", isMVP: true },
      { name: "Daftar kategori & harga poin sampah sekolah", isMVP: true },
      { name: "Validasi input jika berat kosong atau negatif", isMVP: true },
      { name: "Animasi 3D awan bergerak dengan efek petir", isMVP: false },
      { name: "Integrasi pembayaran kripto internasional", isMVP: false },
      { name: "Mini-game balapan mobil di halaman footer", isMVP: false }
    ];

    const scenarios = [
      {
        q: "Tahap pertama Design Thinking sebelum tim membuat Wireframe aplikasi Bank Sampah Sekolah adalah...",
        opts: [
          "Empathize & Define — mewawancarai pengurus OSIS/siswa untuk menggali masalah nyata",
          "Langsung menulis 500 baris kode tanpa diskusi",
          "Membuat video iklan terlebih dahulu",
          "Memilih musik latar"
        ],
        ans: 0,
        exp: "Design Thinking selalu dimulai dari memahami kebutuhan nyata pengguna (Empathize) lalu merumuskan masalah (Define)."
      },
      {
        q: "Pada papan Kanban, fitur 'Kalkulator Poin' sudah selesai dikoding Programmer tetapi sedang diuji oleh QA Tester. Posisi kartunya ada di kolom...",
        opts: ["To Do", "In Progress (sedang review/testing, belum Done)", "Sudah Dihapus", "Done tanpa diuji"],
        ans: 1,
        exp: "Kartu baru berpindah ke kolom Done setelah lolos pengujian QA sesuai kriteria selesai."
      },
      {
        q: "Saat QA menguji kalkulator sampah, penguji memasukkan angka -10 kg dan muncul '-1000 poin'. Jenis pengujian yang mengungkap bug ini disebut...",
        opts: ["Edge Case Testing (Uji Kasus Batas/Input Tidak Valid)", "Phishing Test", "Clickbait Test", "Hardware Test"],
        ans: 0,
        exp: "Edge case testing menguji input ekstrem/salah (kosong, 0, negatif, teks) agar aplikasi stabil."
      },
      {
        q: "Di halaman kontak Web Sekolah buatan tim, mana informasi yang AMAN dan sesuai etika privasi (Bab 2) untuk dipublikasikan?",
        opts: [
          "Nomor HP pribadi dan alamat rumah 5 guru tanpa izin",
          "Email resmi sekolah, jadwal layanan OSIS, dan lokasi ruang sekretariat di sekolah",
          "Kata sandi Wi-Fi laboratorium komputer",
          "Daftar NIK seluruh siswa kelas 9"
        ],
        ans: 1,
        exp: "Produk digital publik wajib melindungi data pribadi sensitif dan hanya mencantumkan kontak resmi yang disetujui."
      },
      {
        q: "Urutan presentasi Demo Day 5 menit yang paling profesional di hadapan dewan penguji adalah...",
        opts: [
          "Membaca seluruh kode HTML dari baris 1 sampai 200",
          "Latar Belakang Masalah → Solusi & Fitur MVP → Demo Langsung Purwarupa → Hasil Uji QA & Refleksi",
          "Menampilkan foto selfie tim selama 5 menit",
          "Menutup laptop agar penguji tidak menemukan bug"
        ],
        ans: 1,
        exp: "Alur Masalah → Solusi → Demo Nyata → Evaluasi menunjukkan kematangan rekayasa proyek Capstone."
      }
    ];

    let picks = {};
    let stage1Score = 0;
    let scIdx = 0;
    let scBenar = 0;
    let locked = false;

    function renderStage1() {
      const doneCount = Object.keys(picks).length;
      container.innerHTML = `
        <div class="game-box">
          <div class="game-hud">
            <span class="hud-pill">🚀 ${escapeHtml(namaGame)}</span>
            <span class="hud-pill">Babak 1/2: Pilah Fitur MVP</span>
          </div>
          <h4 class="game-q-title">Proyek: Web Bank Sampah Sekolah (Batas Waktu: 10 Hari!)</h4>
          <p class="game-q-desc">Pilah 6 usulan fitur di bawah ini: mana yang wajib masuk <strong>MVP (Inti)</strong> dan mana yang harus <strong>Tunda (Scope Creep)</strong>?</p>
          <div class="mvp-list">
            ${features.map((f, i) => `
              <div class="mvp-item">
                <span class="mvp-name">${escapeHtml(f.name)}</span>
                <div class="mvp-btns">
                  <button class="btn btn-sm ${picks[i] === true ? "btn-success" : "btn-outline"}" data-i="${i}" data-v="mvp">🚀 MVP</button>
                  <button class="btn btn-sm ${picks[i] === false ? "btn-danger" : "btn-outline"}" data-i="${i}" data-v="later">⏳ Tunda</button>
                </div>
              </div>
            `).join("")}
          </div>
          <div class="maze-actions" style="margin-top:14px;">
            <button class="btn btn-primary" id="btnCheckMVP" ${doneCount < features.length ? "disabled" : ""}>✅ Evaluasi Keputusan MVP (${doneCount}/${features.length})</button>
          </div>
          <div id="mvpFb" class="game-feedback hidden"></div>
        </div>
      `;
      container.querySelectorAll(".mvp-btns button").forEach(b => {
        b.addEventListener("click", () => {
          picks[Number(b.dataset.i)] = (b.dataset.v === "mvp");
          renderStage1();
        });
      });
      container.querySelector("#btnCheckMVP").addEventListener("click", () => {
        let benarMVP = 0;
        features.forEach((f, i) => { if (picks[i] === f.isMVP) benarMVP++; });
        stage1Score = Math.round((benarMVP / features.length) * 50);
        const fb = container.querySelector("#mvpFb");
        fb.className = benarMVP === features.length ? "game-feedback ok" : "game-feedback err";
        fb.innerHTML = `${benarMVP === features.length ? "✅ <strong>Strategi MVP Sempurna! (+50 poin)</strong>" : `Kamu tepat pada ${benarMVP}/${features.length} fitur (+${stage1Score} poin). Ingat: MVP fokus pada fungsi inti & validasi dulu sebelum fitur tambahan!`}
          <button class="btn btn-sm btn-primary" id="btnNextStage">Lanjut Babak 2 (Kanban & Demo Day) →</button>`;
        fb.querySelector("#btnNextStage").addEventListener("click", renderStage2);
      });
    }

    function renderStage2() {
      if (scIdx >= scenarios.length) {
        const total = stage1Score + scBenar * 10;
        renderFinishScreen(container, {
          bab: "Bab 3",
          namaGame,
          skor: total,
          ringkasan: `Babak 1 (Pilah MVP): ${stage1Score}/50 • Babak 2 (Kanban, QA & Demo Day): ${scBenar * 10}/50.`
        }, () => startKelas9Bab3(container, onSave), onSave);
        return;
      }
      locked = false;
      const sc = scenarios[scIdx];
      container.innerHTML = `
        <div class="game-box">
          <div class="game-hud">
            <span class="hud-pill">🚀 ${escapeHtml(namaGame)}</span>
            <span class="hud-pill">Babak 2/2: Misi ${scIdx + 1}/${scenarios.length}</span>
            <span class="hud-pill">⭐ Skor: ${stage1Score + scBenar * 10}</span>
          </div>
          <h4 class="game-q-title">${escapeHtml(sc.q)}</h4>
          <div class="game-options-grid single-col">
            ${sc.opts.map((o, i) => `<button class="game-opt-btn" data-i="${i}">${escapeHtml(o)}</button>`).join("")}
          </div>
          <div id="gameFeedback" class="game-feedback hidden"></div>
        </div>
      `;
      container.querySelectorAll(".game-opt-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          if (locked) return;
          locked = true;
          const pick = Number(btn.dataset.i);
          const fb = container.querySelector("#gameFeedback");
          if (pick === sc.ans) {
            scBenar++;
            btn.classList.add("correct");
            fb.className = "game-feedback ok";
            fb.innerHTML = `✅ <strong>Keputusan Tepat!</strong> ${escapeHtml(sc.exp)} <button class="btn btn-sm btn-primary" id="btnNextG">Lanjut →</button>`;
          } else {
            btn.classList.add("wrong");
            container.querySelectorAll(".game-opt-btn")[sc.ans].classList.add("correct");
            fb.className = "game-feedback err";
            fb.innerHTML = `❌ <strong>Perlu Evaluasi!</strong> ${escapeHtml(sc.exp)} <button class="btn btn-sm btn-primary" id="btnNextG">Lanjut →</button>`;
          }
          fb.querySelector("#btnNextG").addEventListener("click", () => { scIdx++; renderStage2(); });
        });
      });
    }
    renderStage1();
  }

  // Registry pemetaan Kelas + Bab -> Game masing-masing
  const REGISTRY = {
    kelas8: {
      "Bab 1": { title: "Detektif Rumus Spreadsheet", desc: "Pecahkan 8 kasus data kelas menggunakan rumus VLOOKUP, HLOOKUP, MATCH, COUNTIF, SUMIF, dan pemilihan grafik.", mount: startKelas8Bab1 },
      "Bab 2": { title: "Misi Robot Blok (Visual Code Maze)", desc: "Susun blok perintah visual ala Scratch (Maju, Belok, Loop) untuk menggerakkan robot menuntaskan 5 level labirin!", mount: startKelas8Bab2 },
      "Bab 3": { title: "Radar Cek Fakta & Anti-Hoaks", desc: "Periksa 8 kasus berita viral dan komentar media sosial: vonis Fakta/Aman atau Hoaks/Cyberbullying!", mount: startKelas8Bab3 },
      "Bab 4": { title: "Arsitek Proyek & Storyboard Challenge", desc: "Susun urutan tahapan proyek kolaboratif lintas mapel dan selesaikan 5 skenario pembagian peran tim!", mount: startKelas8Bab4 }
    },
    kelas9: {
      "Bab 1": { title: "Bug Hunter & Konverter Kode", desc: "Konversi blok ke Python/JavaScript, telusuri trace table, dan temukan Syntax, Runtime, serta Logic Error!", mount: startKelas9Bab1 },
      "Bab 2": { title: "Perisai Siber: Phishing, CC & Etika AI", desc: "Pertahankan Perisai Keamanan dari serangan Phishing, uji lisensi Creative Commons, dan kasus Etika AI!", mount: startKelas9Bab2 },
      "Bab 3": { title: "Simulasi Kanban & MVP Capstone Studio", desc: "Pilah fitur MVP vs Scope Creep lalu kelola papan Kanban, pengujian edge case QA, hingga Demo Day!", mount: startKelas9Bab3 }
    }
  };

  function getMeta(kelas, bab) {
    return (REGISTRY[kelas] && REGISTRY[kelas][bab]) ? REGISTRY[kelas][bab] : null;
  }

  function mountGame(kelas, bab, container, onSave) {
    const meta = getMeta(kelas, bab);
    if (!meta) {
      container.innerHTML = `<div class="empty-state">Game untuk ${escapeHtml(kelas)} ${escapeHtml(bab)} belum tersedia.</div>`;
      return;
    }
    meta.mount(container, onSave);
  }

// ---------- ADAPTOR DINAMIS DARI SPREADSHEET (Game_Edukasi & Bank_Misi_Game) ----------
  function letterToIdx(k) {
    const c = String(k || "A").trim().toUpperCase();
    return { A: 0, B: 1, C: 2, D: 3 }[c] ?? 0;
  }

  function runDynamicSheetMissions(container, info, sheetMissions, onSave) {
    const namaGame = info.namaGame;
    const isTwoBtn = sheetMissions.every(m => (!m.opsiC || m.opsiC === "-") && (!m.opsiD || m.opsiD === "-"));
    let idx = 0, benar = 0, nyawa = 3, locked = false;

    function render() {
      if (idx >= sheetMissions.length || nyawa <= 0) {
        const skor = Math.round((benar / sheetMissions.length) * 100);
        renderFinishScreen(container, {
          bab: info.bab,
          namaGame,
          skor,
          ringkasan: `Skor dari Bank_Misi_Game Spreadsheet: ${benar} dari ${sheetMissions.length} misi terjawab tepat!`
        }, () => runDynamicSheetMissions(container, info, sheetMissions, onSave), onSave);
        return;
      }
      locked = false;
      const m = sheetMissions[idx];
      const opts = [m.opsiA, m.opsiB, m.opsiC, m.opsiD].filter(v => v && v !== "-");
      const ansIdx = letterToIdx(m.kunci);
      const isCode = /def |for |if |print\(|console\.log|return |Scratch:/i.test(m.petunjuk || "");

      container.innerHTML = `
        <div class="game-box">
          <div class="game-hud">
            <span class="hud-pill">🎮 ${escapeHtml(namaGame)}</span>
            <span class="hud-pill">Misi ${idx + 1}/${sheetMissions.length}</span>
            <span class="hud-pill">❤️ ${"♥".repeat(nyawa)}${"♡".repeat(3 - nyawa)}</span>
            <span class="hud-pill">⭐ ${Math.round((benar / sheetMissions.length) * 100)}</span>
          </div>
          <h4 class="game-q-title">${escapeHtml(m.judul || ("Misi " + m.no))}</h4>
          <p class="game-q-desc">${escapeHtml(m.pertanyaan)}</p>
          ${m.petunjuk ? (isCode
            ? `<pre class="code-terminal"><code>${escapeHtml(m.petunjuk)}</code></pre>`
            : `<div class="social-card"><div class="social-meta">🔎 <strong>Petunjuk / Data:</strong> ${escapeHtml(m.petunjuk)}</div></div>`) : ""}
          <div class="game-options-grid ${isTwoBtn ? "single-col" : ""}">
            ${opts.map((o, i) => `<button class="game-opt-btn" data-i="${i}"><code>${escapeHtml(o)}</code></button>`).join("")}
          </div>
          <div id="gameFeedback" class="game-feedback hidden"></div>
        </div>
      `;

      container.querySelectorAll(".game-opt-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          if (locked) return;
          locked = true;
          const pick = Number(btn.dataset.i);
          const fb = container.querySelector("#gameFeedback");
          if (pick === ansIdx) {
            benar++;
            btn.classList.add("correct");
            fb.className = "game-feedback ok";
            fb.innerHTML = `✅ <strong>Tepat!</strong> ${escapeHtml(m.pembahasan)} <button class="btn btn-sm btn-primary" id="btnNextG">Lanjut →</button>`;
          } else {
            nyawa--;
            btn.classList.add("wrong");
            const allBtns = container.querySelectorAll(".game-opt-btn");
            if (allBtns[ansIdx]) allBtns[ansIdx].classList.add("correct");
            fb.className = "game-feedback err";
            fb.innerHTML = `❌ <strong>Kurang tepat!</strong> ${escapeHtml(m.pembahasan)} <button class="btn btn-sm btn-primary" id="btnNextG">Lanjut →</button>`;
          }
          fb.querySelector("#btnNextG").addEventListener("click", () => { idx++; render(); });
        });
      });
    }
    render();
  }

  function getMetaWithConfig(kelas, bab, dynamicCfg) {
    const base = getMeta(kelas, bab);
    const ov = dynamicCfg && dynamicCfg[bab] ? dynamicCfg[bab] : null;
    if (!base && !ov) return null;
    return {
      title: (ov && ov.title) || (base ? base.title : "Game Edukasi"),
      desc: (ov && ov.desc) || (base ? base.desc : ""),
      panduan: (ov && ov.panduan) || "",
      status: (ov && ov.status) || "Aktif",
      tipe: (ov && ov.tipe) || "",
      mount: base ? base.mount : null
    };
  }

  function mountGameSmart(kelas, bab, container, onSave, dynamicOpts) {
    const cfgMap = dynamicOpts && dynamicOpts.gameConfig;
    const missionsMap = dynamicOpts && dynamicOpts.gameMissions;
    const useSheetMissions = dynamicOpts && dynamicOpts.useSheetMissions;
    const meta = getMetaWithConfig(kelas, bab, cfgMap);

    if (!meta) {
      container.innerHTML = `<div class="empty-state">Game untuk ${escapeHtml(kelas)} ${escapeHtml(bab)} belum tersedia.</div>`;
      return;
    }

    // Jika mode kustom Spreadsheet dipilih & tersedia misi dari Bank_Misi_Game (selain Maze visual K8 Bab 2)
    const sheetMissions = missionsMap && missionsMap[bab];
    if (useSheetMissions && sheetMissions && sheetMissions.length > 0 && !(kelas === "kelas8" && bab === "Bab 2")) {
      runDynamicSheetMissions(container, { bab, namaGame: meta.title }, sheetMissions, onSave);
      return;
    }

    if (meta.mount) {
      meta.mount(container, onSave);
    } else if (sheetMissions && sheetMissions.length > 0) {
      runDynamicSheetMissions(container, { bab, namaGame: meta.title }, sheetMissions, onSave);
    }
  }

  return { getMeta, getMetaWithConfig, mountGame, mountGameSmart };
})();

