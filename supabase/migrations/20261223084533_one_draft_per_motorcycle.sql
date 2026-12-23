-- FAZ-06 denetim düzeltmesi: bir motosikletin aynı anda en fazla bir taslağı olur (K-27).
-- "Devam et" iki kez veya iki sekmeden aynı anda gelirse ikinci kayıt reddedilir;
-- uygulama var olan taslağı açar. Başlatılmış analizler bu kurala girmez.
create unique index analyses_one_draft_per_motorcycle_idx
  on public.analyses (motorcycle_id)
  where status = 'draft';
