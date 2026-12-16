import type { ContentPlan } from "./types";

// Djarum Super 2027 renewal. Prices, counts, free items, view targets and add-ons follow the WA
// package Fadil shared on 15 Dec 2026 (half season Jan–May Rp1,15 M, full year Rp2,1 M).
// "Nilai normal" = every item in the package at its unit price, bonuses included (16 Dec 2026: bonus PD episodes,
// reels creative Rp10 jt and reels highlight Rp5 jt). Nobar is sold as a separate package, not an add-on.
// Fase 2 results from src/lib/reports/djarum.ts (11 Dec 2026). Piramida views checked on YouTube 12 Dec 2026.
// Pojok Debat Review = Monday after a match weekend, none on international breaks; Rexona gets Friday Preview.
const PD = 35_000_000;
const MM = 50_000_000;
const PIRAMIDA = 45_000_000;
const REELS = 10_000_000;
const HIGHLIGHT = 5_000_000;
const normalOf = (q: { review: number; mm: number; piramida: number }, bonusReview: number) =>
  q.review * PD + q.mm * MM + q.piramida * PIRAMIDA + bonusReview * PD + (q.review + q.mm + q.piramida) * (REELS + HIGHLIGHT);

export const djarum2027: ContentPlan = {
  kind: "content",
  slug: "djarum-super-2027",
  client: "Djarum Super",
  agency: "Geromball",
  codeSha256: "5de35821deef440930ea40e592459ec8b47d85f006ba924f2049dbf785fdba60",
  clientColor: { fill: "#c8102e", onDark: "#e4505f" },
  // Djarum Super (Alt Horizontal).svg, Wikimedia Commons, public domain (downloaded 17 Dec 2026).
  clientLogo: "/sponsorship/djarum-super-2027/djarum-super.svg",
  palette: ["#1d1d1f", "#c8102e", "#e4505f", "#f19aa3", "#fadadd"], // same as the Fase 2 report
  title: "Proposal Geromball x Djarum Super 2027",
  recap: {
    title: "Hasil Fase 2",
    stats: [
      { value: "14,79 jt", label: "total views semua konten", note: "Long form YouTube, short form, dan clip dari clipper di TikTok" },
      { value: "1,51 jt", label: "views long form", note: "14 episode, rata-rata 108 rb" },
      { value: "4,02 jt", label: "views short form", note: "15 reels di TikTok, IG Reels, dan YouTube Shorts" },
      { value: "9,26 jt", label: "views clip dari clipper di TikTok", note: "408 clip dari 17 akun" },
    ],
  },
  formats: [
    {
      name: "Pojok Debat Review",
      label: "Pojok Debat",
      price: PD,
      guarantee: 50_000,
      avg: 84_805,
      avgFrom: "Dari 11 episode Djarum Super di Fase 2",
      slot: "Tayang Senin setelah pekan pertandingan",
      detail: "Talent Geromball membahas pertandingan akhir pekan.",
    },
    {
      name: "Menjadi Manajer",
      price: MM,
      guarantee: 100_000,
      avg: 191_687,
      avgFrom: "Dari 3 episode Djarum Super di Fase 2",
      slot: "1 episode per bulan",
      detail: "Talent Geromball menyusun ulang skuad satu klub sebagai manajernya.",
    },
    {
      name: "Piramida Sepakbola",
      price: PIRAMIDA,
      guarantee: 100_000,
      avg: 139_876,
      avgFrom: "Dari 2 episode yang tayang sejak Oktober 2026",
      slot: "1 episode per bulan",
      detail: "Talent Geromball menyusun pemain terbaik sepanjang masa dari satu klub dalam bentuk piramida.",
    },
  ],
  // Long form creative series, offered as add-ons (user + Pak Ole, 17 Dec 2026): every series has Pojok Debat's price and
  // guarantee, so a higher guarantee never costs less. Averages: 2026 uploads (YouTube API), Imposter and Susun Line-Up read
  // 15 Dec, Hex Game and Football Quiz 17 Dec. Hex Game = the three "Game Bola Ter-Viral" episodes (user confirmed), now
  // split from Football Quiz (8 episodes left). Sikat Balik is reserved for Rexona and left out.
  creatives: {
    lead: "Seri long form creative Geromball di luar program utama. Semua seri memakai harga dan jaminan views yang sama dengan Pojok Debat.",
    note: "Rata-rata dihitung dari episode yang tayang di YouTube Geromball sepanjang 2026.",
    items: [
      {
        name: "Hex Game",
        price: PD,
        guarantee: 50_000,
        avg: 101_305,
        episodes: 3,
        detail: "Talent Geromball adu football knowledge di game bola hexagon yang sedang viral di Eropa.",
        top: { title: "Tanding Game Bola Ter-Viral di Eropa selain GTA VI", url: "https://www.youtube.com/watch?v=GiNZdXHnuVM", views: 115_755, date: "18 Nov 2026", cover: "https://i.ytimg.com/vi/GiNZdXHnuVM/mqdefault.jpg" },
      },
      {
        name: "Football Imposter",
        price: PD,
        guarantee: 50_000,
        avg: 87_090,
        episodes: 8,
        detail: "Talent Geromball menebak siapa di antara mereka yang tidak tahu pemain rahasianya. Pemain yang tidak tahu harus berpura-pura tahu supaya tidak ketahuan.",
        top: { title: "SEMUA ORANG MANIPULATIF | Football Imposter", url: "https://www.youtube.com/watch?v=FKxJ98JxI7Q", views: 100_053, date: "6 Mar 2026", cover: "https://i.ytimg.com/vi/FKxJ98JxI7Q/mqdefault.jpg" },
      },
      {
        name: "Susun Line-Up",
        price: PD,
        guarantee: 50_000,
        avg: 79_640,
        episodes: 16,
        detail: "Talent Geromball menyusun Best XI dari satu tema, misalnya 11 pemain terbaik dunia 2026 atau pemain dengan tinggi di bawah 180 cm.",
        top: { title: "Kita Bangun Skuad Bola Terbaik dari Topik Arisan", url: "https://www.youtube.com/watch?v=6GOSktYB4LA", views: 131_746, date: "15 Okt 2026", cover: "https://i.ytimg.com/vi/6GOSktYB4LA/mqdefault.jpg" },
      },
      {
        name: "Football Quiz",
        price: PD,
        guarantee: 50_000,
        avg: 68_817,
        episodes: 8,
        detail: "Talent Geromball adu pengetahuan bola lewat kuis. Beberapa episode mengundang tamu dari channel lain sebagai lawan.",
        top: { title: "Tebak Pemain Bola Level IMPOSSIBLE", url: "https://www.youtube.com/watch?v=0SJwFjvtN0c", views: 99_529, date: "19 Agu 2026", cover: "https://i.ytimg.com/vi/0SJwFjvtN0c/mqdefault.jpg" },
      },
    ],
  },
  reelsPrice: REELS,
  highlightValue: HIGHLIGHT,
  // 2027 calendar. Jan–May follows the 2026/27 Premier League fixture list (twentyclubs.com/fixtures, read 16 Dec 2026):
  // MW19 1–3 Jan, MW20 midweek 5–7 Jan, MW21 16–18 Jan, MW22 23–25 Jan, MW23 30 Jan–1 Feb, MW24 6 Feb, MW25 midweek 10 Feb,
  // MW26 20 Feb, MW27 27 Feb, MW28 midweek 3 Mar, MW29 13 Mar, MW30 20 Mar, MW31 10 Apr ... MW38 30 May. Weekends without a PL
  // round (9–10 Jan FA Cup R3, 13–14 Feb, 6–7 Mar, 3–4 Apr) still have La Liga, Serie A and Bundesliga, so they keep a Monday review.
  // FIFA men's windows 2027 (shaded from the day after the Monday review that closes the weekend before): 22–30 Mar, 7–15 Jun, 20 Sep–5 Oct, 8–16 Nov. Aug–Dec reviews are not listed: the 2027/28 fixtures come out
  // in June 2027, so their review dates are TBA (user, 16 Dec 2026). 21 reviews Jan–May = 20 + 1 bonus; the year = 36 + 2 bonus.
  // Menjadi Manajer and Piramida Sepakbola: 1 episode a month, no fixed day (user, 17 Dec 2026: 2026 uploads had no steady day).
  schedule: {
    note: "Pojok Debat Review tayang setiap Senin setelah akhir pekan pertandingan dan libur saat jeda internasional. Menjadi Manajer dan Piramida Sepakbola tayang 1 episode per bulan, tanggalnya fleksibel.",
    footnote: "Januari sampai Mei mengikuti jadwal Premier League 2026/27 yang sudah keluar. Tanggal Pojok Debat Review musim 2027/28 (Agustus sampai Desember) masih TBA karena jadwal liganya baru keluar Juni 2027.",
    year: 2027,
    halfUntil: 5,
    tbaFrom: 8,
    review: [
      "2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25",
      "2027-02-01", "2027-02-08", "2027-02-15", "2027-02-22",
      "2027-03-01", "2027-03-08", "2027-03-15", "2027-03-22",
      "2027-04-05", "2027-04-12", "2027-04-19", "2027-04-26",
      "2027-05-03", "2027-05-10", "2027-05-17", "2027-05-24", "2027-05-31",
    ],
    mm: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    piramida: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    breaks: [
      { from: "2027-03-23", to: "2027-03-30", label: "Jeda internasional" },
      { from: "2027-06-01", to: "2027-07-31", label: "Liga libur" },
      { from: "2027-09-21", to: "2027-10-05", label: "Jeda internasional" },
      { from: "2027-11-09", to: "2027-11-16", label: "Jeda internasional" },
    ],
  },
  packages: [
    {
      name: "Setengah Musim",
      period: "Januari–Mei 2027",
      qty: { review: 20, mm: 5, piramida: 5 },
      bonusReview: 1,
      normal: normalOf({ review: 20, mm: 5, piramida: 5 }, 1),
      price: 1_150_000_000,
    },
    {
      name: "1 Tahun",
      period: "Januari–Desember 2027",
      qty: { review: 36, mm: 12, piramida: 12 },
      bonusReview: 2,
      normal: normalOf({ review: 36, mm: 12, piramida: 12 }, 2),
      price: 2_100_000_000,
      recommended: true,
    },
  ],
  addons: [
    {
      name: "Pojok Debat",
      price: "Rp35 jt per episode",
      detail: "Episode Pojok Debat tambahan di luar jumlah episode paket, dengan jaminan 50 rb views per episode.",
    },
    {
      name: "Live Reaction",
      price: "Rp50 jt per pertandingan",
      detail: "Talent Geromball menonton dan bereaksi secara live di YouTube Geromball saat pertandingan besar pilihan Djarum Super.",
    },
    {
      name: "Geromball Rewards",
      price: "Mulai Rp5 jt per campaign",
      detail: "Seluruh budget dari Djarum Super dibagikan ke clipper yang mengunggah potongan konten Djarum Super.",
    },
  ],
  calculator: {
    addons: [
      { id: "pd", name: "Pojok Debat", unitPrice: PD, unit: "episode" },
      { id: "lr", name: "Live Reaction", unitPrice: 50_000_000, unit: "pertandingan" },
    ],
    rewards: { name: "Geromball Rewards", minBudget: 5_000_000, step: 5_000_000, ratePer1k: 2_500 },
  },
  // Geromball Rewards = the Clip Rewards portal (geromball.com/clip, src/app/(clip)). Steps follow the portal code:
  // campaign per YouTube video, bio-code account verification, one submission per video id, views locked
  // after lock_days (default 14), paid per 1K views from the budget. The rates, minimum and cap are the
  // portal's trial-campaign values (DB, 15 Dec 2026: "Budget dan tarif masih angka contoh"); no clips submitted yet.
  rewards: {
    lead: "Geromball Rewards adalah portal clipper Geromball di geromball.com/clip. Clipper dibayar per 1.000 views dari klip yang mereka unggah, jadi semakin besar budget-nya, semakin banyak views yang Djarum Super dapat.",
    // Budget → views at Rp2.500 per 1.000 views (user, 17 Dec 2026: Rp10.000 too expensive, Rp5.000 is the ceiling). Pak Ole (17 Dec 2026): show clipping big, lead with total views.
    scale: {
      title: "Budget dan Perkiraan Views",
      rate: 2_500,
      // each tier is split into Rp5 jt campaigns (one source video each); a clip earns at most Rp250.000
      campaignBudget: 5_000_000,
      maxPerClip: 250_000,
      budgets: [25_000_000, 50_000_000, 125_000_000, 250_000_000],
      note: "Perkiraan memakai tarif Rp2.500 per 1.000 views. Satu campaign dibuat dari satu video Djarum Super. Di Fase 2, clipping organik dari komunitas sudah menghasilkan 9,26 jt views tanpa budget clipper, dan angka itu di luar perkiraan di atas.",
    },
    steps: [
      { name: "Geromball Membuat Campaign", detail: "Satu campaign dibuat dari satu video YouTube Djarum Super, lengkap dengan brief, aturan klip, budget, dan tarif per 1.000 views." },
      { name: "Clipper Mendaftar", detail: "Clipper mendaftar di portal dan memverifikasi akun TikTok atau Instagram-nya dengan menaruh kode dari Geromball di bio." },
      { name: "Clipper Mengirim Klip", detail: "Clipper memotong video, mengunggah klip di akun yang sudah terverifikasi, lalu mengirim link-nya. Satu klip hanya bisa dikirim sekali." },
      { name: "Geromball Membayar", detail: "Tim Geromball mereview setiap klip. Views dihitung sampai 14 hari setelah klip diunggah, lalu clipper dibayar dari budget campaign." },
    ],
    // Screenshots of the real portal components (src/app/(clip)) rendered with example Djarum data, 15 Dec 2026.
    screens: [
      { src: "/sponsorship/djarum-super-2027/rewards-home.webp", label: "Halaman Utama Clipper", detail: "Clipper melihat campaign Djarum Super yang sedang berjalan, tarif per 1.000 views, sisa budget, dan penghasilannya sendiri." },
      { src: "/sponsorship/djarum-super-2027/rewards-campaign.webp", label: "Halaman Satu Campaign", detail: "Clipper membaca brief dan aturan Djarum Super, melihat video sumbernya, lalu mengirim link klip dari halaman ini." },
    ],
    screensNote: "Kedua gambar adalah tampilan portal Geromball Rewards yang diisi data contoh, termasuk angka penghasilan, budget terpakai, dan jumlah clipper.",
    example: {
      title: "Contoh Satu Campaign Djarum Super",
      rows: [
        { label: "Video sumber", value: "1 episode Pojok Debat Review" },
        { label: "Budget dari Djarum Super", value: "Rp5 jt" },
        { label: "Tarif TikTok dan Instagram", value: "Rp2.500 per 1.000 views" },
        { label: "Bayaran per klip", value: "Minimal Rp10.000, maksimal Rp250.000" },
      ],
      result: "Dengan budget Rp5 jt dan tarif Rp2.500 per 1.000 views, budget habis setelah klip para clipper mencapai 2 jt views. Karena satu klip dibayar paling banyak Rp250.000, budget itu terbagi ke paling sedikit 20 klip.",
      note: "Tarif final kami sepakati bersama Djarum Super sebelum campaign dimulai.",
    },
  },
  references: [
    { title: "Rombak Skuad Liverpool 26/27", format: "Menjadi Manajer", url: "https://www.youtube.com/watch?v=sdYH__Ltoi8", views: 216_749, date: "8 Okt 2026", cover: "https://i.ytimg.com/vi/sdYH__Ltoi8/mqdefault.jpg" },
    { title: "Rombak Skuad COMO 26/27", format: "Menjadi Manajer", url: "https://www.youtube.com/watch?v=YjlMz-UuGlE", views: 179_898, date: "4 Nov 2026", cover: "https://i.ytimg.com/vi/YjlMz-UuGlE/mqdefault.jpg" },
    { title: "Bangun Team Legendaris AC Milan", format: "Piramida Sepakbola", url: "https://www.youtube.com/watch?v=8qxf1rh_CqI", views: 137_824, date: "21 Okt 2026", cover: "https://i.ytimg.com/vi/8qxf1rh_CqI/mqdefault.jpg" },
    { title: "Bangun Team Legendaris UCL 2010an", format: "Piramida Sepakbola", url: "https://www.youtube.com/watch?v=2CIs_DHnoNg", views: 141_927, date: "1 Des 2026", cover: "https://i.ytimg.com/vi/2CIs_DHnoNg/mqdefault.jpg" },
    { title: "Madrid Kalah, Mourinho Makin Marah! Lanjut Debat Soal EPL", format: "Pojok Debat Review", url: "https://www.youtube.com/watch?v=dRuQ_sOIT-E", views: 108_637, date: "22 Sep 2026", cover: "https://i.ytimg.com/vi/dRuQ_sOIT-E/mqdefault.jpg" },
    { title: "Bahas Panasnya EL-CLASICO! Carrick Jadi Dipecat MU?", format: "Pojok Debat Review", url: "https://www.youtube.com/watch?v=-P5nvkcZXWM", views: 119_150, date: "26 Okt 2026", cover: "https://i.ytimg.com/vi/-P5nvkcZXWM/mqdefault.jpg" },
  ],
  tbc: ["tanggal tayang Agustus sampai Desember 2027", "klub untuk Menjadi Manajer dan Piramida Sepakbola", "brief reels creative", "pilihan pertandingan untuk add-on"],
  terms: [
    "Jaminan views dihitung 30 hari setelah setiap episode tayang.",
    "Kalau sebuah episode belum mencapai jaminan views-nya, Geromball memberikan konten kompensasi untuk menutup kekurangan views tersebut.",
    "Semua harga adalah harga nett yang diterima Geromball.",
  ],
  contacts: [{ name: "Alfano Fadil", role: "Senior Business Development", email: "alfanofadil@geromball.com" }],
};
