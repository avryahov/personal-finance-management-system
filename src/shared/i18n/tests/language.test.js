import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { LANGUAGE_STORAGE_KEY } from "../config/languages.js";
import {
  changeAppLanguage,
  getCurrentLanguage,
  getCurrentLocale,
  i18n,
} from "../index.js";

describe("application language", () => {
  beforeEach(async () => {
    localStorage.clear();
    await changeAppLanguage("ru");
  });

  afterEach(async () => {
    await changeAppLanguage("ru");
    localStorage.clear();
  });

  it("changes the active language", async () => {
    await changeAppLanguage("en");

    expect(getCurrentLanguage()).toBe("en");
  });

  it("updates the Intl locale when the language changes", async () => {
    await changeAppLanguage("en");

    expect(getCurrentLocale()).toBe("en-US");

    await changeAppLanguage("ru");

    expect(getCurrentLocale()).toBe("ru-RU");
  });

  it("persists an explicit language selection", async () => {
    await changeAppLanguage("en");

    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("en");
  });

  it("loads translations for the active language", async () => {
    await changeAppLanguage("en");

    expect(i18n.t("actions.save")).toBe("Save");

    await changeAppLanguage("ru");

    expect(i18n.t("actions.save")).toBe("Сохранить");
  });

  it("rejects unsupported languages", async () => {
    await expect(changeAppLanguage("de")).rejects.toThrow(RangeError);

    expect(getCurrentLanguage()).toBe("ru");
  });
});
