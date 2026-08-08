import { describe, expect, test } from "bun:test";
import "./setup-dom";
import type { Enterprise } from "../src/types/gbiz";
import { buildCompanyCardCompactHtml, buildCompanyCardHtml, buildPrefSvg } from "../src/web/renderer";

describe("buildCompanyCardHtml", () => {
  test("renders a company card with the company name and certification count", () => {
    const company: Enterprise = {
      corporate_number: "1234567890123",
      name: "テスト株式会社",
      address: "東京都千代田区",
      prefecture: "東京都",
      certification: [
        {
          certification_name: "健康経営優良法人",
          certified_date: "2024-01-01",
          target: "",
          division: "",
          issuer: "",
          genre: "健康経営",
        },
      ],
    };

    const html = buildCompanyCardHtml(company);

    expect(html).toContain("テスト株式会社");
    expect(html).toContain("認定 1 件");
    expect(html).toContain("健康経営優良法人");
    expect(html).toContain("Google マップで見る");
  });
});

describe("buildCompanyCardCompactHtml", () => {
  test("renders a compact card without the full details section", () => {
    const company: Enterprise = {
      corporate_number: "1234567890123",
      name: "コンパクト株式会社",
      address: "大阪府大阪市",
      prefecture: "大阪府",
      certification: [
        {
          certification_name: "くるみん",
          certified_date: "2024-01-01",
          target: "",
          division: "",
          issuer: "",
          genre: "子育て支援",
        },
      ],
    };

    const html = buildCompanyCardCompactHtml(company);

    expect(html).toContain("コンパクト株式会社");
    expect(html).toContain("くるみん");
    expect(html).toContain("company-card--compact");
  });
});

describe("buildPrefSvg", () => {
  test("creates svg cells for the selected region", () => {
    const svg = buildPrefSvg(2, "13", () => {});

    expect(svg.tagName).toBe("SVG");
    expect(svg.querySelectorAll("g.pref-cell")).toHaveLength(7);
    expect(svg.querySelector("g.pref-cell[data-code='13']")?.getAttribute("aria-pressed")).toBe("true");
  });
});
