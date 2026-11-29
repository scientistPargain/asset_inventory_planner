-- Extend escalation trigger to INSERT
drop trigger if exists trg_prevent_access_role_escalation on public.profiles;
create trigger trg_prevent_access_role_escalation
before insert or update on public.profiles
for each row execute function public.prevent_access_role_escalation();
