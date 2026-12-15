import type { ContentPlan } from "./types";

// Djarum Super 2027 renewal. Prices, counts, free items, view targets and add-ons follow the WA
// package Fadil shared on 15 Dec 2026 (half season Jan–May Rp1,15 M, full year Rp2,1 M).
// "Nilai normal" there = long form + reels creative at unit price + reels highlight at Rp5 jt.
// Fase 2 results from src/lib/reports/djarum.ts (11 Dec 2026). Piramida views checked on YouTube 12 Dec 2026.
// Pojok Debat Review = Monday after a match weekend, none on international breaks; Rexona gets Friday Preview.
export const djarum2027: ContentPlan = {
  kind: "content",
  slug: "djarum-super-2027",
  client: "Djarum Super",
  agency: "Geromball",
  codeSha256: "5de35821deef440930ea40e592459ec8b47d85f006ba924f2049dbf785fdba60",
  clientColor: { fill: "#c8102e", onDark: "#e4505f" },
  palette: ["#1d1d1f", "#c8102e", "#e4505f", "#f19aa3", "#fadadd"], // same as the Fase 2 report
  title: "Proposal Djarum Super × Geromball 2027",
  dated: "Desember 2026",
  lede: "Lanjutan kerja sama dari Fase 2, dengan dua pilihan paket: Setengah Musim (Januari–Mei) dan 1 Tahun (Januari–Desember).",
  photos: [
    { src: "/report/djarum/sf-mhx-SLcl2hY.webp", label: "Reels Djarum Super × Geromball" },
    { src: "/report/djarum/nobar-5des-recap.webp", label: "Nobar Chelsea vs Liverpool, 5 Des 2026" },
    { src: "/report/djarum/sf-v3FYufqz5Lw.webp", label: "Reels Djarum Super × Geromball" },
  ],
  recap: {
    title: "Hasil Fase 2",
    lead: "Periode 21 September sampai 11 Desember 2026.",
    stats: [
      { value: "14,79 jt", label: "total views semua konten", note: "Long form YouTube, short form, dan clip clipper TikTok" },
      { value: "1,51 jt", label: "views long form", note: "14 episode, rata-rata 108 rb" },
      { value: "4,02 jt", label: "views short form", note: "15 reels di TikTok, IG, dan YT Shorts" },
      { value: "9,26 jt", label: "views clip clipper TikTok", note: "408 clip dari 17 akun" },
    ],
  },
  episode: {
    line: "Setiap episode berisi tiga konten berikut.",
    parts: [
      { qty: "1", name: "Long form", detail: "Video di YouTube Geromball dengan integrasi Djarum Super." },
      { qty: "1", name: "Reels creative", detail: "Video pendek dengan konsep khusus untuk Djarum Super. Tayang di TikTok, IG Reels, dan YouTube Shorts." },
      { qty: "1", name: "Reels highlight", detail: "Potongan dari episode long form. Tayang di TikTok, IG Reels, dan YouTube Shorts.", free: true },
    ],
  },
  formats: [
    {
      name: "Pojok Debat Review",
      price: 35_000_000,
      target: 50_000,
      slot: "Tayang Senin setelah pekan pertandingan",
      detail: "Talk show yang membahas pertandingan akhir pekan. Libur saat jeda internasional.",
      proof: "Rata-rata Fase 2: 84,8 rb views per episode (11 episode)",
    },
    {
      name: "Menjadi Manajer",
      price: 50_000_000,
      target: 100_000,
      slot: "1 episode per bulan",
      detail: "Talent Geromball menyusun ulang skuad satu klub sebagai manajer.",
      proof: "Rata-rata Fase 2: 191,7 rb views per episode (3 episode)",
    },
    {
      name: "Piramida Sepakbola",
      price: 50_000_000,
      target: 100_000,
      slot: "1 episode per bulan",
      detail: "Format baru Geromball. Talent menyusun tim legendaris sebuah klub dalam bentuk piramida.",
      proof: "Dua episode pertama: sekitar 136 rb views per episode",
    },
  ],
  reelsPrice: 10_000_000,
  highlightValue: 5_000_000,
  schedule: {
    note: "Pojok Debat Review tayang setiap Senin setelah pekan pertandingan dan libur saat jeda internasional, jadi jumlahnya per bulan bisa berbeda. Jadwal lengkap kami kirim setelah kalender liga keluar.",
    rows: [
      { month: "Januari", review: 4, mm: 1, piramida: 1 },
      { month: "Februari", review: 4, mm: 1, piramida: 1 },
      { month: "Maret", review: 4, mm: 1, piramida: 1 },
      { month: "April", review: 4, mm: 1, piramida: 1 },
      { month: "Mei", review: 4, mm: 1, piramida: 1 },
    ],
  },
  packages: [
    {
      name: "Setengah Musim",
      period: "Januari–Mei 2027",
      qty: { review: 20, mm: 5, piramida: 5 },
      bonusReview: 1,
      normal: 1_650_000_000,
      price: 1_150_000_000,
    },
    {
      name: "1 Tahun",
      period: "Januari–Desember 2027",
      qty: { review: 36, mm: 12, piramida: 12 },
      bonusReview: 2,
      normal: 3_360_000_000,
      price: 2_100_000_000,
      recommended: true,
    },
  ],
  free: [
    { name: "Reels highlight", detail: "1 reels highlight untuk setiap episode, senilai Rp5 jt per reels." },
    { name: "Clipping organik komunitas", detail: "Komunitas clipper Geromball ikut mengunggah potongan episode Djarum Super. Di Fase 2 ada 408 clip dengan total 9,26 jt views di TikTok." },
    { name: "Bonus Pojok Debat Review", detail: "Tambahan 1 episode untuk paket Setengah Musim dan 2 episode untuk paket 1 Tahun." },
  ],
  addons: [
    {
      name: "Live Reaction",
      price: "Rp50 jt / match",
      detail: "Talent Geromball menonton dan bereaksi secara live di YouTube Geromball saat big match pilihan Djarum Super.",
    },
    {
      name: "Nobar Geromball Grounds",
      price: "Rp65 jt / match",
      detail: "Nobar offline di Geromball Grounds dengan branding Djarum Super.",
      proof: "Nobar Chelsea vs Liverpool pada 5 Desember 2026 terisi penuh, 105 kursi.",
    },
    {
      name: "Clippers Campaign Rewards Geromball",
      price: "Mulai Rp5 jt / campaign",
      detail: "Seluruh budget dari Djarum Super dibagikan ke clipper yang mengunggah potongan konten Djarum Super.",
    },
  ],
  references: [
    { title: "Rombak Skuad Liverpool 26/27", format: "Menjadi Manajer", url: "https://www.youtube.com/watch?v=sdYH__Ltoi8", views: 216_749, date: "8 Okt 2026", cover: "https://i.ytimg.com/vi/sdYH__Ltoi8/mqdefault.jpg" },
    { title: "Rombak Skuad COMO 26/27", format: "Menjadi Manajer", url: "https://www.youtube.com/watch?v=YjlMz-UuGlE", views: 179_898, date: "4 Nov 2026", cover: "https://i.ytimg.com/vi/YjlMz-UuGlE/mqdefault.jpg" },
    { title: "Bangun Team Legendaris AC Milan", format: "Piramida Sepakbola", url: "https://www.youtube.com/watch?v=8qxf1rh_CqI", views: 136_000, approx: true, date: "21 Okt 2026", cover: "https://i.ytimg.com/vi/8qxf1rh_CqI/mqdefault.jpg" },
    { title: "Bahas Panasnya EL-CLASICO! Carrick Jadi Dipecat MU?", format: "Pojok Debat", url: "https://www.youtube.com/watch?v=-P5nvkcZXWM", views: 119_150, date: "26 Okt 2026", cover: "https://i.ytimg.com/vi/-P5nvkcZXWM/mqdefault.jpg" },
  ],
  tbc: ["jadwal tayang per bulan", "klub dan tema Menjadi Manajer serta Piramida Sepakbola", "brief reels creative", "pilihan match untuk add-on"],
  contacts: [{ name: "Alfano Fadil", role: "Senior Business Development", email: "alfanofadil@geromball.com" }],
};
