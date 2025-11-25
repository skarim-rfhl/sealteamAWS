/**
 * @file useModalState.js - Custom hook for modal state management
 * @purpose Simplify modal open/close and data management
 * 
 * @example
 * import useModalState from '@/hooks/useModalState';
 * 
 * const { isOpen, data, open, close } = useModalState();
 * 
 * <Modal isOpen={isOpen} onClose={close}>
 *   {data && <p>{data.message}</p>}
 * </Modal>
 * 
 * @see docs/guides/technical/modular-components.md
 */

import { useState, useCallback } from 'react';

/**
 * Custom hook for modal state management
 * @param {boolean} [initialOpen=false] - Initial open state
 * @returns {Object} Modal state and handlers
 */
const useModalState = (initialOpen = false) => {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [data, setData] = useState(null);

  // Open modal
  const open = useCallback((modalData = null) => {
    setData(modalData);
    setIsOpen(true);
  }, []);

  // Close modal
  const close = useCallback(() => {
    setIsOpen(false);
    // Clear data after animation
    setTimeout(() => setData(null), 300);
  }, []);

  // Toggle modal
  const toggle = useCallback((modalData = null) => {
    if (isOpen) {
      close();
    } else {
      open(modalData);
    }
  }, [isOpen, open, close]);

  return {
    isOpen,
    data,
    open,
    close,
    toggle,
    setData
  };
};

export default useModalState;
