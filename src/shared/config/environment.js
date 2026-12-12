const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

if (!rawApiBaseUrl) {
  throw new Error(
    "VITE_API_BASE_URL is not configured. Check your .env.local file.",
  );
}

let parsedApiUrl;

try {
  parsedApiUrl = new URL(rawApiBaseUrl);
} catch {
  throw new Error("VITE_API_BASE_URL must contain a valid absolute URL.");
}

if (!["http:", "https:"].includes(parsedApiUrl.protocol)) {
  throw new Error("VITE_API_BASE_URL must use HTTP or HTTPS protocol.");
}

/**
 * Параметры окружения приложения.
 *
 * Значения вычисляются при сборке из переменных окружения Vite.
 *
 * @type {{
 *   mode: string,
 *   isDevelopment: boolean,
 *   isProduction: boolean,
 *   apiBaseUrl: string,
 * }}
 */
export const environment = Object.freeze({
  mode: import.meta.env.MODE,
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  apiBaseUrl: parsedApiUrl.href.replace(/\/+$/, ""),
});
