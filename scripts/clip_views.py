#!/usr/bin/env python3
"""Geromball Rewards: tarik views klip TikTok ke Supabase, gratis lewat yt-dlp.

Dijalankan launchd di Mac kantor tiap 15 menit (com.geromball.clip-views). Tiap jalan:
1. akun TikTok yang belum terverifikasi dicek bio-nya; kode GRB-xxxxx ada di bio = langsung terverifikasi;
2. views klip yang jadwalnya hari ini ditarik (klip yang sudah dicek hari ini dilewati).


    python3 scripts/clip_views.py            # klip yang jadwalnya hari ini
    python3 scripts/clip_views.py --semua    # semua klip TikTok yang belum dikunci
    python3 scripts/clip_views.py --coba     # tarik tanpa menyimpan, untuk cek

Jadwal per klip: saat pertama disubmit, lalu H+1, H+3, H+7, dan hari penguncian campaign
(default H+14). Setelah ditarik pada hari penguncian, views dikunci dan dipakai untuk payout.

Butuh yt-dlp (brew install yt-dlp) dan NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY,
diambil dari environment atau dari .env.local di root repo. Klip yang gagal dicoba lagi
lewat Apify (kredit gratis $5/bulan) jika APIFY_TOKEN diset.
"""

import argparse
import datetime as dt
import json
import os
import random
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo

JAKARTA = ZoneInfo("Asia/Jakarta")
HARI_CEK = {1, 3, 7}
APIFY_ACTOR = "clockworks~tiktok-video-scraper"
YTDLP = shutil.which("yt-dlp") or "/opt/homebrew/bin/yt-dlp"
ROOT = Path(__file__).resolve().parent.parent


def load_env():
    env_file = ROOT / ".env.local"
    if env_file.exists():
        for line in env_file.read_text().splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))
    url = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if not url or not key:
        sys.exit("NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diset.")
    return url.rstrip("/"), key


class Supabase:
    def __init__(self, url, key):
        self.base = f"{url}/rest/v1"
        self.headers = {"apikey": key, "Authorization": f"Bearer {key}", "Content-Type": "application/json"}

    def req(self, method, path, body=None, prefer=None):
        headers = dict(self.headers)
        if prefer:
            headers["Prefer"] = prefer
        data = json.dumps(body).encode() if body is not None else None
        r = urllib.request.Request(f"{self.base}/{path}", data=data, headers=headers, method=method)
        with urllib.request.urlopen(r, timeout=60) as res:
            raw = res.read()
            return json.loads(raw) if raw else None

    def get(self, table, query):
        return self.req("GET", f"{table}?{urllib.parse.urlencode(query)}")

    def patch(self, table, match, body):
        return self.req("PATCH", f"{table}?{urllib.parse.urlencode(match)}", body, "return=minimal")

    def insert(self, table, body):
        return self.req("POST", table, body, "return=minimal")


def tarik_ytdlp(url, percobaan=2):
    pesan = "tanpa output"
    for i in range(percobaan):
        try:
            hasil = subprocess.run(
                [YTDLP, "--skip-download", "--no-warnings", "--dump-json", url],
                capture_output=True, text=True, timeout=60,
            )
            if hasil.returncode == 0 and hasil.stdout.strip():
                d = json.loads(hasil.stdout.strip().splitlines()[-1])
                if d.get("view_count") is None:
                    raise RuntimeError("views tidak ada di data")
                up = d.get("upload_date") or ""
                return {
                    "views": int(d["view_count"]),
                    "likes": d.get("like_count"),
                    "comments": d.get("comment_count"),
                    "posted_at": f"{up[:4]}-{up[4:6]}-{up[6:]}" if len(up) == 8 else None,
                    "source": "yt-dlp",
                    "owner": (d.get("uploader") or "").lower() or None,
                }
            err = (hasil.stderr or "").strip().splitlines()
            pesan = err[-1] if err else pesan
            if "permission to view" in pesan or "private" in pesan.lower():
                raise RuntimeError(PRIVAT)
        except Exception as e:
            pesan = str(e)
            if pesan == PRIVAT:
                break
        if i + 1 < percobaan:
            time.sleep(10 * (i + 1))
    raise RuntimeError(pesan[:300])


def tarik_apify(urls, token):
    endpoint = f"https://api.apify.com/v2/acts/{APIFY_ACTOR}/run-sync-get-dataset-items?token={token}"
    body = json.dumps({"postURLs": urls, "shouldDownloadVideos": False}).encode()
    r = urllib.request.Request(endpoint, data=body, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=300) as res:
        items = json.load(res)
    out = {}
    for it in items:
        vid = str(it.get("id") or "")
        if not vid or it.get("playCount") is None:
            continue
        out[vid] = {
            "views": int(it["playCount"]),
            "likes": it.get("diggCount"),
            "comments": it.get("commentCount"),
            "posted_at": (it.get("createTimeISO") or "")[:10] or None,
            "source": "apify",
            "owner": ((it.get("authorMeta") or {}).get("name") or "").lower() or None,
        }
    return out


UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
PRIVAT = "Video tidak bisa dilihat publik (akun atau video privat). Ubah ke publik supaya views terbaca."


def bio_tiktok(handle):
    """Bio akun TikTok publik lewat halaman embed (tanpa bot wall), None jika tidak terbaca."""
    for url in (f"https://www.tiktok.com/embed/@{handle}", f"https://www.tiktok.com/@{handle}"):
        try:
            r = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9"})
            with urllib.request.urlopen(r, timeout=20) as res:
                html = res.read().decode("utf-8", "replace")
        except Exception:
            continue
        at = html.find(f'"uniqueId":"{handle}"')
        if at < 0:
            continue
        m = re.compile(r'"signature":("(?:[^"\\]|\\.)*")').search(html, at)
        if m:
            try:
                return json.loads(m.group(1))
            except ValueError:
                pass
    return None


def verifikasi_akun(sb, coba, jeda):
    """Akun TikTok yang belum terverifikasi: kode di bio = terverifikasi otomatis (verified_by 'bio')."""
    akun = sb.get("clip_accounts", {"select": "id,handle,code", "platform": "eq.tiktok", "verified_at": "is.null", "order": "id"})
    akun = [a for a in akun if jeda.boleh(f"akun:{a['id']}")]
    if not akun:
        return
    sekarang = dt.datetime.now(dt.timezone.utc).isoformat()
    for i, a in enumerate(akun):
        if i:
            time.sleep(random.uniform(1, 2))
        bio = bio_tiktok(a["handle"])
        if bio is None:
            ubah = {"last_check_error": f"Profil @{a['handle']} tidak bisa dibaca. Pastikan akun TikTok publik."}
            hasil = "profil tidak terbaca (akun privat?)"
        elif a["code"].upper() in bio.upper():
            ubah = {"verified_at": sekarang, "verified_by": "bio", "last_check_error": None}
            hasil = "TERVERIFIKASI"
        else:
            ubah = {"last_check_error": f"Kode {a['code']} belum ada di bio @{a['handle']}."}
            hasil = "kode belum ada di bio"
        print(f"Akun @{a['handle']}: {hasil}")
        jeda.berhasil(f"akun:{a['id']}") if hasil == "TERVERIFIKASI" else jeda.gagal(f"akun:{a['id']}")
        if coba:
            continue
        try:
            sb.patch("clip_accounts", {"id": f"eq.{a['id']}"}, {"last_check_at": sekarang, **ubah})
        except urllib.error.HTTPError as e:
            # e.g. the same handle is already verified for another clipper
            print(f"   gagal simpan: {e.code} {e.read()[:200]!r}")


# Yang gagal tidak dicoba tiap 15 menit terus: jedanya berlipat (15 mnt, 30 mnt, 1 jam, ... maks 6 jam)
# supaya TikTok tidak memblokir jaringan ini. Catatannya lokal di Mac, bukan di database.
CATATAN = Path.home() / ".cache" / "geromball-clip-views.json"


class Jeda:
    def __init__(self, path=CATATAN, sekarang=None):
        self.path = path
        self.now = sekarang or time.time()
        try:
            self.data = json.loads(path.read_text())
        except (OSError, ValueError):
            self.data = {}

    def boleh(self, kunci):
        return self.now >= self.data.get(kunci, {}).get("lagi", 0)

    def gagal(self, kunci):
        n = self.data.get(kunci, {}).get("n", 0) + 1
        # 60 detik lebih awal supaya jadwal 15 menit berikutnya tidak terlewat tipis
        self.data[kunci] = {"n": n, "lagi": self.now + min(900 * 2 ** min(n - 1, 10), 21600) - 60}

    def berhasil(self, kunci):
        self.data.pop(kunci, None)

    def simpan(self):
        self.data = {k: v for k, v in self.data.items() if v["lagi"] > self.now - 30 * 86400}
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(json.dumps(self.data))


def video_id(url):
    return url.rstrip("/").split("/")[-1]


def umur(sub, hari_ini):
    tgl = sub.get("posted_at") or sub["created_at"][:10]
    return (hari_ini - dt.date.fromisoformat(tgl)).days


