import { environment } from "../../config/environment.js";

/**
 * Базовая конфигурация HTTP-клиента.
 *
 * Базовый URL берётся из окружения, время ожидания ответа — 15 секунд,
 * ответы запрашиваются в формате JSON.
 *
 * @type {{
 *   baseURL: string,
 *   timeout: number,
 *   headers: { Accept: string },
 * }}
 */
export const API_CONFIG = Object.freeze({
  baseURL: environment.apiBaseUrl,

  timeout: 15000,

  headers: Object.freeze({
    Accept: "application/json",
  }),
});
