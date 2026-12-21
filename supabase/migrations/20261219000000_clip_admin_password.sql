-- Clip Rewards admin password, changeable from /clip/admin/password without a redeploy.
-- One row only. password_hash is scrypt ("scrypt$<salt>$<hash>", base64url). While the row is
-- missing or the hash is empty, the CLIP_ADMIN_PASSWORD / DASHBOARD_PASSWORD env var is accepted
-- (deleting the row is the recovery path for a forgotten password).
-- Admin sessions are signed with a fingerprint of the current password, so any change signs every
-- other device out. session_version is not used (left from the first draft; harmless).

create table public.clip_admin_settings (
  id smallint primary key default 1 check (id = 1),
  password_hash text,
  session_version integer not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.clip_admin_settings enable row level security;
revoke all on public.clip_admin_settings from anon, authenticated;
