import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "bun:test";
import { buildPrefecturePageSummaries, writeSitemap } from "../src/scraper/static-page";

describe("buildPrefecturePageSummaries", () => {
  test("returns every prefecture in code order with the provided company counts", () => {
    const countsByCode = new Map<string, number>([
      ["13", 3],
      ["47", 1],
    ]);

    const summaries = buildPrefecturePageSummaries(countsByCode);

    expect(summaries[0]).toEqual({ code: "01", name: "北海道", companyCount: 0 });
    expect(summaries.find((summary) => summary.code === "13")).toEqual({ code: "13", name: "東京都", companyCount: 3 });
    expect(summaries.find((summary) => summary.code === "47")).toEqual({ code: "47", name: "沖縄県", companyCount: 1 });
  });
});

describe("writeSitemap", () => {
  test("writes a sitemap containing the homepage and prefecture pages", () => {
    const outputPath = join(import.meta.dir, "../docs/sitemap.xml");

    writeSitemap([{ code: "13", name: "東京都", companyCount: 2 }]);
    const sitemap = readFileSync(outputPath, "utf8");

    expect(sitemap).toContain("https://nitta-a.github.io/local-stars-jp/");
    expect(sitemap).toContain("/pref/13/");
  });
});
