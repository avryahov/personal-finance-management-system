/**
 * @typedef {'HTTP' | 'NETWORK' | 'UNKNOWN'} ApiErrorKind
 */

/**
 * Структурированная ошибка API.
 */
export class ApiError extends Error {
  /**
   * @param {{
   *   kind: ApiErrorKind,
   *   message: string,
   *   status?: number | null,
   *   code?: string | null,
   *   data?: unknown,
   *   cause?: unknown,
   * }} options
   */
  constructor({
    kind,
    message,
    status = null,
    code = null,
    data = null,
    cause = null,
  }) {
    super(message);

    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.code = code;
    this.data = data;
    this.cause = cause;

    this.isHttpError = kind === "HTTP";
    this.isNetworkError = kind === "NETWORK";
  }
}
