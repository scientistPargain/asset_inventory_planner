-- Allow admins to read all profiles and update access roles
create policy "Admins can read all profiles" on public.profiles
  for select to authenticated using (public.is_admin());

create policy "Admins can update access roles" on public.profiles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
