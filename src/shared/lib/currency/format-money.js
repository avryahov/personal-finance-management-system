import { getRegionalLocale } from "./../../config/formatting-preferences.js";
import { getCurrencyFractionDigits } from "./get-currency-fraction-digits.js";

/**
 * Форматирует точную денежную сумму, представленную
 * в минимальных единицах валюты.
 *
 * Входное значение — строка с целым числом минимальных единиц.
 * Для всей денежной арифметики используется BigInt. Перевод денежного
 * значения в Number не выполняется.
 *
 * Валюта передаётся вызывающей стороной явно. Бизнес-проверка
 * допустимости валюты относится к соответствующей сущности.
 *
 * @param {string} amountMinorUnits - Целая сумма в минимальных единицах валюты.
 * @param {string} currency - Код валюты.
 * @returns {string} Локализованная денежная сумма.
 * @throws {TypeError} Если amountMinorUnits или currency имеют некорректный тип.
 * @throws {RangeError} Если сумма или валюта некорректны.
 *
 * @example
 * // При региональной локали "en-US":
 * formatMoney('12345', 'USD'); // "$123.45"
 *
 * @example
 * // При региональной локали "en-US":
 * formatMoney('-1', 'USD'); // "-$0.01"
 *
 * @example
 * // Большие значения сохраняют целочисленную точность:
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

  // Используем шаблон со знаком, чтобы сохранить отрицательный денежный
  // формат локали, включая суммы меньше одной основной единицы валюты.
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
