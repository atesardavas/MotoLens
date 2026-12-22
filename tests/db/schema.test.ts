import { describe, expect, it } from "vitest";

import { BUCKET, runSql, sql } from "./helpers";

describe("şema güvenliği", () => {
  it("public şemasındaki her tabloda RLS açıktır", () => {
    const tables = sql(`
      select relname as name, relrowsecurity as rls from pg_class
      where relnamespace = 'public'::regnamespace and relkind in ('r', 'p')
      order by relname`);
    expect(tables).toEqual([
      { name: "analyses", rls: true },
      { name: "analysis_images", rls: true },
      { name: "motorcycles", rls: true },
      { name: "profiles", rls: true },
    ]);
  });

  it("policy listesi tam olarak beklenen kadardır", () => {
    const policies = sql(`
      select tablename || ':' || cmd || ':' || array_to_string(roles, ',') as p
      from pg_policies where schemaname in ('public', 'private', 'storage')
      order by 1`).map((row) => row.p);
    expect(policies).toEqual([
      "analyses:SELECT:authenticated",
      "analysis_images:SELECT:authenticated",
      "motorcycles:DELETE:authenticated",
      "motorcycles:INSERT:authenticated",
      "motorcycles:SELECT:authenticated",
      "motorcycles:UPDATE:authenticated",
      "objects:SELECT:authenticated",
      "profiles:SELECT:authenticated",
      "profiles:UPDATE:authenticated",
    ]);
  });

  it("sonradan eklenen tablo ve fonksiyon API rollerine kapalı başlar", () => {
    runSql("create table public.deneme (id int)");
    try {
      runSql(
        "create function public.deneme_fn() returns int language sql as 'select 1'",
      );
      expect(
        sql(`select r as role,
               has_table_privilege(r, 'public.deneme', 'select, insert') as table_access,
               has_function_privilege(r, 'public.deneme_fn()', 'execute') as fn_access
             from unnest(array['anon', 'authenticated']) r`),
      ).toEqual([
        { role: "anon", table_access: false, fn_access: false },
        { role: "authenticated", table_access: false, fn_access: false },
      ]);
    } finally {
      runSql("drop function if exists public.deneme_fn()");
      runSql("drop table public.deneme");
    }
  });

  it("sık filtrelenen sütunlarda indeks vardır", () => {
    const names = sql(
      `select indexname as name from pg_indexes where schemaname = 'public'`,
    ).map((row) => row.name);
    expect(names).toEqual(
      expect.arrayContaining([
        "motorcycles_owner_created_idx",
        "analyses_owner_created_idx",
        "analyses_motorcycle_created_idx",
        "analyses_owner_active_idx",
        "analysis_images_analysis_id_sort_order_key",
      ]),
    );
  });

  it("fotoğraf bucket'ı private'tır, 4 MB ve üç türle sınırlıdır", () => {
    expect(
      sql(`select id, public, file_size_limit::int as size, allowed_mime_types
           from storage.buckets`),
    ).toEqual([
      {
        id: BUCKET,
        public: false,
        size: 4_194_304,
        allowed_mime_types: ["image/jpeg", "image/png", "image/webp"],
      },
    ]);
  });
});
