/**
 * GS1 GTIN Mod-10 check-digit utilities, GTIN-14 normalization,
 * and GS1 Digital Link URI parser/builder (`/01/{gtin14}[/10/{lot}][/21/{serial}]`).
 */

export type GtinFormat = 'GTIN-8' | 'GTIN-12' | 'GTIN-13' | 'GTIN-14';

export interface GtinValidationResult {
  valid: boolean;
  raw: string;
  normalizedGtin14?: string;
  format?: GtinFormat;
  checkDigit?: string;
  expectedCheckDigit?: string;
  error?: string;
}

export interface Gs1DigitalLinkInput {
  baseUrl?: string;
  gtin: string;
  lot?: string;
  serial?: string;
  query?: Record<string, string>;
}

export interface ParsedGs1DigitalLink {
  valid: boolean;
  gtinRaw?: string;
  gtin14?: string;
  format?: GtinFormat;
  lot?: string;
  serial?: string;
  query: Record<string, string>;
  canonicalPath?: string;
  error?: string;
}

const VALID_GTIN_LENGTHS = new Set([8, 12, 13, 14]);
const FORMAT_BY_LENGTH: Record<number, GtinFormat> = {
  8: 'GTIN-8',
  12: 'GTIN-12',
  13: 'GTIN-13',
  14: 'GTIN-14',
};

/**
 * Strips whitespace/hyphens from a raw GTIN string without hiding non-digit invalid chars.
 */
function sanitizeGtinInput(raw: string): string {
  return raw.trim().replace(/[\s-]+/g, '');
}

/**
 * Computes the GS1 Mod-10 check digit for a GTIN payload excluding its trailing check digit.
 * Accepts 7, 11, 12, or 13 numeric digits.
 */
export function computeGtinCheckDigit(digitsWithoutCheck: string): string {
  const cleaned = sanitizeGtinInput(digitsWithoutCheck);
  if (!/^\d+$/.test(cleaned) || !VALID_GTIN_LENGTHS.has(cleaned.length + 1)) {
    throw new Error(
      `Invalid GTIN base length (${cleaned.length}). Expected 7, 11, 12, or 13 digits before check digit.`
    );
  }

  let sum = 0;
  // Walk right-to-left: rightmost digit before check digit gets weight 3, alternating 3, 1, 3, 1...
  for (let i = 0; i < cleaned.length; i++) {
    const char = cleaned.charAt(cleaned.length - 1 - i);
    const digit = char.charCodeAt(0) - 48;
    const weight = i % 2 === 0 ? 3 : 1;
    sum += digit * weight;
  }

  const check = (10 - (sum % 10)) % 10;
  return String(check);
}

/**
 * Validates a GTIN-8, GTIN-12, GTIN-13, or GTIN-14 string against GS1 length and Mod-10 rules.
 */
export function validateGtin(rawGtin: string): GtinValidationResult {
  if (typeof rawGtin !== 'string' || rawGtin.trim().length === 0) {
    return { valid: false, raw: String(rawGtin ?? ''), error: 'GTIN is required.' };
  }

  const cleaned = sanitizeGtinInput(rawGtin);
  if (!/^\d+$/.test(cleaned)) {
    return {
      valid: false,
      raw: rawGtin,
      error: 'GTIN must contain only numeric digits.',
    };
  }

  const format = FORMAT_BY_LENGTH[cleaned.length];
  if (!format) {
    return {
      valid: false,
      raw: rawGtin,
      error: `Unsupported GTIN length (${cleaned.length}). Expected 8, 12, 13, or 14 digits.`,
    };
  }

  const payload = cleaned.slice(0, -1);
  const actualCheckDigit = cleaned.slice(-1);
  const expectedCheckDigit = computeGtinCheckDigit(payload);

  if (actualCheckDigit !== expectedCheckDigit) {
    return {
      valid: false,
      raw: rawGtin,
      format,
      checkDigit: actualCheckDigit,
      expectedCheckDigit,
      error: `Invalid Mod-10 check digit: got ${actualCheckDigit}, expected ${expectedCheckDigit}.`,
    };
  }

  return {
    valid: true,
    raw: rawGtin,
    format,
    checkDigit: actualCheckDigit,
    expectedCheckDigit,
    normalizedGtin14: cleaned.padStart(14, '0'),
  };
}

/**
 * Validates any GTIN-8/12/13/14 and normalizes it to a zero-padded 14-digit GTIN-14 string.
 */
export function normalizeToGtin14(rawGtin: string): string {
  const result = validateGtin(rawGtin);
  if (!result.valid || !result.normalizedGtin14) {
    throw new Error(result.error ?? 'Invalid GTIN.');
  }
  return result.normalizedGtin14;
}

/**
 * Validates GS1 AI 10 (Batch/Lot) and AI 21 (Serial) values: 1..20 printable ASCII chars.
 */
function validateGs1Qualifier(label: string, value: string): string {
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 20) {
    throw new Error(`${label} must be between 1 and 20 characters.`);
  }
  if (!/^[\x21-\x7E]+$/.test(trimmed)) {
    throw new Error(`${label} must contain printable non-whitespace ASCII characters.`);
  }
  return trimmed;
}

