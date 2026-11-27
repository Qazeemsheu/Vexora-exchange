export function readCache(key, ttl) {
  try {
    const item = JSON.parse(localStorage.getItem(key));
    if (!item || Date.now() - item.savedAt > ttl) return null;
    return item.data;
  } catch { return null; }
}

export function writeCache(key, data) {
  try { localStorage.setItem(key, JSON.stringify({ data, savedAt: Date.now() })); } catch { /* storage may be full or disabled */ }
}

export async function fetchJSON(url, timeout = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!response.ok) {
      const error = new Error(response.status === 429 ? 'The data provider is receiving too many requests. Please try again shortly.' : `The data provider returned ${response.status}.`);
      error.status = response.status;
      throw error;
    }
    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('The request timed out. Check your connection and try again.');
    throw error;
  } finally { clearTimeout(timer); }
}
