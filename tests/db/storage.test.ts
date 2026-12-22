import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  admin,
  BUCKET,
  createPublicClient,
  createTestUser,
  type TestUser,
} from "./helpers";

const content = Buffer.from("ornek-dosya");
const options = { contentType: "image/webp" };

let userA: TestUser;
let userB: TestUser;
let folder: string;
let path: string;

const bucketOf = (client: TestUser["client"]) => client.storage.from(BUCKET);

beforeAll(async () => {
  [userA, userB] = await Promise.all([createTestUser(), createTestUser()]);
  folder = `${userA.id}/${randomUUID()}`;
  path = `${folder}/${randomUUID()}.webp`;
  const { error } = await bucketOf(admin).upload(path, content, options);
  if (error) throw error;
});

afterAll(async () => {
  if (path) await bucketOf(admin).remove([path]);
  for (const user of [userA, userB]) {
    if (user) await admin.auth.admin.deleteUser(user.id);
  }
});

async function expectFileUnchanged() {
  const { data } = await bucketOf(admin).download(path);
  expect(await data?.text()).toBe(content.toString());
}

describe("fotoğraf okuma", () => {
  it("sahibi dosyayı alır ve kısa süreli bağlantı oluşturur", async () => {
    const file = await bucketOf(userA.client).download(path);
    expect(await file.data?.text()).toBe(content.toString());
    const signed = await bucketOf(userA.client).createSignedUrl(path, 60);
    expect((await fetch(signed.data?.signedUrl ?? "")).status).toBe(200);
  });

  it("başka kullanıcı ve oturumsuz istek dosyayı alamaz, listeleyemez", async () => {
    for (const client of [userB.client, createPublicClient()]) {
      const bucket = bucketOf(client);
      expect((await bucket.download(path)).data).toBeNull();
      expect((await bucket.createSignedUrl(path, 60)).data).toBeNull();
      expect((await bucket.list(folder)).data ?? []).toEqual([]);
    }
  });

  it("herkese açık (public) adres çalışmaz", async () => {
    const { data } = bucketOf(admin).getPublicUrl(path);
    expect((await fetch(data.publicUrl)).ok).toBe(false);
  });
});

describe("fotoğraf yazma yalnızca sunucudadır (K-01)", () => {
  it("sahibi, başka kullanıcı ve oturumsuz istek yükleyemez", async () => {
    for (const client of [userA.client, userB.client, createPublicClient()]) {
      const newPath = `${folder}/${randomUUID()}.webp`;
      const bucket = bucketOf(client);
      expect(
        (await bucket.upload(newPath, content, options)).error,
      ).not.toBeNull();
      expect(
        (await bucket.createSignedUploadUrl(newPath)).error,
      ).not.toBeNull();
      expect((await bucketOf(admin).download(newPath)).data).toBeNull();
    }
  });

  it("sahibi ve başka kullanıcı değiştiremez, taşıyamaz, silemez", async () => {
    for (const user of [userA, userB]) {
      const bucket = bucketOf(user.client);
      const other = Buffer.from("sahte");
      expect(
        (await bucket.upload(path, other, { ...options, upsert: true })).error,
      ).not.toBeNull();
      expect((await bucket.update(path, other, options)).error).not.toBeNull();
      const target = `${user.id}/${randomUUID()}/kopya.webp`;
      expect((await bucket.move(path, target)).error).not.toBeNull();
      expect((await bucket.copy(path, target)).error).not.toBeNull();
      expect((await bucket.remove([path])).data ?? []).toEqual([]);
      await expectFileUnchanged();
    }
  });

  it("sunucu da izinsiz tür veya 4 MB'tan büyük dosya yükleyemez", async () => {
    const newPath = `${folder}/${randomUUID()}.webp`;
    const wrongType = await bucketOf(admin).upload(newPath, content, {
      contentType: "text/html",
    });
    const tooLarge = await bucketOf(admin).upload(
      newPath,
      Buffer.alloc(4_194_305),
      options,
    );
    expect(wrongType.error).not.toBeNull();
    expect(tooLarge.error).not.toBeNull();
  });
});
