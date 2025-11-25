/**
 * @file useTableState.js - Custom hook for table state management
 * @purpose Manage sorting, filtering, pagination, and selection for tables
 * 
 * @example
 * import useTableState from '@/hooks/useTableState';
 * 
 * const { sortedData, sortField, sortDirection, handleSort } = useTableState({
 *   data: items,
 *   initialSort: { field: 'name', direction: 'asc' }
 * });
 * 
 * @see docs/guides/technical/modular-components.md
 */

import { useState, useMemo, useCallback } from 'react';

/**
 * Custom hook for table state management
 * @param {Object} config - Configuration object
 * @param {Array} config.data - Table data
 * @param {Object} [config.initialSort] - Initial sort { field, direction }
 * @param {number} [config.pageSize=10] - Items per page
 * @param {Object} [config.initialFilters] - Initial filters
 * @returns {Object} Table state and handlers
 */
const useTableState = ({ 
  data = [], 
  initialSort = null,
  pageSize = 10,
  initialFilters = {}
} = {}) => {
  const [sortField, setSortField] = useState(initialSort?.field || null);
  const [sortDirection, setSortDirection] = useState(initialSort?.direction || 'asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState(initialFilters);
  const [selectedRows, setSelectedRows] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Handle sort
  const handleSort = useCallback((field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1); // Reset to first page on sort
  }, [sortField]);

  // Filter data
  const filteredData = useMemo(() => {
    let result = [...data];

    // Apply search query
    if (searchQuery) {
      result = result.filter(item => 
        Object.values(item).some(value => 
          String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        result = result.filter(item => {
          if (Array.isArray(value)) {
            return value.includes(item[key]);
          }
          return String(item[key]).toLowerCase().includes(String(value).toLowerCase());
        });
      }
    });

    return result;
  }, [data, searchQuery, filters]);

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortField) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];

      if (aValue === bValue) return 0;

      const comparison = aValue < bValue ? -1 : 1;
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [filteredData, sortField, sortDirection]);

  // Paginate data
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return sortedData.slice(startIndex, endIndex);
  }, [sortedData, currentPage, pageSize]);

  // Calculate pagination info
  const totalPages = Math.ceil(sortedData.length / pageSize);
  const totalItems = sortedData.length;
  const startItem = sortedData.length > 0 ? ((currentPage - 1) * pageSize) + 1 : 0;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  // Handle page change
  const handlePageChange = useCallback((page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  }, [totalPages]);

  // Handle filter change
  const handleFilterChange = useCallback((filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
    setCurrentPage(1); // Reset to first page on filter
  }, []);

  // Clear filters
  const clearFilters = useCallback(() => {
    setFilters({});
    setSearchQuery('');
    setCurrentPage(1);
  }, []);

  // Handle row selection
  const handleRowSelect = useCallback((rowId) => {
    setSelectedRows(prev => {
      if (prev.includes(rowId)) {
        return prev.filter(id => id !== rowId);
      }
      return [...prev, rowId];
    });
  }, []);

  // Handle select all
  const handleSelectAll = useCallback(() => {
    if (selectedRows.length === paginatedData.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(paginatedData.map(row => row.id));
    }
  }, [selectedRows, paginatedData]);

  // Clear selection
  const clearSelection = useCallback(() => {
    setSelectedRows([]);
  }, []);

  return {
    // Data
    sortedData,
    filteredData,
    paginatedData,
    
    // Sort
    sortField,
    sortDirection,
    handleSort,
    
    // Pagination
    currentPage,
    totalPages,
    totalItems,
    startItem,
    endItem,
    pageSize,
    handlePageChange,
    
    // Filters
    filters,
    searchQuery,
    setSearchQuery,
    handleFilterChange,
    clearFilters,
    
    // Selection
    selectedRows,
    handleRowSelect,
    handleSelectAll,
    clearSelection,
    isAllSelected: selectedRows.length === paginatedData.length && paginatedData.length > 0
  };
};

export default useTableState;
