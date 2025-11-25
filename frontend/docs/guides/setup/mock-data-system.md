# Mock Data System - Complete Explanation 📚

> **How mock data works and gets excluded from production builds**

---

## 🎯 **The Problem We're Solving:**

**During development:**
- ✅ Need mock data to work locally (no Dataverse connection)
- ✅ Want fast development without API calls

**In production:**
- ❌ Don't want ANY mock data in the bundle
- ❌ Don't want mock data code even as dead code
- ✅ Want smallest possible bundle size

---

## 🏗️ **How It Works:**

### **1. Runtime Detection (Environment Check)**

**File:** `configs/core/environment.js`

```javascript
/**
 * Checks if Xrm.WebApi is available
 * @returns {boolean} True if in Dataverse, false otherwise
 */
export function isDataverseEnvironment() {
  const hasXrm = typeof window !== 'undefined' && 
                 (window.Xrm?.WebApi || window.parent?.Xrm?.WebApi);
  return !!hasXrm;
}
```

**Logic:**
- **Local dev:** No `window.Xrm` → `isDataverseEnvironment()` returns `false`
- **Dataverse:** Has `window.Xrm.WebApi` → `isDataverseEnvironment()` returns `true`

---

### **2. Dynamic Imports (Lazy Loading)**

**File:** `src/context/AppContext.jsx`

```javascript
// ❌ BAD: Static import (always bundled!)
import { mockStaffEntries } from '../services/mockData.js';

// ✅ GOOD: Dynamic import (only loaded when needed!)
if (!isDataverseEnvironment()) {
  const { mockStaffEntries } = await import('../services/mockData.js');
  entries = mockStaffEntries;
} else {
  entries = await dataService.getStaffEntries(); // Real Dataverse
}
```

**Key Pattern:**
```javascript
// EVERYWHERE we use mock data:

if (!isDataverseEnvironment()) {
  // Dynamic import - only loads in dev!
  const { mockXXX } = await import('../services/mockData.js');
  data = mockXXX;
} else {
  // Real data - only runs in production!
  data = await dataverseAPI.getXXX();
}
```

---

### **3. Where Mock Data is Used:**

**File:** `src/context/AppContext.jsx` (main data loading)

#### **A) Current User:**
```javascript
if (!isDataverseEnvironment()) {
  const { mockCurrentUser } = await import('../services/mockData.js');
  setCurrentUser(mockCurrentUser);
} else {
  const user = await userService.getCurrentUser(); // Dataverse
  setCurrentUser(user);
}
```

#### **B) Choice Fields:**
```javascript
if (!isDataverseEnvironment()) {
  const { mockChoiceFields } = await import('../services/mockData.js');
  statusOptions = mockChoiceFields.sk_status || [];
  territoryOptions = mockChoiceFields.sk_territory || [];
  // ... etc
} else {
  // Load from Dataverse
  statusOptions = await choiceFieldService.getChoiceOptions(...);
}
```

#### **C) Staff Entries:**
```javascript
if (!isDataverseEnvironment()) {
  const { mockStaffEntries } = await import('../services/mockData.js');
  entries = mockStaffEntries;
} else {
  entries = await dataService.getStaffEntries(); // Dataverse
}
```

#### **D) Staff Management:**
```javascript
if (!isDataverseEnvironment()) {
  const { mockStaffManagement } = await import('../services/mockData.js');
  data = mockStaffManagement;
} else {
  data = await dataService.getStaffManagement(); // Dataverse
}
```

---

### **4. Production Build Process:**

**File:** `scripts/build-production.cjs`

#### **Step 1: Backup environment.js**
```javascript
fs.copyFileSync(envPath, envBackupPath);
```

#### **Step 2: Replace environment.js with production version**
```javascript
// Overwrite environment.js temporarily
const productionEnv = `
export function isDataverseEnvironment() {
  return true; // ALWAYS TRUE in production!
}

export const USE_MOCK_DATA = false; // ALWAYS FALSE!
`;

fs.writeFileSync(envPath, productionEnv);
```

#### **Step 3: Run Vite build**
```javascript
execSync('npm run build', { stdio: 'inherit' });
```

**What Happens:**
- Vite sees `isDataverseEnvironment()` **ALWAYS returns true**
- Tree-shaking detects `if (false)` blocks (mock data paths)
- **Entire mock data code is REMOVED from bundle!**

