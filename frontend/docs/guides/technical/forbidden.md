# Forbidden Patterns (NEVER DO THESE)

## 🚫 1. Don't Remove Existing Features

### ❌ WRONG:
```javascript
// Deleting working code
// function oldImplementation() {
//   // This worked fine, but I deleted it
// }

// Removing functionality
function processData(data) {
  // Removed validation logic
  return data;
}
```

### ✅ CORRECT:
```javascript
// Keep old implementation as fallback
function oldImplementation() {
  // Original working code
}

function newImplementation() {
  // New improved code
}

// Use feature flag to switch
const implementation = config.features.useNewImplementation 
  ? newImplementation 
  : oldImplementation;

// Or add new code alongside old
function processData(data) {
  // Keep existing validation
  if (!data) throw new Error('Data required');
  
  // Add new validation
  if (!data.id) throw new Error('ID required');
  
  return data;
}
```

---

## 🚫 2. Don't Hardcode Values

### ❌ WRONG:
```javascript
// Hardcoded app name
document.title = "LDC Portal";

// Hardcoded table name
const result = await Xrm.WebApi.retrieveRecord("sk_staff_entry", id);

// Hardcoded colors
<div style={{ backgroundColor: "#3b82f6" }}>

// Hardcoded feature check
if (true) {
  showChartsPage();
}

// Hardcoded roles
if (user.role === "Supervisor") {
  allowAccess();
}
```

### ✅ CORRECT:
```javascript
// Use config
import config from '@/config';

document.title = config.appName;

const result = await Xrm.WebApi.retrieveRecord(config.tables.staffEntry, id);

<div style={{ backgroundColor: config.branding.primaryColor }}>

if (config.features.charts) {
  showChartsPage();
}

if (config.rbac.adminRoles.includes(user.role)) {
  allowAccess();
}
```

---

## 🚫 3. Don't Skip Audit Logging

### ❌ WRONG:
```javascript
// Direct Dataverse call without audit
async function updateEntry(id, data) {
  await Xrm.WebApi.updateRecord("sk_staff_entry", id, data);
  // No audit log!
}

// Skipping audit for "minor" changes
async function updateStatus(id, status) {
  // "It's just a status change, no need to log"
  await Xrm.WebApi.updateRecord("sk_staff_entry", id, { sk_status: status });
}
```

### ✅ CORRECT:
```javascript
// Always use AuditTrailService
import { AuditTrailService } from '@rfhl/audit';

async function updateEntry(id, data) {
  const originalData = await Xrm.WebApi.retrieveRecord("sk_staff_entry", id);
  await Xrm.WebApi.updateRecord("sk_staff_entry", id, data);
  await AuditTrailService.logUpdate(id, originalData, { ...originalData, ...data });
}

// Log ALL changes, even "minor" ones
async function updateStatus(id, status) {
  const originalData = await Xrm.WebApi.retrieveRecord("sk_staff_entry", id);
  await Xrm.WebApi.updateRecord("sk_staff_entry", id, { sk_status: status });
  await AuditTrailService.logUpdate(id, originalData, { ...originalData, sk_status: status });
}
```

---

## 🚫 4. Don't Bypass RBAC

### ❌ WRONG:
```javascript
// Showing admin features to all users
function AdminPanel() {
  return (
    <div>
      <button onClick={deleteAllData}>Delete All</button>
    </div>
  );
}

// Skipping permission check
function deleteEntry(id) {
  // No role check!
  Xrm.WebApi.deleteRecord("sk_staff_entry", id);
}

// Hardcoded role check
if (user.name === "John Doe") {
  allowAccess(); // Don't check by name!
}
```

### ✅ CORRECT:
```javascript
// Use withRoleAccess HOC
import { withRoleAccess } from '@rfhl/rbac';

const AdminPanel = withRoleAccess(
  function AdminPanel() {
    return (
      <div>
        <button onClick={deleteAllData}>Delete All</button>
      </div>
    );
  },
  ['Supervisor', 'Developer'] // Required roles
);

// Check permissions before actions
import { canAccessAdminPages } from '@rfhl/rbac';

async function deleteEntry(id) {
  if (!canAccessAdminPages(currentUser, staffData)) {
    throw new Error('Permission denied');
  }
  
  await Xrm.WebApi.deleteRecord("sk_staff_entry", id);
}

// Use role-based checks, not names
if (config.rbac.adminRoles.includes(user.role)) {
  allowAccess();
}
```

