# 🎭 MOCK DATA GUIDE

**How to Toggle Between Mock Data and Real Dataverse**

---

## 🎯 Overview

This baseline includes a **mock data system** that allows you to:
- ✅ Develop locally without Dataverse connection
- ✅ Test all features with dummy data
- ✅ Toggle between mock and real data with ONE line
- ✅ Automatically switch to real data when deployed

---

## 🚀 QUICK START

### Enable Mock Data (Development)

```javascript
// src/config/environment.js

export const USE_MOCK_DATA = true;  // ← Set to true
```

### Disable Mock Data (Production)

```javascript
// src/config/environment.js

export const USE_MOCK_DATA = false;  // ← Set to false
```

**That's it!** The app automatically switches between mock and real Dataverse.

---

## 📊 WHAT'S INCLUDED

### Mock Data Provided

**Staff Entries** (5 sample entries):
- John Smith - North Territory - Sales - $150
- Jane Doe - South Territory - Marketing - $200
- Bob Johnson - East Territory - Operations - $175
- Alice Williams - West Territory - Sales - $225
- Charlie Brown - North Territory - Marketing - $190

**Staff Management** (5 staff members):
- John Smith - Manager - Sales
- Jane Doe - Director - Marketing
- Bob Johnson - Supervisor - Operations
- Alice Williams - Team Lead - Sales
- Charlie Brown - Specialist - Marketing

**Choice Fields**:
- **Territories**: North, South, East, West
- **Functions**: Sales, Marketing, Operations, Finance, HR
- **Status**: Active, Pending, Completed, Cancelled

**Current User**:
- Name: Demo User
- Role: Manager
- Department: Sales

---

## 🔧 HOW IT WORKS

### Automatic Detection

The system has **3 modes**:

1. **Mock Mode** (`USE_MOCK_DATA = true`)
   - Uses local mock data
   - No Dataverse connection needed
   - Perfect for development

2. **Production Mode** (`USE_MOCK_DATA = false` + Dataverse available)
   - Uses real Dataverse connection
   - All data persists to database
   - For deployed web resources

3. **Auto Mode** (Automatic detection)
   - Checks if `window.Xrm` exists
   - If yes → Uses Dataverse
   - If no → Uses mock data

### Implementation

```javascript
// src/config/environment.js

// Manual toggle
export const USE_MOCK_DATA = true;

// Auto-detect Dataverse
export const IS_DATAVERSE = typeof window.Xrm !== 'undefined';

// Final decision
export const USE_REAL_DATA = !USE_MOCK_DATA && IS_DATAVERSE;
```

---

## 💻 DEVELOPMENT WORKFLOW

### Step 1: Start with Mock Data

```javascript
// src/config/environment.js
export const USE_MOCK_DATA = true;
```

```bash
pnpm run dev
```

**Result**: App runs with 5 sample entries, no Dataverse needed!

### Step 2: Develop Features

- Create entries → Stored in memory
- Edit entries → Updates local state
- Delete entries → Removes from memory
- All CRUD operations work!

### Step 3: Test with Mock Data

- Test forms
- Test validation
- Test toasts
- Test modals
- Test charts

### Step 4: Switch to Real Data

```javascript
// src/config/environment.js
export const USE_MOCK_DATA = false;
```

### Step 5: Build for Production

```bash
pnpm run build
```

### Step 6: Deploy to Dataverse

Upload `dist/index.html` as web resource.

**Result**: Automatically uses real Dataverse!

---

## 🎨 CUSTOMIZING MOCK DATA

### Add More Entries

```javascript
// src/services/mockData.js

export const mockStaffEntries = [
  // ... existing entries
  {
    sk_staff_entryid: '6',
    sk_name: 'Your Name',
    sk_territory: 'Central',
    sk_function: 'Engineering',
    sk_amount: 300,
    sk_status: 'Active',
    sk_notes: 'Custom entry',
    createdon: new Date().toISOString(),
    modifiedon: new Date().toISOString(),
  },
];
```

### Add More Choice Options

```javascript
// src/services/mockData.js

export const mockChoiceFields = {
  sk_territory: [
    // ... existing options
    { value: 'Central', label: 'Central' },
    { value: 'International', label: 'International' },
  ],
};
```

### Change Current User

```javascript
// src/services/mockData.js

export const mockCurrentUser = {
  id: 'mock-user-1',
  fullName: 'Your Name',  // Change this
  email: 'you@example.com',
  role: 'Admin',  // Change this
  department: 'IT',
};
```

---

## 🔍 DEBUGGING

### Check Current Mode

Open browser console:

