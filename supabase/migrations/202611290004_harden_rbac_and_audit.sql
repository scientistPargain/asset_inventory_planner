-- Admin helper
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.access_role = 'admin'
  );
$$;

-- Audit log
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.audit_logs enable row level security;
create policy "Audit logs readable by authenticated" on public.audit_logs for select to authenticated using (true);
create policy "Audit logs insert by authenticated" on public.audit_logs for insert to authenticated with check (auth.uid() = user_id);

-- Tighten writes: admin only (drop permissive demo policies if present)
do $$ begin
  -- assets
  drop policy if exists "Enable insert for all users" on public.assets;
  drop policy if exists "Enable update for all users" on public.assets;
  drop policy if exists "Enable delete for all users" on public.assets;
  drop policy if exists "Assets admin insert" on public.assets;
  drop policy if exists "Assets admin update" on public.assets;
  drop policy if exists "Assets admin delete" on public.assets;
  create policy "Assets admin insert" on public.assets for insert to authenticated with check (public.is_admin());
  create policy "Assets admin update" on public.assets for update to authenticated using (public.is_admin()) with check (public.is_admin());
  create policy "Assets admin delete" on public.assets for delete to authenticated using (public.is_admin());

  -- maintenance_records
  drop policy if exists "Enable insert for all users" on public.maintenance_records;
  drop policy if exists "Enable update for all users" on public.maintenance_records;
  drop policy if exists "Enable delete for all users" on public.maintenance_records;
  drop policy if exists "Maintenance admin insert" on public.maintenance_records;
  drop policy if exists "Maintenance admin update" on public.maintenance_records;
  drop policy if exists "Maintenance admin delete" on public.maintenance_records;
  create policy "Maintenance admin insert" on public.maintenance_records for insert to authenticated with check (public.is_admin());
  create policy "Maintenance admin update" on public.maintenance_records for update to authenticated using (public.is_admin()) with check (public.is_admin());
  create policy "Maintenance admin delete" on public.maintenance_records for delete to authenticated using (public.is_admin());

  -- damage_markers
  drop policy if exists "Enable insert for all users" on public.damage_markers;
  drop policy if exists "Enable update for all users" on public.damage_markers;
  drop policy if exists "Enable delete for all users" on public.damage_markers;
  drop policy if exists "Damage markers admin insert" on public.damage_markers;
  drop policy if exists "Damage markers admin update" on public.damage_markers;
  drop policy if exists "Damage markers admin delete" on public.damage_markers;
  create policy "Damage markers admin insert" on public.damage_markers for insert to authenticated with check (public.is_admin());
  create policy "Damage markers admin update" on public.damage_markers for update to authenticated using (public.is_admin()) with check (public.is_admin());
  create policy "Damage markers admin delete" on public.damage_markers for delete to authenticated using (public.is_admin());

  -- work_orders
  drop policy if exists "Enable insert for all users" on public.work_orders;
  drop policy if exists "Enable update for all users" on public.work_orders;
  drop policy if exists "Enable delete for all users" on public.work_orders;
  drop policy if exists "Work orders admin insert" on public.work_orders;
  drop policy if exists "Work orders admin update" on public.work_orders;
  drop policy if exists "Work orders admin delete" on public.work_orders;
  create policy "Work orders admin insert" on public.work_orders for insert to authenticated with check (public.is_admin());
  create policy "Work orders admin update" on public.work_orders for update to authenticated using (public.is_admin()) with check (public.is_admin());
  create policy "Work orders admin delete" on public.work_orders for delete to authenticated using (public.is_admin());
end $$;
