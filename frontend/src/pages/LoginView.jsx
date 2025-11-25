/**
 * @file LoginView.jsx - Lightweight login screen for Cognito authentication
 * @purpose Provide a simple email/password login form for AWS Cognito
 * 
 * @description
 * This component provides a clean login interface that:
 * - Authenticates users via AWS Cognito
 * - Shows loading state during authentication
 * - Displays success/error notifications
 * - Redirects to transfers dashboard on success
 * 
 * @usage
 * // In main.jsx routes:
 * <Route path="/login" element={<LoginView />} />
 * 
 * @see src/context/auth/AuthContext.jsx - Authentication context
 * @see src/context/notifications/NotificationContext.jsx - Notification context
 */

import React, { useState, useEffect } from "react";
import { useAuth } from "../context/auth";
import { useNavigate } from "react-router-dom";
import { useNotification } from "../context/notifications";

export default function LoginView() {
  const { signinRedirect, isLoading, error } = useAuth();
  const navigate = useNavigate();
  const { addNotification } = useNotification();

  const handleLogin = () => {
    try {
      signinRedirect(); // Redirects to Cognito Hosted UI
    } catch (err) {
      console.error("[Login] Failed", err);
      const msg = err?.message || "Failed to redirect to login. Please check your configuration.";
      addNotification(msg, "error");
    }
  };

  // Show error if authentication failed
  React.useEffect(() => {
    if (error) {
      console.error("[Login] Authentication error:", error);
      addNotification(`Authentication failed: ${error.message}`, "error");
    }
  }, [error, addNotification]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-gray-900 relative">
      {/* Background logo with 30% opacity */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: 'url(/rfhl_logo.svg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          opacity: 0.3
        }}
      />
      
      {/* Background color overlay with light blue hue for readability */}
      <div
        className="absolute inset-0 bg-blue-50 dark:bg-blue-950"
        style={{ opacity: 0.85 }}
      />
      
      {/* Login form container */}
      <div className="relative z-10 bg-white dark:bg-gray-800 shadow-lg rounded-lg p-8 w-full max-w-md">
        <h1 className="text-2xl font-semibold mb-6 text-slate-900 dark:text-white">
          One Bank Rail – Sign In
        </h1>
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
            Sign in with your AWS Cognito account
          </p>
          <button
            onClick={handleLogin}
            disabled={isLoading}
            className="w-full inline-flex justify-center items-center px-4 py-2 rounded-md text-sm font-medium bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? "Redirecting..." : "Sign In with AWS"}
          </button>
        </div>
      </div>
    </div>
  );
}

