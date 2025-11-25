/**
 * @file dvContext.ts - Dataverse context utilities
 * @purpose Safe access to Xrm and organization URL within model-driven apps
 */

/**
 * Get Xrm object safely from window or parent window
 * @returns Xrm object
 * @throws Error if Xrm not found (not running in model-driven app)
 */
export function getXrm(): Xrm {
  const X = (window as any).Xrm || (window.parent && (window.parent as any).Xrm);
  if (!X) throw new Error("Xrm not found – load inside a model-driven app iframe.");
  return X;
}

/**
 * Get the organization URL from Xrm context
 * @returns Organization URL (e.g., "https://org77ff7b6e.crm.dynamics.com")
 */
export function orgUrl(): string {
  return getXrm().Utility.getGlobalContext().getClientUrl();
}

/**
 * Get the Web API URL for the organization
 * @returns Web API URL (e.g., "https://org77ff7b6e.crm.dynamics.com/api/data/v9.2")
 */
export function webApiUrl(): string {
  return orgUrl() + "/api/data/v9.2";
}
