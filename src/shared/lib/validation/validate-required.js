/**
 * Проверяет, содержит ли значение осмысленный ввод для обязательного поля.
 *
 * Nullish-значения, пустые строки, строки только из пробельных символов
 * и пустые массивы считаются отсутствующими. Остальные значения,
 * включая 0 и false, считаются присутствующими.
 *
 * @param {*} value - Проверяемое значение.
 * @returns {boolean} Признак соответствия требованию обязательности.
 */
export function validateRequired(value) {
  if (value === null || value === undefined) {
    return false;
  }

  if (typeof value === "string") {
    return value.trim().length > 0;
  }

  if (Array.isArray(value)) {
    return value.length > 0;
  }

  return true;
}
