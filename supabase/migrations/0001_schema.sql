-- Beemmainteriors: tables, security rules and photo storage.
-- Run once in the Supabase SQL editor, or with the Supabase CLI.

-- ---------------------------------------------------------------- Administrators
-- Signing in is not enough. Only people listed here can change anything.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Runs with the owner's rights so that the rules below can check the list
-- without making the list itself readable.
create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------- Content
create table public.site_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object')
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) > 0),
  singular text not null default '',
  sort int not null default 0
);

create table public.designers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) > 0),
  bio text not null default '',
  image jsonb,
  sort int not null default 0
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(trim(title)) > 0),
  category_id uuid references public.categories (id) on delete set null,
  -- One designer, or both when they worked together.
  credit_ids uuid[] not null default '{}',
  summary text not null default '',
  notes text not null default '',
  -- [{ path, alt, width, height, fx, fy, label, note }]. The first one is the cover.
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'),
  featured boolean not null default false,
  published boolean not null default false,
  is_demo boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
create index projects_category on public.projects (category_id);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  description text not null default '',
  image jsonb,
  published boolean not null default false,
  sort int not null default 0
);

create table public.details (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  image jsonb,
  published boolean not null default false,
  sort int not null default 0
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null check (length(trim(quote)) > 0),
  name text not null check (length(trim(name)) > 0),
  context text not null default '',
  published boolean not null default false,
  sort int not null default 0
);

create table public.before_after (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  project_id uuid references public.projects (id) on delete set null,
  before_image jsonb,
  after_image jsonb,
  published boolean not null default false,
  sort int not null default 0
);
create index before_after_project on public.before_after (project_id);

-- Every credit must name a real designer, and removing a designer removes their credits.
create function public.check_credits() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if exists (
    select 1 from unnest(new.credit_ids) as credit (id)
    where not exists (select 1 from public.designers d where d.id = credit.id)
  ) then
    raise exception 'A project is credited to a designer who does not exist';
  end if;
  return new;
end;
$$;
create trigger projects_check_credits before insert or update of credit_ids on public.projects
  for each row execute function public.check_credits();

create function public.remove_credits() returns trigger
language plpgsql set search_path = ''
as $$
begin
  update public.projects set credit_ids = array_remove(credit_ids, old.id) where old.id = any (credit_ids);
  return old;
end;
$$;
create trigger designers_remove_credits before delete on public.designers
  for each row execute function public.remove_credits();

-- ---------------------------------------------------------------- Row Level Security
alter table public.admins enable row level security;
alter table public.site_settings enable row level security;
alter table public.categories enable row level security;
alter table public.designers enable row level security;
alter table public.projects enable row level security;
alter table public.services enable row level security;
alter table public.details enable row level security;
alter table public.testimonials enable row level security;
alter table public.before_after enable row level security;

-- Supabase grants wide table rights by default. Keep only what is needed; the policies narrow it further.
revoke all on public.admins, public.site_settings, public.categories, public.designers, public.projects,
  public.services, public.details, public.testimonials, public.before_after from anon, authenticated;
grant select on public.site_settings, public.categories, public.designers, public.projects,
  public.services, public.details, public.testimonials, public.before_after to anon, authenticated;
grant insert, update, delete on public.site_settings, public.categories, public.designers, public.projects,
  public.services, public.details, public.testimonials, public.before_after to authenticated;
-- public.admins has no policy and no grant: it can only be changed from the Supabase dashboard.

create policy "Everyone reads the website text" on public.site_settings for select using (true);
create policy "Everyone reads categories" on public.categories for select using (true);
create policy "Everyone reads designers" on public.designers for select using (true);
create policy "Everyone reads published projects" on public.projects for select using (published or (select public.is_admin()));
create policy "Everyone reads published services" on public.services for select using (published or (select public.is_admin()));
create policy "Everyone reads published details" on public.details for select using (published or (select public.is_admin()));
create policy "Everyone reads published testimonials" on public.testimonials for select using (published or (select public.is_admin()));
create policy "Everyone reads published pairs" on public.before_after for select using (published or (select public.is_admin()));

do $$
declare
  name text;
begin
  foreach name in array array['site_settings', 'categories', 'designers', 'projects', 'services', 'details', 'testimonials', 'before_after'] loop
    execute format('create policy "Admins add" on public.%I for insert to authenticated with check ((select public.is_admin()))', name);
    execute format('create policy "Admins edit" on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', name);
    execute format('create policy "Admins delete" on public.%I for delete to authenticated using ((select public.is_admin()))', name);
  end loop;
end;
$$;

-- ---------------------------------------------------------------- Photo storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- The bucket is public, so photographs load by address. Only admins can list, add, replace or remove files.
create policy "Admins list media" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "Admins add media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "Admins replace media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin())) with check (bucket_id = 'media' and (select public.is_admin()));
create policy "Admins remove media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
