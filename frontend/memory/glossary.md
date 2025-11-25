# Glossary

## Terms & Acronyms

### A

**ADR (Architecture Decision Record)**  
Document that captures an important architectural decision along with its context and consequences.

**Audit Trail**  
Comprehensive log of all data changes (create, update, delete) including before/after values, user, role, and timestamp.

**ATS**  
ATS Scripts - one of the planned applications in the RFHL Baseline.

### C

**CCU**  
CCU Portal - one of the planned applications in the RFHL Baseline.

**Choice Field / Option Set**  
Dataverse field type that stores predefined options as integers (e.g., 126480000 = "North"). UI displays labels, Dataverse stores integers.

**Config-Driven Development**  
Architecture pattern where app-specific values (name, tables, colors, routes) are defined in configuration files rather than hardcoded in code.

**CRUD**  
Create, Read, Update, Delete - the four basic operations for persistent storage.

### D

**Dataverse**  
Microsoft's cloud-based data platform (formerly Common Data Service). Stores tables, columns, relationships, and business logic.

**DV**  
Abbreviation for Dataverse.

### H

**HOC (Higher-Order Component)**  
React pattern where a function takes a component and returns a new component with additional props or behavior. Example: `withRoleAccess`.

**HashRouter**  
React Router mode that uses URL hash (#) for routing. Required for Dataverse web resources running in iframes.

### L

**LDC**  
Loan Documentation Center - the reference implementation app in the RFHL Baseline.

**Lookup Field**  
Dataverse field that references another table (foreign key). Stored as `_fieldname_value` (GUID).

### M

**Monorepo**  
Single repository containing multiple packages and/or applications. RFHL Baseline uses this structure for local development.

### O

**OData**  
Open Data Protocol - REST-based protocol used by Dataverse for querying data. Example: `?$select=field1,field2&$filter=field eq 'value'`

**Option Set**  
See "Choice Field".

### P

**PAC (Power Platform CLI)**  
Command-line tool for Power Platform development. **Not used in RFHL Baseline** (blocked by organization).

**Publisher Prefix**  
Unique identifier prepended to Dataverse table/column/choice names to prevent naming collisions. Examples: `ldc_`, `ats_`, `ccu_`.

**pnpm**  
Fast, disk-efficient package manager. Used in RFHL Baseline for workspace management.

### R

**RBAC (Role-Based Access Control)**  
Security model where access is granted based on user roles (e.g., Clerical, Supervisor, Developer).

**RFHL**  
Organization/project name. Stands for [Your Organization Name].

### S

**Single-File Output**  
Vite build configuration that bundles entire app (HTML, CSS, JS) into one `index.html` file for easy Dataverse deployment.

**sk_**  
Publisher prefix used for shared tables (e.g., `sk_staff_management`). Also used in some LDC tables for historical reasons.

### W

**Web Resource**  
File uploaded to Dataverse (HTML, CSS, JS, images, etc.) that can be used in forms, apps, or standalone pages.

**Workspace**  
pnpm feature that allows multiple packages to be managed in a single repository with shared dependencies.

### X

**Xrm.WebApi**  
JavaScript API provided by Dataverse for CRUD operations. Only data access method used in RFHL Baseline (PAC-free).

---

## Naming Conventions

### Dataverse Entities

**Table**  
`${prefix}tablename` (lowercase, underscore-separated)  
Example: `ldc_staff_entry`, `ats_script_log`

**Column**  
`${prefix}columnname` (lowercase, underscore-separated)  
Example: `ldc_customername`, `ldc_inboxtime`

**Choice Set**  
`${prefix}choicename` (lowercase, underscore-separated)  
Example: `ldc_territory`, `ldc_functiontype`

**Lookup**  
Logical: `${prefix}lookupname`  
Value: `_${prefix}lookupname_value`  
Example: `ldc_staffname`, `_ldc_staffname_value`

### Code Files

**Component**  
`PascalCase.jsx`  
Example: `SmartTimeInput.jsx`, `LoadingScreen.jsx`

**Service**  
`PascalCase.js`  
Example: `AuditTrailService.js`, `CentralizedDataManager.js`

**Utility**  
`camelCase.js`  
Example: `roleBasedAccess.js`, `dateHelpers.js`

**Config**  
`kebab-case.config.js`  
Example: `ldc.config.js`, `template.config.js`

**Package**  
`@rfhl/kebab-case`  
Example: `@rfhl/audit`, `@rfhl/data`

### Variables & Functions

**Variable**  
`camelCase`  
Example: `staffEntries`, `currentUser`, `isLoading`

**Constant**  
`UPPER_SNAKE_CASE`  
Example: `MAX_RETRIES`, `DEFAULT_TIMEOUT`

**Function**  
`camelCase`  
Example: `getUserRole()`, `formatDateTime()`

**Event Handler**  
`handle` prefix + `PascalCase`  
Example: `handleClick()`, `handleSubmit()`

**Custom Hook**  
`use` prefix + `PascalCase`  
Example: `useAuth()`, `useDataverse()`

**Boolean**  
`is/has/can` prefix  
Example: `isLoading`, `hasAccess`, `canEdit`

---

## Common Patterns

### Choice Field Conversion
```
Dataverse (integer) ←→ UI (label)
126480000           ←→ "North"
126480001           ←→ "South"
```

### Audit Log Structure
```javascript
{
  sk_recordid: "guid",
  sk_actiontype: "Create" | "Update" | "Delete",
  sk_username: "John Doe",
  sk_userrole: "Developer",
  sk_timestamp: "ISO 8601",
  sk_fieldchanges: "[{field, oldValue, newValue}]"
}
```

### Config Structure
```javascript
{
  appName: "App Name",
  publisherPrefix: "prefix_",
  tables: { logicalName: "prefix_tablename" },
  branding: { primaryColor: "#hex" },
  features: { featureName: true },
  routes: [{ path, component, roles }],
  rbac: { adminRoles: [...] }
}
```

---

## Abbreviations

- **API**: Application Programming Interface
- **CI/CD**: Continuous Integration / Continuous Deployment
- **CRUD**: Create, Read, Update, Delete
- **CSS**: Cascading Style Sheets
- **DV**: Dataverse
- **ES**: ECMAScript (JavaScript)
- **GUID**: Globally Unique Identifier
- **HOC**: Higher-Order Component
- **HTML**: HyperText Markup Language
- **HTTP**: HyperText Transfer Protocol
- **IDE**: Integrated Development Environment
- **ISO**: International Organization for Standardization
- **JS**: JavaScript
- **JSON**: JavaScript Object Notation
- **JSX**: JavaScript XML (React syntax)
- **npm**: Node Package Manager
- **OData**: Open Data Protocol
- **PAC**: Power Platform CLI
- **PR**: Pull Request
- **RBAC**: Role-Based Access Control
- **REST**: Representational State Transfer
- **TS**: TypeScript
- **UI**: User Interface
- **URL**: Uniform Resource Locator
- **UTC**: Coordinated Universal Time
- **UUID**: Universally Unique Identifier
- **YAML**: YAML Ain't Markup Language

---

## Project-Specific Terms

**Baseline**  
The foundational code and structure shared across all RFHL apps.

**LDC Portal**  
Reference implementation app (Loan Documentation Center - Rejections Tracking).

**Staff Entry**  
Primary data entity in LDC Portal (represents a rejection entry).

**Staff Management**  
Shared table across apps for user information and roles.

**Clerical / Supervisor / Developer**  
User roles in RBAC system. Clerical = restricted access, Supervisor/Developer = admin access.

**Background Refresh**  
Feature that automatically reloads data every N minutes without user interaction.

**Smart Time Input**  
Custom component for entering time in 12-hour format with AM/PM.

**Optimistic Update**  
UI pattern where changes are shown immediately before server confirms, with rollback on error.

---

## Questions?

If you encounter a term not in this glossary:
1. Check `.cursor/rules/` for pattern explanations
2. Check `.ai/architecture.md` for system design terms
3. Check `memory/decisions.md` for decision context
4. Add new terms to this glossary!