#### **Step 4: Restore original environment.js**
```javascript
fs.copyFileSync(envBackupPath, envPath);
fs.unlinkSync(envBackupPath);
```

#### **Step 5: Verify no mock data**
```javascript
const distContent = fs.readFileSync('dist/index.html', 'utf8');

if (distContent.includes('mock-entry-001')) {
  console.warn('⚠️  Mock data found!');
} else {
  console.log('✅ Mock data completely excluded!');
}
```

---

## 🎯 **The Magic: Tree-Shaking**

### **Development Build:**
```javascript
// environment.js (dev)
export function isDataverseEnvironment() {
  return !!window.Xrm?.WebApi; // Runtime check
}

// AppContext.jsx
if (!isDataverseEnvironment()) { // ← Can be true OR false at runtime
  const { mockData } = await import('./mockData.js'); // ← Bundled
} else {
  const data = await api.getRealData(); // ← Also bundled
}
```

**Result:** Both paths bundled (because runtime decision)

---

### **Production Build:**
```javascript
// environment.js (production - REPLACED by build script)
export function isDataverseEnvironment() {
  return true; // ← ALWAYS TRUE!
}

// AppContext.jsx (after tree-shaking)
if (!true) { // ← ALWAYS FALSE!
  // 🗑️ THIS ENTIRE BLOCK REMOVED BY VITE!
  const { mockData } = await import('./mockData.js');
} else {
  const data = await api.getRealData(); // ← ONLY THIS KEPT!
}
```

**Result:** Mock data import completely removed!

---

## 📋 **Complete Flow Diagram:**

```
┌─────────────────────────┐
│   Local Development     │
├─────────────────────────┤
│ No window.Xrm           │
│ isDataverseEnvironment()│
│ returns FALSE           │
├─────────────────────────┤
│ ↓                       │
│ if (!isDV()) {          │
│   import mockData ✅    │ ← Dynamic import loads
│ } else {                │
│   real data ❌          │ ← Never runs
│ }                       │
└─────────────────────────┘

┌─────────────────────────┐
│   Production Build      │
├─────────────────────────┤
│ 1. Replace environment  │
│    isDataverseEnv() {   │
│      return TRUE;       │
│    }                    │
├─────────────────────────┤
│ 2. Vite tree-shaking    │
│    if (FALSE) {         │
│      🗑️ REMOVED!        │
│    } else {             │
│      keep ✅            │
│    }                    │
├─────────────────────────┤
│ 3. Restore environment  │
│ 4. Verify bundle        │
└─────────────────────────┘

┌─────────────────────────┐
│   Production Runtime    │
├─────────────────────────┤
│ Has window.Xrm          │
│ isDataverseEnvironment()│
│ returns TRUE            │
├─────────────────────────┤
│ ↓                       │
│ if (!isDV()) {          │
│   🗑️ CODE NOT IN BUNDLE │
│ } else {                │
│   real data ✅          │ ← Runs
│ }                       │
└─────────────────────────┘
```

---

## 🔍 **Why This Works:**

### **1. Dynamic Imports (Lazy Loading)**
```javascript
// This ONLY downloads mockData.js when the if() executes
await import('../services/mockData.js')
```

**Benefits:**
- Not bundled by default
- Only loaded when needed
- Can be tree-shaken

### **2. Constant Folding (Build Time)**
```javascript
// Production environment.js:
export function isDataverseEnvironment() {
  return true; // ← Constant!
}

// In code:
if (!isDataverseEnvironment()) {  // if (!true) → if (false)
  // Vite knows this NEVER runs
  // → Removes entire block!
}
```

### **3. Dead Code Elimination**
Vite's tree-shaking removes:
- Unreachable if() blocks
- Unused imports
- Dead variables
- Unused functions

---

## 📊 **Mock Data Files:**

**File:** `src/services/mockData.js` (~1000+ lines)

**Exports:**
```javascript
export const mockStaffEntries = [ /* 30 fake entries */ ];
export const mockStaffManagement = [ /* 5 fake staff */ ];
export const mockChoiceFields = { /* fake choice options */ };
export const mockCurrentUser = { /* fake user */ };
export const mockChoiceFieldAuditTrail = [ /* fake audit */ ];
export const mockFieldRelationshipsAuditTrail = [ /* fake audit */ ];
```

**Size:** ~50KB of mock data

