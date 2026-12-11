import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  getRegionalLocale,
  getTimeZone,
  setRegionalLocale,
  setTimeZone,
} from "../formatting-preferences.js";

const REGIONAL_LOCALE_KEY = "pfms.regionalLocale";
const TIME_ZONE_KEY = "pfms.timeZone";

describe("formatting preferences", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it("uses the system locale when no preference is saved", () => {
    const systemLocale = new Intl.DateTimeFormat().resolvedOptions().locale;

    expect(getRegionalLocale()).toBe(systemLocale);
  });

  it("saves and returns a canonical regional locale", () => {
    expect(setRegionalLocale("en-gb")).toBe(true);
    expect(localStorage.getItem(REGIONAL_LOCALE_KEY)).toBe("en-GB");
    expect(getRegionalLocale()).toBe("en-GB");
  });

  it("rejects an invalid regional locale", () => {
    expect(() => setRegionalLocale("en_US")).toThrow(RangeError);
  });

  it("does not silently accept an invalid saved locale", () => {
    localStorage.setItem(REGIONAL_LOCALE_KEY, "invalid_locale");

    expect(() => getRegionalLocale()).toThrow(RangeError);
  });

  it("uses the system time zone when no preference is saved", () => {
    const systemTimeZone = new Intl.DateTimeFormat().resolvedOptions().timeZone;

    expect(getTimeZone()).toBe(systemTimeZone);
  });

  it("saves and returns a canonical time zone", () => {
    expect(setTimeZone("Europe/Amsterdam")).toBe(true);
    expect(localStorage.getItem(TIME_ZONE_KEY)).toBe("Europe/Amsterdam");
    expect(getTimeZone()).toBe("Europe/Amsterdam");
  });

  it("rejects an invalid time zone", () => {
    expect(() => setTimeZone("Mars/Olympus")).toThrow(RangeError);
  });

  it("does not silently accept an invalid saved time zone", () => {
    localStorage.setItem(TIME_ZONE_KEY, "Mars/Olympus");

    expect(() => getTimeZone()).toThrow(RangeError);
  });

  it("uses system settings when browser storage is unavailable", () => {
    vi.stubGlobal("window", undefined);

    expect(getRegionalLocale()).toBe(
      new Intl.DateTimeFormat().resolvedOptions().locale,
    );

    expect(getTimeZone()).toBe(
      new Intl.DateTimeFormat().resolvedOptions().timeZone,
    );

    expect(setRegionalLocale("en-GB")).toBe(false);
    expect(setTimeZone("Europe/Amsterdam")).toBe(false);
  });
});
