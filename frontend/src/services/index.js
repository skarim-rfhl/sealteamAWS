/**
 * @file index.js - Barrel export for all service modules
 * @purpose Centralize service exports for clean imports throughout the application
 *
 * @description
 * This barrel export provides a single entry point for all service modules,
 * making imports cleaner and more maintainable across the application.
 *
 * **Available Services:**
 * - CentralizedDataManager: Master data orchestrator
 * - DataCache: In-memory caching system
 * - DataTransformers: Entity transformation utilities
 * - StaffDataManager: Staff CRUD operations
 * - EntryDataManager: Entry CRUD operations
 * - DataService: Low-level Dataverse API
 * - DataverseAPI: Low-level Dataverse Web API wrapper
 * - AuditTrailService: Audit logging
 * - UserService: User authentication
 * - RelationshipFilteringService: Cascading dropdowns
 * - RelationshipConfigService: Field relationship configuration
 * - DynamicChoiceFieldService: Choice field resolution
 * - MockDataProvider: Mock data for development/testing
 * - PerformanceMonitor: Performance tracking and rate limiting
 * - PowerAppsIntegration: Power Apps / Dataverse environment integration
 *
 * @usage
 * // Import specific services
 * import { centralizedDataManager, DataCache } from './services';
 *
 * // Or import all
 * import * as Services from './services';
 *
 * @see src/services/CentralizedDataManager.js - Main orchestrator
 */

// ============================================================================
// CORE DATA ORCHESTRATION (High-level)
// ============================================================================
export { CentralizedDataManager, centralizedDataManager } from './CentralizedDataManager.js';
export { dataService, DataService, DATA_SOURCES } from './DataService.js';
export { DataCache, dataCache } from './DataCache.js';
export * as DataTransformers from './DataTransformers.js';

// ============================================================================
// DATAVERSE API & INTEGRATION (Low-level)
// ============================================================================
export { dataverseAPI, DataverseAPI } from './DataverseAPI.js';
export { PowerAppsIntegration, usePowerAppsIntegration } from './PowerAppsIntegration.js';
export { DynamicChoiceFieldService } from './dynamicChoiceService.js';

// ============================================================================
// DOMAIN-SPECIFIC DATA MANAGERS (CRUD Operations)
// ============================================================================
export * as StaffDataManager from './StaffDataManager.js';
export * as EntryDataManager from './EntryDataManager.js';

// ============================================================================
// BUSINESS LOGIC SERVICES
// ============================================================================
export { relationshipFilteringService } from './RelationshipFilteringService.js';
export { relationshipConfigService, RelationshipConfigService } from './RelationshipConfigService.js';
export { auditTrailService } from './AuditTrailService.js';
export { userService } from './UserService.js';

// ============================================================================
// INFRASTRUCTURE & UTILITIES
// ============================================================================
export { performanceMonitor, PerformanceMonitor } from './PerformanceMonitor.js';
export { mockDataProvider, MockDataProvider } from './MockDataProvider.js';

// ============================================================================
// DEFAULT EXPORT (Main orchestrator)
// ============================================================================

export { centralizedDataManager as default } from './CentralizedDataManager.js';

