export const numberFormat = (value, maximumFractionDigits = 6) => new Intl.NumberFormat(undefined, { maximumFractionDigits, minimumFractionDigits: 0 }).format(value);
export const moneyFormat = (value, currency = 'USD') => {
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: value < 1 ? 8 : 2 }).format(value); }
  catch { return `${numberFormat(value)} ${currency}`; }
};
export const dateTime = (value) => value ? new Date(value).toLocaleString() : 'Not available';
export const currencyFlag = (code) => {
  const map = { NGN: '🇳🇬', USD: '🇺🇸', GBP: '🇬🇧', EUR: '🇪🇺', GHS: '🇬🇭', ZAR: '🇿🇦', CAD: '🇨🇦', AUD: '🇦🇺', JPY: '🇯🇵', CNY: '🇨🇳', INR: '🇮🇳', AED: '🇦🇪', SAR: '🇸🇦', KES: '🇰🇪', CHF: '🇨🇭' };
  return map[code] || '◉';
};
