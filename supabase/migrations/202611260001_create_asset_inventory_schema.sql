create extension if not exists pgcrypto;

create table if not exists public.assets (
  id text primary key,
  name text not null,
  asset_type text not null,
  substation text not null,
  manufacturer text not null,
  model text not null,
  serial_number text not null,
  install_date date not null,
  expected_life_years integer not null check (expected_life_years > 0),
  condition text not null check (condition in ('Good','Fair','Poor','Critical')),
  condition_score integer not null check (condition_score between 0 and 100),
  criticality integer not null check (criticality between 1 and 5),
  replacement_cost_usd numeric(12,2) not null check (replacement_cost_usd >= 0),
  lead_time_months integer not null check (lead_time_months >= 0),
  last_inspection_date date not null,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.maintenance_records (
  id text primary key,
  asset_id text not null references public.assets(id) on delete cascade,
  date date not null,
  type text not null check (type in ('Inspection','Preventive','Corrective')),
  summary text not null,
  findings text not null,
  cost_usd numeric(12,2) not null default 0 check (cost_usd >= 0),
  downtime_hours numeric(8,2) not null default 0 check (downtime_hours >= 0),
  technician text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.damage_markers (
  id text primary key,
  asset_id text not null references public.assets(id) on delete cascade,
  position_x double precision not null,
  position_y double precision not null,
  position_z double precision not null,
  note text not null,
  severity text not null check (severity in ('Low','Medium','High')),
  created_at timestamptz not null default now()
);

create index if not exists maintenance_records_asset_id_idx on public.maintenance_records(asset_id);
create index if not exists maintenance_records_date_idx on public.maintenance_records(date desc);
create index if not exists damage_markers_asset_id_idx on public.damage_markers(asset_id);

alter table public.assets enable row level security;
alter table public.maintenance_records enable row level security;
alter table public.damage_markers enable row level security;
