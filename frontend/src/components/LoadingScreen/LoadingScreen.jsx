/**
 * @file LoadingScreen.jsx - Loading screen component
 * @purpose Display loading state during app initialization
 * 
 * @component
 * @dependencies
 * - React (useState, useEffect)
 * 
 * @example
 * import LoadingScreen from './components/LoadingScreen';
 * 
 * function App() {
 *   return <LoadingScreen />;
 * }
 * 
 * @see docs/guides/technical/react-patterns.md
 */

import React, { useState, useEffect } from 'react';
import config from '../../../configs/index.js';

/**
 * LoadingScreen - Shows loading animation during app initialization
 * 
 * @component
 * @returns {JSX.Element|null} Loading screen or null when hidden
 * 
 * @description
 * Displays a full-screen loading animation for 2 seconds during app initialization.
 * Automatically hides after timeout or when app is ready.
 * 
 * @example
 * <LoadingScreen />
 */
export default function LoadingScreen() {
  const [show, setShow] = useState(true);
  
  useEffect(() => {
    // Hide after 2 seconds or when app initializes
    const timer = setTimeout(() => setShow(false), 2000);
    return () => clearTimeout(timer);
  }, []);
  
  if (!show) return null;
  
  return (
    <div className="loading-screen">
      <div className="text-center">
        <div className="loading-logo">{config.appName}</div>
        <div className="loading-spinner mx-auto"></div>
        <p className="text-white text-lg mt-4">Loading...</p>
      </div>
    </div>
  );
}



