import { API, CACHE_TTL } from './apiConfig';
import { fetchJSON, readCache, writeCache } from '../utils/cache';

export async function getCryptoTickers() {
  const cached = readCache('vexora_crypto_tickers', CACHE_TTL.crypto);
  if (cached) return cached;
  const data = await fetchJSON(`${API.crypto}/tickers?quotes=USD`);
  if (!Array.isArray(data)) throw new Error('The crypto provider returned an unexpected market response.');
  writeCache('vexora_crypto_tickers', data);
  return data;
}

export async function getCryptoList() {
  const cached = readCache('vexora_crypto_list', CACHE_TTL.cryptoList);
  if (cached) return cached;
  const data = await fetchJSON(`${API.crypto}/coins`);
  if (!Array.isArray(data)) throw new Error('The crypto provider returned an unexpected coin list.');
  const active = data.filter((coin) => coin.is_active && coin.type === 'coin');
  writeCache('vexora_crypto_list', active);
  return active;
}

export async function getCryptoHistory(coinId, start, interval = '1d') {
  const params = new URLSearchParams({ start, interval, quote: 'USD' });
  const data = await fetchJSON(`${API.crypto}/tickers/${encodeURIComponent(coinId)}/historical?${params}`);
  if (!Array.isArray(data)) throw new Error('Historical crypto data was returned in an unexpected format.');
  return data;
}
