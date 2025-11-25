# Conventions & Patterns

> **Purpose:** Define coding conventions and naming patterns for the project  
> **When to Use:** Creating new files, naming things, following code standards  
> **Key Concept:** Consistency through standardized naming and patterns

**📋 Quick Navigation:**
- [File Naming](#file-naming)
- [Code Patterns](#code-patterns)
- [Utils Extraction](#utils-extraction) ← **NEW! When to extract to utils**
- [Dataverse Conventions](#dataverse-conventions)
- [React Patterns](#react-patterns)

---

## ⚡ Quick Reference {#quick-reference}

| Type | Convention | Example |
|------|------------|---------|
| **Components** | PascalCase.jsx | `LoadingScreen.jsx` |
| **Services** | PascalCase.js | `DataManager.js` |
| **Utils** | camelCase.js | `formatters.js` |
| **Utils Rule** | Used in 2+ files → extract | See [Utils Extraction](#utils-extraction) |
| **Configs** | kebab-case.config.js | `ldc.config.js` |
| **Types** | kebab-case.ts | `dataverse-types.ts` |
| **Dataverse tables** | `${prefix}tablename` | `ldc_staff_entry` |

---

## 📖 Detailed Conventions

### File Naming {#file-naming}

### Components
```
SmartTimeInput.jsx
LoadingScreen.jsx
UserProfile.jsx
AuditTrailTab.jsx
StaffEntryCard.jsx
```
**Pattern**: `PascalCase.jsx`

### Services
```
AuditTrailService.js
CentralizedDataManager.js
ChoiceFieldService.js
UserService.js
```
**Pattern**: `PascalCase.js`

### Utilities
```
roleBasedAccess.js
dateHelpers.js
formatters.js
validators.js
normalizers.js
```
**Pattern**: `camelCase.js`

### Config Files
```
ldc.config.js
ats.config.js
ccu.config.js
template.config.js
```
**Pattern**: `kebab-case.config.js`

### Types (TypeScript)
```
dataverse-types.ts
audit-types.ts
rbac-types.ts
```
**Pattern**: `kebab-case.ts`

---

## Code Structure

### Import Order
```javascript
// 1. External packages
import { useState, useEffect } from 'react';
import { useNavigate } from 'router-dom';

// 2. Project services
import { auditTrailService } from '../services';
import { centralizedDataManager } from '../services';
import { withRoleAccess } from '../components';

// 3. Local files
import config from '../configs';
import { helper } from '../utils/helper';
import './styles.css';
```

### Component Structure
```javascript
// 1. Imports
import { useState, useEffect } from 'react';
import config from '@/config';

// 2. Component definition
export function MyComponent({ prop1, prop2 }) {
  // 3. Hooks (state, context, etc.)
  const [state, setState] = useState(null);
  const { currentUser } = useAppContext();
  
  // 4. Effects
  useEffect(() => {
    loadData();
  }, []);
  
  // 5. Event handlers
  const handleClick = () => {
    // ...
  };
  
  // 6. Helper functions
  const loadData = async () => {
    // ...
  };
  
  // 7. Conditional returns
  if (loading) return <LoadingScreen />;
  
  // 8. Main JSX
  return (
    <div>
      {/* ... */}
    </div>
  );
}
```

### Service Class Structure
```javascript
class MyService {
  // 1. Constructor
  constructor() {
    this.tableName = config.tables.main;
  }
  
  // 2. Public methods (alphabetical)
  async createRecord(data) {
    // ...
  }
  
  async deleteRecord(id) {
    // ...
  }
  
  async getRecord(id) {
    // ...
  }
  
  async updateRecord(id, data) {
    // ...
  }
  
  // 3. Private methods (underscore prefix)
  _formatData(data) {
    // ...
  }
  
  _validateData(data) {
    // ...
  }
}
```

---

## Utils Extraction Pattern

### When to Extract to Utils {#utils-extraction}

**Rule:** If a function is used in **2+ files**, extract it to `src/utils/`.

#### ✅ Extract to Utils:
- **Formatting functions** (dates, numbers, currency)
- **Validation functions** (email, phone, ID)
- **Data transformation** (normalizers, converters)
- **Calculation helpers** (math, aggregations)

#### ❌ Keep in Component/Page:
- **Page-specific handlers** (navigation, form submission)
- **Component-specific logic** (local state management)
- **One-time-use functions** (used in single file only)

#### Example: formatters.js
```javascript
/**
 * @file formatters.js - Reusable formatting functions
 */

/**
 * Format currency with smart abbreviations (K, M, B)
 * @param {number} value - Numeric value
 * @returns {Object} Formatted amount object
 */
export const formatSmartAmount = (value) => {
  // ... implementation
};

/**
 * Format datetime for display
 * @param {string} dateTimeString - DateTime string
 * @returns {string} Formatted date/time
 */
export const formatDateTimeForDisplay = (dateTimeString) => {
  // ... implementation
};
```

#### Usage Pattern:
```javascript
// ✅ GOOD: Import from utils
import { formatSmartAmount, formatDateTimeForDisplay } from '../utils/formatters';

const Dashboard = () => {
  const formattedAmount = formatSmartAmount(totalAmount);
  // ...
};

// ❌ BAD: Duplicate function in multiple files
const formatSmartAmount = (value) => { /* ... */ }; // Copy-pasted in 3 files!
```

**Detection:** Use `grep` to find duplicate functions across files.

---

## Naming Patterns

### Variables
```javascript
// Descriptive, camelCase
const staffEntries = [];
const currentUser = null;
const isLoading = false;
const hasError = false;

// Boolean: is/has/can prefix
const isVisible = true;
const hasAccess = false;
const canEdit = true;
```

### Functions
```javascript
// Verb + noun, camelCase
function getUserRole() { }
function formatDateTime() { }
function calculateTotal() { }
function validateEmail() { }

// Event handlers: handle prefix
const handleClick = () => { };
const handleSubmit = () => { };
const handleInputChange = () => { };
```

### Constants
```javascript
// UPPER_SNAKE_CASE
const MAX_RETRIES = 3;
const DEFAULT_TIMEOUT = 5000;
const API_VERSION = "9.0";
```

### Custom Hooks
```javascript
// use prefix
function useAuth() { }
function useDataverse() { }
function useStaffData() { }
```

---

## Dataverse Naming

### Tables
```
${prefix}tablename

Examples:
ldc_staff_entry
ldc_audittrail
ats_script_log
ccu_customer_record
```

### Columns
```
${prefix}columnname

Examples:
ldc_customername
ldc_functiontype
ldc_inboxtime
ldc_amount
```

### Choice Sets
```
${prefix}choicename

Examples:
ldc_territory
ldc_functiontype
ldc_reporttype
```

### Lookups
```
Logical: ${prefix}lookupname
Value: _${prefix}lookupname_value

Examples:
ldc_staffname
_ldc_staffname_value
```

---

## React Patterns

### State Naming
```javascript
// State + setter
const [data, setData] = useState(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

// Boolean state
const [isOpen, setIsOpen] = useState(false);
const [hasLoaded, setHasLoaded] = useState(false);

// Array state
const [items, setItems] = useState([]);
const [entries, setEntries] = useState([]);
```

### Props Destructuring
```javascript
// Destructure in function signature
function MyComponent({ title, items, onSelect }) {
  return <div>{title}</div>;
}

// With defaults
function MyComponent({ title = 'Default', items = [] }) {
  return <div>{title}</div>;
}
```

### Event Handlers
```javascript
// Handle prefix, descriptive name
const handleClick = () => { };
const handleSubmit = (e) => { e.preventDefault(); };
const handleInputChange = (e) => {
  const { name, value } = e.target;
  // ...
};
```

---

## CSS/Tailwind Patterns

### Utility Classes
```javascript
// Responsive, dark mode
className="flex items-center justify-between p-4 bg-white dark:bg-gray-800"

// Hover states
className="hover:bg-blue-600 hover:text-white transition-colors"

// Conditional classes
className={`base-class ${isActive ? 'active-class' : 'inactive-class'}`}
```

### Custom Classes (if needed)
```css
/* kebab-case */
.loading-spinner { }
.audit-trail-entry { }
.staff-entry-card { }
```

---

## Comment Patterns

### JSDoc for Functions
```javascript
/**
 * Fetches staff entries from Dataverse
 * @param {string} filter - OData filter string
 * @returns {Promise<Array>} Array of staff entries
 */
async function getStaffEntries(filter) {
  // ...
}
```

### Inline Comments
```javascript
// ✅ GOOD: Explain why, not what
// Retry 3 times because Dataverse can be flaky
const MAX_RETRIES = 3;

// ❌ BAD: Obvious comment
// Set loading to true
setLoading(true);
```

### TODO Comments
```javascript
// TODO: Add pagination support
// FIXME: Handle edge case when date is null
// NOTE: This is a temporary workaround
```

---

## Error Handling Patterns

### Try/Catch with Context
```javascript
try {
  const result = await operation();
  console.log('✅ [ServiceName] Success:', result);
  return result;
} catch (error) {
  console.error('❌ [ServiceName] Error:', {
    operation: 'operationName',
    error: error.message,
    stack: error.stack,
  });
  throw error;
}
```

### User-Friendly Errors
```javascript
try {
  await saveData();
  addNotification('Data saved successfully', 'success');
} catch (error) {
  console.error('❌ Error saving data:', error);
  addNotification('Failed to save data. Please try again.', 'error');
}
```

---

## Testing Patterns

### Test File Naming
```
AuditTrailService.test.js
roleBasedAccess.test.js
SmartTimeInput.test.jsx
```
**Pattern**: Same name as file + `.test.js`

### Test Structure
```javascript
describe('ServiceName', () => {
  beforeEach(() => {
    // Setup
  });
  
  it('should perform expected behavior', () => {
    // Arrange
    const input = { };
    
    // Act
    const result = functionUnderTest(input);
    
    // Assert
    expect(result).toBe(expected);
  });
});
```

---

## Git Patterns

### Branch Naming
```
feature/add-audit-trail
fix/choice-field-mapping
refactor/extract-data-service
docs/update-readme
```
**Pattern**: `type/description-in-kebab-case`

### Commit Messages
```
feat(audit): add user role to audit log
fix(data): handle null choice fields
refactor(ui): extract SmartTimeInput component
docs(readme): add installation instructions
```
**Pattern**: `type(scope): message`

---

## Config Patterns

### Config Structure
```javascript
export default {
  // Identity
  appName: "App Name",
  publisherPrefix: "prefix_",
  
  // Tables
  tables: {
    logicalName: "prefix_tablename",
  },
  
  // Branding
  branding: {
    primaryColor: "#hex",
    logo: "/path",
  },
  
  // Features
  features: {
    featureName: true,
  },
  
  // Routes
  routes: [
    { path: "/", component: "ComponentName", roles: ["all"] },
  ],
  
  // RBAC
  rbac: {
    adminRoles: ["Supervisor"],
  },
};
```

---

## Config-First Development

### **NEVER Hardcode Config Values**

**❌ DON'T:**
```javascript
// Hardcoded values
document.title = "LDC Portal";
<h1>LDC Portal</h1>
const tableName = "sk_staff_entry";
const fieldName = "sk_name";
```

**✅ DO:**
```javascript
// Use config
import config from '../configs/ldc.config.js';

document.title = config.appName;
<h1>{config.appName}</h1>
const tableName = config.tables.staffEntry;
const fieldName = config.fields.staffEntry.name;
```

### What Goes in Config

- ✅ App names and descriptions
- ✅ All table names
- ✅ All field names
- ✅ Branding colors (with CSS variables)
- ✅ Feature flags
- ✅ RBAC roles
- ✅ Any value that might change between apps

**See:** `docs/COMPLETE-CONFIGURATION-GUIDE.md`

---

## Summary

### Quick Reference
- **Files**: PascalCase (components/services), camelCase (utils), kebab-case (configs)
- **Variables**: camelCase, UPPER_SNAKE_CASE (constants)
- **Functions**: camelCase, handle prefix (events), use prefix (hooks)
- **Dataverse**: `${prefix}tablename`, `${prefix}columnname`
- **Branches**: `type/description-in-kebab-case`
- **Commits**: `type(scope): message`
- **Config**: ALWAYS use config file, NEVER hardcode ⭐ **NEW!**

### Principles
1. **Be consistent** - follow existing patterns
2. **Be descriptive** - clear names over short names
3. **Be predictable** - use standard prefixes (is/has/can, handle, use)
4. **Be organized** - logical import order, structured components
5. **Be config-driven** - use config file, never hardcode values ⭐ **NEW!**




