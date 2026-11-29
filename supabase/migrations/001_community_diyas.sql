-- Public clients can only call the narrow functions, never write the tables.
create table public.festival_diyas (id boolean primary key default true check (id), total bigint not null default 0);
insert into public.festival_diyas (id) values (true);
create table public.diya_visitors (visitor uuid primary key, last_lit timestamptz not null);
alter table public.festival_diyas enable row level security;
alter table public.diya_visitors enable row level security;
revoke all on public.festival_diyas, public.diya_visitors from anon, authenticated;

create function public.diya_count() returns bigint language sql security definer set search_path = '' as $$
  select total from public.festival_diyas where id = true;
$$;

create function public.light_diya(visitor uuid) returns bigint language plpgsql security definer set search_path = '' as $$
declare result bigint;
begin
  if $1 is null then raise exception 'Visitor required'; end if;
  insert into public.diya_visitors as v (visitor, last_lit) values ($1, clock_timestamp())
    on conflict on constraint diya_visitors_pkey do update set last_lit = excluded.last_lit
    where v.last_lit < clock_timestamp() - interval '5 seconds';
  if not found then raise exception 'Please wait before lighting another diya'; end if;
  update public.festival_diyas set total = total + 1 where id = true returning total into result;
  return result;
end;
$$;
revoke all on function public.diya_count(), public.light_diya(uuid) from public;
grant execute on function public.diya_count(), public.light_diya(uuid) to anon, authenticated;
