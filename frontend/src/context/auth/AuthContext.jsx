/**
 * @file AuthContext.jsx - AWS Cognito authentication context with Hosted UI
 * @purpose Manage user authentication state with Cognito Hosted UI OAuth flow
 * 
 * @description
 * This context wraps react-oidc-context and provides a clean, RBL-friendly
 * authentication interface to the rest of the app.
 * 
 * @usage
 * // In main.jsx:
 * import { AuthProvider } from './context/auth';
 * 
 * <AuthProvider>
 *   <App />
 * </AuthProvider>
 * 
 * // In any component:
 * import { useAuth } from './context/auth';
 * 
 * function MyComponent() {
 *   const { isAuthenticated, userInfo, login, logout } = useAuth();
 *   // ...
 * }
 */

import React from "react";
import {
  AuthProvider as OidcAuthProvider,
  useAuth as useOidcAuth,
} from "react-oidc-context";
import { cognitoAuthConfig, authConfig } from "../../config/authConfig";
import { setAuthToken, clearAuthToken } from "../authTokenAccessor";

// This is the context your app will actually use
const AuthContext = React.createContext(null);

/**
 * Inner provider that runs *inside* react-oidc-context's AuthProvider.
 * It reads OIDC state via useOidcAuth() and exposes a nice, RBL-friendly
 * auth object to the rest of the app.
 */
function InnerAuthProvider({ children }) {
  const oidcAuth = useOidcAuth();

  // Sync ID token with global accessor for API calls (API Gateway expects ID token)
  React.useEffect(() => {
    if (oidcAuth?.isAuthenticated && oidcAuth?.user?.id_token) {
      setAuthToken(oidcAuth.user.id_token);
    } else {
      clearAuthToken();
    }
  }, [oidcAuth?.isAuthenticated, oidcAuth?.user?.id_token]);
      
  // Handle access token expiration - redirect to login when token expires
  React.useEffect(() => {
    // Access userManager from react-oidc-context (may be available via userManager property)
    const userManager = oidcAuth?.userManager || oidcAuth?.events?.userManager;
    
    if (!userManager || !userManager.events) {
      // userManager not available yet, skip event setup
        return;
      }
      
    const handleAccessTokenExpired = () => {
      console.warn("[Auth] Access token expired, redirecting to login");
      // Clear local state and redirect to Hosted UI login
      if (oidcAuth?.removeUser) {
        oidcAuth.removeUser();
      }
      if (oidcAuth?.signinRedirect) {
        oidcAuth.signinRedirect();
      }
    };

    // Subscribe to access token expired event
    userManager.events.addAccessTokenExpired(handleAccessTokenExpired);

    // Cleanup: remove event listener on unmount
    return () => {
      if (userManager?.events) {
        userManager.events.removeAccessTokenExpired(handleAccessTokenExpired);
      }
    };
  }, [oidcAuth]);

  const value = React.useMemo(() => {
    // Safe defaults while OIDC is still initializing
    if (!oidcAuth) {
      return {
        isAuthenticated: false,
        isLoading: true,
        userInfo: null,
        accessToken: null,
        idToken: null,
        login: () => {},
        logout: () => {},
        user: null,
        error: null,
      };
    }

    const { isAuthenticated, isLoading, user, error } = oidcAuth;

    const accessToken = user?.access_token || null;
    const idToken = user?.id_token || null;
    const userInfo = user?.profile || null;

    // Nice logout helper using Cognito Hosted UI logout
    const logout = () => {
      const clientId = cognitoAuthConfig.client_id;
      // Use the hardcoded CloudFront URL from config (must match Cognito exactly)
      const postLogoutRedirect = cognitoAuthConfig.post_logout_redirect_uri;

      // Use the known Cognito domain from config
      const cognitoDomain = authConfig.domain;

      // Clear local OIDC user and redirect to Cognito logout
      oidcAuth.removeUser();
      window.location.href =
        `${cognitoDomain}/logout?client_id=${encodeURIComponent(
          clientId
        )}&logout_uri=${encodeURIComponent(postLogoutRedirect)}`;
    };

    return {
      // state
      isAuthenticated,
      isLoading,
      userInfo,
      accessToken,
      idToken,
      user,
      error,

      // actions
      login: oidcAuth.signinRedirect,
      logout,
      signinRedirect: oidcAuth.signinRedirect,
      removeUser: oidcAuth.removeUser,
    };
  }, [oidcAuth]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Top-level provider that your app should use.
 * It wires Cognito OIDC config → react-oidc-context → AuthContext.
 */
export function AuthProvider({ children }) {
  return (
    <OidcAuthProvider {...cognitoAuthConfig}>
      <InnerAuthProvider>{children}</InnerAuthProvider>
    </OidcAuthProvider>
  );
}

/**
 * Hook used everywhere in the app.
 * IMPORTANT: Your components should import this, NOT useAuth from react-oidc-context.
 */
export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    console.error(
      "AuthProvider context is undefined, please verify you are calling useAuth() as child of a <AuthProvider> component."
    );
    // Return safe defaults if context is missing
    return {
      isAuthenticated: false,
      isLoading: true,
      userInfo: null,
      accessToken: null,
      idToken: null,
      login: () => {},
      logout: () => {},
      user: null,
      error: null,
    };
  }
  return ctx;
}
