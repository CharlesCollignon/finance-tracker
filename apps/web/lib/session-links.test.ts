import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Loading `/demo` signs the visitor in as the demo account; `/signup` and
 * `/login` sign the demo out. Next loads a link's page as soon as the link is
 * on screen, so one of these without `prefetch={false}` opens or ends a
 * session nobody asked for. « Essayer la démo » did, until December 2026.
 */

const ROOT = join(__dirname, "..");
const LINK = /<Link\b[^<]*?href="\/(?:demo|signup|login)[?"][^<]*?>/g;

function links(dir: string): { file: string; tag: string }[] {
  return readdirSync(join(ROOT, dir), { recursive: true, encoding: "utf8" })
    .filter((path) => path.endsWith(".tsx"))
    .flatMap((path) => {
      const file = join(dir, path);
      const code = readFileSync(join(ROOT, file), "utf8");
      return (code.match(LINK) ?? []).map((tag) => ({ file, tag }));
    });
}

describe("links that open or end a session", () => {
  const found = ["app", "components"].flatMap(links);

  it("finds the links it checks", () => {
    expect(found.length).toBeGreaterThan(5);
    expect(found.some(({ tag }) => tag.includes('"/demo"'))).toBe(true);
  });

  it("are never prefetched", () => {
    const offenders = found
      .filter(({ tag }) => !tag.includes("prefetch={false}"))
      .map(({ file }) => file);
    expect(offenders).toEqual([]);
  });
});
