
/**
 * Formats a number or string as Philippine Peso (₱) currency.
 * Automatically adds commas and two decimal places.
 *
 * Example:
 *  formatPrice(1234.5) => "₱1,234.50"
 */
export const formatPrice = (value?: number | string): string => {
  if (value == null || value === "") return "₱0.00";
  const num = Number(value);

  if (isNaN(num)) return "₱0.00";

  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
  }).format(num);
};