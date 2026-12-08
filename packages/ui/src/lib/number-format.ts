// How a number, currency or percent value is formatted. `DataTable`'s cells,
// its number filter and `NumberInput` all read their `Intl` options from here,
// so the same value reads the same in each.

/** What a numeric value means: a plain number, an amount of money, or a fraction shown as a percentage. */
export type NumberValueType = "number" | "currency" | "percent"

/**
 * The `Intl.NumberFormat` options for a value type, with `format` laid over
 * them. A currency is `currency` (default `"USD"`); a percent shows at most
 * one decimal, as 0.125 reads "12.5%".
 */
export function numberFormatOptions(
  valueType: NumberValueType,
  { currency = "USD", format }: { currency?: string; format?: Intl.NumberFormatOptions } = {}
): Intl.NumberFormatOptions {
  switch (valueType) {
    case "currency":
      return { style: "currency", currency, ...format }
    case "percent":
      // 0.25 is 25%, as Intl reads it.
      return { style: "percent", maximumFractionDigits: 1, ...format }
    default:
      return { ...format }
  }
}

/** A value as its type formats it in `locale`. */
export function formatNumberValue(
  value: number,
  valueType: NumberValueType,
  { locale, currency, format }: { locale: string; currency?: string; format?: Intl.NumberFormatOptions }
): string {
  return new Intl.NumberFormat(locale, numberFormatOptions(valueType, { currency, format })).format(value)
}
