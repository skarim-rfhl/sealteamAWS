/**
 * @file ProtectedRoute.jsx - Route protection component
 * @purpose Protect routes that require authentication
 * 
 * @description
 * This component checks if the user is authenticated and either:
 * - Renders the protected children if authenticated
 * - Redirects to login or shows LoginView if not authenticated
 * 
 * @usage
 * // In main.jsx routes:
 * <Route
 *   path="/one-bank/transfers"
 *   element={
 *     <ProtectedRoute>
 *       <TransfersDashboard />
 *     </ProtectedRoute>
 *   }
 * />
 * 
 * @see src/context/auth/AuthContext.jsx - Authentication context
 * @see src/pages/LoginView.jsx - Login page
 */

import React from 'react';
import { useAuth } from '../../context/auth';
import { useNavigate } from 'react-router-dom';
import LoginView from '../../pages/LoginView';

/**
 * ProtectedRoute - Wrapper component that requires authentication
 * @param {Object} props
 * @param {React.ReactNode} props.children - Components to render if authenticated
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // If not authenticated, show login view
  // LoginView will handle navigation after successful login
  if (!isAuthenticated) {
    return <LoginView />;
  }

  // User is authenticated, render protected content
  return <>{children}</>;
}

