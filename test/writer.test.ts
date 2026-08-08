import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "bun:test";
import { writeOutputFiles } from "../src/scraper/writer";
import type { Enterprise } from "../src/types/gbiz";

const tempDir = join(tmpdir(), `local-stars-writer-${Date.now()}`);
mkdirSync(tempDir, { recursive: true });

const originalOutputDir = process.env.OUTPUT_DIR;
process.env.OUTPUT_DIR = tempDir;

describe("writeOutputFiles", () => {
  test("writes json files for each prefecture and creates the output directory", () => {
    const regionalData = new Map<string, Map<string, Enterprise>>([
      [
        "01",
        new Map([
          [
            "1",
            {
              corporate_number: "1",
              name: "A",
              address: "北海道札幌市",
              prefecture: "北海道",
              certification: [],
              lat: 43.0642,
              lng: 141.3469,
            },
          ],
        ]),
      ],
      [
        "13",
        new Map([
          [
            "2",
            {
              corporate_number: "2",
              name: "B",
              address: "東京都千代田区",
              prefecture: "東京都",
              certification: [],
              lat: 35.6895,
              lng: 139.6917,
            },
          ],
        ]),
      ],
    ]);

    writeOutputFiles(regionalData);

    expect(existsSync(tempDir)).toBe(true);
    expect(existsSync(join(tempDir, "01.json"))).toBe(true);
    expect(existsSync(join(tempDir, "13.json"))).toBe(true);

    const output = JSON.parse(readFileSync(join(tempDir, "01.json"), "utf8"));
    expect(output["hojin-infos"]).toHaveLength(1);
  });
});

process.on("exit", () => {
  rmSync(tempDir, { recursive: true, force: true });
  if (originalOutputDir === undefined) {
    delete process.env.OUTPUT_DIR;
  } else {
    process.env.OUTPUT_DIR = originalOutputDir;
  }
});
