/**
 * Checks whether a value contains a meaningful required input.
 *
 * Nullish values, empty strings, whitespace-only strings and empty arrays
 * are considered absent. Other values, including 0 and false, are present.
 *
 * @param {*} value - Value to validate.
 * @returns {boolean} Whether the value satisfies the required constraint.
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
