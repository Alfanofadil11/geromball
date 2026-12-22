// Public rate card 2027, shared with any brand by link. List prices only: never show client package prices here.
// Sources:
// - Long form, Live Reaction, Rewards: Djarum 2027 proposal unit prices (src/lib/sponsorships/djarum-2027.ts, 17 Dec 2026).
//   They replace the Growth / Momentum / Full Stack tiers and the Rp45 jt Live Reaction in the October 2026 PDF.
// - Nobar: src/lib/proposals/rexona.ts (Rp65 jt, always priced apart from Live Reaction).
// - Short form: "Geromball Official Rate Card - October 26.pdf".
// - Audience: TikTok 449 rb (Nov 2026), YouTube 252 rb and Instagram 102 rb (user, 22 Dec 2026) = 803 rb.
// - Examples: Rexona report (21 Dec 2026) and Djarum Fase 2 report (11 Dec 2026). Keep examples recent (user, 22 Dec 2026).
// - "about" is Geromball's own copy: do not rewrite. Short form carries no views guarantee (user, 22 Dec 2026).
// Guess The Footballer (offered to Djarum) and Sikat Balik (reserved for Rexona) are left out on purpose.
const jt = (n: number) => `Rp${n.toLocaleString("id-ID")} jt`;

export type PriceRow = { name: string; detail: string; price: string; unit: string; guarantee?: string };

