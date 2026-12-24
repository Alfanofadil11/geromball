-- Geromball Rewards: clippers sign in with Google, which proves the Gmail address is theirs.
-- google_sub is Google's permanent id for the account. Rows without email_verified_at (signed up
-- with email + password before this change) are let in again once they continue with Google
-- using the same address; their old password is cleared then.
alter table public.clip_clippers
  add column google_sub text unique,
  add column email_verified_at timestamptz,
  alter column password_hash drop not null;
