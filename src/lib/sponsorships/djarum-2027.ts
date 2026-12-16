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
  lede: "Geromball menawarkan dua paket untuk melanjutkan kerja sama Fase 2 di 2027, yaitu Setengah Musim (Januari–Mei) dan 1 Tahun (Januari–Desember).",
  photos: [
    { src: "/report/djarum/sf-mhx-SLcl2hY.webp", label: "Reels Djarum Super × Geromball" },
    { src: "/report/djarum/nobar-5des-recap.webp", label: "Nobar Chelsea vs Liverpool, 5 Des 2026" },
    { src: "/report/djarum/sf-v3FYufqz5Lw.webp", label: "Reels Djarum Super × Geromball" },
  ],
  recap: {
    title: "Hasil Fase 2",
    lead: "Kerja sama Fase 2 berjalan dari 21 September sampai 11 Desember 2026.",
    stats: [
      { value: "14,79 jt", label: "total views semua konten", note: "Long form YouTube, short form, dan clip dari clipper di TikTok" },
      { value: "1,51 jt", label: "views long form", note: "14 episode, rata-rata 108 rb" },
      { value: "4,02 jt", label: "views short form", note: "15 reels di TikTok, IG Reels, dan YouTube Shorts" },
      { value: "9,26 jt", label: "views clip dari clipper di TikTok", note: "408 clip dari 17 akun" },
    ],
  },
  episode: {
    line: "Setiap episode Djarum Super terdiri dari 1 long form di YouTube Geromball, 1 reels creative, dan 1 reels highlight. Kedua reels tayang di TikTok, IG Reels, dan YouTube Shorts.",
    parts: [
      { qty: "1", name: "Long form", detail: "Episode utama tayang di YouTube Geromball dengan integrasi Djarum Super." },
      { qty: "1", name: "Reels creative", detail: "Video pendek yang konsepnya dibuat khusus untuk Djarum Super." },
      { qty: "1", name: "Reels highlight", detail: "Video pendek berisi potongan momen dari episode long form.", free: true },
    ],
  },
  formats: [
    {
      name: "Pojok Debat Review",
      price: 35_000_000,
      guarantee: 50_000,
      slot: "Tayang Senin setelah pekan pertandingan",
      detail: "Talent Geromball membahas pertandingan akhir pekan.",
      proof: "Di Fase 2, 11 episode ditonton rata-rata 84,8 rb kali.",
    },
    {
      name: "Menjadi Manajer",
      price: 50_000_000,
      guarantee: 100_000,
      slot: "1 episode per bulan",
      detail: "Talent Geromball menyusun ulang skuad satu klub sebagai manajernya.",
      proof: "Di Fase 2, 3 episode ditonton rata-rata 191,7 rb kali.",
    },
    {
      name: "Piramida Sepakbola",
      price: 45_000_000,
      guarantee: 100_000,
      slot: "1 episode per bulan",
      detail: "Talent Geromball menyusun pemain terbaik sepanjang masa dari satu klub dalam bentuk piramida. Program ini mulai tayang Oktober 2026.",
      proof: "Dua episode yang sudah tayang ditonton 137,8 rb dan 141,9 rb kali.",
    },
  ],
  // 2026 long-form non-live uploads (YouTube API, 15 Dec 2026), grouped by playlist and title. Price follows
  // Piramida's ratio (Rp45 jt for a 139.876 average) rounded to Rp5 jt; guarantee = average rounded down to 5 rb.
  // User picked these three series on 15 Dec 2026. Sikat Balik is reserved for Rexona and left out.
  creatives: {
    lead: "Selain Menjadi Manajer dan Piramida Sepakbola, Geromball punya seri long form creative lain di luar Pojok Debat. Harga dan jaminan views di bawah dihitung dari rata-rata views setiap seri sepanjang 2026.",
    note: "Rata-rata dihitung dari semua episode seri tersebut yang tayang di YouTube Geromball dari Januari sampai 15 Desember 2026. Jaminan views adalah rata-rata itu yang dibulatkan ke bawah.",
    items: [
      {
        name: "Football Imposter",
        price: 30_000_000,
        guarantee: 85_000,
        avg: 87_090,
        episodes: 8,
        detail: "Talent Geromball menebak siapa di antara mereka yang tidak tahu pemain rahasianya. Pemain yang tidak tahu harus berpura-pura tahu supaya tidak ketahuan.",
        top: { title: "SEMUA ORANG MANIPULATIF | Football Imposter", url: "https://www.youtube.com/watch?v=FKxJ98JxI7Q", views: 100_053, date: "6 Mar 2026", cover: "https://i.ytimg.com/vi/FKxJ98JxI7Q/mqdefault.jpg" },
      },
      {
        name: "Susun Line-up",
        price: 25_000_000,
        guarantee: 75_000,
        avg: 79_640,
        episodes: 16,
        detail: "Talent Geromball menyusun Best XI dari satu tema, misalnya 11 pemain terbaik dunia 2026 atau pemain dengan tinggi di bawah 180 cm.",
        top: { title: "Kita Bangun Skuad Bola Terbaik dari Topik Arisan", url: "https://www.youtube.com/watch?v=6GOSktYB4LA", views: 131_746, date: "15 Okt 2026", cover: "https://i.ytimg.com/vi/6GOSktYB4LA/mqdefault.jpg" },
      },
      {
        name: "Football Quiz",
        price: 25_000_000,
        guarantee: 75_000,
        avg: 78_202,
        episodes: 12,
        detail: "Talent Geromball adu pengetahuan bola lewat kuis dan game bola. Beberapa episode mengundang tamu dari channel lain sebagai lawan.",
        top: { title: "Tanding Game Bola Ter-Viral di Eropa selain GTA VI", url: "https://www.youtube.com/watch?v=GiNZdXHnuVM", views: 115_262, date: "18 Nov 2026", cover: "https://i.ytimg.com/vi/GiNZdXHnuVM/mqdefault.jpg" },
      },
    ],
  },
  ideas: {
    lead: "Geromball bisa membuat program baru khusus untuk Djarum Super. Dua program di bawah ini belum pernah tayang, jadi harga dan jaminan views-nya kami tentukan bersama setelah konsepnya disepakati.",
    items: [
      {
        name: "Draft Legenda",
        detail: "Dua talent Geromball bergantian memilih pemain legenda untuk membangun tim masing-masing. Di akhir episode, penonton memilih tim terbaik lewat kolom komentar.",
        basis: "Menjadi Manajer dan Piramida Sepakbola juga berisi talent yang membangun tim. Di 2026, Menjadi Manajer ditonton rata-rata 212 rb kali per episode dan Piramida Sepakbola 140 rb kali.",
      },
      {
        name: "Imposter Fans",
        detail: "Football Imposter yang dimainkan bersama fans dari dua klub rival. Setiap fans harus membuktikan dirinya bukan imposter di depan fans klub lawan.",
        basis: "Di 2026, Football Imposter ditonton rata-rata 87 rb kali per episode, lebih tinggi dari Susun Line-up dan Football Quiz.",
      },
    ],
  },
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
      normal: 1_625_000_000,
      price: 1_150_000_000,
    },
    {
      name: "1 Tahun",
      period: "Januari–Desember 2027",
      qty: { review: 36, mm: 12, piramida: 12 },
      bonusReview: 2,
      normal: 3_300_000_000,
      price: 2_100_000_000,
      recommended: true,
    },
  ],
  free: [
    { name: "Reels highlight", detail: "Setiap episode di dalam paket mendapat 1 reels highlight. Di luar paket, reels highlight dihargai Rp5 jt per reels." },
    { name: "Clipping organik komunitas", detail: "Komunitas clipper Geromball ikut mengunggah potongan episode Djarum Super dari paket. Di Fase 2 ada 408 clip dengan total 9,26 jt views di TikTok." },
    { name: "Bonus Pojok Debat Review", detail: "Paket Setengah Musim mendapat 1 episode tambahan, dan paket 1 Tahun mendapat 2 episode tambahan." },
  ],
  addons: [
    {
      name: "Live Reaction",
      price: "Rp50 jt per pertandingan",
      detail: "Talent Geromball menonton dan bereaksi secara live di YouTube Geromball saat pertandingan besar pilihan Djarum Super.",
    },
    {
      name: "Nobar Geromball Grounds",
      price: "Rp65 jt per pertandingan",
      detail: "Geromball mengadakan nonton bareng offline di Geromball Grounds dengan branding Djarum Super.",
      proof: "Nobar Chelsea vs Liverpool pada 5 Desember 2026 terisi penuh oleh 105 pengunjung.",
    },
    {
      name: "Clippers Campaign Rewards Geromball",
      price: "Mulai Rp5 jt per campaign",
      detail: "Seluruh budget dari Djarum Super dibagikan ke clipper yang mengunggah potongan konten Djarum Super.",
    },
  ],
  calculator: {
    addons: [
      { id: "lr", name: "Live Reaction", unitPrice: 50_000_000, unit: "pertandingan" },
      { id: "nobar", name: "Nobar Geromball Grounds", unitPrice: 65_000_000, unit: "pertandingan" },
    ],
    rewards: { name: "Geromball Rewards", minBudget: 5_000_000, step: 5_000_000 },
  },
  // Geromball Rewards = the Clip Rewards portal (geromball.com/clip, src/app/(clip)). Steps follow the portal code:
  // campaign per YouTube video, bio-code account verification, one submission per video id, views locked
  // after lock_days (default 14), paid per 1K views from the budget. The rates, minimum and cap are the
  // portal's trial-campaign values (DB, 15 Dec 2026: "Budget dan tarif masih angka contoh"); no clips submitted yet.
  rewards: {
    lead: "Geromball Rewards adalah portal clipper Geromball di geromball.com/clip. Clipper dibayar per 1.000 views dari klip yang mereka unggah, dan seluruh bayarannya diambil dari budget campaign Djarum Super.",
    steps: [
      { name: "Geromball membuat campaign", detail: "Satu campaign dibuat dari satu video YouTube Djarum Super, lengkap dengan brief, aturan klip, budget, dan tarif per 1.000 views." },
      { name: "Clipper mendaftar", detail: "Clipper mendaftar di portal dan memverifikasi akun TikTok atau Instagram-nya dengan menaruh kode dari Geromball di bio." },
      { name: "Clipper mengirim klip", detail: "Clipper memotong video, mengunggah klip di akun yang sudah terverifikasi, lalu mengirim link-nya. Satu klip hanya bisa dikirim sekali." },
      { name: "Geromball membayar", detail: "Tim Geromball mereview setiap klip. Views dihitung sampai 14 hari setelah klip diunggah, lalu clipper dibayar dari budget campaign." },
    ],
    // Screenshots of the real portal components (src/app/(clip)) rendered with example Djarum data, 15 Dec 2026.
    screens: [
      { src: "/sponsorship/djarum-super-2027/rewards-home.webp", label: "Halaman utama clipper", detail: "Clipper melihat campaign Djarum Super yang sedang berjalan, tarif per 1.000 views, sisa budget, dan penghasilannya sendiri." },
      { src: "/sponsorship/djarum-super-2027/rewards-campaign.webp", label: "Halaman satu campaign", detail: "Clipper membaca brief dan aturan Djarum Super, melihat video sumbernya, lalu mengirim link klip dari halaman ini." },
    ],
    screensNote: "Kedua gambar adalah tampilan portal Geromball Rewards yang diisi data contoh, termasuk angka penghasilan, budget terpakai, dan jumlah clipper.",
    example: {
      title: "Contoh satu campaign Djarum Super",
      rows: [
        { label: "Video sumber", value: "1 episode Pojok Debat Review" },
        { label: "Budget dari Djarum Super", value: "Rp5 jt" },
        { label: "Tarif TikTok", value: "Rp10.000 per 1.000 views" },
        { label: "Tarif Instagram", value: "Rp8.000 per 1.000 views" },
        { label: "Bayaran per klip", value: "Minimal Rp10.000, maksimal Rp250.000" },
      ],
      result: "Dengan budget Rp5 jt dan tarif TikTok Rp10.000, budget habis setelah klip para clipper mencapai 500 rb views di TikTok. Karena satu klip dibayar paling banyak Rp250.000, budget itu terbagi ke paling sedikit 20 klip.",
      note: "Tarif di atas adalah tarif uji coba di portal. Tarif final kami sepakati bersama Djarum Super sebelum campaign dimulai.",
    },
  },
  references: [
    { title: "Rombak Skuad Liverpool 26/27", format: "Menjadi Manajer", url: "https://www.youtube.com/watch?v=sdYH__Ltoi8", views: 216_749, date: "8 Okt 2026", cover: "https://i.ytimg.com/vi/sdYH__Ltoi8/mqdefault.jpg" },
    { title: "Rombak Skuad COMO 26/27", format: "Menjadi Manajer", url: "https://www.youtube.com/watch?v=YjlMz-UuGlE", views: 179_898, date: "4 Nov 2026", cover: "https://i.ytimg.com/vi/YjlMz-UuGlE/mqdefault.jpg" },
    { title: "Bangun Team Legendaris AC Milan", format: "Piramida Sepakbola", url: "https://www.youtube.com/watch?v=8qxf1rh_CqI", views: 137_824, date: "21 Okt 2026", cover: "https://i.ytimg.com/vi/8qxf1rh_CqI/mqdefault.jpg" },
    { title: "Bahas Panasnya EL-CLASICO! Carrick Jadi Dipecat MU?", format: "Pojok Debat Review", url: "https://www.youtube.com/watch?v=-P5nvkcZXWM", views: 119_150, date: "26 Okt 2026", cover: "https://i.ytimg.com/vi/-P5nvkcZXWM/mqdefault.jpg" },
  ],
  tbc: ["jadwal tayang per bulan", "klub untuk Menjadi Manajer dan Piramida Sepakbola", "brief reels creative", "pilihan pertandingan untuk add-on"],
  contacts: [{ name: "Alfano Fadil", role: "Senior Business Development", email: "alfanofadil@geromball.com" }],
};
