-- FAZ-06: fotoğraf kaydı yalnızca "draft" analizde eklenir, değişir veya silinir (T-5).
-- Sunucu RLS'i atladığı için (K-01) bu kural veritabanında da korunur.
create function public.require_draft_analysis()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_analysis_id uuid;
  v_status public.analysis_status;
begin
  if tg_op = 'DELETE' then
    v_analysis_id := old.analysis_id;
  else
    v_analysis_id := new.analysis_id;
  end if;

  -- "for share": bu işlem bitene kadar analizin durumu değişemez.
  select status into v_status
  from public.analyses
  where id = v_analysis_id
  for share;

  -- Analiz bulunamıyorsa kendisi siliniyordur (cascade); buna izin verilir.
  if found and v_status <> 'draft' then
    raise exception 'analysis is not a draft' using errcode = '55000';
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create trigger require_draft_analysis
  before insert or update or delete on public.analysis_images
  for each row execute function public.require_draft_analysis();

revoke all on function public.require_draft_analysis()
  from public, anon, authenticated, service_role;
