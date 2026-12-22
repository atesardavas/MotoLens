import "server-only";

const TIMEOUT_MS = 8_000;

/** Supabase yanıt vermezse kullanıcı sonsuza kadar beklemesin. */
export const fetchWithTimeout: typeof fetch = (input, init) => {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  return fetch(input, {
    ...init,
    signal: init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout,
  });
};
