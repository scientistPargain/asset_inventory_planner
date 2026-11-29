alter table public.damage_markers add column if not exists status text not null default 'Open' check (status in ('Open','Resolved'));
alter table public.damage_markers add column if not exists resolved_at timestamptz;
