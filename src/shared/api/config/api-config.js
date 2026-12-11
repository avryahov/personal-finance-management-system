import { environment } from "../../config/environment.js";

export const API_CONFIG = Object.freeze({
  baseURL: environment.apiBaseUrl,

  timeout: 15000,

  headers: Object.freeze({
    Accept: "application/json",
  }),
});
