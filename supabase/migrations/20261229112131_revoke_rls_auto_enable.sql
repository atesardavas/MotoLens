-- Supabase denetçisinin uyarısı (lint 0028, 0029): buluttaki "yeni tabloda RLS'i aç"
-- ayarının fonksiyonu API rollerine açık görünüyordu. Yalnızca olay tetikleyicisidir ve
-- doğrudan çağrılamaz; gereksiz izin yine de kaldırılır. Tetikleyici çalışmayı sürdürür.
-- Yerel veritabanında bu fonksiyon yoktur; o zaman bir şey yapılmaz.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable()
      from public, anon, authenticated, service_role;
  end if;
end;
$$;
