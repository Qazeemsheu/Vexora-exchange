export const API = {
  currency: 'https://api.frankfurter.dev/v2',
  crypto: 'https://api.coinpaprika.com/v1'
};

export const CACHE_TTL = {
  currencies: 24 * 60 * 60 * 1000,
  fx: 60 * 60 * 1000,
  crypto: 5 * 60 * 1000,
  cryptoList: 24 * 60 * 60 * 1000
};
