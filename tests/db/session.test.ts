import { afterAll, beforeAll, expect, it, vi } from "vitest";

import { createUserClient } from "@/lib/supabase/server";

import { admin, createTestUser, type TestUser } from "./helpers";

const jar = vi.hoisted(
  () => new Map<string, { value: string; options: unknown }>(),
);

// Next.js'in istek çerezleri yerine bellekte duran küçük bir kutu.
vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => Array.from(jar, ([name, { value }]) => ({ name, value })),
    set: (name: string, value: string, options: unknown) =>
      jar.set(name, { value, options }),
  }),
}));

let user: TestUser;

beforeAll(async () => {
  user = await createTestUser();
});

afterAll(async () => {
  if (user) await admin.auth.admin.deleteUser(user.id);
});

it("oturum HttpOnly çerezle taşınır ve RLS altında çalışır", async () => {
  const anonymous = await createUserClient();
  expect((await anonymous.from("profiles").select("id")).error?.code).toBe(
    "42501",
  );

  await anonymous.auth.signInWithPassword({
    email: user.email,
    password: user.password,
  });
  expect(jar.size).toBeGreaterThan(0);
  for (const { options } of jar.values()) {
    expect(options).toMatchObject({ httpOnly: true, sameSite: "lax" });
  }

  // Yeni istek: oturum yalnızca çerezden okunur.
  const nextRequest = await createUserClient();
  const { data } = await nextRequest.from("profiles").select("id");
  expect(data).toEqual([{ id: user.id }]);
});
