/**
 * @file FormModal.jsx - Modal component with form handling
 * @purpose Provide consistent modal with form functionality
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - Modal (base modal component)
 * - Button (for action buttons)
 * 
 * @example
 * import FormModal from './components/FormModal';
 * 
 * <FormModal
 *   isOpen={isOpen}
 *   onClose={handleClose}
 *   onSubmit={handleSubmit}
 *   title="Add New Item"
 * >
 *   <FormField label="Name" value={name} onChange={setName} />
 * </FormModal>
 * 
 * @see docs/guides/technical/modular-components.md
 */

import React from 'react';
import Modal from '../Modal';
import Button from '../Button';

/**
 * FormModal - Modal with form submission handling
 * 
 * @component
 * @param {Object} props - Component props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Close handler
 * @param {Function} props.onSubmit - Form submit handler
 * @param {string} props.title - Modal title
 * @param {React.ReactNode} props.children - Form fields
 * @param {string} [props.submitText='Submit'] - Submit button text
 * @param {string} [props.cancelText='Cancel'] - Cancel button text
 * @param {boolean} [props.loading=false] - Whether form is submitting
 * @param {string} [props.size='md'] - Modal size
 * @param {boolean} [props.closeOnSubmit=false] - Whether to close on successful submit
 * @returns {JSX.Element} Rendered form modal component
 * 
 * @example
 * // Basic form modal
 * <FormModal
 *   isOpen={isOpen}
 *   onClose={handleClose}
 *   onSubmit={handleSubmit}
 *   title="Add New User"
 *   submitText="Add User"
 * >
 *   <FormField label="Name" value={name} onChange={setName} required />
 *   <FormField label="Email" type="email" value={email} onChange={setEmail} required />
 * </FormModal>
 * 
 * @example
 * // With loading state
 * <FormModal
 *   isOpen={isOpen}
 *   onClose={handleClose}
 *   onSubmit={handleSave}
 *   title="Edit Profile"
 *   loading={isSaving}
 *   submitText="Save Changes"
 * >
 *   <FormField label="Name" value={name} onChange={setName} />
 * </FormModal>
 */
const FormModal = ({
  isOpen,
  onClose,
  onSubmit,
  title,
  children,
  submitText = 'Submit',
  cancelText = 'Cancel',
  loading = false,
  size = 'md',
  closeOnSubmit = false,
  ...props
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.(e);
    
    if (closeOnSubmit && !loading) {
      onClose?.();
    }
  };

  const footer = (
    <>
      <Button
        variant="secondary"
        onClick={onClose}
        disabled={loading}
      >
        {cancelText}
      </Button>
      <Button
        type="submit"
        variant="primary"
        loading={loading}
        form="form-modal"
      >
        {submitText}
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
      closeOnOverlayClick={!loading}
      closeOnEscape={!loading}
      {...props}
    >
      <form id="form-modal" onSubmit={handleSubmit}>
        {children}
      </form>
    </Modal>
  );
};

export default FormModal;
