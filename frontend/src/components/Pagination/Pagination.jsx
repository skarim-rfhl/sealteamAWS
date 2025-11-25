/**
 * @file Pagination.jsx - Reusable pagination component
 * @purpose Provide consistent pagination UI for tables and lists with page navigation, jump-to-page, and page size controls
 * 
 * @component
 * @dependencies
 * - React (for state management)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import { Pagination } from '../components';
 * 
 * function MyTable() {
 *   const [currentPage, setCurrentPage] = useState(1);
 *   const [pageSize, setPageSize] = useState(25);
 *   
 *   return (
 *     <Pagination
 *       currentPage={currentPage}
 *       totalPages={10}
 *       totalItems={250}
 *       pageSize={pageSize}
 *       onPageChange={setCurrentPage}
 *       onPageSizeChange={setPageSize}
 *       showingStart={1}
 *       showingEnd={25}
 *     />
 *   );
 * }
 * 
 * @see docs/guides/technical/modular-components.md
 * @see docs/guides/technical/react-patterns.md
 */

import React, { useState, useCallback } from 'react';
import styles from './Pagination.module.css';

/**
 * Pagination - Comprehensive pagination controls with navigation, jump-to-page, and page size selector
 * 
 * @component
 * @param {Object} props - Component props
 * @param {number} props.currentPage - Current active page (1-indexed)
 * @param {number} props.totalPages - Total number of pages
 * @param {number} props.totalItems - Total number of items across all pages
 * @param {number} props.pageSize - Number of items per page
 * @param {Function} props.onPageChange - Callback when page changes
 * @param {Function} props.onPageSizeChange - Callback when page size changes
 * @param {number} props.showingStart - First item number on current page
 * @param {number} props.showingEnd - Last item number on current page
 * @param {Array<number>} [props.pageSizeOptions=[25, 50, 100]] - Available page size options
 * @param {boolean} [props.showJumpToPage=true] - Show jump-to-page input
 * @param {boolean} [props.showPageSizeSelector=true] - Show page size dropdown
 * @param {string} [props.variant='primary'] - Color variant (primary, secondary, accent)
 * @param {Function} [props.onError] - Callback for error messages
 * @returns {JSX.Element|null} Rendered pagination controls or null if no pages
 * 
 * @example
 * // Basic usage
 * <Pagination
 *   currentPage={1}
 *   totalPages={10}
 *   totalItems={250}
 *   pageSize={25}
 *   onPageChange={(page) => setCurrentPage(page)}
 *   onPageSizeChange={(size) => setPageSize(size)}
 *   showingStart={1}
 *   showingEnd={25}
 * />
 * 
 * @example
 * // With custom page sizes and variant
 * <Pagination
 *   currentPage={5}
 *   totalPages={20}
 *   totalItems={1000}
 *   pageSize={50}
 *   onPageChange={handlePageChange}
 *   onPageSizeChange={handlePageSizeChange}
 *   showingStart={201}
 *   showingEnd={250}
 *   pageSizeOptions={[10, 25, 50, 100, 200]}
 *   variant="secondary"
 * />
 */
