-- Audit logs: admin-only read
drop policy if exists "Audit logs readable by authenticated" on public.audit_logs;
create policy "Audit logs readable by admins" on public.audit_logs for select to authenticated using (public.is_admin());