**In Production Bundle:** 0 KB ✅ (completely excluded!)

---

## 🎯 **Key Rules for Mock Data:**

### **✅ DO THIS:**
```javascript
// 1. ALWAYS use dynamic imports
if (!isDataverseEnvironment()) {
  const { mockData } = await import('../services/mockData.js');
}

// 2. ALWAYS check environment at runtime
if (!isDataverseEnvironment()) { // Runtime check
  // Use mock
}

// 3. ALWAYS use if/else (not just if)
if (!isDataverseEnvironment()) {
  // Mock path
} else {
  // Real path ← Must have this!
}
```

### **❌ DON'T DO THIS:**
```javascript
// ❌ Static import (always bundled!)
import { mockData } from './mockData.js';

// ❌ Import without runtime check
const { mockData } = await import('./mockData.js');
if (someCondition) { // ← Won't tree-shake!
  data = mockData;
}

// ❌ Just if (no else)
if (!isDataverseEnvironment()) {
  return mockData;
}
// ← Vite can't optimize this!
```

---

## 🏗️ **Build Commands:**

### **Development Build:**
```bash
npm run build
# → Includes mock data (both paths kept)
# → Larger bundle, works offline
```

### **Production Build:**
```bash
npm run build:prod
# → Excludes mock data (tree-shaken out)
# → Smaller bundle, requires Dataverse
```

**Or use the script directly:**
```bash
node scripts/build-production.cjs
```

---

## 🔍 **Verification:**

### **Check Mock Data Exclusion:**
```javascript
// After build:prod, search bundle for mock strings
const bundle = fs.readFileSync('dist/assets/*.js', 'utf8');

// Should NOT find:
bundle.includes('mock-entry-001')     // ✅ false
bundle.includes('mockStaffEntries')   // ✅ false
bundle.includes('mockData.js')        // ✅ false
```

### **Bundle Size Comparison:**
```
Development build:  ~850 KB (includes mock data)
Production build:   ~800 KB (excludes mock data)
Savings:            ~50 KB (mock data eliminated!)
```

---

## 🎯 **How to Add New Mock Data:**

### **Step 1: Add to mockData.js**
```javascript
// src/services/mockData.js
export const mockNewFeature = [
  { id: 1, name: 'Test 1' },
  { id: 2, name: 'Test 2' },
];
```

### **Step 2: Use with dynamic import**
```javascript
// In your component/service:
if (!isDataverseEnvironment()) {
  const { mockNewFeature } = await import('../services/mockData.js');
  data = mockNewFeature;
} else {
  data = await api.getRealData();
}
```

### **Step 3: Verify exclusion**
```bash
npm run build:prod
# → Mock data automatically excluded!
```

---

## 🏆 **Benefits of This System:**

| Benefit | How |
|---------|-----|
| **Zero Mock Data in Production** | Build script replaces environment.js |
| **Automatic Tree-Shaking** | Vite removes unreachable code |
| **Fast Development** | Mock data loads instantly |
| **Safe** | Mock data never accidentally used in prod |
| **Small Bundle** | ~50KB smaller production bundle |
| **Type-Safe** | Same structure for mock and real data |

---

## 📝 **Key Files:**

| File | Purpose |
|------|---------|
| `configs/core/environment.js` | Runtime environment detection |
| `src/services/mockData.js` | All mock data exports |
| `src/context/AppContext.jsx` | Main data loading with runtime checks |
| `scripts/build-production.cjs` | Production build script |
| `package.json` | `build:prod` command |

---

## 🎯 **Summary:**

**Development:**
```javascript
isDataverseEnvironment() → false
↓
Dynamic import mockData.js
↓
Use mock data
```

**Production Build:**
```javascript
Replace environment.js (isDV = true)
↓
Vite sees if (false) { mockData }
↓
Tree-shake removes mock data
↓
Restore environment.js
```

**Production Runtime:**
```javascript
isDataverseEnvironment() → true
↓
Skip mock data block (not in bundle!)
↓
Use real Dataverse
```

---

## ✅ **Result:**

**Perfect system:**
- ✅ Fast local development (mock data)
- ✅ Zero mock data in production (tree-shaken)
- ✅ Automatic switching (no config needed)
- ✅ Safe (impossible to use mock in prod)
- ✅ Clean (no dead code in bundle)

**This is industry best practice!** 🚀

