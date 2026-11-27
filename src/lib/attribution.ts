/**
 * Browser-side UTM attribution.
 *
 * The old site was a single page with a modal, so UTMs were always in the
 * URL at submit time. The multi-page site keeps the most recent UTM set seen
 * in this browser tab (sessionStorage) so a visitor who lands on
 * /?utm_source=x and then navigates to /apply is still attributed.
 * Precedence at submit: UTMs in the current URL, then the stored set.
 */
import { UTM_KEYS, type UtmParams } from "@/lib/lead/schema";

const STORAGE_KEY = "summit:utm";

function fromSearch(search: string): UtmParams {
  const params = new URLSearchParams(search);
  const result: UtmParams = {};
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value) result[key] = value;
  }
  return result;
}

/** Call on navigation. Stores UTMs only when the current URL has some. */
export function rememberUtmFromLocation() {
  if (typeof window === "undefined") return;
  const utm = fromSearch(window.location.search);
  if (Object.keys(utm).length === 0) return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(utm));
  } catch {
    // Storage can be unavailable (privacy modes). Attribution then relies on the URL.
  }
}

export function readUtm(): UtmParams {
  if (typeof window === "undefined") return {};
  const current = fromSearch(window.location.search);
  if (Object.keys(current).length > 0) return current;
  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    if (!stored) return {};
    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== "object" || parsed === null) return {};
    const result: UtmParams = {};
    for (const key of UTM_KEYS) {
      const value = (parsed as Record<string, unknown>)[key];
      if (typeof value === "string" && value) result[key] = value;
    }
    return result;
  } catch {
    return {};
  }
}
