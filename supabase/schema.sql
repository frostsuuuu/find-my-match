-- =====================================================================
-- FIND YOUR MATCH : base de données (premier parcours)
-- À copier-coller UNE FOIS dans Supabase > SQL Editor > New query > Run.
-- Le script peut être relancé sans danger (il ne supprime aucune donnée).
-- =====================================================================

-- ---------- 1. Les tables -------------------------------------------

-- Fiche joueur (une par compte). L'id est celui du compte Supabase.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  pseudo text not null check (char_length(pseudo) between 2 and 30),
  city text not null default '',
  age int check (age is null or age between 12 and 99),
  positions text[] not null default '{}',
  strong_foot text not null default 'Droit',
  play_style text not null default '',
  bio text not null default '' check (char_length(bio) <= 500),
  declared_level int not null default 2 check (declared_level between 1 and 5),
  created_at timestamptz not null default now()
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 40),
  short_name text not null check (short_name ~ '^[A-Z0-9]{2,4}$'),
  city text not null,
  description text not null default '' check (char_length(description) <= 500),
  level int not null default 2 check (level between 1 and 5),
  preferred_format text not null check (preferred_format in ('5v5','6v6','7v7','8v8','11v11')),
  home_venue text not null default '',
  captain_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Un joueur peut appartenir à plusieurs équipes.
