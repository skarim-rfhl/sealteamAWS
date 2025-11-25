/**
 * @file staffManagementForm.js - Staff Management form configuration
 * @purpose Centralize form structure for AddStaff and EditStaff pages
 * 
 * Used by: src/pages/AddStaff.jsx, src/pages/EditStaff.jsx
 * 
 * Benefits:
 * - Single source of truth for staff form fields
 * - Eliminates duplication between Add and Edit
 * - Easy to add/remove/reorder fields
 * - Consistent form behavior
 */

/**
 * Default form data structure for staff management
 * Used to initialize form state in both Add and Edit modes
 */
export const defaultFormData = {
  name: "",
  position: "",
  department: "",
  email: "",
  phone: "",
  active: true,
};

/**
 * Form sections for organized display
 */
export const formSections = [
  {
    id: 'basic-info',
    title: 'Basic Information',
    description: 'Staff member identification',
    fields: ['name', 'position', 'department'],
    order: 1,
  },
  {
    id: 'contact-info',
    title: 'Contact Information',
    description: 'How to reach this staff member',
    fields: ['email', 'phone'],
    order: 2,
  },
  {
    id: 'status',
    title: 'Status',
    description: 'Current employment status',
    fields: ['active'],
    order: 3,
  },
];

/**
 * Field validation rules
 */
export const validationRules = {
  name: {
    required: true,
    minLength: 2,
    maxLength: 200,
  },
  position: {
    required: true,
  },
  department: {
    required: false,
    maxLength: 100,
  },
  email: {
    required: false,
    type: 'email',
    maxLength: 100,
  },
  phone: {
    required: false,
    maxLength: 20,
  },
  active: {
    required: false,
    type: 'boolean',
  },
};

/**
 * Field labels for display
 */
export const fieldLabels = {
  name: 'Full Name',
  position: 'Position/Role',
  department: 'Department',
  email: 'Email Address',
  phone: 'Phone Number',
  active: 'Active',
};

/**
 * Field placeholders
 */
export const fieldPlaceholders = {
  name: 'Enter staff member name',
  position: 'Select position',
  department: 'Enter department (optional)',
  email: 'Enter email address (optional)',
  phone: 'Enter phone number (optional)',
};

export default {
  defaultFormData,
  formSections,
  validationRules,
  fieldLabels,
  fieldPlaceholders,
};

