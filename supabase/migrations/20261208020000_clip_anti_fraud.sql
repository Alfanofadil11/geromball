-- Clip Rewards anti-fraud:
-- 1. one video, one submission: clips are keyed by the platform's own video id, not the link text
--    (a TikTok link works with any @name in front of the id, so the link alone is not enough).
-- 2. clippers only submit from social accounts they proved are theirs, by putting a code in the bio.

create table public.clip_accounts (
  id bigint generated always as identity primary key,
  clipper_id bigint not null references public.clip_clippers(id) on delete cascade,
  platform text not null check (platform in ('tiktok', 'instagram', 'x', 'youtube')),
  handle text not null check (handle = lower(handle) and handle <> ''),
  code text not null,
  verified_at timestamptz,
  verified_by text check (verified_by in ('bio', 'admin')),
  last_check_at timestamptz,
  last_check_error text,
  created_at timestamptz not null default now(),
  unique (clipper_id, platform, handle)
);
-- a verified account belongs to one clipper only
create unique index clip_accounts_verified_once on public.clip_accounts (platform, handle) where verified_at is not null;
create index on public.clip_accounts (clipper_id);

alter table public.clip_submissions
  add column video_id text,
  add column account_id bigint references public.clip_accounts(id) on delete set null,
  add column owner_checked text check (owner_checked in ('ok', 'mismatch'));

update public.clip_submissions set video_id = coalesce(
  substring(url from '/(?:video|photo|status)/([0-9]+)'),
  substring(url from '/(?:reel|p)/([^/?#]+)'),
  substring(url from '/shorts/([^/?#]+)'),
  url
) where video_id is null;
alter table public.clip_submissions alter column video_id set not null;
create unique index clip_submissions_one_video on public.clip_submissions (platform, video_id);
create index on public.clip_submissions (account_id);

alter table public.clip_accounts enable row level security;
revoke all on public.clip_accounts from anon, authenticated;