---

## 🚫 5. Don't Use PAC CLI

### ❌ WRONG:
```bash
# Never use these commands
pac solution export
pac auth create
pac solution import
pac pcf push
```

### ✅ CORRECT:
```javascript
// Use Xrm.WebApi only
const result = await Xrm.WebApi.retrieveRecord(...);

// Use schema-builder web resource for schema changes
// (tools/schema-builder/)
```

---

## 🚫 6. Don't Create Circular Dependencies

### ❌ WRONG:
```javascript
// Package A
import { functionB } from '@rfhl/package-b';

// Package B
import { functionA } from '@rfhl/package-a';
// ❌ Circular dependency!
```

### ✅ CORRECT:
```javascript
// Clear dependency hierarchy
// @rfhl/types (no dependencies)
//   ↑
// @rfhl/data (depends on types)
//   ↑
// @rfhl/audit (depends on data, types)
//   ↑
// apps/ldc-portal (depends on all packages)

// Extract shared code to lower-level package
// @rfhl/utils (no dependencies)
//   ↑
// @rfhl/data (depends on utils)
//   ↑
// @rfhl/audit (depends on utils, data)
```

---

## 🚫 7. Don't Commit Secrets

### ❌ WRONG:
```javascript
// Hardcoded secrets in code
const API_KEY = "sk_live_1234567890abcdef";
const PASSWORD = "mypassword123";

// Committed .env file
// .env
DATAVERSE_URL=https://org.crm.dynamics.com
API_KEY=secret_key_here
```

### ✅ CORRECT:
```javascript
// Use environment variables
const API_KEY = import.meta.env.VITE_API_KEY;

// Add .env to .gitignore
// .gitignore
.env
.env.local
.env.*.local

// Provide .env.example (without secrets)
// .env.example
VITE_API_KEY=your_api_key_here
VITE_DATAVERSE_URL=your_dataverse_url
```

---

## 🚫 8. Don't Mutate State Directly

### ❌ WRONG:
```javascript
// Direct mutation
const [items, setItems] = useState([]);

items.push(newItem); // ❌ Mutating state!
setItems(items); // React won't detect change

// Mutating object
const [user, setUser] = useState({ name: 'John' });
user.name = 'Jane'; // ❌ Mutating state!
setUser(user);
```

### ✅ CORRECT:
```javascript
// Create new array
const [items, setItems] = useState([]);
setItems([...items, newItem]); // ✅ New array

// Create new object
const [user, setUser] = useState({ name: 'John' });
setUser({ ...user, name: 'Jane' }); // ✅ New object
```

---

## 🚫 9. Don't Use Inline Styles (except dynamic)

### ❌ WRONG:
```javascript
// Static inline styles
<div style={{ 
  padding: '16px',
  backgroundColor: '#f3f4f6',
  borderRadius: '8px'
}}>
  Content
</div>
```

### ✅ CORRECT:
```javascript
// Use Tailwind classes
<div className="p-4 bg-gray-100 rounded-lg">
  Content
</div>

// Inline styles OK for dynamic values
<div style={{ 
  backgroundColor: config.branding.primaryColor,
  width: `${progress}%`
}}>
  Dynamic Content
</div>
```

---

## 🚫 10. Don't Skip Error Handling

### ❌ WRONG:
```javascript
// No error handling
async function loadData() {
  const result = await Xrm.WebApi.retrieveRecord(...);
  return result;
}

// Silent error swallowing
async function saveData(data) {
  try {
    await Xrm.WebApi.createRecord(...);
  } catch (error) {
    // ❌ Ignoring error!
  }
}
```

### ✅ CORRECT:
```javascript
// Proper error handling
async function loadData() {
  try {
    const result = await Xrm.WebApi.retrieveRecord(...);
    console.log('✅ Data loaded:', result);
    return result;
  } catch (error) {
    console.error('❌ [loadData] Error:', error);
    throw error; // Re-throw for caller
  }
}

// Log and notify user
async function saveData(data) {
  try {
    await Xrm.WebApi.createRecord(...);
    addNotification('Data saved successfully', 'success');
  } catch (error) {
    console.error('❌ [saveData] Error:', error);
    addNotification('Failed to save data', 'error');
    throw error;
  }
}
```

