/**
 * @file main.jsx - React application entry point and routing configuration
 * @purpose Bootstrap the React application, configure routing, and render the app shell
 * 
 * @description
 * This is the main entry point for the React application. It handles:
 * - Application initialization and mounting to DOM
 * - HashRouter setup for client-side routing
 * - Global context provider (AppContext) wrapping
 * - Route definitions and protected route configuration
 * - App shell layout (Sidebar, MobileHeader, NotificationBar)
 * - Role-based access control (RBAC) wrapper components
 * 
 * The file structure:
 * 1. Imports (pages, components, context, utilities)
 * 2. Protected component wrappers (RBAC)
 * 3. App component (thin wrapper with routing)
 * 4. Layout component (app shell with sidebar, mobile header, main content)
 * 5. Final render call (ReactDOM.createRoot)
 * 
 * @components
 * - App: Root component with AppProvider and HashRouter
 * - Layout: App shell containing Sidebar, MobileHeader, LoadingScreen, Routes
 * - Protected[Component]: RBAC-wrapped components that check user roles
 * 
 * @routing
 * Uses HashRouter for compatibility with Dataverse Web Resources:
 * - / or /dashboard → Dashboard (KPIs)
 * - /entries → Applications/Entries list
 * - /charts → Interactive Charts
 * - /staff → Staff Management (protected)
 * - /choice-fields → Choice Fields Manager (protected)
 * - /field-relationships → Field Relationships (protected)
 * - Plus CRUD routes for entries and staff
 * 
 * @rbac
 * Protected routes use withRoleAccess HOC to block Clerical users from:
 * - Staff Management
 * - Choice Fields Manager
 * - Field Relationships
 * 
 * @notes
 * [SUCCESS] Layout component extracted to src/components/Layout/Layout.jsx (v1.0.51)
 * [SUCCESS] MobileHeader component extracted to src/components/MobileHeader/MobileHeader.jsx (v1.0.51)
 * [SUCCESS] Import order cleaned and organized (v1.0.51)
 * 
 * @see index.html - HTML shell that loads this file
 * @see src/context/AppContext.jsx - Global state management
 * @see src/components/Sidebar/Sidebar.jsx - Main navigation sidebar
 * @see docs/LOCAL-DEVELOPMENT-GUIDE.md - Development setup
 */

import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from "react-router-dom";
import "./index.css";
import packageJson from "../package.json";
import config from "../configs/index.js";

// Initialize Dataverse interceptor hygiene
import "./net/intercept";

