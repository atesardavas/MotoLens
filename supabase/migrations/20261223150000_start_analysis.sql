-- FAZ-07: analizi başlatma. Kontroller ve durum geçişi tek işlemdedir (K-32).

-- Silme sürüyor işareti. Dosyalar silinmeden önce yazılır; işaretli fotoğraf varken
-- analiz başlamaz. Böylece dosyası olmayan fotoğraf analize girmez.
alter table public.analysis_images add column deleting_at timestamptz;

-- AI yanıt süresi: kaydın bütün denemelerinin toplamı, sayfa hızından ayrı ölçülür.
alter table public.analyses
  add column ai_duration_ms integer check (ai_duration_ms >= 0);

-- Sınır değerleri çağıran serviste durur. p_subject: kullanıcı kimliğinin özeti.
-- attempt: bu denemenin kimliği (updated_at); geç gelen sonuç bununla ayırt edilir (K-10).
create function public.start_analysis(
  p_owner_id uuid,
  p_analysis_id uuid,
  p_subject text,
  p_user_daily_limit integer,
  p_app_daily_limit integer,
  p_stale_seconds integer
)
returns table (outcome text, attempt timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status public.analysis_status;
  v_photo_count integer;
  v_deleting_count integer;
begin
  -- Aynı kullanıcının başlatma istekleri sıraya girer: aynı anda en fazla bir analiz.
  perform 1 from public.profiles where id = p_owner_id for no key update;

  -- Fotoğraf ekleme ve silme bu satırı "for share" ile kilitler; başlatmayla sıraya girer.
  select a.status into v_status
  from public.analyses a
  where a.id = p_analysis_id and a.owner_id = p_owner_id
  for update;
  if not found then
    return query select 'not_found', null::timestamptz;
    return;
  end if;
  if v_status not in ('draft', 'failed') then
    return query select 'already_started', null::timestamptz;
    return;
  end if;

  select count(*), count(i.deleting_at) into v_photo_count, v_deleting_count
  from public.analysis_images i
  where i.analysis_id = p_analysis_id;
  if v_photo_count = 0 then
    return query select 'no_photos', null::timestamptz;
    return;
  end if;
  if v_deleting_count > 0 then
    return query select 'photo_deleting', null::timestamptz;
    return;
  end if;

  -- Süresi geçmiş iş yeni analizi engellemez.
  if exists (
    select 1 from public.analyses a
    where a.owner_id = p_owner_id
      and a.status in ('pending', 'processing')
      and a.updated_at >= clock_timestamp() - make_interval(secs => p_stale_seconds)
  ) then
    return query select 'busy', null::timestamptz;
    return;
  end if;

  -- Bir sınır doluysa hata, bu bloktaki sayımların ikisini de geri alır.
  begin
    if not public.consume_rate_limit(
      'analysis-start', p_subject, p_user_daily_limit, 86400
    ) then
      raise exception 'user_limit' using errcode = 'ML001';
    end if;
    if not public.consume_rate_limit(
      'analysis-start-app', 'app', p_app_daily_limit, 86400
    ) then
      raise exception 'app_limit' using errcode = 'ML002';
    end if;
  exception
    when sqlstate 'ML001' then
      return query select 'user_limit', null::timestamptz;
      return;
    when sqlstate 'ML002' then
      return query select 'app_limit', null::timestamptz;
      return;
  end;

  return query
    update public.analyses a
    set status = 'pending', error_code = null
    where a.id = p_analysis_id
    returning 'started'::text, a.updated_at;
end;
$$;

revoke all on function public.start_analysis(uuid, uuid, text, integer, integer, integer)
  from public, anon, authenticated, service_role;
grant execute on function public.start_analysis(uuid, uuid, text, integer, integer, integer)
  to service_role;