/**
 * Builds a canonical GS1 Digital Link URI (`/01/{gtin14}[/10/{lot}][/21/{serial}]`).
 */
export function buildGs1DigitalLink(input: Gs1DigitalLinkInput): string {
  const gtin14 = normalizeToGtin14(input.gtin);
  const base = (input.baseUrl ?? 'https://packlink-eu.pages.dev').replace(/\/+$/, '');

  const segments = [`/01/${gtin14}`];
  if (input.lot !== undefined && input.lot.trim() !== '') {
    const lot = validateGs1Qualifier('Batch/Lot (AI 10)', input.lot);
    segments.push(`/10/${encodeURIComponent(lot)}`);
  }
  if (input.serial !== undefined && input.serial.trim() !== '') {
    const serial = validateGs1Qualifier('Serial (AI 21)', input.serial);
    segments.push(`/21/${encodeURIComponent(serial)}`);
  }

  let uri = `${base}${segments.join('')}`;
  if (input.query) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(input.query)) {
      if (v !== undefined && v !== '') {
        params.set(k, v);
      }
    }
    const qs = params.toString();
    if (qs) {
      uri += `?${qs}`;
    }
  }

  return uri;
}

/**
 * Parses a GS1 Digital Link full URI or path (`/01/{gtin}[/10/{lot}][/21/{serial}]`).
 */
export function parseGs1DigitalLink(uriOrPath: string): ParsedGs1DigitalLink {
  const query: Record<string, string> = {};
  if (typeof uriOrPath !== 'string' || uriOrPath.trim() === '') {
    return { valid: false, query, error: 'GS1 Digital Link URI or path is required.' };
  }

  let pathname = '';
  try {
    const trimmed = uriOrPath.trim();
    const parsedUrl = trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? new URL(trimmed)
      : new URL(trimmed.startsWith('/') ? trimmed : `/${trimmed}`, 'https://resolver.local');

    pathname = parsedUrl.pathname;
    for (const [k, v] of parsedUrl.searchParams.entries()) {
      query[k] = v;
    }
  } catch {
    return { valid: false, query, error: 'Malformed URI syntax.' };
  }

  const parts = pathname.split('/').filter((segment) => segment.length > 0);
  const ai01Index = parts.indexOf('01');
  if (ai01Index === -1 || ai01Index + 1 >= parts.length) {
    return {
      valid: false,
      query,
      error: 'GS1 Digital Link must contain /01/{gtin}.',
    };
  }

  if (parts.length - ai01Index < 2 || (parts.length - ai01Index) % 2 !== 0) {
    return {
      valid: false,
      query,
      error: 'GS1 Digital Link path segments after /01 must be AI/value pairs.',
    };
  }

  const gtinRaw = decodeURIComponent(parts[ai01Index + 1] ?? '');
  const gtinValidation = validateGtin(gtinRaw);
  if (!gtinValidation.valid || !gtinValidation.normalizedGtin14) {
    return {
      valid: false,
      gtinRaw,
      query,
      error: gtinValidation.error ?? 'Invalid GTIN in /01 segment.',
    };
  }

  let lot: string | undefined;
  let serial: string | undefined;

  for (let i = ai01Index + 2; i < parts.length; i += 2) {
    const ai = parts[i];
    const rawVal = parts[i + 1];
    if (!ai || rawVal === undefined) {
      return { valid: false, gtinRaw, query, error: 'Incomplete AI/value pair in GS1 path.' };
    }
    const decoded = decodeURIComponent(rawVal);
    if (ai === '10') {
      if (lot !== undefined) {
        return { valid: false, gtinRaw, query, error: 'Duplicate AI 10 (lot) segment.' };
      }
      try {
        lot = validateGs1Qualifier('Batch/Lot (AI 10)', decoded);
      } catch (err) {
        return {
          valid: false,
          gtinRaw,
          query,
          error: err instanceof Error ? err.message : 'Invalid AI 10 value.',
        };
      }
    } else if (ai === '21') {
      if (serial !== undefined) {
        return { valid: false, gtinRaw, query, error: 'Duplicate AI 21 (serial) segment.' };
      }
      try {
        serial = validateGs1Qualifier('Serial (AI 21)', decoded);
      } catch (err) {
        return {
          valid: false,
          gtinRaw,
          query,
          error: err instanceof Error ? err.message : 'Invalid AI 21 value.',
        };
      }
    } else {
      return {
        valid: false,
        gtinRaw,
        query,
        error: `Unsupported GS1 AI "${ai}" in path. Supported path AIs: 01, 10, 21.`,
      };
    }
  }

  const canonicalSegments = [`/01/${gtinValidation.normalizedGtin14}`];
  if (lot !== undefined) canonicalSegments.push(`/10/${encodeURIComponent(lot)}`);
  if (serial !== undefined) canonicalSegments.push(`/21/${encodeURIComponent(serial)}`);

  return {
    valid: true,
    gtinRaw,
    gtin14: gtinValidation.normalizedGtin14,
    format: gtinValidation.format,
    lot,
    serial,
    query,
    canonicalPath: canonicalSegments.join(''),
  };
}
