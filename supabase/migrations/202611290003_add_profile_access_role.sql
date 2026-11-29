alter table public.profiles add column if not exists access_role text not null default 'member' check (access_role in ('member','admin'));
