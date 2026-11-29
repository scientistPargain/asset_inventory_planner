create table if not exists public.work_order_history (
  id uuid primary key default gen_random_uuid(),
  work_order_id text not null,
  user_id uuid references auth.users(id) on delete set null,
  action text not null,
  changes jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists work_order_history_wo_id_idx on public.work_order_history(work_order_id, created_at desc);
alter table public.work_order_history enable row level security;
create policy "Work order history readable by authenticated" on public.work_order_history for select to authenticated using (true);
create policy "Work order history insert by authenticated" on public.work_order_history for insert to authenticated with check (auth.uid() = user_id);
