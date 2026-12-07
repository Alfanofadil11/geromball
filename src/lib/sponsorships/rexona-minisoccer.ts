import type { Sponsorship } from "./types";

// Rexona asked (Tazkia, 1 Dec 2026) for a football community to sponsor and wants to see packages.
// Item, SOW, prices and packages follow the WA version agreed with Fadil on 3 Dec 2026:
// Match Minisoccer Live YouTube Rp 100 jt per match, 3 Creative Video (short, mirrored to all platforms) included per match (7 Dec 2026).
// TikTok and IG views from treg (scrapecreators), 3 Dec 2026.
// Photos: Cabelshoot session of the Geromball community, Feb 2026.
const P = "/sponsorship/rexona-minisoccer";

export const rexonaMinisoccer: Sponsorship = {
  slug: "rexona-minisoccer",
  client: "Rexona",
  agency: "Geromball",
  codeSha256: "8958fba33908c922ff8366eb480887c9336eaff565e5b38de3dfcb7de2df7346",
  clientColor: { fill: "#00848b", onDark: "#19b3b9" },
  clientLogo: "/report/rexona/rexona-men.svg",
  title: "Proposal Sponsorship Geromball Mini Soccer x Rexona Men",
  dated: "Desember 2026",
  lede: "Geromboys, komunitas mini soccer Geromball, main dengan branding Rexona Men. Setiap match disiarkan live di YouTube Geromball, lalu dipotong jadi konten short form.",
  promises: [
    { value: "30+", label: "Geromboys hadir per match", kind: "Jaminan", note: "Bukti: data check-in dan foto bersama" },
    { value: "30", label: "produk Rexona dibagikan per match", kind: "Jaminan", note: "Bukti: rekap sampling di booth" },
    { value: "100", label: "produk terjual per live", kind: "Target", note: "Dihitung dari link dan kode voucher Rexona" },
    { value: "8", label: "konten digital per match", kind: "Jaminan", note: "3 Creative Video, 1 Aftermovie, 1 carousel, 3 IG Story" },
  ],
  makeGood: "Kalau satu match kurang dari 30 Geromboys atau 30 sampling, Geromball menambah match atau konten tanpa biaya. Laporan dikirim setiap Senin.",
  extend: "Khusus paket Trial 1 bulan ke atas, match bisa melawan komunitas partner Geromball, tanpa biaya tambahan. Komunitas partner juga memakai atribut Rexona.",
  match: {
    name: "Match Minisoccer Live YouTube",
    price: 100_000_000,
    unit: "match",
    blocks: [
      {
        title: "Offline di lapangan",
        items: [
          { qty: "1x", text: "Match mini soccer Geromboys", where: "±2 jam, min. 30 Geromboys" },
          { qty: "1x", text: "Booth check-in dan sampling Rexona", where: "Min. 30 produk dibagikan" },
          { qty: "1x", text: "Rexona Challenge dan Man of the Match" },
          { qty: "3", text: "Titik branding", where: "Jersey Rexona, banner pinggir lapangan, backdrop foto" },
        ],
      },
      {
        title: "Live YouTube",
        items: [
          { qty: "1x", text: "YouTube Live match", where: "Channel Geromball, ±2 jam" },
          { qty: "1x", text: "Live komentator dengan CTA Rexona" },
          { qty: "3", text: "Overlay Rexona di layar", where: "Squeeze frame, lower third, scoreboard" },
          { qty: "1x", text: "Link produk dan kode voucher", where: "Di layar dan deskripsi video" },
          { qty: "1x", text: "Program hadiah bagi top spender", where: "Untuk konversi sales Rexona Men lewat link affiliate di YouTube Live reaction. Hadiah diberikan oleh tim Geromball. Ada jaminan minimum sales yang akan didiskusikan lebih lanjut dengan tim Rexona.", highlight: true },
        ],
      },
      {
        title: "Konten digital",
        items: [
          { qty: "3x", text: "Creative Video", where: "Short video, mirroring di semua platform: IG Reels, TikTok, YouTube Shorts" },
          { qty: "1x", text: "Aftermovie", where: "Mirroring di semua platform: IG Reels, TikTok, YouTube Shorts" },
          { qty: "1x", text: "Carousel collab dengan Rexona", where: "Instagram" },
          { qty: "3x", text: "IG Story Geromball", where: "Sebelum, saat live, dan sesudah match" },
        ],
      },
    ],
  },
  creative: {
    name: "Creative Video",
    lead: "Setiap match menghasilkan tiga Creative Video: challenge di lapangan mini soccer dengan Rexona di dalam konsepnya. Konsepnya tidak terbatas pada contoh di bawah. Setiap bulan bisa ganti challenge baru, menyesuaikan tren dan brief Rexona.",
    ideas: [
      { name: "Crossbar Challenge", detail: "Geromboys bergiliran menembak ke mistar. Yang paling sering kena menang hadiah dari Rexona. Format ini sudah tayang di TikTok Geromball." },
      { name: "Dizzy Penalty Challenge", detail: "Putar badan beberapa kali, lalu ambil penalti. Yang paling banyak gol menang hadiah dari Rexona. Format ini juga sudah tayang di TikTok Geromball." },
      { name: "Tes skill terbaik", detail: "One touch, juggling, dan akurasi tendangan. Skor tertinggi jadi Rexona Man of Skill." },
    ],
  },
  // Format follows the TNT 2000 finale day rundown the user shared (3 Dec 2026); times are an example.
  rundown: {
    note: "Contoh rundown satu match. Jam menyesuaikan jadwal lapangan yang disepakati.",
    rows: [
      { start: "14:00", end: "", dur: "", activity: "Crew standby", pic: "Tim Geromball" },
      { start: "14:00", end: "15:30", dur: "1:30", activity: "Persiapan", detail: "Banner dan backdrop Rexona, booth sampling, kamera dan overlay live", pic: "Tim Geromball" },
      { start: "15:30", end: "16:00", dur: "0:30", activity: "Final check", detail: "Tes streaming, audio komentator, overlay Rexona", pic: "Tim live" },
      { start: "16:00", end: "16:30", dur: "0:30", activity: "Check-in Geromboys di booth Rexona", detail: "Sampling produk, foto di backdrop, IG Story sebelum match", pic: "Tim Geromball dan Rexona" },
      { start: "16:30", end: "16:40", dur: "0:10", activity: "Opening YouTube Live", detail: "Presented by Rexona Men, link affiliate dan kode voucher, IG Story ajakan nonton live", pic: "Host dan komentator", live: true },
      { start: "16:40", end: "17:10", dur: "0:30", activity: "Match babak 1", detail: "Komentator live dengan CTA Rexona", pic: "Komentator", live: true },
      { start: "17:10", end: "17:25", dur: "0:15", activity: "Rexona Challenge", detail: "Take Creative Video, ikut ditayangkan di live", pic: "Tim konten", live: true },
      { start: "17:25", end: "17:55", dur: "0:30", activity: "Match babak 2", detail: "Komentator live dengan CTA Rexona", pic: "Komentator", live: true },
      { start: "17:55", end: "18:10", dur: "0:15", activity: "Break Maghrib", detail: "Live tetap jalan: recap match dan program top spender", pic: "Host", live: true },
      { start: "18:10", end: "18:25", dur: "0:15", activity: "Man of the Match dan closing live", detail: "Penyerahan trofi Rexona, CTA terakhir link affiliate", pic: "Host dan komentator", live: true },
      { start: "18:25", end: "18:40", dur: "0:15", activity: "Foto bersama dan take aftermovie", detail: "Backdrop Rexona, IG Story sesudah match", pic: "Tim konten" },
      { start: "18:40", end: "19:10", dur: "0:30", activity: "Loading out", pic: "Tim Geromball" },
    ],
  },
  // AI illustrations (Nano Banana Pro) on Geromball's own mini soccer photos, overlays 6-8 drawn by us, 3 Dec 2026.
  placements: [
    {
      title: "Offline di lapangan",
      items: [
        { src: `${P}/placement-backdrop-banner-jersey.webp`, label: "Jersey, backdrop, dan banner", detail: "Semua Geromboys pakai jersey tosca Rexona Men. Backdrop foto dan banner Rexona di sepanjang pagar lapangan." },
        { src: `${P}/placement-jersey-banner-pagar.webp`, label: "Jersey dan banner pagar", detail: "Logo Rexona Men ikut di setiap tendangan yang direkam." },
        { src: `${P}/placement-booth-sampling.webp`, label: "Booth check-in dan sampling", detail: "Meja sampling produk dan roll-up banner di pinggir lapangan." },
        { src: `${P}/placement-man-of-the-match.webp`, label: "Man of the Match", detail: "Trofi Rexona Man of the Match di akhir setiap match." },
      ],
    },
    {
      title: "Live YouTube",
      items: [
        { src: `${P}/placement-youtube-live.webp`, label: "Squeeze frame, scoreboard, lower third", detail: "Scoreboard Rexona, panel promo dengan kode voucher dan link produk, program hadiah bagi top spender, dan lower third selama live." },
      ],
    },
    {
      title: "Konten digital",
      items: [
        { src: `${P}/placement-creative-video.webp`, label: "Creative Video", detail: "Challenge dengan judul, skor, dan tagline Rexona di dalam video.", tall: true },
        { src: `${P}/placement-aftermovie.webp`, label: "Aftermovie", detail: "Aftermovie match dengan branding Rexona Men, tayang di IG Reels, TikTok, dan YouTube Shorts.", tall: true },
      ],
    },
  ],
  references: [
    {
      title: "Live Fun Football bareng Legenda Timnas, presented by AQUA",
      platform: "YouTube Live · 3,5 jam",
      url: "https://www.youtube.com/watch?v=-raLfniyYYY",
      date: "7 Agu 2026",
      note: "Format yang sama dengan proposal ini: live reaction timnas, lalu fun football disiarkan live di YouTube Geromball dengan brand sebagai sponsor.",
      cover: `${P}/ref-live-fun-football.webp`,
      wide: true,
    },
    {
      title: "Crossbar Challenge Geromball",
      platform: "TikTok",
      url: "https://www.tiktok.com/@geromball/video/7446009085712960775",
      views: 3_080_489,
      date: "Des 2024",
      note: "Talent Geromball adu tembak ke mistar di lapangan mini soccer. Format ini yang dipakai untuk Creative Video Rexona.",
      cover: `${P}/ref-crossbar-challenge.webp`,
    },
    {
      title: "One Touch Challenge Geromball",
      platform: "TikTok",
      url: "https://www.tiktok.com/@geromball/video/7443782542123142418",
      views: 297_220,
      date: "Des 2024",
      note: "Tes skill satu sentuhan di lapangan mini soccer.",
      cover: `${P}/ref-one-touch-challenge.webp`,
    },
    {
      title: "Dizzy Penalty Challenge Geromball",
      platform: "TikTok",
      url: "https://www.tiktok.com/@geromball/video/7436352373875821831",
      views: 116_281,
      date: "Nov 2024",
      note: "Putar badan dulu, lalu ambil penalti di lapangan mini soccer.",
      cover: `${P}/ref-dizzy-penalty.webp`,
    },
    {
      title: "Main di lapangan Revo Mini Soccer",
      platform: "TikTok",
      url: "https://www.tiktok.com/@geromball/video/7289061182114204933",
      views: 126_813,
      date: "Okt 2023",
      note: "Konten mini soccer Geromball langsung dari lapangan.",
      cover: `${P}/ref-revo-minisoccer.webp`,
    },
    {
      title: "Fun match bareng legenda Indonesia",
      platform: "Instagram Reels",
      url: "https://www.instagram.com/reel/Db7eSRHzLLU/",
      views: 17_133,
      date: "Agu 2026",
      note: "Fun match dengan integrasi brand minuman di dalam konten.",
      cover: `${P}/ref-fun-match-legenda.webp`,
    },
  ],
  photos: [
    { src: `${P}/tendangan-mural.webp`, label: "Tendangan di lapangan" },
    { src: `${P}/volley.webp`, label: "Volley di sesi malam" },
    { src: `${P}/kiper.webp`, label: "Kiper bersiap" },
  ],
  singleName: "1 Match Minisoccer Offline-Online Activity Sponsored by Rexona",
  packageSow: [
    { per: 1, text: "Match mini soccer Geromboys (min. 30 Geromboys per match)", times: true },
    { per: 30, text: "produk Rexona dibagikan di booth sampling" },
    { per: 1, text: "YouTube Live match di channel Geromball", times: true },
    { per: 1, text: "Program hadiah bagi top spender, untuk konversi sales Rexona Men (hadiah dari tim Geromball, dengan jaminan minimum sales yang didiskusikan bersama tim Rexona)", times: true, highlight: true },
    { per: 3, text: "Creative Video (short video, mirroring di IG Reels, TikTok, YouTube Shorts)", times: true },
    { per: 1, text: "Aftermovie (mirroring di IG Reels, TikTok, YouTube Shorts)", times: true },
    { per: 1, text: "Carousel collab dengan Rexona (Instagram)", times: true },
    { per: 3, text: "IG Story Geromball", times: true },
  ],
  packages: [
    { name: "Trial 1 bulan", matches: 4, schedule: "dalam 1 bulan", normal: 400_000_000, price: 375_000_000 },
    { name: "3 bulan", matches: 6, schedule: "selama 3 bulan, 2 match per bulan", normal: 600_000_000, price: 550_000_000 },
    { name: "6 bulan", matches: 12, schedule: "selama 6 bulan, 2 match per bulan", normal: 1_200_000_000, price: 1_080_000_000 },
    { name: "Setahun", matches: 24, schedule: "selama 12 bulan, 2 match per bulan", normal: 2_400_000_000, price: 2_100_000_000, recommended: true },
  ],
  tbc: ["Jaminan minimum sales", "Jadwal dan lapangan mini soccer", "Jenis produk untuk sampling", "Platform link dan kode voucher", "Penempatan detail branding"],
  contacts: [{ name: "Alfano Fadil", role: "Senior Business Development", email: "alfanofadil@geromball.com" }],
};
