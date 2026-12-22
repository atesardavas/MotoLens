import type { TestProject } from "vitest/node";

import { readLocalSupabase } from "../local-supabase";

declare module "vitest" {
  export interface ProvidedContext {
    supabaseUrl: string;
    publishableKey: string;
    secretKey: string;
  }
}

export default function setup(project: TestProject) {
  const { url, publishableKey, secretKey } = readLocalSupabase();
  project.provide("supabaseUrl", url);
  project.provide("publishableKey", publishableKey);
  project.provide("secretKey", secretKey);
}
