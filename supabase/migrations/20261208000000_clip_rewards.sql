-- Clip Rewards: brand campaigns with a budget and a rate per 1,000 views. Clippers sign up,
-- submit links to clips they posted, views are read on day 1, 3, 7 and 14 (TikTok via yt-dlp,
-- other platforms typed in), and earnings come out of the campaign budget.
-- Every table is service-role only, like the rest of the dashboard.

create table public.clip_campaigns (
  id bigint generated always as identity primary key,
  brand text not null,
  name text not null,
  -- the brand SOW this campaign's clips count toward (its "Clippers" deliverable), optional
  yt_campaign_id bigint references public.yt_campaigns(id) on delete set null,
  brief text,
  rules text,
  -- amounts in rupiah
  budget bigint not null check (budget >= 0),
  brand_value bigint check (brand_value >= 0),
  min_payout bigint not null default 0 check (min_payout >= 0),
  max_payout bigint check (max_payout > 0),
  start_date date,
  end_date date,
  -- views stop updating this many days after the clip was posted
  lock_days integer not null default 14 check (lock_days between 1 and 90),
  status text not null default 'active' check (status in ('draft', 'active', 'paused', 'ended')),
  created_at timestamptz not null default now()
);

create table public.clip_campaign_rates (
  campaign_id bigint not null references public.clip_campaigns(id) on delete cascade,
  platform text not null check (platform in ('tiktok', 'instagram', 'x', 'youtube')),
  rate_per_1k bigint not null check (rate_per_1k >= 0),
  primary key (campaign_id, platform)
);

create table public.clip_clippers (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null unique,
  phone text,
  password_hash text not null,
  payout_method text,
  payout_account text,
  kind text not null default 'community' check (kind in ('community', 'internal')),
  status text not null default 'active' check (status in ('active', 'blocked')),
  created_at timestamptz not null default now()
);

create table public.clip_submissions (
  id bigint generated always as identity primary key,
  campaign_id bigint not null references public.clip_campaigns(id) on delete cascade,
  clipper_id bigint not null references public.clip_clippers(id) on delete cascade,
  platform text not null check (platform in ('tiktok', 'instagram', 'x', 'youtube')),
  url text not null unique,
  account text,
  posted_at date,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reject_reason text,
  views bigint not null default 0 check (views >= 0),
  likes bigint,
  comments bigint,
  views_checked_at timestamptz,
  views_error text,
  locked boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.clip_submissions (campaign_id);
create index on public.clip_submissions (clipper_id);

create table public.clip_view_snapshots (
  id bigint generated always as identity primary key,
  submission_id bigint not null references public.clip_submissions(id) on delete cascade,
  views bigint not null,
  likes bigint,
  comments bigint,
  source text not null check (source in ('yt-dlp', 'apify', 'manual')),
  taken_at timestamptz not null default now()
);
create index on public.clip_view_snapshots (submission_id);

create table public.clip_payouts (
  id bigint generated always as identity primary key,
  campaign_id bigint not null references public.clip_campaigns(id) on delete cascade,
  clipper_id bigint not null references public.clip_clippers(id) on delete cascade,
  amount bigint not null check (amount > 0),
  paid_at date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);
create index on public.clip_payouts (campaign_id);

alter table public.clip_campaigns enable row level security;
alter table public.clip_campaign_rates enable row level security;
alter table public.clip_clippers enable row level security;
alter table public.clip_submissions enable row level security;
alter table public.clip_view_snapshots enable row level security;
alter table public.clip_payouts enable row level security;
revoke all on public.clip_campaigns, public.clip_campaign_rates, public.clip_clippers,
  public.clip_submissions, public.clip_view_snapshots, public.clip_payouts from anon, authenticated;
