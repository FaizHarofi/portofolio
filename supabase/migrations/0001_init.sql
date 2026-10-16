create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

insert into public.site_settings (key, value)
  values ('site_language', '"en"'::jsonb)
on conflict (key) do nothing;


create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'blog' check (type in ('blog', 'project')),
  slug text not null unique,
  title text not null,
  subtitle text,
  summary text,
  tag text,
  cover_image text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  content jsonb,
  content_html text,
  images jsonb not null default '[]'::jsonb,
  team jsonb not null default '[]'::jsonb,
  link text,
  published_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.posts enable row level security;

create index if not exists posts_type_status_idx on public.posts (type, status);
create index if not exists posts_published_at_idx on public.posts (published_at desc);
create index if not exists posts_status_idx on public.posts (status);

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();


create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('work', 'study')),
  company text not null,
  timeframe text,
  role text,
  description_html text,
  achievements jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  order_index int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.experiences enable row level security;

create index if not exists experiences_kind_order_idx on public.experiences (kind, order_index);

drop trigger if exists experiences_set_updated_at on public.experiences;
create trigger experiences_set_updated_at
  before update on public.experiences
  for each row execute function public.set_updated_at();


create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  tags jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  order_index int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.skills enable row level security;

drop trigger if exists skills_set_updated_at on public.skills;
create trigger skills_set_updated_at
  before update on public.skills
  for each row execute function public.set_updated_at();


create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  alt text,
  orientation text default 'horizontal' check (orientation in ('horizontal', 'vertical')),
  order_index int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.gallery_images enable row level security;

drop trigger if exists gallery_images_set_updated_at on public.gallery_images;
create trigger gallery_images_set_updated_at
  before update on public.gallery_images
  for each row execute function public.set_updated_at();


drop policy if exists "settings_public_read" on public.site_settings;
create policy "settings_public_read"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "posts_public_published" on public.posts;
create policy "posts_public_published"
  on public.posts for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "experiences_public_read" on public.experiences;
create policy "experiences_public_read"
  on public.experiences for select
  to anon, authenticated
  using (true);

drop policy if exists "skills_public_read" on public.skills;
create policy "skills_public_read"
  on public.skills for select
  to anon, authenticated
  using (true);

drop policy if exists "gallery_public_read" on public.gallery_images;
create policy "gallery_public_read"
  on public.gallery_images for select
  to anon, authenticated
  using (true);


insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  10485760,
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/x-icon',
    'video/mp4', 'video/webm', 'video/quicktime',
    'audio/mpeg', 'audio/wav', 'audio/mp4',
    'application/pdf'
  ]
)
on conflict (id) do nothing;

drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'media');
