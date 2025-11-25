/**
 * useRelationshipFiltering Hook
 * Provides relationship-based filtering for choice fields across the app
 */

import { useState, useEffect, useCallback } from 'react';
import { useAppContext } from './useAppContext.js';
import { relationshipFilteringService } from '../services/RelationshipFilteringService.js';

export const useRelationshipFiltering = () => {
  const { getChoiceOptions } = useAppContext();
  const [filteredOptions, setFilteredOptions] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Get filtered choice options based on parent field selection
   * @param {string} childFieldName - The field to get filtered options for
   * @param {string} parentFieldName - The parent field name
   * @param {string} parentValue - The selected parent value
   * @param {string} entity - The entity name (optional)
   * @returns {Promise<Array>} Filtered options
   */
  const getFilteredChoiceOptions = useCallback(async (childFieldName, parentFieldName, parentValue, entity = null) => {
    const cacheKey = `${childFieldName}_${parentFieldName}_${parentValue}`;
    
    // Check cache first
    if (filteredOptions[cacheKey]) {
      return filteredOptions[cacheKey];
    }

    setLoading(true);
    setError(null);

    try {
      // Get all options for the child field
      const allOptions = await getChoiceOptions(childFieldName, entity);
      
      // Apply relationship filtering
      const filtered = await relationshipFilteringService.getFilteredOptions(
        childFieldName,
        parentFieldName,
        parentValue,
        allOptions
      );

      // Cache the result
      setFilteredOptions(prev => ({
        ...prev,
        [cacheKey]: filtered
      }));

      return filtered;
    } catch (err) {
      console.error('[ERROR] Error getting filtered choice options:', err);
      setError(err.message);
      
      // Fallback to unfiltered options
      const allOptions = await getChoiceOptions(childFieldName, entity);
      return allOptions;
    } finally {
      setLoading(false);
    }
  }, [getChoiceOptions]); // Removed filteredOptions from dependencies

  /**
   * Check if a field has relationship filtering
   * @param {string} fieldName - The field name to check
   * @returns {Promise<boolean>} True if field has relationships
   */
  const hasFieldRelationships = useCallback(async (fieldName) => {
    try {
      return await relationshipFilteringService.hasRelationships(fieldName);
    } catch (err) {
      console.error('[ERROR] Error checking field relationships:', err);
      return false;
    }
  }, []);

  /**
   * Get parent fields that affect a given child field
   * @param {string} childFieldName - The child field name
   * @returns {Promise<Array>} Array of parent field names
   */
  const getParentFields = useCallback(async (childFieldName) => {
    try {
      return await relationshipFilteringService.getParentFields(childFieldName);
    } catch (err) {
      console.error('[ERROR] Error getting parent fields:', err);
      return [];
    }
  }, []);

  /**
   * Get child fields that are affected by a given parent field
   * @param {string} parentFieldName - The parent field name
   * @returns {Promise<Array>} Array of child field names
   */
  const getChildFields = useCallback(async (parentFieldName) => {
    try {
      return await relationshipFilteringService.getChildFields(parentFieldName);
    } catch (err) {
      console.error('[ERROR] Error getting child fields:', err);
      return [];
    }
  }, []);

  /**
   * Clear cache and refresh relationships
   */
  const refreshRelationships = useCallback(async () => {
    setFilteredOptions({});
    setError(null);
    await relationshipFilteringService.refresh();
  }, []);

  /**
   * Get debug information about relationships
   */
  const getDebugInfo = useCallback(async () => {
    try {
      return await relationshipFilteringService.getDebugInfo();
    } catch (err) {
      console.error('[ERROR] Error getting debug info:', err);
      return { loaded: false, relationshipCount: 0, relationships: [] };
    }
  }, []);

  return {
    getFilteredChoiceOptions,
    hasFieldRelationships,
    getParentFields,
    getChildFields,
    refreshRelationships,
    getDebugInfo,
    loading,
    error,
    filteredOptions
  };
};