def perlu_dicek(sub, lock_days, hari_ini, semua):
    if semua or not sub.get("views_checked_at"):
        return True
    terakhir = dt.datetime.fromisoformat(sub["views_checked_at"].replace("Z", "+00:00")).astimezone(JAKARTA).date()
    if terakhir >= hari_ini:
        return False
    a = umur(sub, hari_ini)
    # hari cek yang terlewat (Mac mati atau tidur) dikejar pada jalan berikutnya
    umur_terakhir = a - (hari_ini - terakhir).days
    return a >= lock_days or any(umur_terakhir < h <= a for h in HARI_CEK)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--semua", action="store_true", help="tarik semua klip TikTok yang belum dikunci")
    ap.add_argument("--coba", action="store_true", help="jangan simpan ke database")
    ap.add_argument("--jeda", nargs=2, type=float, default=[3, 6], metavar=("MIN", "MAX"))
    args = ap.parse_args()

    sb = Supabase(*load_env())
    jeda = Jeda()
    verifikasi_akun(sb, args.coba, jeda)
    if not args.coba:
        jeda.simpan()
    hari_ini = dt.datetime.now(JAKARTA).date()
    campaigns = {c["id"]: c for c in sb.get("clip_campaigns", {"select": "id,lock_days,status"})}
    subs = sb.get("clip_submissions", {
        "select": "id,campaign_id,url,account,status,owner_checked,posted_at,created_at,views_checked_at",
        "platform": "eq.tiktok",
        "locked": "eq.false",
        "status": "neq.rejected",
        "order": "id",
    })
    target = [s for s in subs if s["campaign_id"] in campaigns and perlu_dicek(s, campaigns[s["campaign_id"]]["lock_days"], hari_ini, args.semua)]
    if not args.semua:
        target = [s for s in target if jeda.boleh(f"klip:{s['id']}")]
    print(f"{len(target)} dari {len(subs)} klip TikTok dijadwalkan hari ini ({hari_ini}).")

    sekarang = dt.datetime.now(dt.timezone.utc).isoformat()

    def simpan(s, data):
        posted = s.get("posted_at") or data.get("posted_at")
        lock_days = campaigns[s["campaign_id"]]["lock_days"]
        kunci = posted is not None and (hari_ini - dt.date.fromisoformat(posted)).days >= lock_days
        # anti-fraud: the video must be posted by the verified account the clip was submitted from
        ubah = {}
        owner = data.get("owner")
        if owner and s.get("account"):
            if owner == s["account"].lower():
                ubah["owner_checked"] = "ok"
            else:
                ubah["owner_checked"] = "mismatch"
                print(f"   PERINGATAN: diposting @{owner}, bukan @{s['account']}")
                if s.get("status") == "pending":
                    ubah["status"] = "rejected"
                    ubah["reject_reason"] = f"Video diposting oleh @{owner}, bukan dari akun terverifikasi @{s['account']}"
        if args.coba:
            return kunci
        sb.patch("clip_submissions", {"id": f"eq.{s['id']}"}, {
            "views": data["views"], "likes": data.get("likes"), "comments": data.get("comments"),
            "posted_at": posted, "views_checked_at": sekarang, "views_error": None, "locked": kunci, **ubah,
        })
        sb.insert("clip_view_snapshots", {
            "submission_id": s["id"], "views": data["views"], "likes": data.get("likes"),
            "comments": data.get("comments"), "source": data["source"],
        })
        return kunci

    gagal = []
    for i, s in enumerate(target, 1):
        try:
            data = tarik_ytdlp(s["url"])
            kunci = simpan(s, data)
            jeda.berhasil(f"klip:{s['id']}")
            print(f"[{i}/{len(target)}] {data['views']:>12,} views{' (dikunci)' if kunci else ''}  {s['url']}")
        except Exception as e:
            gagal.append((s, str(e)))
            print(f"[{i}/{len(target)}] GAGAL  {s['url']}  ({e})")
        if i < len(target):
            time.sleep(random.uniform(*args.jeda))

    token = os.environ.get("APIFY_TOKEN")
    if gagal and token:
        print(f"Mencoba {len(gagal)} klip gagal lewat Apify...")
        try:
            hasil = tarik_apify([s["url"] for s, _ in gagal], token)
            sisa = []
            for s, err in gagal:
                data = hasil.get(video_id(s["url"]))
                if data:
                    simpan(s, data)
                    jeda.berhasil(f"klip:{s['id']}")
                else:
                    sisa.append((s, err))
            gagal = sisa
        except Exception as e:
            print(f"Apify gagal: {e}")

    if not args.coba:
        for s, err in gagal:
            jeda.gagal(f"klip:{s['id']}")
            sb.patch("clip_submissions", {"id": f"eq.{s['id']}"}, {"views_error": err[:300]})
        jeda.simpan()

    print(f"Selesai: {len(target) - len(gagal)}/{len(target)} berhasil.")
    if gagal and not token:
        print("Klip yang gagal dicoba lagi di jadwal berikutnya. Set APIFY_TOKEN untuk cadangan Apify.")


if __name__ == "__main__":
    main()
