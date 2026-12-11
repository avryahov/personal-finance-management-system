import axios from "axios";

import { ApiError } from "./api-error.js";

const getServerMessage = (data) => {
  if (typeof data === "string" && data.trim()) {
    return data;
  }

  if (data && typeof data === "object") {
    const message = data.message ?? data.error;

    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return null;
};

/**
 * Преобразует ошибку Axios в общую модель ApiError.
 *
 * Ошибки отмены запроса возвращаются без изменений.
 *
 * @param {unknown} error
 * @returns {ApiError | Error}
 */
export const normalizeApiError = (error) => {
  if (axios.isCancel(error) || error?.code === "ERR_CANCELED") {
    return error;
  }

  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const response = error.response;

    if (response) {
      return new ApiError({
        kind: "HTTP",
        message:
          getServerMessage(response.data) ??
          error.message ??
          `HTTP error ${response.status}`,
        status: response.status,
        code: error.code ?? null,
        data: response.data,
        cause: error,
      });
    }

    const isTimeout =
      error.code === "ECONNABORTED" || error.code === "ETIMEDOUT";

    return new ApiError({
      kind: "NETWORK",
      message: isTimeout
        ? "Превышено время ожидания ответа API."
        : "Не удалось связаться с API-сервером.",
      code: error.code ?? null,
      cause: error,
    });
  }

  return new ApiError({
    kind: "UNKNOWN",
    message:
      error instanceof Error && error.message
        ? error.message
        : "Произошла неизвестная ошибка.",
    cause: error,
  });
};
