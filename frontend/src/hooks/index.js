/**
 * @file index.js - Barrel export for custom hooks
 * @purpose Centralized export point for all custom hooks
 * 
 * @example
 * import { useFormState, useTableState, useModalState, useAppContext } from '../hooks';
 * 
 * @description
 * This file exports ALL custom hooks in the project for easy importing.
 * Best practice: Export all hooks here for consistency and AI discoverability.
 * 
 * @see docs/guides/technical/modular-components.md
 */

// ============================================================================
// CONTEXT HOOKS (Modern multi-context pattern)
// ============================================================================

// Individual context hooks (RECOMMENDED - use these for better performance)
export { useAuth } from '../context/auth';
export { useTheme } from '../context/theme';
export { useNotification } from '../context/notifications';
export { useData } from '../context/data';

// Legacy hook (DEPRECATED - kept for backward compatibility)
// TODO: Migrate all components to use individual hooks above
export { useAppContext, AppContext } from './useAppContext';

// ============================================================================
// GENERIC STATE MANAGEMENT HOOKS (Reusable across any project)
// ============================================================================
export { default as useFormState } from './useFormState';
export { default as useTableState } from './useTableState';
export { default as useModalState } from './useModalState';

// ============================================================================
// FORM-SPECIFIC HOOKS (Business logic)
// ============================================================================
export { default as useReferenceIdGenerator } from './useReferenceIdGenerator';
export { default as useFormValidation } from './useFormValidation';
export { default as useAutoPopulation } from './useAutoPopulation';

// ============================================================================
// RELATIONSHIP & FILTERING HOOKS (Dataverse integration)
// ============================================================================
export { default as useFieldRelationships } from './useFieldRelationships';
export { default as useRelationshipFiltering } from './useRelationshipFiltering';

// ============================================================================
// UI & ANIMATION HOOKS
// ============================================================================
export { useKPICounterAnimation, useCounterAnimation } from './useKPICounterAnimation';
