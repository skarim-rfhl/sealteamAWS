/**
 * @file messages.js - UI messages configuration
 * @purpose Centralize all user-facing messages for consistency and easy i18n
 * 
 * Used by: Components throughout the application
 * 
 * Benefits:
 * - Single source of truth for all UI text
 * - Easy to translate (i18n ready)
 * - Consistent messaging across app
 * - Easy to customize for different brands
 */

export default {
  /**
   * Empty state messages (when no data to display)
   */
  empty: {
    default: "No data available",
    entries: "No entries found",
    staff: "No staff members found",
    charts: "No charts available",
    search: "No results match your search",
    filters: "No entries match the selected filters",
    audit: "No audit history available",
    relationships: "No relationships configured",
  },
  
  /**
   * Loading messages
   */
  loading: {
    default: "Loading...",
    entries: "Loading entries...",
    staff: "Loading staff members...",
    charts: "Loading charts...",
    data: "Loading data...",
    saving: "Saving...",
    deleting: "Deleting...",
    updating: "Updating...",
  },
  
  /**
   * Error messages
   */
  errors: {
    default: "Something went wrong",
    network: "Network error. Please check your connection and try again.",
    permission: "You don't have permission to perform this action.",
    notFound: "The requested item could not be found.",
    validation: "Please check your input and try again.",
    timeout: "Request timed out. Please try again.",
    server: "Server error. Please contact support if this persists.",
  },
  
  /**
   * Success messages
   */
  success: {
    default: "Operation completed successfully",
    saved: "Saved successfully",
    deleted: "Deleted successfully",
    updated: "Updated successfully",
    created: "Created successfully",
  },
  
  /**
   * Confirmation messages
   */
  confirm: {
    delete: "Are you sure you want to delete this item?",
    deleteMultiple: "Are you sure you want to delete {count} items?",
    unsavedChanges: "You have unsaved changes. Are you sure you want to leave?",
    overwrite: "This will overwrite existing data. Continue?",
  },
  
  /**
   * Action button labels
   */
  actions: {
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    add: "Add",
    create: "Create",
    update: "Update",
    submit: "Submit",
    close: "Close",
    back: "Back",
    next: "Next",
    previous: "Previous",
    search: "Search",
    filter: "Filter",
    clear: "Clear",
    clearAll: "Clear All",
    export: "Export",
    import: "Import",
    refresh: "Refresh",
    viewDetails: "View Details",
  },
  
  /**
   * Table headers and labels
   */
  table: {
    showing: "Showing {start} to {end} of {total} entries",
    noResults: "No results found",
    rowsPerPage: "Rows per page:",
    page: "Page",
    of: "of",
  },
  
  /**
   * Form validation messages
   */
  validation: {
    required: "This field is required",
    email: "Please enter a valid email address",
    phone: "Please enter a valid phone number",
    number: "Please enter a valid number",
    positive: "Value must be positive",
    min: "Value must be at least {min}",
    max: "Value must be at most {max}",
    minLength: "Must be at least {min} characters",
    maxLength: "Must be at most {max} characters",
    pattern: "Please enter a valid value",
  },
};

