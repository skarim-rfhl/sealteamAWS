# Baseline Audit Report

**Date:** 2025-10-09T01:14:17.862Z
**Total Files:** 99

## Missing Headers (6)

- src/components/AccessDenied.jsx
- src/components/LoadingSpinner.jsx
- src/components/Modal.jsx
- src/components/SearchableDropdown.jsx
- src/hooks/useKPICounterAnimation.js
- configs/dataverse-field-types.js

## Hardcoded Colors (20 files)

- src/components/DashboardFilters/DashboardFilters.jsx (6 instances): rgba(, rgba(, rgba(
- src/components/Layout/Layout.jsx (3 instances): #1e99c6, #1a87b3, rgba(
- src/components/MobileHeader/MobileHeader.jsx (1 instances): #1e99c6
- src/components/PageHeader/PageHeader.jsx (1 instances): #1e99c6
- src/components/Sidebar/Sidebar.jsx (10 instances): #1e99c6, #1a87b3, #1a87b3
- src/components/StatCard/StatCard.jsx (6 instances): #10b981, #ffffff, #10b981
- src/pages/ChoiceFieldsManager.jsx (9 instances): rgba(, rgba(, rgba(
- src/pages/Dashboard.jsx (23 instances): rgba(, rgba(, rgba(
- src/pages/Entries.jsx (15 instances): #dcfce7, #16a34a, #16a34a
- src/pages/EntryDetails.jsx (4 instances): #1e99c6, #1e99c6, #1e99c6
- src/pages/FieldRelationships.jsx (9 instances): #1e99c6, #1a87b3, #1e99c6
- src/pages/InteractiveCharts.jsx (95 instances): #10B981, #EF4444, #F59E0B
- src/pages/StaffManagement.jsx (18 instances): #1e99c6, #1a87b3, #1e99c6
- src/theme/echarts.js (17 instances): #2563EB, #10B981, #EF4444
- src/theme.js (25 instances): #1e99c6, #C93593, #95348D
- src/theme.ldc.js (17 instances): #2563EB, #10B981, #EF4444
- configs/app.config.complete.js (7 instances): #1e99c6, #1a87b3, rgba(
- configs/app.config.js (5 instances): #1e99c6, #1a87b3, rgba(
- configs/template.config.js (5 instances): #3b82f6, #2563eb, rgba(
- configs/theme.config.js (89 instances): #1e99c6, #1a87b3, rgba(

## Hardcoded Prefixes (27 files)

- src/components/DynamicRelationshipField.jsx (1 instances)
- src/config/dataverseSchema.js (98 instances)
- src/config/staffManagementSchema.js (13 instances)
- src/context/AppContext.jsx (30 instances)
- src/pages/AddEntry.jsx (8 instances)
- src/pages/AddStaff.jsx (3 instances)
- src/pages/ChoiceFieldsManager.jsx (13 instances)
- src/pages/EditEntry.jsx (8 instances)
- src/pages/EditStaff.jsx (3 instances)
- src/pages/Entries.jsx (2 instances)
- src/pages/FieldRelationships.jsx (5 instances)
- src/pages/StaffManagement.jsx (1 instances)
- src/services/AuditTrailService.js (9 instances)
- src/services/CentralizedDataManager.js (30 instances)
- src/services/DataService.js (1 instances)
- src/services/DataTransformers.js (31 instances)
- src/services/DataverseAPI.js (8 instances)
- src/services/dynamicChoiceService.js (17 instances)
- src/services/EntryDataManager.js (45 instances)
- src/services/RelationshipConfigService.js (1 instances)
- src/services/StaffDataManager.js (22 instances)
- src/utils/fieldHelpers.js (2 instances)
- src/utils/schemaHelpers.js (2 instances)
- configs/app.config.complete.js (7 instances)
- configs/app.config.js (3 instances)
- configs/schema.config.js (1 instances)
- configs/template.config.js (1 instances)

## Hardcoded Brand Names (21 files)

- src/components/LoadingScreen.jsx (1 instances)
- src/components/PageHeader/PageHeader.jsx (2 instances)
- src/config/app.config.js (1 instances)
- src/context/AppContext.jsx (15 instances)
- src/pages/AddEntry.jsx (2 instances)
- src/pages/EditEntry.jsx (2 instances)
- src/pages/Entries.jsx (2 instances)
- src/pages/FieldRelationships.jsx (1 instances)
- src/pages/StaffManagement.jsx (2 instances)
- src/services/CentralizedDataManager.js (1 instances)
- src/services/DataTransformers.js (1 instances)
- src/services/dynamicChoiceService.js (2 instances)
- src/services/EntryDataManager.js (15 instances)
- src/services/UserService.js (3 instances)
- src/theme.ldc.js (1 instances)
- configs/app.config.complete.js (6 instances)
- configs/app.config.js (9 instances)
- configs/config-builder.js (1 instances)
- configs/schema.config.js (4 instances)
- configs/setup-wizard.js (2 instances)
- configs/theme.config.js (1 instances)

## Large Files (16)

- src/context/AppContext.jsx (750 lines)
- src/pages/AddEntry.jsx (1411 lines)
- src/pages/ChoiceFieldsManager.jsx (823 lines)
- src/pages/Dashboard.jsx (1989 lines)
- src/pages/EditEntry.jsx (1339 lines)
- src/pages/Entries.jsx (1145 lines)
- src/pages/EntryDetails.jsx (681 lines)
- src/pages/FieldRelationships.jsx (695 lines)
- src/pages/InteractiveCharts.jsx (2097 lines)
- src/pages/StaffManagement.jsx (753 lines)
- src/services/AuditTrailService.js (877 lines)
- src/services/DataService.js (521 lines)
- src/services/mockData.js (517 lines)
- src/utils/schemaHelpers.js (512 lines)
- configs/app.config.complete.js (761 lines)
- configs/schema.config.js (516 lines)
