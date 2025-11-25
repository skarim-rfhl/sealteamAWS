/**
 * @file authConfig.js - AWS Cognito authentication configuration
 * @purpose Configure Cognito User Pool and App Client settings
 * 
 * @description
 * This file contains the AWS Cognito configuration needed for authentication.
 * The redirect_uri MUST exactly match what's configured in Cognito App Client.
 * 
 * IMPORTANT: The redirect_uri in this file must be EXACTLY the same string
 * as configured in Cognito User Pool → App Client → Hosted UI → Callback URLs
 * 
 * @usage
 * // In AuthContext.jsx:
 * import { cognitoAuthConfig } from '../config/authConfig';
 * 
 * @see src/context/auth/AuthContext.jsx - Authentication context provider
 */

// Cognito configuration constants
const region = 'us-east-1';
const userPoolId = 'us-east-1_lHW7DaRrH';
const clientId = '5fg1t34odcp98aujdq3q6s6gh4';

// This is your CloudFront URL – make it EXACTLY the same as in Cognito callback URLs
// MUST match: https://dqpvwdeynxxed.cloudfront.net/ (with trailing slash, no hash)
const appBaseUrl = 'https://dqpvwdeynxxed.cloudfront.net/';

const cognitoDomain = `https://us-east-1lhw7darrh.auth.${region}.amazoncognito.com`;
const issuer = `https://cognito-idp.${region}.amazonaws.com/${userPoolId}`;

// Configuration for react-oidc-context
// This is what react-oidc-context / oidc-client-ts uses
export const cognitoAuthConfig = {
  // ✅ OIDC authority MUST be the issuer, not the hosted UI domain
  authority: issuer,

  client_id: clientId,

  // MUST match Cognito callback URL exactly (no window.location.origin in prod!)
  redirect_uri: appBaseUrl,
  post_logout_redirect_uri: appBaseUrl,

  response_type: 'code',
  scope: 'openid profile email',  // No offline_access - forces re-login on token expiry

  // These two make sure it uses the Hosted UI endpoints
  metadata: {
    issuer,
    authorization_endpoint: `${cognitoDomain}/oauth2/authorize`,
    token_endpoint: `${cognitoDomain}/oauth2/token`,
    userinfo_endpoint: `${cognitoDomain}/oauth2/userInfo`,
    jwks_uri: `${issuer}/.well-known/jwks.json`,
  },

  // Good defaults for SPA
  loadUserInfo: true,
  automaticSilentRenew: false,  // Turned off for demo - let token expire naturally
  monitorSession: false,         // Optional: reduces background noise

  // ✅ Single callback handler - prevents duplicate code exchange
  // This runs ONCE when react-oidc-context processes the callback
  onSigninCallback: (_user) => {
    // Log once so you can confirm in DevTools
    console.log('[Auth] onSigninCallback invoked – cleaning up URL');

    // Strip Cognito query params (?code=..., &state=..., etc.)
    const url = new URL(window.location.href);
    url.searchParams.delete('code');
    url.searchParams.delete('state');
    url.searchParams.delete('session_state');

    // Preserve hash route (/#/one-bank/...) but drop query
    const newUrl = url.pathname + url.hash;
    window.history.replaceState({}, document.title, newUrl || '/');
  },
};

// Optional legacy config (if still needed elsewhere)
export const authConfig = {
  region: region,
  userPoolId: userPoolId,
  clientId: clientId,
  domain: cognitoDomain,
};
