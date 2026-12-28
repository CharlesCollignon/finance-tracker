type CachedFetchInit = RequestInit & {
  next?: { revalidate: number };
};

const REQUEST_TIMEOUT_MS = 8000;

/** JSON from a public market source: read or sent, given up on after 8 s. */
export async function fetchJson<T>(
  url: string,
  { body }: { body?: unknown } = {},
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const init: CachedFetchInit = {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": "Pluclair/1.0",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      next: { revalidate: 300 },
      ...(body === undefined
        ? {}
        : { method: "POST", body: JSON.stringify(body) }),
    };
    const response = await fetch(url, init);

    if (!response.ok) {
      throw new Error(`Market data request failed (${response.status})`);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}