// ============================================================================
// VERSION LOGGING (Always log version first!)
// ============================================================================
console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   [INIT] ${config.appName.padEnd(55)} ║
║   [PACKAGE] Version: ${packageJson.version.padEnd(47)} ║
║   🏢 ${config.company.fullName.padEnd(55)} ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
`);
console.log(`⏰ Build loaded at: ${new Date().toLocaleString()}`);
console.log(`🌍 Environment: ${import.meta.env.MODE}`);

// ============================================================================
// DEVELOPMENT CONSOLE CONTROL SYSTEM
// ============================================================================
// Toggleable debug flags for local development
if (import.meta.env.DEV) {
  window.DEV_CONSOLE = {
    // Toggle flags - set to true/false to enable/disable logging
    ENABLED: true,           // Master switch for all dev logging
    ERRORS: true,            // Show error logs
    WARNINGS: false,         // Show warning logs  
    INFO: false,             // Show info logs
    DEBUG: true,            // Show debug logs - disabled for performance
    SUCCESS: false,          // Show success logs
    STAFF_PAGE: true,       // Show StaffPage specific logs - disabled for performance
    DATA_CONTEXT: false,     // Show DataContext logs
    AUTH_CONTEXT: false,     // Show AuthContext logs
    POWER_APPS: false,       // Show PowerApps integration logs
    DATAVERSE: false,        // Show Dataverse logs (overrides suppression)
    
    // Helper function to check if logging should happen
    shouldLog: function(type, category = null) {
      if (!this.ENABLED) return false;
      
      // Always suppress Dataverse errors unless explicitly enabled
      if (type === 'ERROR' && category === 'DATAVERSE' && !this.DATAVERSE) {
        return false;
      }
      
      return this[type] || false;
    },
    
    // Override console methods
    setup: function() {
      const originalLog = console.log;
      const originalError = console.error;
      const originalWarn = console.warn;
      const originalInfo = console.info;
      
      console.log = (...args) => {
        const message = args.join(' ');
        
        // Check for categorized logs
        if (message.includes('[StaffPage]') && !this.shouldLog('STAFF_PAGE')) return;
        if (message.includes('[DataContext]') && !this.shouldLog('DATA_CONTEXT')) return;
        if (message.includes('[AuthContext]') && !this.shouldLog('AUTH_CONTEXT')) return;
        if (message.includes('PowerApps Integration') && !this.shouldLog('POWER_APPS')) return;
        if (message.includes('[DEBUG]') && !this.shouldLog('DEBUG')) return;
        if (message.includes('[SUCCESS]') && !this.shouldLog('SUCCESS')) return;
        if (message.includes('[INFO]') && !this.shouldLog('INFO')) return;
        if (message.includes('[ERROR]') && !this.shouldLog('ERROR')) return;
        if (message.includes('[WARNING]') && !this.shouldLog('WARNINGS')) return;
        
        // Allow version info and essential logs
        if (message.includes('╔═══════════════════════════════════════════════════════════════╗') ||
            message.includes('⏰ Build loaded at:') ||
            message.includes('🌍 Environment:')) {
          originalLog.apply(console, args);
          return;
        }
        
        // Default: only show if INFO is enabled
        if (this.shouldLog('INFO')) {
          originalLog.apply(console, args);
        }
      };
      
      console.error = (...args) => {
        if (!this.shouldLog('ERROR')) return;
        originalError.apply(console, args);
      };
      
      console.warn = (...args) => {
        if (!this.shouldLog('WARNINGS')) return;
        originalWarn.apply(console, args);
      };
      
      console.info = (...args) => {
        if (!this.shouldLog('INFO')) return;
        originalInfo.apply(console, args);
      };
    }
  };
  
  // Setup the console control system
  window.DEV_CONSOLE.setup();
  
  // Suppress Dataverse-related errors unless explicitly enabled
  window.addEventListener('unhandledrejection', (event) => {
    const errorMessage = (event.reason?.message || event.reason || '').toString().toLowerCase();
    if (errorMessage.includes('xrm') || 
        errorMessage.includes('webapi') || 
        errorMessage.includes('dataverse') ||
        errorMessage.includes('powerapps')) {
      if (!window.DEV_CONSOLE.DATAVERSE) {
        event.preventDefault(); // Suppress these errors
      }
    }
  });
  
  // Make it easy to toggle logging from browser console
  console.log(`
