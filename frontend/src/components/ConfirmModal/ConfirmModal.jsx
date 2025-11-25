/**
 * @file ConfirmModal.jsx - Confirmation dialog modal component
 * @purpose Provide consistent confirmation dialog styling and functionality
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - Modal (base modal component)
 * - Button (for action buttons)
 * 
 * @example
 * import ConfirmModal from './components/ConfirmModal';
 * 
 * <ConfirmModal
 *   isOpen={isOpen}
 *   onClose={handleClose}
 *   onConfirm={handleConfirm}
 *   title="Delete Item"
 *   message="Are you sure you want to delete this item?"
 *   variant="danger"
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 */

import React from 'react';
import Modal from '../Modal';
import Button from '../Button';
import styles from './ConfirmModal.module.css';

/**
 * ConfirmModal - Confirmation dialog with customizable actions
 * 
 * @component
 * @param {Object} props - Component props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {Function} props.onConfirm - Confirm handler
 * @param {string} [props.title='Confirm Action'] - Modal title
 * @param {string|React.ReactNode} props.message - Confirmation message
 * @param {string} [props.variant='primary'] - Button variant (primary, danger, warning)
 * @param {string} [props.confirmText='Confirm'] - Confirm button text
 * @param {string} [props.cancelText='Cancel'] - Cancel button text
 * @param {boolean} [props.loading=false] - Whether confirm action is loading
 * @param {React.ReactNode} [props.icon] - Optional icon for message
 * @param {string} [props.size='sm'] - Modal size
 * @returns {JSX.Element} Rendered confirm modal component
 * 
 * @example
 * // Basic confirmation
 * <ConfirmModal
 *   isOpen={isOpen}
 *   onClose={handleClose}
 *   onConfirm={handleDelete}
 *   title="Delete Item"
 *   message="Are you sure you want to delete this item? This action cannot be undone."
 *   variant="danger"
 *   confirmText="Delete"
 * />
 * 
 * @example
 * // With loading state
 * <ConfirmModal
 *   isOpen={isOpen}
 *   onClose={handleClose}
 *   onConfirm={handleSave}
 *   title="Save Changes"
 *   message="Do you want to save your changes?"
 *   loading={isSaving}
 *   confirmText="Save"
 * />
 */
const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  variant = 'primary',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  loading = false,
  icon,
  size = 'sm',
  ...props
}) => {
  const handleConfirm = () => {
    onConfirm?.();
  };

  // Map variant to button variant
  const buttonVariant = variant === 'primary' ? 'primary' : variant;

  const footer = (
    <>
      <Button
        variant="secondary"
        size="sm"
        onClick={onClose}
        disabled={loading}
      >
        {cancelText}
      </Button>
      <Button
        variant={buttonVariant}
        size="sm"
        onClick={handleConfirm}
        loading={loading}
      >
        {confirmText}
      </Button>
    </>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      footer={footer}
      size="xs" // Make it smaller
      closeOnOverlayClick={!loading}
      closeOnEscape={!loading}
      showCloseButton={false} // Remove the X button
      className={styles.confirmModal}
      {...props}
    >
      <div className={styles.messageContainer}>
        {icon && (
          <div className={`${styles.iconContainer} ${styles[variant]}`}>
            {icon}
          </div>
        )}
        <div className={styles.message}>
          {message}
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmModal;