export const ratecard = {
  codeSha256: "5598d3d262f607a8931a44a58b33ac3da69e3d2baf3b2f4f89d5a8e8014693e7", // sha256 of the access code, dashed form XXXX-XXXX-XXXX
  about: [
    "A creative football content company born from Indonesia’s banter and fandom culture.",
    "We’re not media pundits. We’re fans with cameras, ideas, and characters.",
    "We blend short-form chaos, long-form debates, and IRL community.",
  ],
  stats: [
    { value: "803 rb", label: "followers dan subscribers", note: "TikTok 449 rb, YouTube 252 rb, Instagram 102 rb" },
    { value: "83–90%", label: "audiens berusia 18–34 tahun", note: "Rentang dari data audiens tiap platform" },
    { value: "24 jt", label: "views dalam 60 hari", note: "Instagram dan TikTok, 2 Juli–30 Agustus 2026" },
    { value: "85,6 jt", label: "views klip dari clipper", note: "Juli–September 2026" },
  ],
  products: [
    {
      name: "Long Form YouTube",
      stat: "108 rb",
      statNote: ["Rata-rata views per episode", "Dari 14 episode bersama Djarum Super di 2026"],
      detail: "Talent Geromball berdebat soal pertandingan di Pojok Debat, menyusun ulang skuad klub di Menjadi Manajer, dan memilih pemain terbaik sebuah klub di Piramida Sepakbola. Brand masuk ke dalam obrolan dan set sepanjang episode.",
      media: [
        { src: "https://i.ytimg.com/vi/sdYH__Ltoi8/mqdefault.jpg", title: "Menjadi Manajer: Liverpool", note: "217 rb views", url: "https://www.youtube.com/watch?v=sdYH__Ltoi8" },
        { src: "https://i.ytimg.com/vi/2CIs_DHnoNg/mqdefault.jpg", title: "Piramida Sepakbola: UCL 2010-an", note: "142 rb views", url: "https://www.youtube.com/watch?v=2CIs_DHnoNg" },
      ],
    },
    {
      name: "Live Reaction",
      stat: "167 rb",
      statNote: ["Total views live Final Liga Champions 2026", "Penonton bersamaan tertinggi 7.537"],
      detail: "Sepuluh talent Geromball menonton pertandingan besar secara live di YouTube selama lebih dari tiga jam. Logo dan produk brand tampil selama siaran.",
      media: [
        { src: "https://i.ytimg.com/vi/_NKXlLkZjjE/mqdefault.jpg", title: "Barcelona vs Real Madrid, bersama Rexona", note: "95 rb views, Oktober 2026", url: "https://www.youtube.com/watch?v=_NKXlLkZjjE" },
        { src: "/proposal/rexona/live.webp", title: "PSG vs Arsenal, Final Liga Champions", note: "167 rb views, 2026", url: "" },
      ],
    },
    {
      name: "Short Form",
      stat: "1,95 jt",
      statNote: ["Total views satu konten di 3 platform", "Reels creative Rexona, November 2026"],
      detail: "Video branded dalam konten kreatif Geromball, dengan pilihan mirroring all platform.",
      media: [],
    },
    {
      name: "Geromball Rewards",
      stat: "24,55 jt",
      statNote: ["Views klip Rexona dari clipper di TikTok", "366 klip dari 41 akun, Oktober–Desember 2026"],
      detail: "Clipper memotong konten brand, mengunggahnya di akun mereka sendiri, dan dibayar sesuai views. Campaign dan sisa budget bisa dipantau di geromball.com/clip.",
      media: [],
    },
  ],
  shorts: [
    { brand: "Rexona", title: "Hampir sempurna pak Ole", views: "1,95 jt", note: "1,3 jt di TikTok · 30 Nov 2026", src: "/ratecard/rexona-pak-ole.webp", url: "https://www.tiktok.com/@geromball/video/7713919123842977031" },
    { brand: "Rexona", title: "Kalo kangen mending samperin aja Li", views: "1,6 jt", note: "1,11 jt di TikTok · 23 Nov 2026", src: "/ratecard/rexona-kalo-kangen.webp", url: "https://www.tiktok.com/@geromball/video/7711278869570948360" },
    { brand: "Djarum Super", title: "Terlalu mudah buat Ole & Nuggy", views: "955 rb", note: "690 rb di TikTok · 29 Sep 2026", src: "/ratecard/djarum-ole-nuggy.webp", url: "https://www.tiktok.com/@geromball/video/7690890114964147464" },
    { brand: "Djarum Super", title: "20% nebak soal, 80% bunyi aja dulu", views: "871 rb", note: "730 rb di TikTok · 21 Nov 2026", src: "/ratecard/djarum-nebak.webp", url: "https://www.tiktok.com/@geromball/video/7710616505091738887" },
  ],
  longs: [
    { brand: "Rexona", title: "1v6: 2 Fans Ronaldo vs 6 Fans Messi", views: "360 rb", note: "24 Nov 2026", src: "https://i.ytimg.com/vi/oEodSYNc3mg/mqdefault.jpg", url: "https://www.youtube.com/watch?v=oEodSYNc3mg" },
    { brand: "Djarum Super", title: "Menjadi Manajer: Liverpool", views: "217 rb", note: "8 Okt 2026", src: "https://i.ytimg.com/vi/sdYH__Ltoi8/mqdefault.jpg", url: "https://www.youtube.com/watch?v=sdYH__Ltoi8" },
    { brand: "Djarum Super", title: "Menjadi Manajer: Chelsea", views: "178 rb", note: "25 Nov 2026", src: "https://i.ytimg.com/vi/ZIQSqbeGPA8/mqdefault.jpg", url: "https://www.youtube.com/watch?v=ZIQSqbeGPA8" },
  ],
  brands: [
    "Djarum Super", "Rexona", "AQUA", "Mizone", "Indomie", "Nestlé", "Starbucks", "GoFood", "ShopeeFood", "Grab", "DANA", "Kredivo",
    "Bank BRI", "by.U", "AXIS", "Vidio", "Vision+", "TikTok", "LALIGA", "PSSI", "EA FC", "eFootball", "Garena", "Mills",
    "Erspo", "Kahf", "Gillette", "Garnier", "Lifebuoy", "Durex", "BenQ", "Spigen",
  ],
  prices: <{ title: string; note?: string; rows: PriceRow[] }[]>[
    {
      title: "Long Form YouTube",
      note: "Harga termasuk logo sepanjang episode, produk di set, adlib oleh host, squeeze frame, serta judul dan thumbnail dengan nama brand.",
      rows: [
        { name: "Menjadi Manajer", detail: "Talent menyusun ulang skuad satu klub sebagai manajernya", guarantee: "100 rb views", price: jt(50), unit: "per episode" },
        { name: "Piramida Sepakbola", detail: "Talent menyusun pemain terbaik satu klub dalam bentuk piramida", guarantee: "100 rb views", price: jt(45), unit: "per episode" },
        { name: "Pojok Debat", detail: "Talent membahas dan memperdebatkan pertandingan", guarantee: "75 rb views", price: jt(35), unit: "per episode" },
      ] as PriceRow[],
    },
    {
      title: "Live Reaction dan Nobar",
      note: "Harga Live Reaction termasuk promosi sebelum, saat, dan setelah pertandingan di media sosial Geromball.",
      rows: [
        { name: "Live Reaction", detail: "Siaran live di YouTube Geromball saat pertandingan besar", price: jt(50), unit: "per pertandingan" },
        { name: "Geromball Grounds", detail: "Nobar offline bersama talent dan komunitas di Tebet, Jakarta Selatan", price: jt(65), unit: "per pertandingan" },
      ] as PriceRow[],
    },
    {
      title: "Short Form",
      rows: [
        { name: "Mirroring All Platform", detail: "TikTok, IG Reels, dan YouTube Shorts", price: jt(25), unit: "per konten" },
        { name: "TikTok", detail: "Video branded dalam konten kreatif TikTok Geromball", price: jt(15), unit: "per post" },
        { name: "IG Reels", detail: "Video branded, maksimal 90 detik", price: jt(10), unit: "per post" },
        { name: "IG Feed", detail: "Materi dari brand atau dibuat Geromball", price: jt(8), unit: "per post" },
        { name: "IG Carousel", detail: "Materi dari brand atau dibuat Geromball", price: jt(7), unit: "per post" },
        { name: "YouTube Shorts", detail: "Video branded, maksimal 60 detik", price: jt(7), unit: "per post" },
        { name: "IG Story", detail: "Termasuk link ke halaman brand", price: jt(4), unit: "per post" },
      ] as PriceRow[],
    },
    {
      title: "Geromball Rewards",
      note: "Perkiraan views memakai tarif Rp4.000 per 1.000 views dan tidak termasuk jaminan views.",
      rows: [{ name: "Budget clipper", detail: "Perkiraan 6,25 jt views dari klip yang diunggah clipper", price: jt(25), unit: "paket budget" }] as PriceRow[],
    },
  ],
  terms: [
    "Semua harga adalah harga nett yang diterima Geromball.",
    "Jaminan views Pojok Debat dihitung 30 hari setelah episode tayang. Jaminan Menjadi Manajer dan Piramida Sepakbola dihitung sampai campaign selesai.",
    "Kalau sebuah episode long form belum mencapai jaminan views-nya, Geromball memberikan konten kompensasi untuk menutup kekurangannya.",
    "Jadwal tayang mengikuti slot yang tersedia saat brand mengonfirmasi kerja sama.",
  ],
  contact: { name: "Alfano Fadil", role: "Senior Business Development", email: "alfanofadil@geromball.com", phone: "+62 877-0002-3151", wa: "6287700023151" },
};
