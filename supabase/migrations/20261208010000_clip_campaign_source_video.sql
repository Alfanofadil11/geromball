-- Every clip campaign is built on one Geromball YouTube video (a regular upload or a live
-- reaction): clippers cut their clips from that video. Brand is optional (a sponsor, if any).
alter table public.clip_campaigns
  add column source_video_id text references public.yt_videos(id) on delete set null;
alter table public.clip_campaigns alter column brand set default 'Geromball';
create index on public.clip_campaigns (source_video_id);
