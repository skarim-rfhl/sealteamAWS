/**
 * @file intercept.ts - Network interceptor with Dataverse metadata bypass
 * @purpose Intercept fetch requests but bypass modifications for metadata creation
 * Uses the EXACT working solution provided
 */

// Store original fetch
const _fetch = window.fetch.bind(window);

// Bypass patterns for Dataverse actions and metadata requests
const BYPASS_PATTERNS = [
  /\/api\/data\/v9\.2\/EntityDefinitions\([^)]*\)\/Attributes/i,  // Attribute metadata
  /\/api\/data\/v9\.2\/UpdateAttribute$/i,                        // UpdateAttribute action
  /\/api\/data\/v9\.2\/PublishXml$/i                              // PublishXml action
];

function shouldBypass(url: string): boolean {
  return BYPASS_PATTERNS.some(pattern => pattern.test(url));
}

// Override fetch with interceptor using the exact solution
window.fetch = (input: RequestInfo, init: RequestInit = {}) => {
  const url = typeof input === "string" ? input : (input as Request).url;
  
  // Bypass modifications for metadata creation requests and actions
  if (shouldBypass(url)) {
    console.log(`[INTERCEPT] Bypassing modifications for: ${url}`);
    return _fetch(input, init); // bypass
  }

  // Apply sanitization to other requests
  try {
    const ct = (init.headers as any)?.["Content-Type"] || (init.headers as any)?.["content-type"] || "";
    if (typeof init.body === "string" && /application\/json/i.test(ct)) {
      const payload = JSON.parse(init.body as string);
      
      // Never mutate @odata.bind; never inject OptionSet on metadata requests; never add empty *Id fields
      if ("OptionSet" in payload) delete payload.OptionSet; // don't auto-inject
      for (const k of Object.keys(payload)) {
        if (k.includes("@odata.bind")) continue;
        const v = payload[k];
        if (k.toLowerCase().endsWith("id") && (v === "" || v == null)) delete payload[k];
      }
      
      init.body = JSON.stringify(payload);
    }
  } catch (error) {
    console.warn("[INTERCEPT] Failed to sanitize request body:", error);
  }

  return _fetch(input, init);
};

console.log("[INTERCEPT] Fetch interceptor installed with Dataverse metadata bypass");
