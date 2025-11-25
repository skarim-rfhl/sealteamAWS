/**
 * @file pagination.js - Pagination configuration
 * @purpose Centralize all pagination defaults for consistent table behavior
 * 
 * Used by: Entries.jsx, StaffManagement.jsx, and any other paginated tables
 */

export default {
  /**
   * Default number of items per page
   * @type {number}
   */
  defaultPageSize: 25,
  
  /**
   * Available page size options for user selection
   * @type {number[]}
   */
  pageSizeOptions: [10, 25, 50, 100, 200],
  
  /**
   * Show page size selector dropdown?
   * @type {boolean}
   */
  showPageSizeSelector: true,
  
  /**
   * Show quick page jump input?
   * @type {boolean}
   */
  showQuickJumper: false,
  
  /**
   * Show total count in pagination?
   * @type {boolean}
   */
  showTotal: true,
  
  /**
   * Show page numbers?
   * @type {boolean}
   */
  showPageNumbers: true,
  
  /**
   * Maximum number of page buttons to show
   * @type {number}
   */
  maxPageButtons: 7,
};