create table if not exists public.team_members (
  team_id uuid not null references public.teams(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'player' check (role in ('captain','admin','player')),
  joined_at timestamptz not null default now(),
  primary key (team_id, profile_id)
);

-- Annonces : « on cherche un adversaire ».
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  match_date date not null,
  match_time time not null,
  city text not null,
  venue text not null default '',
  format text not null check (format in ('5v5','6v6','7v7','8v8','11v11')),
  indoor boolean not null default false,
  booked boolean not null default false,
  budget_per_player int check (budget_per_player is null or budget_per_player between 0 and 100),
  message text not null default '' check (char_length(message) <= 300),
  status text not null default 'open' check (status in ('open','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  from_team_id uuid not null references public.teams(id) on delete cascade,
  to_team_id uuid not null references public.teams(id) on delete cascade,
  listing_id uuid references public.listings(id) on delete set null,
  match_date date not null,
  match_time time not null,
  city text not null,
  venue text not null default '',
  format text not null check (format in ('5v5','6v6','7v7','8v8','11v11')),
  indoor boolean not null default false,
  message text not null default '' check (char_length(message) <= 300),
  status text not null default 'pending' check (status in ('pending','accepted','declined','cancelled')),
  match_id uuid,
  created_by uuid not null default auth.uid() references public.profiles(id),
  created_at timestamptz not null default now(),
  check (from_team_id <> to_team_id)
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  home_team_id uuid not null references public.teams(id) on delete cascade,
  away_team_id uuid not null references public.teams(id) on delete cascade,
  match_date date not null,
  match_time time not null,
  city text not null,
  venue text not null default '',
  format text not null,
  indoor boolean not null default false,
  home_confirmed boolean not null default false,
  away_confirmed boolean not null default false,
  status text not null default 'declared' check (status in ('declared','confirmed','cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists challenges_from_idx on public.challenges(from_team_id);
create index if not exists challenges_to_idx on public.challenges(to_team_id);
create index if not exists listings_open_idx on public.listings(status, match_date);
create index if not exists members_profile_idx on public.team_members(profile_id);

-- ---------- 2. Petites fonctions utiles -----------------------------

create or replace function public.is_captain(p_team uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from teams where id = p_team and captain_id = auth.uid());
$$;

create or replace function public.is_member(p_team uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from team_members where team_id = p_team and profile_id = auth.uid());
$$;

-- Quand une équipe est créée, son capitaine rejoint l'effectif automatiquement.
create or replace function public.add_captain_as_member()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into team_members(team_id, profile_id, role)
  values (new.id, new.captain_id, 'captain')
  on conflict do nothing;
  return new;
end $$;

drop trigger if exists teams_add_captain on public.teams;
create trigger teams_add_captain after insert on public.teams
for each row execute function public.add_captain_as_member();

-- ---------- 3. Actions protégées (défis et matchs) -------------------

-- Accepter ou refuser un défi : réservé au capitaine de l'équipe défiée.
create or replace function public.respond_challenge(p_challenge uuid, p_accept boolean)
returns uuid language plpgsql security definer set search_path = public as $$
declare c challenges; m_id uuid;
begin
  select * into c from challenges where id = p_challenge for update;
  if c.id is null then raise exception 'Défi introuvable'; end if;
  if c.status <> 'pending' then raise exception 'Ce défi n''est plus en attente'; end if;
  if not is_captain(c.to_team_id) then
    raise exception 'Seul le capitaine de l''équipe défiée peut répondre';
  end if;

  if not p_accept then
    update challenges set status = 'declined' where id = c.id;
    return null;
  end if;

  insert into matches(challenge_id, home_team_id, away_team_id, match_date, match_time,
                      city, venue, format, indoor)
  values (c.id, c.to_team_id, c.from_team_id, c.match_date, c.match_time,
          c.city, c.venue, c.format, c.indoor)
  returning id into m_id;

  update challenges set status = 'accepted', match_id = m_id where id = c.id;
  if c.listing_id is not null then
    update listings set status = 'closed' where id = c.listing_id;
  end if;
  return m_id;
end $$;

-- Annuler un défi envoyé (tant qu'il est en attente).
create or replace function public.cancel_challenge(p_challenge uuid)
returns void language plpgsql security definer set search_path = public as $$
declare c challenges;
begin
  select * into c from challenges where id = p_challenge for update;
  if c.id is null or c.status <> 'pending' then raise exception 'Ce défi n''est plus en attente'; end if;
  if not is_captain(c.from_team_id) then raise exception 'Action réservée au capitaine'; end if;
  update challenges set status = 'cancelled' where id = c.id;
end $$;

-- Confirmer le match : chaque capitaine confirme pour son équipe.
create or replace function public.confirm_match(p_match uuid)
returns void language plpgsql security definer set search_path = public as $$
declare m matches;
begin
  select * into m from matches where id = p_match for update;
  if m.id is null then raise exception 'Match introuvable'; end if;
  if is_captain(m.home_team_id) then
    update matches set home_confirmed = true where id = m.id;
  elsif is_captain(m.away_team_id) then
    update matches set away_confirmed = true where id = m.id;
  else
    raise exception 'Seuls les deux capitaines peuvent confirmer';
  end if;
  update matches set status = 'confirmed'
   where id = m.id and home_confirmed and away_confirmed;
end $$;

-- ---------- 4. Règles de sécurité (RLS) ------------------------------
-- Sans règle explicite, personne ne peut rien lire ni écrire.

alter table public.profiles enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.listings enable row level security;
alter table public.challenges enable row level security;
alter table public.matches enable row level security;

-- Profils : visibles par les membres connectés, modifiables par leur propriétaire.
drop policy if exists "profiles lecture" on public.profiles;
create policy "profiles lecture" on public.profiles for select to authenticated using (true);
drop policy if exists "profiles création" on public.profiles;
create policy "profiles création" on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists "profiles modification" on public.profiles;
create policy "profiles modification" on public.profiles for update to authenticated using (id = auth.uid());

-- Équipes : visibles par tous les connectés ; on ne crée que pour soi-même.
drop policy if exists "teams lecture" on public.teams;
create policy "teams lecture" on public.teams for select to authenticated using (true);
drop policy if exists "teams création" on public.teams;
create policy "teams création" on public.teams for insert to authenticated with check (captain_id = auth.uid());
drop policy if exists "teams modification" on public.teams;
create policy "teams modification" on public.teams for update to authenticated using (captain_id = auth.uid());

-- Effectifs : visibles ; gérés par le capitaine.
drop policy if exists "members lecture" on public.team_members;
create policy "members lecture" on public.team_members for select to authenticated using (true);
drop policy if exists "members ajout" on public.team_members;
create policy "members ajout" on public.team_members for insert to authenticated with check (is_captain(team_id));
drop policy if exists "members retrait" on public.team_members;
create policy "members retrait" on public.team_members for delete to authenticated
  using (is_captain(team_id) or profile_id = auth.uid());

-- Annonces : visibles ; publiées par le capitaine de l'équipe.
drop policy if exists "listings lecture" on public.listings;
create policy "listings lecture" on public.listings for select to authenticated using (true);
drop policy if exists "listings création" on public.listings;
create policy "listings création" on public.listings for insert to authenticated with check (is_captain(team_id));
drop policy if exists "listings modification" on public.listings;
create policy "listings modification" on public.listings for update to authenticated using (is_captain(team_id));

-- Défis : visibles seulement par les membres des deux équipes.
-- Envoi par le capitaine. Réponse / annulation via les fonctions ci-dessus.
drop policy if exists "challenges lecture" on public.challenges;
create policy "challenges lecture" on public.challenges for select to authenticated
  using (is_member(from_team_id) or is_member(to_team_id));
drop policy if exists "challenges envoi" on public.challenges;
create policy "challenges envoi" on public.challenges for insert to authenticated
  with check (is_captain(from_team_id) and status = 'pending' and match_id is null
              and created_by = auth.uid());

-- Matchs : visibles par les connectés (page de match partageable).
-- Créés et confirmés uniquement via les fonctions ci-dessus.
drop policy if exists "matches lecture" on public.matches;
create policy "matches lecture" on public.matches for select to authenticated using (true);

-- Les fonctions protégées ne sont appelables que par des comptes connectés.
revoke execute on function public.respond_challenge(uuid, boolean) from public, anon;
revoke execute on function public.cancel_challenge(uuid) from public, anon;
revoke execute on function public.confirm_match(uuid) from public, anon;
grant execute on function public.respond_challenge(uuid, boolean) to authenticated;
grant execute on function public.cancel_challenge(uuid) to authenticated;
grant execute on function public.confirm_match(uuid) to authenticated;
