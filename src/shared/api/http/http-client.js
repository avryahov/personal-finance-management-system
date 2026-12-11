import axios from "axios";

import { API_CONFIG } from "../config/api-config.js";
import { normalizeApiError } from "../errors/normalize-api-error.js";

const axiosInstance = axios.create(API_CONFIG);

axiosInstance.interceptors.response.use(
  (response) => response,

  (error) => Promise.reject(normalizeApiError(error)),
);

export const httpClient = axiosInstance;
