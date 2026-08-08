import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, mock, test } from "bun:test";
import { applyCoords, geocodeAddresses, loadGeoCache } from "../src/scraper/geocoder";
import type { Enterprise } from "../src/types/gbiz";

const tempDir = join(tmpdir(), `local-stars-geocoder-${Date.now()}`);
mkdirSync(tempDir, { recursive: true });

const originalOutputDir = process.env.OUTPUT_DIR;
process.env.OUTPUT_DIR = tempDir;

describe("loadGeoCache", () => {
  test("loads cached coordinates from existing prefecture JSON files", () => {
    const regionalData = new Map<string, Map<string, Enterprise>>([["01", new Map()]]);
    const outputPath = join(tempDir, "01.json");
    writeFileSync(
      outputPath,
      JSON.stringify({ "hojin-infos": [{ address: "東京都千代田区", lat: 35.6895, lng: 139.6917 }] }),
    );

    const cache = loadGeoCache(regionalData);

    expect(cache.get("東京都千代田区")).toEqual({ lat: 35.6895, lng: 139.6917 });
  });
});

describe("applyCoords", () => {
  test("attaches coordinates to companies whose address is present in the cache", () => {
    const regionalData = new Map<string, Map<string, Enterprise>>([
      [
        "01",
        new Map([
          [
            "1",
            { corporate_number: "1", name: "A", address: "東京都千代田区", prefecture: "東京都", certification: [] },
          ],
        ]),
      ],
    ]);

    applyCoords(regionalData, new Map([["東京都千代田区", { lat: 35.6895, lng: 139.6917 }]]));

    const company = regionalData.get("01")?.get("1");
    expect(company?.lat).toBe(35.6895);
    expect(company?.lng).toBe(139.6917);
  });
});

describe("geocodeAddresses", () => {
  test("returns coordinates for successfully geocoded addresses", async () => {
    const normalize = mock((_address: string) => Promise.resolve({ point: { lat: 35.1, lng: 139.2 } }));
    mock.module("@geolonia/normalize-japanese-addresses", () => ({ normalize }));

    const cache = await geocodeAddresses(["東京都千代田区"]);
    expect(cache.get("東京都千代田区")).toEqual({ lat: 35.1, lng: 139.2 });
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
