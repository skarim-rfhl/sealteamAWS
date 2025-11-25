# Naming Conventions

## Files and Directories

### Components
```
✅ PascalCase.jsx
SmartTimeInput.jsx
LoadingScreen.jsx
UserProfile.jsx
AuditTrailTab.jsx
```

### Services
```
✅ PascalCase.js
AuditTrailService.js
CentralizedDataManager.js
ChoiceFieldService.js
UserService.js
```

### Utilities
```
✅ camelCase.js
roleBasedAccess.js
dateHelpers.js
formatters.js
validators.js
```

### Config Files
```
✅ kebab-case.config.js
ldc.config.js
ats.config.js
template.config.js
```

### Types (TypeScript)
```
✅ kebab-case.ts
dataverse-types.ts
audit-types.ts
rbac-types.ts
```

### Pages
```
✅ PascalCase.jsx
Dashboard.jsx
StaffManagement.jsx
InteractiveCharts.jsx
```

### Directories
```
✅ kebab-case/
components/
services/
utils/
pages/
```

---

## Variables and Functions

### Constants
```javascript
✅ UPPER_SNAKE_CASE
const MAX_RETRIES = 3;
const DEFAULT_TIMEOUT = 5000;
const API_VERSION = "9.0";
```

### Functions
```javascript
✅ camelCase
function getUserRole() { }
function formatDateTime() { }
function calculateTotal() { }
async function loadStaffEntries() { }
```

### Variables
```javascript
✅ camelCase
const userName = "John";
const staffEntries = [];
const isLoading = false;
let currentPage = 1;
```

### Components
```javascript
✅ PascalCase
function UserProfile() { }
const LoadingScreen = () => { };
export function SmartTimeInput({ value, onChange }) { }
```

### Custom Hooks
```javascript
✅ use prefix + camelCase
function useAuth() { }
function useDataverse() { }
function useStaffData() { }
```

### Event Handlers
```javascript
✅ handle prefix + PascalCase
const handleClick = () => { };
const handleSubmit = (e) => { };
const handleInputChange = (e) => { };
const handleUserSelect = (userId) => { };
```

### Boolean Variables
```javascript
✅ is/has/can prefix
const isLoading = false;
const hasAccess = true;
const canEdit = false;
const isVisible = true;
const hasError = false;
```

---

## Dataverse Fields

### Tables
```
✅ ${prefix}tablename (lowercase, underscore-separated)
ldc_staff_entry
ldc_audittrail
ats_script_log
ccu_customer_record
sk_staff_management (shared)
```

### Columns
```
✅ ${prefix}columnname (lowercase, underscore-separated)
ldc_customername
ldc_functiontype
ldc_inboxtime
ldc_officerstarttime
ldc_amount
```

### Choice Sets (Option Sets)
```
✅ ${prefix}choicename (lowercase, underscore-separated)
ldc_territory
ldc_functiontype
ldc_reporttype
ldc_currencytype
```

### Lookup Fields
```
✅ ${prefix}lookupname (logical name)
ldc_staffname
ldc_customerid

✅ _${prefix}lookupname_value (GUID value)
_ldc_staffname_value
_ldc_customerid_value
```

---

## React Patterns

### Props
```javascript
✅ camelCase
function MyComponent({ userName, isLoading, onSubmit }) {
  return <div>{userName}</div>;
}
```

### State Variables
```javascript
✅ camelCase, descriptive
const [staffEntries, setStaffEntries] = useState([]);
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState(null);
const [currentUser, setCurrentUser] = useState(null);
```

### Context
```javascript
✅ PascalCase + Context suffix
AppContext
AuthContext
StaffDataContext
```

### HOCs (Higher-Order Components)
```javascript
✅ with prefix + PascalCase
withRoleAccess
withAuth
withLoading
```

---

## CSS Classes (Tailwind)

### Utility Classes
```javascript
✅ Tailwind standard
className="flex items-center justify-between"
className="bg-blue-500 text-white rounded-lg p-4"
className="dark:bg-gray-800 dark:text-gray-100"
```

### Custom Classes (if needed)
```css
✅ kebab-case
.loading-spinner { }
.audit-trail-entry { }
.staff-entry-card { }
```

---

## Package Names

### Scoped Packages
```
✅ @rfhl/package-name
@rfhl/audit
@rfhl/data
@rfhl/rbac
@rfhl/ui
@rfhl/types
```

---

## Git Branches

### Branch Names
```
✅ type/description-in-kebab-case
feature/add-audit-trail
fix/choice-field-mapping
refactor/extract-data-service
docs/update-readme
```

---

## Commit Messages

### Format
```
✅ type(scope): message
feat(audit): add user role to audit log
fix(data): handle null choice fields
refactor(ui): extract SmartTimeInput component
docs(readme): add installation instructions
```

---

## Test Files

### Test File Names
```
✅ Same name as file + .test.js
AuditTrailService.test.js
roleBasedAccess.test.js
SmartTimeInput.test.jsx
```

### Test Descriptions
```javascript
✅ Descriptive, readable
describe('AuditTrailService', () => {
  it('should log creation with user role', () => { });
  it('should detect changed fields correctly', () => { });
  it('should convert choice values to labels', () => { });
});
```

---

## Environment Variables

### Naming
```
✅ UPPER_SNAKE_CASE with prefix
VITE_APP_NAME=LDC Portal
VITE_DATAVERSE_URL=https://...
VITE_PUBLISHER_PREFIX=ldc_
```

---

## Examples by File Type

### Service Class
```javascript
// ✅ CORRECT
class AuditTrailService {
  constructor() {
    this.tableName = config.tables.auditTrail;
  }
  
  async logCreation(recordId, newData) {
    const currentUser = await this.getCurrentUser();
    // ...
  }
  
  _formatFieldChanges(changes) {
    // Private method (underscore prefix)
  }
}
```

### React Component
```javascript
// ✅ CORRECT
export function StaffEntryCard({ entry, onEdit, onDelete }) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const handleToggle = () => {
    setIsExpanded(!isExpanded);
  };
  
  return (
    <div className="staff-entry-card">
      {/* ... */}
    </div>
  );
}
```

### Utility Function
```javascript
// ✅ CORRECT
export function formatDateTime(dateString) {
  if (!dateString) return '--';
  return new Date(dateString).toLocaleString();
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
```

---

## Summary

### Quick Reference
| Type | Convention | Example |
|------|-----------|---------|
| Component | PascalCase.jsx | `SmartTimeInput.jsx` |
| Service | PascalCase.js | `AuditTrailService.js` |
| Util | camelCase.js | `roleBasedAccess.js` |
| Config | kebab-case.config.js | `ldc.config.js` |
| Constant | UPPER_SNAKE_CASE | `MAX_RETRIES` |
| Function | camelCase | `getUserRole()` |
| Variable | camelCase | `staffEntries` |
| Boolean | is/has/can prefix | `isLoading` |
| Hook | use prefix | `useAuth()` |
| Handler | handle prefix | `handleClick()` |
| DV Table | prefix_tablename | `ldc_staff_entry` |
| DV Column | prefix_columnname | `ldc_customername` |
| Package | @rfhl/name | `@rfhl/audit` |
| Branch | type/description | `feature/add-audit` |

### Remember:
- **Consistency is key** - follow existing patterns
- **Be descriptive** - `getUserRole()` not `get()`
- **Use prefixes** - `isLoading`, `handleClick`, `useAuth`
- **Match conventions** - React (PascalCase), Dataverse (snake_case)


