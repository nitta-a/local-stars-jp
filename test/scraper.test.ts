import { describe, expect, test } from "bun:test";
import { classifyCertificationGenre, normalizeCertificationGenreLabel } from "../src/certification";
import { HYOSHO_COL, SHOKUBA_COL } from "../src/scraper/constants";
import { attachLaborData, buildLaborDataByCorporateNumber, buildRegionalData } from "../src/scraper/loader";

describe("classifyCertificationGenre", () => {
  test("returns the expected genre for eruboshi certification", () => {
    expect(
      classifyCertificationGenre({
        certificationName: "えるぼし認定",
        issuer: "東京都",
        target: "中小企業",
        division: "本社",
      }),
    ).toBe("女性活躍支援");
  });

  test("classifies labor-related certifications as work style reform", () => {
    expect(
      classifyCertificationGenre({
        certificationName: "働き方改革推進企業",
        issuer: "厚生労働省",
        target: "中小企業",
        division: "本社",
      }),
    ).toBe("働き方改革");
  });

  test("falls back to other for unknown certifications", () => {
    expect(
      classifyCertificationGenre({
        certificationName: "特別な認定",
        issuer: "不明",
        target: "",
        division: "",
      }),
    ).toBe("その他");
  });
});

describe("normalizeCertificationGenreLabel", () => {
  test("returns the provided label when it is present", () => {
    expect(normalizeCertificationGenreLabel("健康経営")).toBe("健康経営");
  });

  test("returns other when no label is provided", () => {
    expect(normalizeCertificationGenreLabel("   ")).toBe("その他");
  });
});

describe("buildRegionalData", () => {
  test("creates a company entry for a recognized prefecture and merges duplicate certifications", () => {
    const records = [
      {
        [HYOSHO_COL.CORP_NUM]: "1234567890123",
        [HYOSHO_COL.NAME]: "テスト株式会社",
        [HYOSHO_COL.PREF]: "北海道札幌市",
        [HYOSHO_COL.ADDR]: "北海道札幌市中央区",
        [HYOSHO_COL.CERT_NAME]: "えるぼし認定",
        [HYOSHO_COL.CERT_DATE]: "2024-01-01",
        [HYOSHO_COL.TARGET]: "中小企業",
        [HYOSHO_COL.DIVISION]: "本社",
        [HYOSHO_COL.ISSUER]: "東京都",
      },
      {
        [HYOSHO_COL.CORP_NUM]: "1234567890123",
        [HYOSHO_COL.NAME]: "テスト株式会社",
        [HYOSHO_COL.PREF]: "北海道札幌市",
        [HYOSHO_COL.ADDR]: "北海道札幌市中央区",
        [HYOSHO_COL.CERT_NAME]: "えるぼし認定",
        [HYOSHO_COL.CERT_DATE]: "2024-03-01",
        [HYOSHO_COL.TARGET]: "本社",
        [HYOSHO_COL.DIVISION]: "営業部",
        [HYOSHO_COL.ISSUER]: "東京都",
      },
    ];

    const regionalData = buildRegionalData(records);
    const prefectureMap = regionalData.get("01");
    const company = prefectureMap?.get("1234567890123");

    expect(prefectureMap?.size).toBe(1);
    expect(company?.certification).toHaveLength(1);
    expect(company?.certification[0]?.genre).toBe("女性活躍支援");
    expect(company?.certification[0]?.certified_date).toBe("2024-03-01");
    expect(company?.certification[0]?.target).toBe("本社");
    expect(company?.certification[0]?.division).toBe("営業部");
  });
});

describe("buildLaborDataByCorporateNumber", () => {
  test("builds labor data only for rows with both a corporate number and prefecture info", () => {
    const records = [
      {
        [SHOKUBA_COL.CORP_NUM]: "111",
        [SHOKUBA_COL.PREF]: "東京都",
        [SHOKUBA_COL.AVG_SERVICE_SCOPE]: "5年以上",
        [SHOKUBA_COL.FEMALE_RATIO]: "30%",
      },
      {
        [SHOKUBA_COL.CORP_NUM]: "",
        [SHOKUBA_COL.PREF]: "東京都",
        [SHOKUBA_COL.AVG_SERVICE_SCOPE]: "5年以上",
      },
      {
        [SHOKUBA_COL.CORP_NUM]: "222",
        [SHOKUBA_COL.PREF]: "存在しない県",
      },
    ];

    const data = buildLaborDataByCorporateNumber(records);

    expect(data.get("111")?.average_continuous_service_years_scope).toBe("5年以上");
    expect(data.get("111")?.female_worker_ratio).toBe("30%");
    expect(data.get("222")).toBeUndefined();
  });
});

describe("attachLaborData", () => {
  test("attaches labor stats to matching companies", () => {
    const regionalData = buildRegionalData([
      {
        [HYOSHO_COL.CORP_NUM]: "999",
        [HYOSHO_COL.NAME]: "労働テスト株式会社",
        [HYOSHO_COL.PREF]: "北海道札幌市",
        [HYOSHO_COL.ADDR]: "北海道札幌市",
        [HYOSHO_COL.CERT_NAME]: "健康経営優良法人",
        [HYOSHO_COL.CERT_DATE]: "2024-01-01",
        [HYOSHO_COL.TARGET]: "",
        [HYOSHO_COL.DIVISION]: "",
        [HYOSHO_COL.ISSUER]: "",
      },
    ]);
    const laborData = buildLaborDataByCorporateNumber([
      {
        [SHOKUBA_COL.CORP_NUM]: "999",
        [SHOKUBA_COL.PREF]: "北海道",
        [SHOKUBA_COL.AVG_SERVICE_SCOPE]: "10年以上",
        [SHOKUBA_COL.FEMALE_RATIO]: "40%",
      },
    ]);

    const attachedCount = attachLaborData(regionalData, laborData);
    const company = regionalData.get("01")?.get("999");

    expect(attachedCount).toBe(1);
    expect(company?.labor_data?.average_continuous_service_years_scope).toBe("10年以上");
    expect(company?.labor_data?.female_worker_ratio).toBe("40%");
  });
});
