import { getRegionalLocale } from "./../../config/formatting-preferences.js";
import { getCurrencyFractionDigits } from "./get-currency-fraction-digits.js";

/**
 * Formats an exact monetary amount represented in minor currency units.
 *
 * The input is a string containing an integer number of minor units.
 * BigInt is used for all monetary arithmetic. No conversion of the monetary
 * value to Number is performed.
 *
 * The currency is supplied explicitly by the caller. Business validation
 * of currency membership belongs to the corresponding entity.
 *
 * @param {string} amountMinorUnits - Integer amount in minor currency units.
 * @param {string} currency - Currency code.
 * @returns {string} Localized monetary amount.
 * @throws {TypeError} If amountMinorUnits or currency has an invalid type.
 * @throws {RangeError} If the amount or currency is invalid.
 *
 * @example
 * // With regional locale "en-US":
 * formatMoney('12345', 'USD'); // "$123.45"
 *
 * @example
 * // With regional locale "en-US":
 * formatMoney('-1', 'USD'); // "-$0.01"
 *
 * @example
 * // Large values retain integer precision:
 * formatMoney('123456789012345678901', 'USD');
 */
export function formatMoney(amountMinorUnits, currency) {
  if (
    typeof amountMinorUnits !== "string" ||
    !/^-?\d+$/.test(amountMinorUnits)
  ) {
    throw new TypeError(
      "Money amount must be a string containing an integer number of minor units.",
    );
  }

  if (typeof currency !== "string" || !currency.trim()) {
    throw new TypeError("Currency must be a non-empty string.");
  }

  const normalizedCurrency = currency.trim().toUpperCase();
  const fractionDigits = getCurrencyFractionDigits(normalizedCurrency);
  const locale = getRegionalLocale();

  const amount = BigInt(amountMinorUnits);
  const isNegative = amount < 0n;
  const absoluteAmount = isNegative ? -amount : amount;

  const divisor = 10n ** BigInt(fractionDigits);
  const integerAmount = absoluteAmount / divisor;
  const fractionalAmount = absoluteAmount % divisor;

  const currencyFormatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: normalizedCurrency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });

  // Use a signed template to preserve the locale's negative currency pattern,
  // including negative amounts smaller than one major currency unit.
  const templateParts = currencyFormatter.formatToParts(isNegative ? -1n : 1n);

  const integerFormatter = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  });

  const integerParts = integerFormatter.formatToParts(integerAmount);

  const digitFormatter = new Intl.NumberFormat(locale, {
    useGrouping: false,
    maximumFractionDigits: 0,
  });

  const localizedDigits = Array.from({ length: 10 }, (_, digit) =>
    digitFormatter.format(digit),
  );

  const fractionString = fractionalAmount
    .toString()
    .padStart(fractionDigits, "0");

  const localizedFraction = [...fractionString]
    .map((digit) => localizedDigits[Number(digit)])
    .join("");

  const resultParts = [];
  let integerInserted = false;

  for (const part of templateParts) {
    if (part.type === "integer" || part.type === "group") {
      if (!integerInserted) {
        resultParts.push(...integerParts);
        integerInserted = true;
      }

      continue;
    }

    if (part.type === "fraction") {
      resultParts.push({
        ...part,
        value: localizedFraction,
      });

      continue;
    }

    resultParts.push(part);
  }

  return resultParts.map((part) => part.value).join("");
}
