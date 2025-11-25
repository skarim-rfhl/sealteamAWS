/**
 * useFieldRelationships Hook
 * Dynamically loads field relationships from configuration and provides helper functions
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { relationshipConfigService } from '../services/RelationshipConfigService.js';

// Global singleton to prevent multiple instances
let globalRelationships = null;
let globalLoading = false;
let globalError = null;
let subscribers = new Set();

export const useFieldRelationships = () => {
  const [relationships, setRelationships] = useState(globalRelationships || []);
  const [loading, setLoading] = useState(globalLoading);
  const [error, setError] = useState(globalError);
  const subscriberRef = useRef();

  // Register this component as a subscriber
  useEffect(() => {
    subscriberRef.current = () => {
      setRelationships(globalRelationships || []);
      setLoading(globalLoading);
      setError(globalError);
    };
    subscribers.add(subscriberRef.current);

    // If data is already loaded, use it immediately
    if (globalRelationships) {
      setRelationships(globalRelationships);
      setLoading(false);
      setError(null);
    }

    return () => {
      subscribers.delete(subscriberRef.current);
    };
  }, []);

  // Load relationships only once globally
  useEffect(() => {
    if (globalRelationships || globalLoading) return; // Already loading or loaded

    const loadRelationships = async () => {
      try {
        globalLoading = true;
        globalError = null;
        
        // Notify all subscribers
        subscribers.forEach(subscriber => subscriber());
        
        const config = await relationshipConfigService.loadConfiguration();
        globalRelationships = config.relationships || [];
        
        console.log('[LINK] Field relationships loaded:', globalRelationships.length, 'relationships');
      } catch (err) {
        console.error('[ERROR] Error loading field relationships:', err);
        globalError = err.message;
        globalRelationships = [];
      } finally {
        globalLoading = false;
        // Notify all subscribers
        subscribers.forEach(subscriber => subscriber());
      }
    };
    
    loadRelationships();
  }, []);

  // Get parent field for a given child field
  const getParentField = useCallback((childFieldName) => {
    const relationship = relationships.find(rel => rel.childField === childFieldName);
    return relationship ? relationship.parentField : null;
  }, [relationships]);

  // Get child fields for a given parent field
  const getChildFields = useCallback((parentFieldName) => {
    return relationships.filter(rel => rel.parentField === parentFieldName);
  }, [relationships]);

  // Check if a field has relationships
  const hasRelationships = useCallback((fieldName) => {
    return relationships.some(rel => rel.parentField === fieldName || rel.childField === fieldName);
  }, [relationships]);

  // Get relationship info for a field
  const getRelationshipInfo = useCallback((fieldName) => {
    const asParent = relationships.find(rel => rel.parentField === fieldName);
    const asChild = relationships.find(rel => rel.childField === fieldName);
    
    return {
      isParent: !!asParent,
      isChild: !!asChild,
      parentField: asChild?.parentField || null,
      childFields: asParent ? relationships.filter(rel => rel.parentField === fieldName) : [],
      relationship: asChild || asParent
    };
  }, [relationships]);

  // Get all fields that should be filtered (child fields)
  const getFilteredFields = useCallback(() => {
    return relationships.map(rel => ({
      fieldName: rel.childField,
      parentField: rel.parentField,
      parentLabel: rel.parentLabel,
      childLabel: rel.childLabel
    }));
  }, [relationships]);

  // Get all parent fields (fields that filter others)
  const getParentFields = useCallback(() => {
    const parentFields = new Set(relationships.map(rel => rel.parentField));
    return Array.from(parentFields).map(parentField => {
      const relationship = relationships.find(rel => rel.parentField === parentField);
      return {
        fieldName: parentField,
        label: relationship?.parentLabel || parentField,
        childFields: relationships.filter(rel => rel.parentField === parentField)
      };
    });
  }, [relationships]);

  return {
    relationships,
    loading,
    error,
    getParentField,
    getChildFields,
    hasRelationships,
    getRelationshipInfo,
    getFilteredFields,
    getParentFields
  };
};

export default useFieldRelationships;