🎛️  DEVELOPMENT CONSOLE CONTROLS:
   
   DEV_CONSOLE.ENABLED = true/false     // Master switch
   DEV_CONSOLE.DEBUG = true/false       // Debug logs
   DEV_CONSOLE.STAFF_PAGE = true/false  // StaffPage logs  
   DEV_CONSOLE.DATA_CONTEXT = true/false // DataContext logs
   DEV_CONSOLE.DATAVERSE = true/false   // Dataverse logs
   
   Example: DEV_CONSOLE.DEBUG = true
  `);
}

// Import pages
import Entries from "./pages/Entries.jsx";
import AddEntry from "./pages/AddEntry.jsx";
import EditEntry from "./pages/EditEntry.jsx";
import EntryDetails from "./pages/EntryDetails.jsx";
import StaffManagement from "./pages/StaffManagement.jsx";
import StaffPage from "./pages/StaffPage.jsx";
import AddStaff from "./pages/AddStaff.jsx";
import EditStaff from "./pages/EditStaff.jsx";
import ChoiceFieldsManager from "./pages/ChoiceFieldsManager.jsx";
import CleanDashboard from "./pages/Dashboard.jsx";
import InteractiveChartsPage from "./pages/InteractiveCharts.jsx";
// import ChartsDemo from "./pages/ChartsDemo.jsx"; // [STAR] DEMO PAGE RE-ENABLED
// import Configuration from "./pages/Configuration.jsx";
import FieldRelationships from "./pages/FieldRelationships.jsx";
// import FormEditor from "./pages/FormEditor.jsx";
import ConfigEditor from "./pages/ConfigEditor.jsx"; // [FIX] DEV-ONLY CMS
import DataverseSchemaInspector from "./pages/DataverseSchemaInspector.jsx"; // [FIX] DEV-ONLY Schema Inspector
// One Bank Rail pages
import TransfersDashboard from "./pages/oneBankRail/TransfersDashboard.jsx";
import NewTransfer from "./pages/oneBankRail/NewTransfer.jsx";
import MetricsView from "./pages/oneBankRail/MetricsView.jsx";
import ReconciliationView from "./pages/oneBankRail/ReconciliationView.jsx";
import LoginView from "./pages/LoginView.jsx";
import ProtectedRoute from "./components/ProtectedRoute";

// Import components
import { Layout } from "./components";
import withRoleAccess from "./components/withRoleAccess";
import withDeveloperAccess from "./components/withDeveloperAccess";

// Import context (modern multi-context pattern)
import { AppProvider } from "./context";
import { TransfersProvider } from "./context/oneBankRail";
import { AuthProvider } from "./context/auth/AuthContext";

// ============================================================================
// PROTECTED ROUTE WRAPPERS (RBAC)
// ============================================================================
// Create protected components with role-based access
// BLOCKS ONLY Clerical users - ALL OTHER ROLES have access

const ProtectedStaffManagement = withRoleAccess(StaffManagement, {
  requiredRole: 'Any role except Clerical',
  pageName: 'Staff Management',
  requireStaffManagement: true
});

const ProtectedChoiceFieldsManager = withRoleAccess(ChoiceFieldsManager, {
  requiredRole: 'Any role except Clerical',
  pageName: 'Choice Fields Manager',
  requireStaffManagement: true
});

// [FIX] DEVELOPER-ONLY: Schema Inspector
// ALLOWS ONLY Developer role - ALL OTHER ROLES are blocked
const ProtectedSchemaInspector = withDeveloperAccess(DataverseSchemaInspector, {
  pageName: 'Dataverse Schema Inspector'
});

// [FIX] DEVELOPER-ONLY: Config Editor
// ALLOWS ONLY Developer role - ALL OTHER ROLES are blocked
const ProtectedConfigEditor = withDeveloperAccess(ConfigEditor, {
  pageName: 'Config Editor'
});

// ============================================================================
// APP COMPONENT
// ============================================================================

function App() {
  return (
    <AppProvider>
      <TransfersProvider>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/one-bank/transfers" replace />} />
            <Route path="/dashboard" element={<CleanDashboard />} />
            <Route path="/entries" element={<Entries />} />
            <Route path="/add-entry" element={<AddEntry />} />
            <Route path="/edit-entry/:id" element={<EditEntry />} />
            <Route path="/entry-details/:id" element={<EntryDetails />} />
            <Route path="/staff" element={<ProtectedStaffManagement />} />
            <Route path="/staff-workspace" element={<StaffPage />} />
            <Route path="/add-staff" element={<AddStaff />} />
            <Route path="/edit-staff/:id" element={<EditStaff />} />
            <Route path="/charts" element={<InteractiveChartsPage />} />
            {/* <Route path="/charts-demo" element={<ChartsDemo />} /> [STAR] DEMO PAGE RE-ENABLED */}
            <Route path="/choice-fields" element={<ProtectedChoiceFieldsManager />} />
            <Route path="/field-relationships" element={<FieldRelationships />} />
            {/* <Route path="/form-editor" element={<FormEditor />} /> */}
            {/* [FIX] DEVELOPER-ONLY: Config Editor + Schema Inspector (route + sidebar protection) */}
            <Route path="/config-editor" element={<ProtectedConfigEditor />} />
            <Route path="/dataverse-schema" element={<ProtectedSchemaInspector />} />
            {/* Authentication */}
            <Route path="/login" element={<LoginView />} />
            {/* One Bank Rail routes - Protected */}
            <Route
              path="/one-bank/transfers"
              element={
                <ProtectedRoute>
                  <TransfersDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/one-bank/transfers/new"
              element={
                <ProtectedRoute>
                  <NewTransfer />
                </ProtectedRoute>
              }
            />
            <Route
              path="/one-bank/metrics"
              element={
                <ProtectedRoute>
                  <MetricsView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/one-bank/reconciliation"
              element={
                <ProtectedRoute>
                  <ReconciliationView />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Layout>
      </HashRouter>
      </TransfersProvider>
    </AppProvider>
  );
}

// ============================================================================
// INITIALIZE APP
// ============================================================================

// Initialize the app
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
    <App />
    </AuthProvider>
  </React.StrictMode>
);
