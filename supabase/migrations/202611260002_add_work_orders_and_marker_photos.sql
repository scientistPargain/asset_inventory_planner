create table if not exists public.work_orders (
  id text primary key,
  asset_id text not null references public.assets(id) on delete cascade,
  title text not null,
  action text not null check (action in ('Replace','Maintain','Monitor','Inspect')),
  status text not null default 'Open' check (status in ('Open','Scheduled','In Progress','Completed','Cancelled')),
  due_date date not null,
  assignee text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists work_orders_asset_id_idx on public.work_orders(asset_id);
create index if not exists work_orders_due_date_idx on public.work_orders(due_date);
alter table public.work_orders enable row level security;

alter table public.damage_markers add column if not exists photo_url text not null default '';
