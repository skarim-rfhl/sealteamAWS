/**
 * @file sanitize.ts - Network interceptor hygiene for Dataverse metadata requests
 * @purpose Prevent interceptors from mutating metadata creation requests
 */

/**
 * Regex to match attribute creation endpoints
 */
export const ATTR_CREATE_RE = /\/api\/data\/v9\.2\/EntityDefinitions\([^)]*\)\/Attributes/i;

/**
 * Check if a URL should bypass interceptor modifications
 * @param url - Request URL
 * @returns true if should bypass modifications
 */
export function shouldBypass(url: string): boolean {
  return ATTR_CREATE_RE.test(url);
}

/**
 * Sanitize JSON body without touching @odata.bind properties
 * @param json - JSON object to sanitize
 * @returns Sanitized JSON object
 */
export function sanitizeBody(json: any): any {
  // Never include inline OptionSet or empty *Id
  if (json && typeof json === "object") {
    if ("OptionSet" in json) delete json.OptionSet;
    for (const k of Object.keys(json)) {
      const v = json[k];
      if (k.includes("@odata.bind")) continue; // do not touch binds
      if (k.toLowerCase().endsWith("id") && (v === "" || v == null)) delete json[k];
      if (v && typeof v === "object") sanitizeBody(v);
    }
  }
  return json;
}
