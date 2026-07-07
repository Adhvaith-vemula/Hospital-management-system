import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Lightweight offline cache. We persist the last successful response for a given
 * key so screens can render immediately (and stay usable on poor hospital WiFi)
 * while a fresh request is in flight, and fall back to it when the network fails.
 */

const PREFIX = "cache:v1:";

interface CacheEnvelope<T> {
  savedAt: number; // epoch ms
  data: T;
}

export async function writeCache<T>(key: string, data: T): Promise<void> {
  try {
    const envelope: CacheEnvelope<T> = { savedAt: Date.now(), data };
    await AsyncStorage.setItem(PREFIX + key, JSON.stringify(envelope));
  } catch {
    // Caching is best-effort; ignore write failures.
  }
}

export interface CachedResult<T> {
  data: T;
  savedAt: number;
}

export async function readCache<T>(key: string): Promise<CachedResult<T> | null> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const envelope = JSON.parse(raw) as CacheEnvelope<T>;
    return { data: envelope.data, savedAt: envelope.savedAt };
  } catch {
    return null;
  }
}

/** Remove every cached entry (used on logout so the next user starts clean). */
export async function clearCache(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const ours = keys.filter((k) => k.startsWith(PREFIX));
    if (ours.length) await AsyncStorage.multiRemove(ours);
  } catch {
    // ignore
  }
}

/** Human phrasing for how stale cached data is, e.g. "2 min ago". */
export function savedAgo(savedAt: number): string {
  const secs = Math.max(0, Math.floor((Date.now() - savedAt) / 1000));
  if (secs < 60) return "just now";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}
