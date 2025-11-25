/**
 * @file TransfersContext.jsx - One Bank Rail session transfers context
 * @purpose Manage session transfers created during current React session
 * 
 * @description
 * This context stores transfers created during the current browser session.
 * Transfers are stored in memory and persist until:
 * - User refreshes the page
 * - User explicitly clears transfers
 * - Browser session ends
 * 
 * This is used by TransfersDashboard to display transfers created in the
 * current session, since the backend doesn't provide a GET /transfers list endpoint.
 * 
 * @state
 * - sessionTransfers {Array}: Array of transfer objects created in this session
 * 
 * @methods
 * - addTransfer(transfer): Add a new transfer to session list
 * - clearTransfers(): Clear all session transfers
 * 
 * @usage
 * // In main.jsx:
 * import { TransfersProvider } from './context/oneBankRail';
 * 
 * function App() {
 *   return (
 *     <AppProvider>
 *       <TransfersProvider>
 *         <HashRouter>
 *           <Layout>...</Layout>
 *         </HashRouter>
 *       </TransfersProvider>
 *     </AppProvider>
 *   );
 * }
 * 
 * // In any component:
 * import { useTransfers } from '../context/oneBankRail';
 * 
 * function MyComponent() {
 *   const { sessionTransfers, addTransfer, clearTransfers } = useTransfers();
 *   
 *   const handleCreateTransfer = async () => {
 *     const transfer = await oneBankRailService.createTransfer(data);
 *     addTransfer(transfer);
 *   };
 *   
 *   return (
 *     <div>
 *       <p>Session transfers: {sessionTransfers.length}</p>
 *       <button onClick={clearTransfers}>Clear All</button>
 *     </div>
 *   );
 * }
 */

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

// ============================================================================
// CREATE CONTEXT
// ============================================================================

const TransfersContext = createContext();

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================

/**
 * TransfersProvider - Manages session transfers state
 * @param {Object} props
 * @param {React.ReactNode} props.children - Components to wrap
 */
export function TransfersProvider({ children }) {
  // Initialize with empty array
  const [sessionTransfers, setSessionTransfers] = useState([]);

  /**
   * Add a transfer to the session list
   * @param {Object} transfer - Transfer object from API (can have id or transferId)
   */
  const addTransfer = useCallback((transfer) => {
    if (!transfer) {
      console.warn('[TransfersContext] Invalid transfer object: transfer is null/undefined');
      return;
    }

    // Accept either id or transferId (API responses use transferId)
    const id = transfer.id || transfer.transferId;
    if (!id) {
      console.warn('[TransfersContext] Invalid transfer object: missing id or transferId', transfer);
      return;
    }

    // Normalize transfer object to always have id
    const normalized = { ...transfer, id };

    setSessionTransfers((prev) => {
      // Check if transfer already exists (idempotency)
      const exists = prev.some((t) => t.id === normalized.id);
      if (exists) {
        console.log('[TransfersContext] Transfer already exists, skipping:', normalized.id);
        return prev;
      }

      // Add new transfer to the beginning of the list (most recent first)
      return [normalized, ...prev];
    });
  }, []);

  /**
   * Clear all session transfers
   */
  const clearTransfers = useCallback(() => {
    setSessionTransfers([]);
    console.log('[TransfersContext] Cleared all session transfers');
  }, []);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    sessionTransfers,
    addTransfer,
    clearTransfers
  }), [sessionTransfers, addTransfer, clearTransfers]);

  return (
    <TransfersContext.Provider value={contextValue}>
      {children}
    </TransfersContext.Provider>
  );
}

// ============================================================================
// CUSTOM HOOK
// ============================================================================

/**
 * useTransfers - Hook to access transfers context
 * @returns {Object} Transfers state and methods
 * @returns {Array} sessionTransfers - Array of transfer objects
 * @returns {Function} addTransfer - Add a transfer to session list
 * @returns {Function} clearTransfers - Clear all session transfers
 * @throws {Error} If used outside TransfersProvider
 */
export function useTransfers() {
  const context = useContext(TransfersContext);
  if (!context) {
    throw new Error('useTransfers must be used within TransfersProvider');
  }
  return context;
}

export { TransfersContext };