```
🌍 Environment: DEVELOPMENT (Mock Data)
📊 Using Mock Data: true
🔗 Dataverse Available: false
```

Or in code:

```javascript
import { ENV_INFO } from './config/environment';

console.log(ENV_INFO);
// {
//   useMockData: true,
//   isDataverse: false,
//   useRealData: false,
//   mode: 'DEVELOPMENT (Mock Data)'
// }
```

### Verify Data Source

Look for console logs:

```
🔧 Initializing data services...
📊 Mode: MOCK DATA  ← This confirms mock mode
```

Or:

```
🔧 Initializing data services...
📊 Mode: REAL DATAVERSE  ← This confirms real mode
```

---

## ⚠️ IMPORTANT NOTES

### Mock Data Limitations

1. **Not Persistent**
   - Data resets on page refresh
   - Changes only in memory
   - Not shared across tabs

2. **No Real Validation**
   - Doesn't check Dataverse schema
   - Doesn't enforce field types
   - Doesn't validate relationships

3. **Simulated Delays**
   - Adds artificial delays (200-400ms)
   - Mimics network latency
   - Makes testing more realistic

### When to Use Mock Data

✅ **Use Mock Data For**:
- Local development
- UI/UX testing
- Component development
- Demo presentations
- Training sessions
- Offline development

❌ **Don't Use Mock Data For**:
- Production deployment
- Real data testing
- Performance testing
- Integration testing
- User acceptance testing

---

## 🚀 DEPLOYMENT CHECKLIST

Before deploying to Dataverse:

- [ ] Set `USE_MOCK_DATA = false`
- [ ] Test with real Dataverse (if possible)
- [ ] Build production bundle (`pnpm run build`)
- [ ] Verify bundle size
- [ ] Upload to Dataverse
- [ ] Test in Dataverse environment
- [ ] Verify data persistence
- [ ] Check audit logging
- [ ] Test RBAC permissions

---

## 🎓 BEST PRACTICES

### 1. Always Start with Mock Data

```javascript
// Development
USE_MOCK_DATA = true  // Start here

// Test features, build UI, iterate

// Production
USE_MOCK_DATA = false  // Switch when ready
```

### 2. Keep Mock Data Updated

When you add new fields:

```javascript
// Update mock data to match
export const mockStaffEntries = [
  {
    // ... existing fields
    sk_new_field: 'value',  // Add new field
  },
];
```

### 3. Use Realistic Data

```javascript
// ❌ Bad
sk_name: 'Test 1'

// ✅ Good
sk_name: 'John Smith'
```

### 4. Test Both Modes

```javascript
// Test with mock data
USE_MOCK_DATA = true
// ... test features

// Test with real data
USE_MOCK_DATA = false
// ... test features
```

---

## 🆘 TROUBLESHOOTING

### Issue: Still seeing "No data"

**Solution**: Check if mock data is being loaded

```javascript
// In AppContext.jsx, check console
console.log('📊 Mode:', USE_MOCK_DATA ? 'MOCK' : 'REAL');
```

### Issue: Changes not persisting

**Solution**: This is expected with mock data! Data resets on refresh.

### Issue: Mock data not matching real schema

**Solution**: Update mock data to match your Dataverse schema

```javascript
// Match your actual field names
sk_name: 'value',  // Use your prefix
```

### Issue: App trying to connect to Dataverse

**Solution**: Make sure `USE_MOCK_DATA = true`

```javascript
// src/config/environment.js
export const USE_MOCK_DATA = true;  // ← Check this
```

---

## 📚 FILES REFERENCE

### Core Files

```
src/
├── config/
│   └── environment.js       ← Toggle mock/real data
├── services/
│   └── mockData.js          ← Mock data definitions
└── context/
    └── AppContext.jsx       ← Uses mock or real services
```

### How They Connect

```
environment.js (USE_MOCK_DATA)
        ↓
AppContext.jsx (checks flag)
        ↓
    if TRUE → mockData.js
    if FALSE → @rfhl/data (Dataverse)
```

---

## 🎉 SUMMARY

**Mock Data System**:
- ✅ One-line toggle
- ✅ 5 sample entries included
- ✅ All CRUD operations work
- ✅ Realistic delays
- ✅ Auto-detects Dataverse
- ✅ Perfect for development

**To Use**:
1. Set `USE_MOCK_DATA = true`
2. Run `pnpm run dev`
3. Develop and test
4. Set `USE_MOCK_DATA = false`
5. Build and deploy

**Result**: Seamless development experience! 🚀

---

**Last Updated**: October 8, 2025  
**Version**: 1.0.0  
**Status**: Production Ready
