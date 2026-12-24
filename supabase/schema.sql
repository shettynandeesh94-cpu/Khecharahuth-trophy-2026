-- =========================================================================
-- ಖೇಚರಾಹುತ ಟ್ರೋಫಿ 2027 (ಬಿಲ್ಲಾಡಿ ಫ್ರೆಂಡ್ಸ್ ಬಿಲ್ಲಾಡಿ)
-- Supabase Database Schema & Security Policies
-- =========================================================================
-- ಬಳಸುವ ವಿಧಾನ:
-- 1. https://supabase.com ನಲ್ಲಿ ಉಚಿತ ಪ್ರಾಜೆಕ್ಟ್ ರಚಿಸಿ.
-- 2. ಎಡಭಾಗದ ಮೆನುವಿನಲ್ಲಿ "SQL Editor" -> "New query" ಕ್ಲಿಕ್ ಮಾಡಿ.
-- 3. ಈ ಸಂಪೂರ್ಣ ಫೈಲ್ ಅನ್ನು ಕಾಪಿ ಮಾಡಿ ಪೇಸ್ಟ್ ಮಾಡಿ -> "Run" ಒತ್ತಿ!
-- =========================================================================

-- 1. ಆಟಗಾರರ ನೋಂದಣಿ ಟೇಬಲ್
create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  reg_code text unique not null,
  full_name text not null,
  phone text not null,
  age integer not null check (age >= 12 and age <= 75),
  village text not null,
  category text not null,
  position text not null,
  experience text not null default 'ಮಧ್ಯಮ',
  jersey_size text not null default 'L',
  jersey_name text default '',
  notes text default '',
  photo_url text default '',
  utr_number text not null,
  payment_screenshot_url text default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'refunded', 'deleted')),
  deleted_at timestamptz,
  deleted_reason text default '',
  accepted_rules boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ಒಂದೇ UTR ಸಂಖ್ಯೆ ಎರಡು ಬಾರಿ ನಮೂದಾಗದಂತೆ ತಡೆಯಲು (ಅಳಿಸಿದ ಆಟಗಾರರನ್ನು ಬಿಟ್ಟು)
drop index if exists public.players_utr_unique_idx;
create unique index if not exists players_utr_unique_idx
  on public.players (lower(trim(utr_number)))
  where status <> 'deleted';

-- ವೇಗದ ಹುಡುಕಾಟಕ್ಕಾಗಿ index
create index if not exists players_status_idx on public.players (status);
create index if not exists players_created_idx on public.players (created_at desc);

-- updated_at ಸ್ವಯಂಚಾಲಿತ ಅಪ್‌ಡೇಟ್
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_players_updated_at on public.players;
create trigger set_players_updated_at
  before update on public.players
  for each row execute function public.handle_updated_at();

-- 2. ಸಾರ್ವಜನಿಕ ವೀಕ್ಷಣೆಯನ್ನು ತೆಗೆದುಹಾಕಲಾಗಿದೆ — ಕೇವಲ ಲಾಗಿನ್ ಆದ ಸಂಘಟಕರು ಮಾತ್ರ ಆಟಗಾರರ ಪಟ್ಟಿಯನ್ನು ನೋಡಬಹುದು!
drop view if exists public.public_players;

grant usage on schema public to anon, authenticated;
grant insert on public.players to anon, authenticated;
grant select, update, delete on public.players to authenticated;

-- 3. Row Level Security (RLS)
alter table public.players enable row level security;

-- ಯಾರು ಬೇಕಾದರೂ ಹೊಸ ಆಟಗಾರರಾಗಿ ನೋಂದಾಯಿಸಬಹುದು (INSERT)
drop policy if exists "Anyone can register a player" on public.players;
create policy "Anyone can register a player"
  on public.players
  for insert
  to anon, authenticated
  with check (status = 'pending' and accepted_rules = true);

-- ಲಾಗಿನ್ ಆದ ಸಂಘಟಕರು (Admin) ಮಾತ್ರ ಪೂರ್ಣ ವಿವರಗಳನ್ನು ನೋಡಬಹುದು / ತಿದ್ದುಪಡಿ ಮಾಡಬಹುದು / ಅಳಿಸಬಹುದು
drop policy if exists "Authenticated admins can view all players" on public.players;
create policy "Authenticated admins can view all players"
  on public.players
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated admins can update players" on public.players;
create policy "Authenticated admins can update players"
  on public.players
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated admins can delete players" on public.players;
create policy "Authenticated admins can delete players"
  on public.players
  for delete
  to authenticated
  using (true);

-- 4. ಫೋಟೋ ಮತ್ತು ಪಾವತಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್‌ಗಳಿಗಾಗಿ Storage Buckets
insert into storage.buckets (id, name, public)
values ('player-photos', 'player-photos', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', false)
on conflict (id) do nothing;

-- ಆಟಗಾರರ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ & ವೀಕ್ಷಣೆ (ಸಾರ್ವಜನಿಕ)
drop policy if exists "Anyone can upload player photo" on storage.objects;
create policy "Anyone can upload player photo"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'player-photos');

drop policy if exists "Public read player photos" on storage.objects;
create policy "Public read player photos"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'player-photos');

-- ಪಾವತಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅಪ್‌ಲೋಡ್ ಯಾರಾದರೂ ಮಾಡಬಹುದು, ಆದರೆ Admin ಮಾತ್ರ ನೋಡಬಹುದು!
drop policy if exists "Anyone can upload payment proof" on storage.objects;
create policy "Anyone can upload payment proof"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'payment-proofs');

drop policy if exists "Admins can view payment proofs" on storage.objects;
create policy "Admins can view payment proofs"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'payment-proofs');

drop policy if exists "Admins can delete files" on storage.objects;
create policy "Admins can delete files"
  on storage.objects for delete
  to authenticated
  using (bucket_id in ('player-photos', 'payment-proofs'));

-- 5. ಸ್ವಯಂಚಾಲಿತ Registration Code (KT27-001, KT27-002...) ಗಾಗಿ Sequence
create sequence if not exists public.player_reg_seq start 1;

create or replace function public.next_reg_code()
returns text language plpgsql security definer as $$
begin
  return 'KT27-' || lpad(nextval('public.player_reg_seq')::text, 3, '0');
end;
$$;

grant usage, select on sequence public.player_reg_seq to anon, authenticated;
grant execute on function public.next_reg_code() to anon, authenticated;
