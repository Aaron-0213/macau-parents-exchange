-- 澳門爸媽二手衫免費交流 — Supabase Schema
-- 用法：去 Supabase Dashboard > SQL Editor，成段貼上再按 Run。
-- 執行前請確認已開好一個免費 Supabase project。

-- ============ 1. profiles：會員資料 ============
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '澳門爸媽',
  phone text,
  district text,
  created_at timestamptz not null default now()
);

-- 新用戶註冊後自動建立 profile（用 auth trigger）
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', '澳門爸媽'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ 2. items：二手衫物品 ============
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  owner_name text not null default '澳門爸媽',
  title text not null,
  category text not null,
  size text not null default '',
  district text not null default '澳門半島',
  pickup_place text not null default '',
  description text not null default '',
  condition text not null default '九成新',
  image_url text not null default '',
  status text not null default 'available',
  created_at timestamptz not null default now()
);

create index if not exists items_created_at_idx on public.items (created_at desc);
create index if not exists items_category_idx on public.items (category);
create index if not exists items_district_idx on public.items (district);

-- ============ 3. favorites：收藏 ============
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  item_id uuid not null references public.items (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, item_id)
);

create index if not exists favorites_user_idx on public.favorites (user_id);
create index if not exists favorites_item_idx on public.favorites (item_id);

-- ============ 4. Row Level Security (RLS) ============
alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.favorites enable row level security;

-- profiles：人人可讀；只可以改自己嗰行
drop policy if exists "profiles_read_all" on public.profiles;
create policy "profiles_read_all" on public.profiles
  for select using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- items：人人可讀；登入用戶可刊登；只可改刪自己嘅
drop policy if exists "items_read_all" on public.items;
create policy "items_read_all" on public.items
  for select using (true);

drop policy if exists "items_insert_auth" on public.items;
create policy "items_insert_auth" on public.items
  for insert to authenticated
  with check (auth.uid() = owner_id);

drop policy if exists "items_update_own" on public.items;
create policy "items_update_own" on public.items
  for update to authenticated
  using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "items_delete_own" on public.items;
create policy "items_delete_own" on public.items
  for delete to authenticated
  using (auth.uid() = owner_id);

-- favorites：只可睇、加、刪自己嘅
drop policy if exists "favorites_read_own" on public.favorites;
create policy "favorites_read_own" on public.favorites
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "favorites_insert_own" on public.favorites;
create policy "favorites_insert_own" on public.favorites
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "favorites_delete_own" on public.favorites;
create policy "favorites_delete_own" on public.favorites
  for delete to authenticated using (auth.uid() = user_id);

-- ============ 5. Storage bucket：item-images ============
-- 注意：Storage bucket 唔可以用純 SQL 穩陣建立，
-- 所以請跟 README 喺 Dashboard > Storage 手動開一個名為 item-images 嘅 Public bucket。
-- 下面呢段係 bucket 嘅公開讀取政策，喺開完 bucket 之後先喺 SQL Editor 執行一次。
-- 如果執行時話 storage.objects 唔存在，代表 bucket 未開，先去 Dashboard 開 bucket 再執行。
insert into storage.buckets (id, name, public)
values ('item-images', 'item-images', true)
on conflict (id) do update set public = true;

drop policy if exists "item_images_read_public" on storage.objects;
create policy "item_images_read_public" on storage.objects
  for select using (bucket_id = 'item-images');

drop policy if exists "item_images_upload_auth" on storage.objects;
create policy "item_images_upload_auth" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'item-images');

drop policy if exists "item_images_delete_own" on storage.objects;
create policy "item_images_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'item-images' and auth.uid() = owner);
