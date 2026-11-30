-- Prevent non-admins from escalating access_role
create or replace function public.prevent_access_role_escalation()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  is_service boolean := coalesce((select auth.jwt() ->> 'role'), '') = 'service_role' or current_user in ('postgres', 'supabase_admin');
  no_admins boolean := not exists (select 1 from public.profiles where access_role = 'admin');
begin
  if public.is_admin() or is_service or no_admins then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if new.access_role is distinct from 'member' then
      raise exception 'Only admins can set access_role';
    end if;
    return new;
  end if;
  if new.access_role is distinct from old.access_role then
    raise exception 'Only admins can change access_role';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_access_role_escalation on public.profiles;
create trigger trg_prevent_access_role_escalation
before insert or update on public.profiles
for each row execute function public.prevent_access_role_escalation();
