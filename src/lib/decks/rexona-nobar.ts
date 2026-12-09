import { djarumNobar } from "./djarum-nobar";
import { brandingPhoto, brandingSpots, caseStudy, venue } from "./shared";
import type { Deck } from "./types";

// Kick off 00.30 WIB on Sunday 13 Dec, so the gate opens and the event starts on Saturday night.
const match: Deck["match"] = { home: "Man City", away: "Chelsea", day: "Minggu", date: "13 Desember 2026", kickoff: "00.30 WIB", eventStart: "Sabtu 12 Des, 22.30 WIB", gateOpen: "Sabtu 12 Des, 22.00 WIB" };

export const rexonaNobar: Deck = {
  slug: "rexona-nobar",
  client: "Rexona",
  agency: "Geromball",
  // sha256("RXNB-GRMB-1213")
  codeSha256: "73799c09946127452889266cdef0d84e8720e98537673e903d657bedc55fbb76",
  // Rexona tosca and the white report layout, same as geromball.com/report/rexona.
  clientColor: { fill: "#00848b", onDark: "#19b3b9" },
  theme: "light",
  match,
  cover: { line: "Nobar Rexona di Geromball Grounds", banner: "/proposal/geromball-hero.webp" },
  venue: {
    ...venue,
    walkthrough: [
      // Walk-through video (25 Nov 2026), the same one as in the Djarum deck.
      {
        title: "Dari parkiran sampai masuk venue",
        lead: "Rute penonton dari parkiran motor sampai pintu masuk kafe.",
        video: { label: "Video rute penonton, dari parkiran sampai pintu masuk kafe", src: "/deck/grounds/area-smoking-walkthrough.webp", video: "/deck/grounds/area-smoking-walkthrough.mp4" },
        stops: ["Parkiran motor di depan venue", "Area duduk outdoor", "Pintu masuk Geromball Grounds", "Area dalam dengan TV", "Pintu masuk ke kafe"],
      },
      // Video from an earlier nobar (4 Dec 2026) shows how a previous brand was placed at the venue.
      {
        title: "Contoh branding brand di nobar sebelumnya",
        lead: "Video nobar di Geromball Grounds pada 4 Desember 2026, dengan branding brand sebelumnya. Area yang sama bisa dipakai untuk branding Rexona.",
        video: { label: "Video contoh branding brand di nobar Geromball Grounds, 4 Desember 2026", src: "/deck/grounds/nobar-walkthrough.webp", video: "/deck/grounds/nobar-walkthrough.mp4" },
        stops: ["Lorong masuk dengan lampu", "Area layar proyektor", "Banner brand di area penonton", "Area indoor dengan TV"],
      },
    ],
  },
  caseStudy,
  // Djarum nobar rundown, starting at 22.00 for the 00.30 kick off (Fadil, 9 Dec 2026).
  rundown: [
    { step: "Open gate", time: "22.00", detail: "Penonton masuk ke venue." },
    { step: "Fun Session #1", time: "22.30–23.15", detail: "MC membuka acara, ngobrol dengan penonton, lalu game Kahoot.", cta: true },
    { step: "Fun Session #2", time: "23.15–23.45", detail: "Game football.games Hexagon bersama penonton.", cta: true },
    { step: "Ngobrol pre-match", time: "23.45–00.25", detail: "Geromball ngobrol bola bersama penonton.", cta: true },
    { step: "Babak pertama", time: "00.30–01.15", detail: "Nobar dan live reaction." },
    { step: "Rexona Session", time: "01.15–01.30", detail: "Half time: bahas babak pertama dan sesi bebas dari Rexona.", cta: true },
    { step: "Babak kedua", time: "01.30–02.15", detail: "Nobar dan live reaction." },
  ],
  brand: {
    title: "Rexona di venue dan di layar",
    lead: "Rexona hadir di empat segmen acara yang membawa CTA Rexona, setiap penonton mendapat produk Rexona, dan nobar juga tayang sebagai Live Reaction di YouTube Geromball.",
    points: [
      { name: "Fun Session", detail: "Kahoot dan football.games Hexagon bersama penonton membawa CTA Rexona." },
      { name: "Ngobrol pre-match", detail: "Geromball ngobrol bola bersama penonton, berisi CTA Rexona." },
      { name: "Rexona Session", detail: "Half time: bahas babak pertama dan sesi bebas dari Rexona." },
      { name: "Produk Rexona", detail: "Setiap reservasi nobar mendapat 1 produk Rexona." },
      { name: "Live Reaction YouTube", detail: "Nobar bisa berjalan bersamaan dengan Live Reaction di YouTube Geromball." },
      brandingSpots("Rexona"),
    ],
    photo: brandingPhoto,
  },
  // Same live stream photos as the Djarum deck; the Djarum squeeze-frame mockup is left out.
  live: { title: djarumNobar.live!.title, badge: djarumNobar.live!.badge, lead: djarumNobar.live!.lead, photos: djarumNobar.live!.photos },
  ticket: {
    title: "Reservasi Nobar",
    label: "Reservasi nobar",
    price: "35k",
    gets: ["1 free drink", "1 produk Rexona"],
    note: "Reservasi nobar 35k per orang, sudah termasuk 1 free drink dan 1 produk Rexona.",
  },
  // Same as the Djarum deck: no "still to confirm" list and no contact block.
  tbc: [],
  contacts: [],
};

