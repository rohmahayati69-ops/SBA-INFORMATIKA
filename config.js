/**
 * ============================================================================
 * KONFIGURASI UTAMA (VERSI 3) — PORTAL SBA INFORMATIKA SMP (KELAS 8 & 9)
 * ============================================================================
 * Terhubung ke 1 Google Spreadsheet Gabungan (20 Tab) termasuk:
 * - Data_Siswa_K8, Data_Siswa_K9, dan Data_Guru untuk autentikasi login.
 */

window.APP_CONFIG = {
  APP_NAME: "Portal SBA Informatika SMP",
  SCHOOL_NAME: "SMP Islam Nurussalam Al-Khoir",
  SEMESTER_LABEL: "Semester Genap — Fase D (Kurikulum Merdeka)",

  /**
   * Tempel URL Web App hasil Deploy Code.gs (berakhiran /exec) di bawah ini
   * untuk mengaktifkan login & sinkronisasi LIVE dari Google Spreadsheet Gabungan.
   * Jika dikosongkan (""), aplikasi berjalan di Mode Lokal memakai data bawaan
   * (data.js) yang sudah mencerminkan isi tab Data_Siswa_K8, Data_Siswa_K9, & Data_Guru.
   */
  GAS_WEB_APP_URL: "https://script.google.com/macros/s/AKfycbydJYrI_DZidRhY46X0ddXCxZKzoXMEGDeEuDduDtW8JLepL3b1821W26LddPiCKTzr/exec",

  // Pengaturan Login & Tampilan Bantuan Demo
  AUTH_SETTINGS: {
    showDemoHint: true, // Ubah menjadi false saat sudah dipakai resmi oleh siswa
    demoSiswaK8: { nisn: "0081001", password: "k8-1001" },
    demoSiswaK9: { nisn: "0091001", password: "k9-1001" },
    demoGuru: { username: "guru", password: "informatika2026" }
  },

  // Referensi Nama Tab di Google Spreadsheet Gabungan (20 Tab)
  SHEET_MAP: {
    ringkasan: "Ringkasan & Konfigurasi",
    materi: "Materi_LKPD",
    siswaK8: "Data_Siswa_K8",
    siswaK9: "Data_Siswa_K9",
    guru: "Data_Guru",
    gameConfig: "Game_Edukasi",
    gameMissions: "Bank_Misi_Game",
    rekapNilai: "Rekap_Nilai",
    rekapGame: "Rekap_Game"
  },

  // Konfigurasi Dua Kelas dalam Satu Aplikasi
  CLASSES: {
    kelas8: {
      id: "kelas8",
      name: "Kelas 8 (VIII)",
      shortName: "Kelas 8",
      temaPayung: "Kreator Digital yang Cerdas",
      babList: ["Bab 1", "Bab 2", "Bab 3", "Bab 4"],
      accentColor: "#2563eb"
    },
    kelas9: {
      id: "kelas9",
      name: "Kelas 9 (IX)",
      shortName: "Kelas 9",
      temaPayung: "Arsitek Solusi & Warga Digital Tangguh",
      babList: ["Bab 1", "Bab 2", "Bab 3"],
      accentColor: "#0d9488"
    }
  }
};
