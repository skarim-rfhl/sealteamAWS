/**
 * @file DetailModal.jsx - Display-only modal component for viewing details
 * @purpose Provide consistent modal for displaying read-only information
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - Modal (base modal component)
 * - Button (for action buttons)
 * 
 * @example
 * import DetailModal from './components/DetailModal';
 * 
 * <DetailModal
 *   isOpen={isOpen}
 *   onClose={handleClose}
 *   title="User Details"
 * >
 *   <p>User information goes here</p>
 * </DetailModal>
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/pages/FieldRelationships.jsx - Current usage example
 */

import React from 'react';
import Modal from '../Modal';
import Button from '../Button';

/**
 * DetailModal - Display-only modal for viewing information
 * 
 * @component
 * @param {Object} props - Component props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {string} props.title - Modal title
 * @param {React.ReactNode} props.children - Content to display
 * @param {string} [props.closeText='Close'] - Close button text
 * @param {React.ReactNode} [props.actions] - Additional action buttons
 * @param {string} [props.size='md'] - Modal size
 * @returns {JSX.Element} Rendered detail modal component
 * 
 * @example
 * // Basic detail modal
 * <DetailModal
 *   isOpen={isOpen}
 *   onClose={handleClose}
 *   title="Audit Details"
 * >
 *   <div>
 *     <p><strong>Action:</strong> Updated field</p>
 *     <p><strong>User:</strong> John Doe</p>
 *     <p><strong>Date:</strong> 2025-01-10</p>
 *   </div>
 * </DetailModal>
 * 
 * @example
 * // With additional actions
 * <DetailModal
 *   isOpen={isOpen}
 *   onClose={handleClose}
 *   title="Entry Details"
 *   actions={
 *     <Button variant="primary" onClick={handleEdit}>
 *       Edit
 *     </Button>
 *   }
 * >
 *   <p>Entry information goes here</p>
 * </DetailModal>
 */
const DetailModal = ({
  isOpen,
  onClose,
  title,
  children,
  closeText = 'Close',
  actions,
  size = 'md',
  ...props
}) => {
  const footer = (
    <>
      {actions}
      <Button
        variant="secondary"
        onClick={onClose}
      >
        {closeText}
      </Button>
    </>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={footer}
      size={size}
      {...props}
    >
      {children}
    </Modal>
  );
};

export default DetailModal;
