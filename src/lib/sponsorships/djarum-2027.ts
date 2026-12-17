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
// Guess The Footballer (user, 17 Dec 2026): list Rp75 jt, never below Rp60 jt, 200 rb views guaranteed per video.
// Packages 3 and 4 add GTF at the Rp60 jt floor: Setengah Musim + 3 GTF, 1 Tahun + 6 GTF.
const GTF = 75_000_000;
const JERSEY = 120_000;
const GTF_FLOOR = 60_000_000;
// Jerseys are bought outright at cost price: counted in both the normal value and the price, never discounted.
const normalOf = (q: { review: number; mm: number; piramida: number; gtf?: number }, bonusReview: number, jerseys = 0) =>
  jerseys * JERSEY +
  q.review * PD + q.mm * MM + q.piramida * PIRAMIDA + (q.gtf ?? 0) * GTF + bonusReview * PD + (q.review + q.mm + q.piramida + (q.gtf ?? 0)) * (REELS + HIGHLIGHT);

type Qty = { review: number; mm: number; piramida: number; gtf: number };
const pkg = (name: string, period: string, qty: Qty, bonusReview: number, jerseys: number, unit: Qty) => ({
  name,
  period,
  qty,
  bonusReview,
  jerseys,
  unit,
  // bonus Pojok Debat valued at this package's own PD price, not the Rp35 jt list price
  normal: normalOf(qty, 0, jerseys) + bonusReview * unit.review,
  price: qty.review * unit.review + qty.mm * unit.mm + qty.piramida * unit.piramida + qty.gtf * unit.gtf + jerseys * JERSEY,
});

