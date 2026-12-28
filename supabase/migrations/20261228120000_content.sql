-- Content of godevca.com. Fields describe the content itself, never a page block,
-- so the design can change without touching this data.

create type public.work_kind as enum ('web', 'graphic');
create type public.publish_status as enum ('draft', 'published');

-- A translated text: {"ru": "...", "ro": "...", "en": "..."}; languages may be missing.
create function public.is_i18n(value jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select case
    when value is null then true
    when jsonb_typeof(value) <> 'object' then false
    else not exists (
      select 1 from jsonb_each(value) e
      where e.key not in ('ru', 'ro', 'en') or jsonb_typeof(e.value) <> 'string')
  end
$$;

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- Who may edit. Rows are added only from the Supabase dashboard.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()))
$$;

create table public.media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  mime text not null,
  width int, height int,
  size bigint not null,
  sha1 text,
  created_at timestamptz not null default now()
);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null check (public.is_i18n(title) and title ? 'ru'),
  position int not null default 0
);

create table public.works (
  id uuid primary key default gen_random_uuid(),
  kind public.work_kind not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  status public.publish_status not null default 'draft',
  position int not null default 0,
  title jsonb not null check (public.is_i18n(title) and title ? 'ru'),
  excerpt jsonb check (public.is_i18n(excerpt)),
  intro jsonb check (public.is_i18n(intro)),
  task_title jsonb check (public.is_i18n(task_title)),
  task jsonb check (public.is_i18n(task)),
  duration jsonb check (public.is_i18n(duration)),
  plan jsonb check (public.is_i18n(plan)),
  site_url text check (site_url ~ '^https?://'),
  site_label jsonb check (public.is_i18n(site_label)),
  cover_id uuid references public.media (id) on delete restrict,
  show_agency boolean not null default false,
  agency_name jsonb check (public.is_i18n(agency_name)),
  agency_note jsonb check (public.is_i18n(agency_note)),
  agency_logo_id uuid references public.media (id) on delete restrict,
  show_before_after boolean not null default false,
  before_after_label jsonb check (public.is_i18n(before_after_label)),
  before_id uuid references public.media (id) on delete restrict,
  after_id uuid references public.media (id) on delete restrict,
  impact jsonb check (jsonb_typeof(impact) = 'object'),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.work_images (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works (id) on delete cascade,
  media_id uuid not null references public.media (id) on delete restrict,
  position int not null,
  alt jsonb check (public.is_i18n(alt))
);
create index on public.work_images (work_id, position);

create table public.work_tags (
  work_id uuid not null references public.works (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  position int not null default 0,
  primary key (work_id, tag_id)
);

create table public.work_related (
  work_id uuid not null references public.works (id) on delete cascade,
  related_id uuid not null references public.works (id) on delete cascade,
  position int not null default 0,
  primary key (work_id, related_id),
  check (work_id <> related_id)
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  status public.publish_status not null default 'draft',
  category text not null check (category in ('react', 'qwik', 'design', '3d', 'ai')),
  featured boolean not null default false,
  title jsonb not null check (public.is_i18n(title) and title ? 'ru'),
  excerpt jsonb check (public.is_i18n(excerpt)),
  -- {"ru": [{"type": "p" | "h2" | "h3" | "quote" | "bullet" | "number", "text": "..."}], ...}
  content jsonb not null default '{}' check (jsonb_typeof(content) = 'object'),
  cover_id uuid references public.media (id) on delete restrict,
  reading_time int not null default 1 check (reading_time > 0),
  seo_title jsonb check (public.is_i18n(seo_title)),
  seo_description jsonb check (public.is_i18n(seo_description)),
  seo_keywords jsonb not null default '{}' check (jsonb_typeof(seo_keywords) = 'object'),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Untouched Sanity documents, so nothing is lost even if a field has no new home.
create table public.legacy_documents (
  id text primary key,
  type text not null,
  body jsonb not null
);

create trigger works_touch before update on public.works
  for each row execute function public.touch_updated_at();
create trigger posts_touch before update on public.posts
  for each row execute function public.touch_updated_at();

-- Access: visitors read published content, only admins see drafts and change anything.
alter table public.admins enable row level security;
alter table public.media enable row level security;
alter table public.tags enable row level security;
alter table public.works enable row level security;
alter table public.work_images enable row level security;
alter table public.work_tags enable row level security;
alter table public.work_related enable row level security;
alter table public.posts enable row level security;
alter table public.legacy_documents enable row level security;

revoke all on public.admins, public.media, public.tags, public.works, public.work_images,
  public.work_tags, public.work_related, public.posts, public.legacy_documents from anon, authenticated;
grant select on public.media, public.tags, public.works, public.work_images,
  public.work_tags, public.work_related, public.posts to anon, authenticated;
grant insert, update, delete on public.media, public.tags, public.works, public.work_images,
  public.work_tags, public.work_related, public.posts to authenticated;
grant select on public.admins, public.legacy_documents to authenticated;
grant all on public.admins, public.media, public.tags, public.works, public.work_images,
  public.work_tags, public.work_related, public.posts, public.legacy_documents to service_role;

create policy "own admin row" on public.admins for select to authenticated
  using (user_id = (select auth.uid()));
create policy "admin reads" on public.legacy_documents for select to authenticated
  using ((select public.is_admin()));

create policy "public read" on public.media for select using (true);
create policy "public read" on public.tags for select using (true);
create policy "public read" on public.works for select
  using (status = 'published' or (select public.is_admin()));
create policy "public read" on public.posts for select
  using (status = 'published' or (select public.is_admin()));
-- These subqueries obey the policy on works, so parts of drafts stay hidden too.
create policy "public read" on public.work_images for select
  using (exists (select 1 from public.works w where w.id = work_id));
create policy "public read" on public.work_tags for select
  using (exists (select 1 from public.works w where w.id = work_id));
create policy "public read" on public.work_related for select
  using (exists (select 1 from public.works w where w.id = work_id)
     and exists (select 1 from public.works w where w.id = related_id));

do $$
declare t text;
begin
  foreach t in array array['media','tags','works','work_images','work_tags','work_related','posts'] loop
    execute format('create policy "admin insert" on public.%I for insert to authenticated with check ((select public.is_admin()))', t);
    execute format('create policy "admin update" on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('create policy "admin delete" on public.%I for delete to authenticated using ((select public.is_admin()))', t);
  end loop;
end $$;

-- Image files. The bucket is public for reading; only admins upload or remove.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 20971520, array['image/png','image/jpeg','image/webp','image/avif','image/gif']);
create policy "admin lists media" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "admin uploads media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "admin replaces media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "admin removes media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
