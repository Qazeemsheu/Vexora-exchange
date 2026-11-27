import { API, CACHE_TTL } from './apiConfig';
import { fetchJSON, readCache, writeCache } from '../utils/cache';

export async function getCurrencies() {
  const cached = readCache('vexora_currencies_v2', CACHE_TTL.currencies);
  if (cached) return cached;
  const data = await fetchJSON(`${API.currency}/currencies`);
  const currencies = Array.isArray(data) ? data.map((item) => ({
    code: item.currency || item.code || item.iso_code,
    name: item.name || item.currency_name || item.currency,
    symbol: item.symbol || item.currency || item.code
  })).filter((item) => item.code && item.name) : [];
  if (!currencies.length) throw new Error('The currency provider returned an unexpected currency list.');
  currencies.sort((a, b) => a.code.localeCompare(b.code));
  writeCache('vexora_currencies_v2', currencies);
  return currencies;
}

export async function getRate(from, to) {
  if (from === to) return { base: from, quote: to, rate: 1, date: new Date().toISOString().slice(0, 10) };
  const key = `vexora_fx_${from}_${to}`;
  const cached = readCache(key, CACHE_TTL.fx);
  if (cached) return cached;
  const data = await fetchJSON(`${API.currency}/rate/${encodeURIComponent(from.toLowerCase())}/${encodeURIComponent(to.toLowerCase())}`);
  if (!data || typeof data.rate !== 'number') throw new Error(`No reference rate is currently available for ${from} to ${to}.`);
  const result = { base: data.base?.toUpperCase() || from, quote: data.quote?.toUpperCase() || to, rate: data.rate, date: data.date };
  writeCache(key, result);
  return result;
}

export async function getRateSeries(from, to, startDate, endDate) {
  const params = new URLSearchParams({ from: startDate, to: endDate, base: from.toLowerCase(), quotes: to.toLowerCase() });
  const data = await fetchJSON(`${API.currency}/rates?${params}`);
  if (!Array.isArray(data)) throw new Error('Historical currency data was returned in an unexpected format.');
  return data.filter((row) => typeof row.rate === 'number').map((row) => ({ date: row.date, rate: row.rate }));
}
