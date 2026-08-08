import { describe, expect, test } from "bun:test";
import { findAwardMasterByName, normalizeAwardName } from "../src/data/award-master";

describe("normalizeAwardName", () => {
  test("strips year and round information from award names", () => {
    expect(normalizeAwardName("令和6年度 グッドライフ・アワード第3回")).toBe("グッドライフアワド");
  });

  test("removes punctuation and separators while preserving meaningful text", () => {
    expect(normalizeAwardName("健康経営優良法人2024年・認定")).toBe("健康経営優良法人認定");
  });
});

describe("findAwardMasterByName", () => {
  test("returns the closest matching award from the provided master list", () => {
    const awardMaster = [
      { id: "1", name: "健康経営優良法人", description: "", official_url: "", category: "health" },
      { id: "2", name: "グッドライフ・アワード", description: "", official_url: "", category: "lifestyle" },
    ];

    expect(findAwardMasterByName("健康経営優良法人認定", awardMaster)).toEqual(awardMaster[0]);
    expect(findAwardMasterByName("令和6年度 グッドライフ・アワード第3回", awardMaster)).toEqual(awardMaster[1]);
  });

  test("returns undefined when no award matches closely enough", () => {
    const awardMaster = [{ id: "1", name: "健康経営優良法人", description: "", official_url: "", category: "health" }];

    expect(findAwardMasterByName("まったく別の称号", awardMaster)).toBeUndefined();
  });
});
