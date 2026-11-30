import { brandingPhoto, brandingSpots, caseStudy, contacts, venue } from "./shared";
import type { Deck } from "./types";

const match: Deck["match"] = { home: "Chelsea", away: "Liverpool", day: "Sabtu", date: "5 Desember 2026", kickoff: "19.30 WIB", eventStart: "17.00 WIB", gateOpen: "16.00 WIB" };

export const djarumNobar: Deck = {
  slug: "djarum-nobar",
  client: "Djarum Super",
  agency: "Geromball",
  // sha256("DJNB-GRMB-1205")
  codeSha256: "9bc8590b09041a90f337ab6748640fb9ff03d4fe67ca41352057227b16abdfea",
  // Djarum Super red, picked by eye; confirm with the brand guide.
  clientColor: { fill: "#b3121f", onDark: "#ff8a8a" },
  match,
  cover: { line: "Nobar Djarum Super di Geromball Grounds", banner: "/proposal/geromball-hero.webp" },
  // Walk-through video (25 Nov 2026) of the smoking area used for the nobar, from the parking area to the cafe door.
  venue: {
    ...venue,
    walkthrough: {
      title: "Area smoking nobar",
      lead: "Rute penonton dari parkiran sampai pintu masuk kafe. Semua area di rute ini boleh merokok.",
      video: { label: "Video area smoking nobar, dari parkiran sampai pintu masuk kafe", src: "/deck/grounds/area-smoking-walkthrough.webp", video: "/deck/grounds/area-smoking-walkthrough.mp4" },
      stops: ["Parkiran motor di depan venue", "Area duduk outdoor", "Pintu masuk Geromball Grounds", "Area dalam dengan TV", "Pintu masuk ke kafe"],
    },
  },
  // The 31 Oct soft opening was a Geromball x Djarum nobar.
  caseStudy: {
    ...caseStudy,
    lines: [
      "Soft opening Geromball Grounds pada Sabtu, 31 Oktober 2026 adalah nobar Chelsea vs Man United bersama Djarum Super.",
      caseStudy.lines[1],
    ],
  },
  // Times follow the 31 Oct event deck (same 19.30 kick off); crew call and final preparation are internal and left out.
  rundown: [
    { step: "Open gate", time: "16.00", detail: "Penonton masuk ke venue." },
    { step: "Fun Session #1", time: "17.00–18.00", detail: "MC membuka acara, ngobrol dengan penonton, lalu game Kahoot.", cta: true },
    { step: "ISOMA", time: "18.00–18.30", detail: "Istirahat, sholat Maghrib, makan." },
    { step: "Fun Session #2", time: "18.30–19.00", detail: "Game football.games Hexagon bersama penonton.", cta: true },
    { step: "Ngobrol pre-match", time: "19.00–19.25", detail: "Geromball ngobrol bola bersama penonton.", cta: true },
    { step: "Babak pertama", time: "19.30–20.15", detail: "Nobar dan live reaction." },
    { step: "Djarum Session", time: "20.15–20.30", detail: "Half time: bahas babak pertama dan sesi bebas dari Djarum Super.", cta: true },
    { step: "Babak kedua", time: "20.30–21.15", detail: "Nobar dan live reaction." },
    { step: "Bahas after-match", time: "21.15–21.45", detail: "Ngobrol setelah pertandingan sampai selesai." },
  ],
  brand: {
    title: "Djarum Super di venue dan di layar",
    lead: "Djarum Super hadir di empat segmen acara yang membawa CTA Djarum Super, dan nobar juga tayang sebagai Live Reaction di YouTube Geromball.",
    points: [
      { name: "Fun Session", detail: "Kahoot dan football.games Hexagon bersama penonton membawa CTA Djarum Super." },
      { name: "Ngobrol pre-match", detail: "Geromball ngobrol bola bersama penonton, berisi CTA Djarum Super." },
      { name: "Djarum Session", detail: "Half time: bahas babak pertama dan sesi bebas dari Djarum Super." },
      { name: "Live Reaction YouTube", detail: "Confirmed bisa berjalan bersamaan dengan nobar." },
      brandingSpots("Djarum Super"),
    ],
    photo: brandingPhoto,
  },
  live: {
    title: "Nobar dan Live Reaction YouTube",
    badge: "Confirmed",
    lead: "Nobar di Geromball Grounds bisa berjalan bersamaan dengan Live Reaction di YouTube Geromball.",
    // Photos from a live stream during a nobar (Arsenal vs Man City) at Geromball Grounds.
    photos: [
      { label: "Nobar dengan kamera live stream di depan penonton", src: "/deck/grounds/live-stream-1.webp" },
      { label: "Kamera live stream menghadap layar TV", src: "/deck/grounds/live-stream-2.webp" },
      { label: "Talent Geromball live reaction bersama penonton", src: "/deck/grounds/live-stream-3.webp" },
      { label: "Operator streaming di depan monitor switcher", src: "/deck/grounds/live-stream-4.webp" },
      { label: "Crew live stream ikut menonton bareng", src: "/deck/grounds/live-stream-5.webp" },
      { label: "Kamera tripod dan operator audio", src: "/deck/grounds/live-stream-6.webp" },
      { label: "Lampu studio dan layar TV untuk live stream", src: "/deck/grounds/live-stream-7.webp" },
      { label: "Meja talent saat live reaction", src: "/deck/grounds/live-stream-8.webp" },
    ],
    // Mockup: the real Arsenal vs Man City live reaction frame placed inside Djarum Super's own squeeze frame (taken from the Pojok Debat video).
    mockup: {
      title: "Tampilan Djarum Super di Live Reaction",
      lead: "Frame asli live reaction nobar Arsenal vs Man City di Geromball Grounds, dipasang di squeeze frame Djarum Super yang sama dengan Pojok Debat.",
      photo: { label: "Mockup live reaction nobar dengan squeeze frame Djarum Super", src: "/deck/grounds/live-react-djarum-mockup.webp" },
      points: [
        { name: "Squeeze frame Djarum Super", detail: "Aset frame yang sama dengan Pojok Debat, tampil sepanjang live." },
        { name: "Logo dan peringatan", detail: "Logo Djarum Super dan peringatan kesehatan 21+ di kolom kiri dan pojok kanan atas." },
        { name: "Tagline", detail: "FEEL THE SUPER MOMENT di band bawah." },
        { name: "Scoreboard", detail: "Skor dan waktu pertandingan live dari Geromball." },
        { name: "Di venue", detail: "Display dan produk Djarum Super di meja talent, ikut tertangkap kamera." },
      ],
    },
  },
  // HTM per person for the reservation, confirmed by Fadil on 30 Nov 2026.
  ticket: {
    price: "Rp 35 rb",
    gets: ["1 free drink", "1 bungkus rokok Djarum Super"],
    note: "HTM reservasi Rp 35 rb per orang, sudah termasuk 1 free drink dan 1 bungkus rokok Djarum Super. Rokok hanya diberikan kepada penonton berusia 21 tahun ke atas.",
  },
  tbc: ["Penempatan branding dan produk Djarum Super"],
  contacts,
};