export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  showingStart,
  showingEnd,
  pageSizeOptions = [25, 50, 100],
  showJumpToPage = true,
  showPageSizeSelector = true,
  variant = 'primary',
  onError,
  ...props
}) {
  // Local state for jump-to-page input
  const [jumpToPage, setJumpToPage] = useState('');

  // Handle page navigation
  const handlePrevious = useCallback(() => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  }, [currentPage, onPageChange]);

  const handleNext = useCallback(() => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  }, [currentPage, totalPages, onPageChange]);

  const handlePageClick = useCallback((pageNum) => {
    onPageChange(pageNum);
  }, [onPageChange]);

  // Handle jump-to-page
  const handleJumpToPage = useCallback(() => {
    const page = parseInt(jumpToPage);
    if (page >= 1 && page <= totalPages) {
      onPageChange(page);
      setJumpToPage('');
    } else if (onError) {
      onError(`Please enter a page number between 1 and ${totalPages}`);
    }
  }, [jumpToPage, totalPages, onPageChange, onError]);

  const handleJumpKeyPress = useCallback((e) => {
    if (e.key === 'Enter') {
      handleJumpToPage();
    }
  }, [handleJumpToPage]);

  // Handle page size change
  const handlePageSizeChange = useCallback((e) => {
    const newSize = Number(e.target.value);
    onPageSizeChange(newSize);
    onPageChange(1); // Reset to first page when changing page size
  }, [onPageChange, onPageSizeChange]);

  // Generate page numbers to display (show up to 5 pages)
  const getPageNumbers = useCallback(() => {
    const maxPagesToShow = 5;
    const pages = [];
    
    if (totalPages <= maxPagesToShow) {
      // Show all pages
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show subset of pages
      let startPage;
      if (currentPage <= 3) {
        startPage = 1;
      } else if (currentPage >= totalPages - 2) {
        startPage = totalPages - 4;
      } else {
        startPage = currentPage - 2;
      }
      
      for (let i = 0; i < maxPagesToShow; i++) {
        pages.push(startPage + i);
      }
    }
    
    return pages;
  }, [currentPage, totalPages]);

  // Always render pagination component for consistent layout
  // Only hide content if there are no pages (but keep the container)
  if (totalPages <= 0) {
    return (
      <div className={`${styles.pagination} ${styles[variant]}`} {...props}>
        <div className={styles.summary}>
          <span className={styles.summaryText}>No results</span>
        </div>
      </div>
    );
  }

  const pageNumbers = getPageNumbers();

  return (
    <div className={`${styles.pagination} ${styles[variant]}`} {...props}>
      {/* Results summary */}
      <div className={styles.summary}>
        <span className={styles.summaryText}>
          Showing <span className={styles.summaryHighlight}>{showingStart}</span> to{' '}
          <span className={styles.summaryHighlight}>{showingEnd}</span> of{' '}
          <span className={styles.summaryHighlight}>{totalItems}</span> results
        </span>
      </div>

      {/* Center controls */}
      <div className={styles.controls}>
        {/* Jump to page */}
        {showJumpToPage && (
          <div className={styles.jumpToPage}>
            <span className={styles.controlLabel}>Go to:</span>
            <input
              type="number"
              min="1"
              max={totalPages}
              value={jumpToPage}
              onChange={(e) => setJumpToPage(e.target.value)}
              onWheel={(e) => e.currentTarget.blur()}
              onKeyPress={handleJumpKeyPress}
              placeholder="Page #"
              className={styles.jumpInput}
              aria-label="Jump to page number"
            />
            <button
              onClick={handleJumpToPage}
              className={`${styles.jumpButton} ${styles[`${variant}Button`]}`}
              aria-label="Go to page"
            >
              Go
            </button>
          </div>
        )}

        {/* Total pages indicator */}
        <div className={styles.totalPages}>
          <span className={styles.controlLabel}>of {totalPages}</span>
        </div>

        {/* Page size selector */}
        {showPageSizeSelector && (
          <div className={styles.pageSize}>
            <span className={styles.controlLabel}>Show:</span>
            <select
              value={pageSize}
              onChange={handlePageSizeChange}
              className={styles.pageSizeSelect}
              aria-label="Items per page"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size} per page
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Page navigation */}
      <nav className={styles.navigation} aria-label="Pagination">
        <button
          onClick={handlePrevious}
          disabled={currentPage === 1}
          className={styles.navButton}
          aria-label="Previous page"
        >
          <svg className={styles.navIcon} fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        {/* Page numbers */}
        <div className={styles.pageNumbers}>
          {pageNumbers.map((pageNum) => (
            <button
              key={pageNum}
              onClick={() => handlePageClick(pageNum)}
              className={`${styles.pageButton} ${
                currentPage === pageNum ? styles.pageButtonActive : ''
              } ${styles[`${variant}Page`]}`}
              aria-label={`Page ${pageNum}`}
              aria-current={currentPage === pageNum ? 'page' : undefined}
            >
              {pageNum}
            </button>
          ))}
        </div>

        <button
          onClick={handleNext}
          disabled={currentPage === totalPages}
          className={styles.navButton}
          aria-label="Next page"
        >
          <svg className={styles.navIcon} fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </nav>
    </div>
  );
}














