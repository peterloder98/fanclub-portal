import { describe, expect, it } from "vitest";
import { germanUploadErrorMessage, isRawBrowserNetworkError } from "./browser-fetch-error";

describe("isRawBrowserNetworkError", () => {
  it("erkennt Failed to fetch", () => {
    expect(isRawBrowserNetworkError(new TypeError("Failed to fetch"))).toBe(true);
  });

  it("erkennt AbortError", () => {
    const err = new Error("The operation was aborted.");
    err.name = "AbortError";
    expect(isRawBrowserNetworkError(err)).toBe(true);
  });

  it("lässt fachliche Fehler durch", () => {
    expect(isRawBrowserNetworkError(new Error("Beleg: maximal 10 MB."))).toBe(false);
  });
});

describe("germanUploadErrorMessage", () => {
  it("übersetzt Failed to fetch", () => {
    const msg = germanUploadErrorMessage(new TypeError("Failed to fetch"));
    expect(msg).not.toMatch(/failed to fetch/i);
    expect(msg).toMatch(/Beleg konnte nicht hochgeladen werden/);
  });

  it("behält deutsche Fachmeldungen", () => {
    expect(germanUploadErrorMessage(new Error("Beleg: maximal 10 MB."))).toBe(
      "Beleg: maximal 10 MB.",
    );
  });
});