const HALF: Qty = { review: 30_000_000, mm: 33_000_000, piramida: 33_000_000, gtf: 65_000_000 };
const YEAR: Qty = { review: 28_000_000, mm: 30_000_000, piramida: 30_000_000, gtf: 60_000_000 };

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
      { value: "14,79 jt", label: "total views semua konten", note: "Long form YouTube, short form, dan klip dari clipper di TikTok" },
      { value: "1,51 jt", label: "views long form", note: "14 episode, rata-rata 108 rb" },
      { value: "4,02 jt", label: "views short form", note: "15 reels di TikTok, IG Reels, dan YouTube Shorts" },
      { value: "9,26 jt", label: "views klip dari clipper di TikTok", note: "408 klip dari 17 akun" },
    ],
  },
  formats: [
    {
      name: "Pojok Debat Review",
      label: "Pojok Debat",
      price: PD,
      guarantee: 75_000, // raised from 50 rb (user, 17 Dec 2026)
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
  // Long form creative series (Hex Game, Imposter, Susun Line-Up, Football Quiz) were taken out on 17 Dec 2026: Dolly and
  // Pak Ole judged them filler, not an upsell. Guess The Footballer replaces them as the special IP (Dolly, 17 Dec 2026):
  // 2–3 episodes, priced at 2x the standard rate (Pojok Debat Rp35 jt), one Indonesian ex-pro among the contestants,
  // a guest star on the panel when possible. Format reference: Beta Squad, "GUESS THE FOOTBALLER Ft Trent Alexander-Arnold".
  // Jersey collaboration (user, 17 Dec 2026): in every package as a program, bought outright (beli putus) at
  // Rp120.000 per pcs, 100 pcs per design, restock with a new design. Setengah Musim 1 design, 1 Tahun 2 designs.
  jersey: {
    title: "Kolaborasi Jersey Super Soccer x Geromball",
    packageLine: "Jersey Super Soccer x Geromball",
    pricePerPcs: JERSEY,
    lead: "Setiap paket berisi jersey kolaborasi Super Soccer x Geromball yang dibeli putus oleh Djarum Super seharga Rp120.000 per pcs. Paket Setengah Musim berisi 1 desain (100 pcs), paket 1 Tahun berisi 2 desain (200 pcs).",
    points: [
      { name: "Desain dari Geromball", detail: "Tim Geromball membuat desain jersey dengan identitas Super Soccer dan Geromball. Djarum Super menyetujui desain final sebelum jersey diproduksi." },
      { name: "100 Pcs per Desain", detail: "Setiap desain hanya diproduksi 100 pcs. Kalau stok habis, restock dilakukan dengan desain yang berbeda, jadi setiap desain tetap terbatas." },
      { name: "Beli Putus", detail: "Djarum Super membeli jersey dari Geromball seharga Rp120.000 per pcs. Setelah itu seluruh jersey milik Djarum Super dan bisa dijual atau dibagikan sesuai kebutuhan campaign." },
    ],
    // Example from the user (17 Dec 2026): Super Soccer's earlier collab jersey with Vindes, sold through Superstore.
    reference: {
      src: "/sponsorship/djarum-super-2027/jersey-supersoccer-vindes.webp",
      label: "Contoh: Jersey Super Soccer x Vindes",
      detail: "Super Soccer pernah merilis jersey kolaborasi dengan Vindes sebagai merchandise eksklusif di Superstore. Jersey Super Soccer x Geromball dibuat dengan pola yang sama, dengan desain dari Geromball.",
    },
  },
  special: {
    title: "Program Spesial: Guess The Footballer",
    lead: "Program spesial untuk Djarum Super dengan produksi yang lebih besar dari program reguler dan jaminan 200 rb views per episode. Paket Setengah Musim + GTF berisi 3 episode, paket 1 Tahun + GTF berisi 6 episode.",
    points: [
      { name: "Enam Kontestan", detail: "Satu kontestan adalah mantan pemain sepak bola profesional Indonesia. Lima lainnya pemain mini soccer dan futsal yang berpura-pura menjadi pemain profesional." },
      { name: "Panel Penebak", detail: "Talent Geromball menebak siapa pemain profesionalnya lewat pertanyaan dan tantangan teknik bola." },
      { name: "Bintang Tamu", detail: "Mantan pemain bintang ikut di panel dan menguji kontestan dengan pertanyaan teknis yang hanya bisa dijawab pemain profesional." },
    ],
    reference: { title: "GUESS THE FOOTBALLER Ft Trent Alexander-Arnold", channel: "Beta Squad", url: "https://www.youtube.com/watch?v=Hl9iVr3ZXR8", views: 38_265_323, date: "3 Des 2022", cover: "https://i.ytimg.com/vi/Hl9iVr3ZXR8/mqdefault.jpg" },
    note: "Format ini terinspirasi dari video Beta Squad yang ditonton lebih dari 38 jt kali di YouTube. Nama kontestan dan bintang tamu kami sepakati bersama Djarum Super.",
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
  // Per-unit package prices (user, 17 Dec 2026). Djarum judges Fase 2 (Rp400 jt, 1,51 jt long form views) at
  // Rp200–300 per view and compares per unit, so packages are built bottom-up. 1 Tahun: Pojok Debat Rp28 jt,
  // Menjadi Manajer and Piramida Rp30 jt, GTF Rp60 jt. Setengah Musim one step higher. Offered with and without GTF.
  // Each period is offered with and without GTF at the same unit prices (user, 17 Dec 2026), laid out in pairs.
  packages: [
    pkg("Setengah Musim", "Januari–Mei 2027", { review: 20, mm: 5, piramida: 5, gtf: 0 }, 1, 100, HALF),
    pkg("Setengah Musim + GTF", "Januari–Mei 2027", { review: 20, mm: 5, piramida: 5, gtf: 3 }, 1, 100, HALF),
    pkg("1 Tahun", "Januari–Desember 2027", { review: 36, mm: 12, piramida: 12, gtf: 0 }, 2, 200, YEAR),
    pkg("1 Tahun + GTF", "Januari–Desember 2027", { review: 36, mm: 12, piramida: 12, gtf: 6 }, 2, 200, YEAR),
  ],
  gtfFormat: { name: "Guess The Footballer", price: GTF, guarantee: 200_000 },
  addons: [
    {
      name: "Guess The Footballer",
      price: "Rp75 jt per episode",
      detail: "Episode Guess The Footballer di luar paket, dengan mantan pemain profesional Indonesia sebagai kontestan dan jaminan 200 rb views per episode.",
    },
    {
      name: "Pojok Debat",
      price: "Rp35 jt per episode",
      detail: "Episode Pojok Debat tambahan di luar jumlah episode paket, dengan jaminan 75 rb views per episode.",
    },
    {
      name: "Live Reaction",
      price: "Rp50 jt per pertandingan",
      detail: "Talent Geromball menonton dan bereaksi secara live di YouTube Geromball saat pertandingan besar pilihan Djarum Super.",
    },
    {
      name: "Geromball Rewards",
      price: "Rp25 jt, perkiraan 6,25 jt views",
      detail: "Seluruh budget dari Djarum Super dibagikan ke clipper yang mengunggah potongan konten Djarum Super.",
    },
  ],
  calculator: {
    addons: [
      // GTF (user, 17 Dec 2026): open at Rp75 jt, discount never below Rp60 jt, 200 rb views guaranteed per video
      { id: "gtf", name: "Guess The Footballer", unitPrice: GTF, minUnit: GTF_FLOOR, packageUnit: "gtf", unit: "episode" },
      { id: "pd", name: "Pojok Debat", unitPrice: PD, packageUnit: "review", unit: "episode" },
      { id: "lr", name: "Live Reaction", unitPrice: 50_000_000, unit: "pertandingan" },
    ],
    rewards: { name: "Geromball Rewards", minBudget: 5_000_000, step: 5_000_000, ratePer1k: 4_000 },
  },
  // Geromball Rewards = the Clip Rewards portal (geromball.com/clip, src/app/(clip)). Steps follow the portal code:
  // campaign per YouTube video, bio-code account verification, one submission per video id, views locked
  // after lock_days (default 14), paid per 1K views from the budget. The rates, minimum and cap are the
  // portal's trial-campaign values (DB, 15 Dec 2026: "Budget dan tarif masih angka contoh"); no clips submitted yet.
  // Rewards section copy: Abdullah's brief "Geromball Rewards Brief Revisi" (17 Dec 2026), adjusted to the anti-slop guide (user, 17 Dec 2026).
  // Rate Rp4.000 per 1.000 views on Dolly's advice (17 Dec 2026): promise at Rp4.000, deliver at about Rp2.500.
  rewards: {
    pill: "Add-On Baru",
    title: "Memperkenalkan Geromball Rewards",
    subtitle: "Komunitas Geromball menyebarkan konten Djarum Super lewat akun mereka sendiri.",
    intro: "Geromball Rewards adalah portal clipping milik Geromball di geromball.com/clip. Lewat portal ini, penonton Geromball bisa ikut memotong konten Djarum Super, mengunggahnya di akun mereka sendiri, dan mendapat bayaran sesuai views yang mereka hasilkan.",
    proof: {
      opener: "Di Fase 2, 10 clipper menghasilkan dua angka berikut untuk Djarum Super.",
      stats: [
        { value: "9,26 jt", label: "views dari klip" },
        { value: "63%", label: "dari total views campaign Djarum Super" },
      ],
      closer: "Di 2027, portal Geromball Rewards dibuka untuk seluruh komunitas Geromball, jadi jumlah clipper tidak lagi terbatas pada 10 orang.",
    },
    stepsTitle: "Cara Kerjanya",
    steps: [
      { name: "Geromball Membuat Campaign", detail: "Geromball membuat satu campaign dari satu video Djarum Super, lengkap dengan aturan klip, hashtag wajib, budget, dan tarif." },
      { name: "Clipper Memverifikasi Akun", detail: "Clipper memasang kode unik dari Geromball di bio TikTok atau Instagram." },
      { name: "Clipper Mengunggah Klip", detail: "Clipper mengirim link klip lewat portal. Satu link hanya bisa dikirim sekali." },
      { name: "Clipper Dibayar sesuai Views", detail: "Views dihitung sampai 14 hari setelah klip diunggah, dicek tim Geromball, lalu clipper dibayar." },
    ],
    // Screenshots of the real portal components (src/app/(clip)) rendered with example Djarum data at Rp4.000, 17 Dec 2026.
    screens: [
      { src: "/sponsorship/djarum-super-2027/rewards-home.webp", label: "Halaman Utama" },
      { src: "/sponsorship/djarum-super-2027/rewards-campaign.webp", label: "Halaman Campaign" },
    ],
    screensCaption: "Sisa budget dan pembayaran ke clipper bisa dipantau kapan saja.",
    callout: {
      before: "Setiap episode Djarum Super ditutup dengan ajakan: ",
      cta: "“Mau dapat penghasilan dari nge\u2011clip? Cek geromball.com/clip.”",
      after: " Setiap penonton baru bisa menjadi clipper baru, jadi jangkauan Djarum Super ikut tumbuh bersama komunitas Geromball.",
    },
    scale: {
      rate: 4_000,
      // each tier is split into Rp5 jt campaigns (one source video each); a clip earns at most Rp250.000
      campaignBudget: 5_000_000,
      maxPerClip: 250_000,
      budgets: [25_000_000, 50_000_000, 125_000_000, 250_000_000],
      highlight: "Dengan Rp250 jt, sekitar 14% dari harga Paket 1 Tahun, Djarum Super bisa mendapat perkiraan 62,5 jt views.",
      note: "Angka views di atas adalah perkiraan dengan tarif Rp4.000 per 1.000 views dan tidak termasuk jaminan views. Satu campaign dibuat dari satu video Djarum Super. Clipping organik dari clipper internal Geromball di luar angka ini.",
    },
    example: {
      title: "Lihat Contoh Hitungan Satu Campaign",
      rows: [
        { label: "Video sumber", value: "1 episode Pojok Debat Review" },
        { label: "Budget dari Djarum Super", value: "Rp5 jt" },
        { label: "Tarif TikTok dan Instagram", value: "Rp4.000 per 1.000 views" },
        { label: "Bayaran per klip", value: "minimal Rp10.000, maksimal Rp250.000" },
      ],
      result: "Dengan budget Rp5 jt, budget habis setelah klip mencapai 1,25 jt views dan terbagi ke paling sedikit 20 klip.",
      note: "Tarif final disepakati bersama Djarum Super sebelum campaign dimulai.",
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
  tbc: ["tanggal tayang Agustus sampai Desember 2027", "klub untuk Menjadi Manajer dan Piramida Sepakbola", "brief reels creative", "pilihan pertandingan untuk add-on", "desain jersey"],
  terms: [
    // Flagship evergreen content counts until the campaign ends (user, 17 Dec 2026).
    "Jaminan views Pojok Debat dihitung 30 hari setelah episode tayang.",
    "Menjadi Manajer, Piramida Sepakbola, dan Guess The Footballer adalah konten flagship yang tetap ditonton lama setelah tayang, jadi views-nya dihitung sampai campaign selesai.",
    "Kalau sebuah episode belum mencapai jaminan views-nya, Geromball memberikan konten kompensasi untuk menutup kekurangan views tersebut.",
    "Semua harga adalah harga nett yang diterima Geromball.",
  ],
  contacts: [{ name: "Alfano Fadil", role: "Senior Business Development", email: "alfanofadil@geromball.com" }],
};
