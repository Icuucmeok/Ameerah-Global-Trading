import { CountryConfig, CurrencyCode } from '../types/marketplace';

export const DEFAULT_COUNTRY_ID = 'qatar';
export const DEFAULT_COUNTRY_CODE = 'QA';
export const DEFAULT_CURRENCY: CurrencyCode = 'QAR';

async function fetchJsonWithTimeout(
  url: string,
  timeoutMs = 3000
): Promise<Record<string, unknown> | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown>;
    return data;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Detects the visitor's 2-letter ISO country code from their public IP
 * using resilient HTTPS geolocation endpoints. Returns null if unavailable.
 */
export async function detectVisitorCountryCode(): Promise<string | null> {
  const primary = await fetchJsonWithTimeout('https://ipwho.is/');
  if (
    primary &&
    primary.success !== false &&
    typeof primary.country_code === 'string' &&
    primary.country_code.trim().length === 2
  ) {
    return primary.country_code.trim().toUpperCase();
  }

  const secondary = await fetchJsonWithTimeout(
    'https://get.geojs.io/v1/ip/country.json'
  );
  if (
    secondary &&
    typeof secondary.country === 'string' &&
    secondary.country.trim().length === 2
  ) {
    return secondary.country.trim().toUpperCase();
  }

  const tertiary = await fetchJsonWithTimeout('https://ipapi.co/json/');
  if (
    tertiary &&
    typeof tertiary.country_code === 'string' &&
    tertiary.country_code.trim().length === 2
  ) {
    return tertiary.country_code.trim().toUpperCase();
  }

  return null;
}

/**
 * Matches a detected ISO country code against the active marketplace countries.
 * If the visitor's country is not in the list (or detection failed), defaults to Qatar.
 */
export function resolveCountryByIso(
  isoCode: string | null,
  countries: CountryConfig[]
): { country: CountryConfig; matchedFromIp: boolean } {
  const normalized = isoCode?.trim().toUpperCase() ?? '';
  if (normalized) {
    const matched = countries.find(
      (c) => c.active && c.code.toUpperCase() === normalized
    );
    if (matched) {
      return { country: matched, matchedFromIp: true };
    }
  }

  const qatarFallback =
    countries.find((c) => c.id === DEFAULT_COUNTRY_ID) ??
    countries.find((c) => c.code.toUpperCase() === DEFAULT_COUNTRY_CODE) ??
    countries.find((c) => c.role === 'importing' && c.active) ??
    countries[0];

  return { country: qatarFallback, matchedFromIp: false };
}
