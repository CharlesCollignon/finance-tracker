import { describe, expect, it } from "vitest";
import { instrumentLogoUrls } from "./logo";

const CDN = "https://assets.parqet.com/logos";

describe("instrumentLogoUrls", () => {
  it("asks by ISIN first, then by symbol", () => {
    expect(
      instrumentLogoUrls({
        symbol: " MC.PA ",
        isin: "FR0000121014",
        name: "LVMH",
      }),
    ).toEqual([`${CDN}/isin/FR0000121014`, `${CDN}/symbol/MC.PA`]);
  });

  it("asks for a PNG at a size, for the phone's Image", () => {
    expect(
      instrumentLogoUrls({ symbol: "NVDA", name: "NVIDIA" }, { size: 128 }),
    ).toEqual([`${CDN}/symbol/NVDA?format=png&size=128`]);
  });

  it("reads the ISIN out of a Stuttgart symbol, which the CDN has no logo for", () => {
    expect(
      instrumentLogoUrls({ symbol: "FR001400U5Q4.SG", name: "PEA Monde" }),
    ).toEqual([`${CDN}/isin/FR001400U5Q4`]);
  });

  it("gives a fund typed by hand its house's mark", () => {
    expect(
      instrumentLogoUrls({ symbol: null, name: "Amundi PEA Monde" }),
    ).toEqual([`${CDN}/isin/LU1681043599`]);
    expect(
      instrumentLogoUrls({ symbol: "DCAM.PA", name: "Amundi PEA Monde" }),
    ).toEqual([`${CDN}/symbol/DCAM.PA`, `${CDN}/isin/LU1681043599`]);
  });

  it("asks for the same mark once", () => {
    expect(
      instrumentLogoUrls({
        symbol: null,
        isin: "LU1681043599",
        name: "Amundi MSCI World",
      }),
    ).toEqual([`${CDN}/isin/LU1681043599`]);
  });

  it("has nowhere to ask for a line that says nothing of itself", () => {
    expect(instrumentLogoUrls({ symbol: null, name: "Mon CTO" })).toEqual([]);
    expect(instrumentLogoUrls({ symbol: "  ", isin: "", name: "" })).toEqual(
      [],
    );
  });
});