---

## 🚫 11. Don't Send Invalid Data to Dataverse

### ❌ WRONG:
```javascript
// Sending empty strings to numeric fields
data.sk_amount = ""; // ❌ Error: Cannot convert "" to Edm.Int32

// Sending labels to choice fields
data.sk_territory = "North"; // ❌ Error: Cannot convert "North" to Edm.Int32

// Sending "--" placeholder
data.sk_quantity = "--"; // ❌ Error: Cannot convert "--" to Edm.Int32

// Wrong date format
data.sk_date = "10/07/2025"; // ❌ Use ISO 8601
```

### ✅ CORRECT:
```javascript
// Clean numeric fields
data.sk_amount = formData.amount ? parseFloat(formData.amount) : null;

// Convert choice labels to values
const territoryValue = choiceMap.find(c => c.label === "North")?.value;
data.sk_territory = territoryValue ?? null;

// Handle placeholders
data.sk_quantity = (formData.quantity && formData.quantity !== "--") 
  ? parseInt(formData.quantity, 10) 
  : null;

// Use ISO 8601 for dates
data.sk_date = formData.date ? new Date(formData.date).toISOString() : null;
```

---

## 🚫 12. Don't Forget Dependencies in useEffect

### ❌ WRONG:
```javascript
// Missing dependencies
useEffect(() => {
  loadData(userId); // Uses userId but not in deps!
}, []); // ❌ Missing [userId]

// Using stale closure
useEffect(() => {
  const timer = setInterval(() => {
    console.log(count); // Stale count!
  }, 1000);
  return () => clearInterval(timer);
}, []); // ❌ Missing [count]
```

### ✅ CORRECT:
```javascript
// Include all dependencies
useEffect(() => {
  loadData(userId);
}, [userId]); // ✅ Correct

// Use functional update for state
useEffect(() => {
  const timer = setInterval(() => {
    setCount(c => c + 1); // ✅ No dependency needed
  }, 1000);
  return () => clearInterval(timer);
}, []); // ✅ Correct
```

---

## 🚫 13. Don't Ignore Linter Warnings

### ❌ WRONG:
```javascript
// Disabling linter
/* eslint-disable */
function badCode() {
  // Ignoring all warnings
}

// Ignoring specific warning without reason
// eslint-disable-next-line no-unused-vars
const unused = 'value';
```

### ✅ CORRECT:
```javascript
// Fix the issue
function goodCode() {
  // Proper implementation
}

// Or disable with explanation
// eslint-disable-next-line no-unused-vars -- Required for future feature
const reserved = 'value';
```

---

## 🚫 14. Don't Test Implementation Details

### ❌ WRONG:
```javascript
// Testing internal state
it('should set loading to true', () => {
  const { result } = renderHook(() => useData());
  expect(result.current.loading).toBe(true); // ❌ Implementation detail
});

// Testing private methods
it('should call _internalHelper', () => {
  const spy = vi.spyOn(service, '_internalHelper');
  service.publicMethod();
  expect(spy).toHaveBeenCalled(); // ❌ Private method
});
```

### ✅ CORRECT:
```javascript
// Test behavior, not implementation
it('should show loading spinner while fetching', () => {
  render(<MyComponent />);
  expect(screen.getByText('Loading...')).toBeInTheDocument();
});

// Test public API only
it('should return processed data', async () => {
  const result = await service.publicMethod();
  expect(result).toEqual(expectedData);
});
```

---

## Summary: The "Never Do" List

1. ❌ Remove existing features without replacement
2. ❌ Hardcode app-specific values
3. ❌ Skip audit logging
4. ❌ Bypass RBAC checks
5. ❌ Use PAC CLI
6. ❌ Create circular dependencies
7. ❌ Commit secrets or API keys
8. ❌ Mutate state directly
9. ❌ Use inline styles for static values
10. ❌ Skip error handling
11. ❌ Send invalid data to Dataverse
12. ❌ Forget useEffect dependencies
13. ❌ Ignore linter warnings
14. ❌ Test implementation details

### When in Doubt:
- ✅ Check existing patterns in the codebase
- ✅ Ask for code review
- ✅ Read the Cursor rules
- ✅ Follow the principle: **"Extend, don't remove"**


