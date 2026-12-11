import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  setRegionalLocale,
  setTimeZone,
} from "../../../config/formatting-preferences.js";
import { formatDateTime } from "../format-date-time.js";

describe("formatDateTime", () => {
  beforeEach(() => {
    localStorage.clear();
    setRegionalLocale("en-US");
    setTimeZone("UTC");
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("formats an ISO 8601 date-time string", () => {
    expect(formatDateTime("2026-12-11T21:30:00Z")).toBe(
      "Dec 11, 2026, 9:30 PM",
    );
  });

  it("formats a Date instance", () => {
    expect(formatDateTime(new Date("2026-12-11T21:30:00Z"))).toBe(
      "Dec 11, 2026, 9:30 PM",
    );
  });

  it("formats a timestamp in milliseconds", () => {
    const timestamp = Date.parse("2026-12-11T21:30:00Z");

    expect(formatDateTime(timestamp)).toBe("Dec 11, 2026, 9:30 PM");
  });

  it("uses the configured regional locale", () => {
    setRegionalLocale("de-DE");

    expect(formatDateTime("2026-12-11T21:30:00Z")).toBe("11. Dez. 2026, 21:30");
  });

  it("uses the configured time zone", () => {
    setTimeZone("Europe/Amsterdam");

    expect(formatDateTime("2026-12-11T21:30:00Z")).toBe(
      "Dec 11, 2026, 10:30 PM",
    );
  });

  it("converts the date when the configured time zone crosses midnight", () => {
    setTimeZone("Europe/Amsterdam");

    expect(formatDateTime("2026-12-11T23:30:00Z")).toBe(
      "Dec 12, 2026, 12:30 AM",
    );
  });

  it("supports custom formatting options", () => {
    expect(
      formatDateTime("2026-12-11T21:30:00Z", {
        month: "long",
        hour: "2-digit",
      }),
    ).toBe("December 11, 2026 at 09:30 PM");
  });

  it("accepts an ISO 8601 string with an explicit UTC offset", () => {
    expect(formatDateTime("2026-12-11T22:30:00+01:00")).toBe(
      "Dec 11, 2026, 9:30 PM",
    );
  });

  it("rejects a date-only string", () => {
    expect(() => formatDateTime("2026-12-11")).toThrow(TypeError);
  });

  it("rejects a date-time string without an explicit time zone", () => {
    expect(() => formatDateTime("2026-12-11T21:30:00")).toThrow(TypeError);
  });

  it("rejects an invalid string format", () => {
    expect(() => formatDateTime("11-12-2026 21:30")).toThrow(TypeError);
  });

  it("rejects an invalid calendar date", () => {
    expect(() => formatDateTime("2026-02-29T12:00:00Z")).toThrow(RangeError);
  });

  it("rejects an invalid time", () => {
    expect(() => formatDateTime("2026-12-11T25:30:00Z")).toThrow(RangeError);
  });

  it("rejects an invalid time zone offset", () => {
    expect(() => formatDateTime("2026-12-11T21:30:00+25:00")).toThrow(
      RangeError,
    );
  });

  it("rejects an invalid Date instance", () => {
    expect(() => formatDateTime(new Date("invalid"))).toThrow(RangeError);
  });

  it("rejects NaN as a timestamp", () => {
    expect(() => formatDateTime(Number.NaN)).toThrow(RangeError);
  });

  it("rejects unsupported input types", () => {
    expect(() => formatDateTime(null)).toThrow(TypeError);
    expect(() => formatDateTime(undefined)).toThrow(TypeError);
    expect(() => formatDateTime({})).toThrow(TypeError);
  });
});
