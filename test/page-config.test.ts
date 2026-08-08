import { describe, expect, test } from "bun:test";
import "./setup-dom";
import { buildPrefecturePagePath, getPageConfig, resolveAssetPath } from "../src/web/page-config";

describe("getPageConfig", () => {
  test("returns defaults when no page data attributes are present", () => {
    document.documentElement.removeAttribute("data-asset-base");
    document.documentElement.removeAttribute("data-pref-code");

    expect(getPageConfig()).toEqual({
      assetBase: ".",
      fixedPrefCode: "",
      isFixedPrefPage: false,
    });
  });

  test("reads asset base and fixed prefecture code from the document root", () => {
    document.documentElement.setAttribute("data-asset-base", "/docs/");
    document.documentElement.setAttribute("data-pref-code", "13");

    expect(getPageConfig()).toEqual({
      assetBase: "/docs",
      fixedPrefCode: "13",
      isFixedPrefPage: true,
    });
  });
});

describe("resolveAssetPath", () => {
  test("returns a browser-relative path for the current document", () => {
    document.documentElement.setAttribute("data-asset-base", ".");
    document.documentElement.removeAttribute("data-pref-code");

    expect(resolveAssetPath("style.css")).toBe("./style.css");
  });

  test("returns a root-relative path when the asset base is slash", () => {
    document.documentElement.setAttribute("data-asset-base", "/");

    expect(resolveAssetPath("app.js")).toBe("/app.js");
  });

  test("prefixes asset paths with the configured base", () => {
    document.documentElement.setAttribute("data-asset-base", "/assets");

    expect(resolveAssetPath("app.js")).toBe("/assets/app.js");
  });
});

describe("buildPrefecturePagePath", () => {
  test("builds a fixed-prefecture page path for pref pages", () => {
    document.documentElement.setAttribute("data-asset-base", ".");
    document.documentElement.setAttribute("data-pref-code", "13");

    expect(buildPrefecturePagePath("14")).toBe("../14/");
  });

  test("builds a general page path for the main app", () => {
    document.documentElement.removeAttribute("data-pref-code");

    expect(buildPrefecturePagePath("14")).toBe("./pref/14/");
  });
});
