-- FAZ-03: istek sınırı sayacı (A-08). Sınır değerleri burada değil, çağıran
-- serviste verilir (A-19).

-- private şeması API'ye açık değildir; tabloya yalnızca aşağıdaki fonksiyon erişir.
create schema private;
revoke all on schema private from public, anon, authenticated, service_role;

create table private.rate_limits (
  action text not null check (char_length(action) between 1 and 50),
  -- Kullanıcı kimliği veya özet (hash). E-posta ve IP adresi açık yazılmaz.
  subject text not null check (char_length(subject) between 1 and 128),
  window_start timestamptz not null,
  expires_at timestamptz not null,
  request_count integer not null check (request_count > 0),
  primary key (action, subject, window_start)
);
create index rate_limits_expires_idx on private.rate_limits (expires_at);
alter table private.rate_limits enable row level security;
revoke all on private.rate_limits from public, anon, authenticated, service_role;

-- Bir istek hakkı kullanır. Hak varsa true, sınır dolmuşsa false döner.
-- Sayma ve sınır kontrolü tek komuttadır; aynı anda gelen istekler sınırı aşamaz.
create function public.consume_rate_limit(
  p_action text,
  p_subject text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_window_start timestamptz;
begin
  if p_limit is null or p_limit < 1
    or p_window_seconds is null or p_window_seconds not between 1 and 86400 then
    raise exception 'invalid rate limit arguments' using errcode = '22023';
  end if;

  -- Süresi dolan sayaçlar saklanmaz.
  delete from private.rate_limits
  where ctid in (
    select ctid from private.rate_limits
    where expires_at < now()
    limit 100
    for update skip locked
  );

  v_window_start := to_timestamp(
    floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds
  );

  insert into private.rate_limits as counter
    (action, subject, window_start, expires_at, request_count)
  values (
    p_action, p_subject, v_window_start,
    v_window_start + make_interval(secs => p_window_seconds), 1
  )
  on conflict (action, subject, window_start) do update
    set request_count = counter.request_count + 1
    where counter.request_count < p_limit;

  return found;
end;
$$;

revoke all on function public.consume_rate_limit(text, text, integer, integer)
  from public, anon, authenticated, service_role;
grant execute on function public.consume_rate_limit(text, text, integer, integer)
  to service_role;
