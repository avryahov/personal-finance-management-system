import { describe, expect, it } from "vitest";

import { DEFAULT_LANGUAGE } from "../config/languages.js";
import { resolveInitialLanguage } from "../model/language-preference.js";

describe("resolveInitialLanguage", () => {
  it("uses a previously saved supported language", () => {
    expect(
      resolveInitialLanguage({
        storedLanguage: "en",
        browserLanguages: ["ru-RU"],
        browserLanguage: "ru-RU",
      }),
    ).toBe("en");
  });

  it("uses the first supported browser preference", () => {
    expect(
      resolveInitialLanguage({
        storedLanguage: null,
        browserLanguages: ["de-DE", "en-US", "ru-RU"],
        browserLanguage: "de-DE",
      }),
    ).toBe("en");
  });

  it("uses the primary browser language as a fallback", () => {
    expect(
      resolveInitialLanguage({
        storedLanguage: null,
        browserLanguages: ["de-DE", "fr-FR"],
        browserLanguage: "ru-RU",
      }),
    ).toBe("ru");
  });

  it("uses the application fallback when no language is supported", () => {
    expect(
      resolveInitialLanguage({
        storedLanguage: null,
        browserLanguages: ["de-DE"],
        browserLanguage: "de-DE",
      }),
    ).toBe(DEFAULT_LANGUAGE);
  });

  it("ignores an unsupported saved language", () => {
    expect(
      resolveInitialLanguage({
        storedLanguage: "de",
        browserLanguages: ["en-US"],
        browserLanguage: "ru-RU",
      }),
    ).toBe("en");
  });

  it("supports regional language identifiers", () => {
    expect(
      resolveInitialLanguage({
        storedLanguage: "ru-RU",
        browserLanguages: [],
        browserLanguage: "en-US",
      }),
    ).toBe("ru");
  });
});
