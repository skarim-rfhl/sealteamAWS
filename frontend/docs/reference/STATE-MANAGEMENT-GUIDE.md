# State Management - Complete Guide

**Purpose:** How to use the multi-context state management system  
**For:** AI systems, developers adding features  
**Last Updated:** 2025-10-11  
**Status:** ✅ Production-Ready Reference

---

## Quick Navigation

- [Architecture Overview](#architecture-overview)
- [Using Each Context](#using-each-context)
- [Adding New State](#adding-new-state)
- [Best Practices](#best-practices)
- [Common Patterns](#common-patterns)
- [Troubleshooting](#troubleshooting)

---

## Architecture Overview

### Multi-Context Pattern

**We use 4 focused contexts instead of 1 giant context:**

```
<App>
  <AuthProvider>          ← User, roles, permissions
    <ThemeProvider>       ← Colors, dark mode
      <NotificationProvider>   ← Alerts, toasts
        <DataProvider>    ← Business data (staff, entries)
          <YourApp />
        </DataProvider>
      </NotificationProvider>
    </ThemeProvider>
  </AuthProvider>
</App>
```

**File Structure:**
```
src/context/
├─ AppProvider.jsx           ← Composes all providers
├─ auth/
│  ├─ AuthContext.jsx        ← Authentication logic
│  └─ index.js               ← Exports useAuth hook
├─ theme/
│  ├─ ThemeContext.jsx       ← Theme management
│  └─ index.js               ← Exports useTheme hook
├─ notifications/
│  ├─ NotificationContext.jsx ← Notification system
│  └─ index.js               ← Exports useNotification hook
└─ data/
   ├─ DataContext.jsx        ← Business data
   └─ index.js               ← Exports useData hook
```

---

## Using Each Context

### AuthContext - User & Permissions

**Purpose:** User authentication, roles, permissions

**Hook:** `useAuth()`

```javascript
import { useAuth } from '../context/auth';

function MyComponent() {
  const {
    currentUser,        // { id, name, email, role }
    isAuthenticated,    // boolean
    userRole,           // "Admin" | "Manager" | "Clerical"
    permissions,        // ['read', 'create', 'update', 'delete']
    hasPermission,      // (permission) => boolean
    login,              // (credentials) => Promise<void>
    logout              // () => void
  } = useAuth();
  
  // Check permission
  if (!hasPermission('create')) {
    return <AccessDenied />;
  }
  
  // Use user info
  return <div>Welcome, {currentUser.name}!</div>;
}
```

**When to Use:**
- ✅ Checking user permissions
- ✅ Displaying user info
- ✅ Role-based UI
- ✅ Protected routes

**⚠️ Don't Use For:**
- ❌ Business data (use DataContext)
- ❌ UI state (use local state)
- ❌ Theme (use ThemeContext)

---

### ThemeContext - Colors & Dark Mode

**Purpose:** Theme switching, color management

**Hook:** `useTheme()`

```javascript
import { useTheme } from '../context/theme';

function MyComponent() {
  const {
    theme,              // "light" | "dark"
    isDarkMode,         // boolean
    toggleTheme,        // () => void
    colors              // { primary, accent, success, ... }
  } = useTheme();
  
  return (
    <div>
      <button onClick={toggleTheme}>
        {isDarkMode ? '🌞' : '🌙'}
      </button>
      <div style={{ color: colors.primary }}>
        Themed text
      </div>
    </div>
  );
}
```

**When to Use:**
- ✅ Dark mode toggle
- ✅ Accessing theme colors
- ✅ Theme-dependent rendering

**⚠️ Don't Use For:**
- ❌ Static colors (use Tailwind/CSS)
- ❌ Component-specific colors (use props)

---

### NotificationContext - Alerts & Toasts

**Purpose:** Global notification system

**Hook:** `useNotification()`

```javascript
import { useNotification } from '../context/notifications';

function MyComponent() {
  const {
    notifications,      // Array of notification objects
    addNotification,    // (message, type) => void
    removeNotification, // (id) => void
    clearAll            // () => void
  } = useNotification();
  
  const handleSave = async () => {
    try {
      await saveData();
      addNotification('Saved successfully!', 'success');
    } catch (error) {
      addNotification('Save failed: ' + error.message, 'error');
    }
  };
  
  return (
    <button onClick={handleSave}>Save</button>
  );
}
```

**Notification Types:**
- `success` - Green, checkmark icon
- `error` - Red, X icon
- `warning` - Yellow, warning icon
- `info` - Blue, info icon

**When to Use:**
- ✅ After CRUD operations
- ✅ Form validation errors
- ✅ Network errors
- ✅ Success messages

**⚠️ Don't Use For:**
- ❌ Inline form errors (use local state)
- ❌ Loading states (use local state)
- ❌ Confirmations (use modal)

---

### DataContext - Business Data

**Purpose:** Staff entries, staff management, choice fields

**Hook:** `useData()`

```javascript
import { useData } from '../context/data';

function MyComponent() {
  const {
    // Data
    staffEntries,           // Array of staff entry records
    staffData,              // Array of staff management records
    functionChoices,        // Choice field options
    territoryChoices,
    // ... other choice fields
    
    // State
    isLoading,              // boolean
    error,                  // Error object or null
    
    // CRUD operations
    addStaffEntry,          // (entry) => Promise<void>
    updateStaffEntry,       // (id, data) => Promise<void>
    deleteStaffEntry,       // (id) => Promise<void>
    addStaffMember,         // (staff) => Promise<void>
    updateStaffMember,      // (id, data) => Promise<void>
    deleteStaffMember,      // (id) => Promise<void>
    
    // Utilities
    refreshData,            // () => Promise<void>
    centralizedDataManager  // Direct access (advanced)
  } = useData();
  
  // Use data
  return (
    <div>
      <h1>Total Entries: {staffEntries.length}</h1>
      {staffEntries.map(entry => (
        <EntryCard key={entry.id} entry={entry} />
      ))}
    </div>
  );
}
```

**When to Use:**
- ✅ Displaying staff entries
- ✅ Displaying staff members
- ✅ CRUD operations
- ✅ Accessing choice field options
- ✅ Loading states

**⚠️ Don't Use For:**
- ❌ User data (use AuthContext)
- ❌ Temporary UI state (use local state)

---

## Adding New State

### Adding to Existing Context

**Example:** Add `lastRefreshTime` to DataContext

```javascript
// src/context/data/DataContext.jsx

export const DataProvider = ({ children }) => {
  const [lastRefreshTime, setLastRefreshTime] = useState(null);
  
  const refreshData = async () => {
    await centralizedDataManager.forceRefresh();
    setLastRefreshTime(new Date());  // Update timestamp
    // ... rest of refresh logic
  };
  
  const value = {
    // ... existing values
    lastRefreshTime,  // Add to context value
    refreshData
  };
  
  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

// Usage
const { lastRefreshTime } = useData();
```

### Creating New Context

**Example:** Add SettingsContext for app settings

**1. Create context file:**

```javascript
// src/context/settings/SettingsContext.jsx

import React, { createContext, useContext, useState, useEffect } from 'react';

const SettingsContext = createContext(undefined);

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    language: 'en',
    pageSize: 25,
    autoSave: true
  });
  
  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('appSettings');
    if (saved) {
      setSettings(JSON.parse(saved));
    }
  }, []);
  
  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('appSettings', JSON.stringify(settings));
  }, [settings]);
  
  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };
  
  const value = {
    settings,
    updateSetting
  };
  
  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return context;
};
```

**2. Export hook:**

```javascript
// src/context/settings/index.js
export { SettingsProvider, useSettings } from './SettingsContext.jsx';
```

**3. Add to AppProvider:**

```javascript
// src/context/AppProvider.jsx
import { SettingsProvider } from './settings';

export function AppProvider({ children }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <NotificationProvider>
          <DataProvider>
            <SettingsProvider>  {/* Add here */}
              {children}
            </SettingsProvider>
          </DataProvider>
        </NotificationProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
```

**4. Update hooks index:**

```javascript
// src/hooks/index.js
export { useSettings } from '../context/settings';
```

---

## Best Practices

### 1. Use Specific Contexts

```javascript
// ❌ BAD - Using wrong context
import { useData } from '../context/data';

function Header() {
  const { currentUser } = useData();  // User is in AuthContext!
  return <div>Welcome, {currentUser.name}</div>;
}

// ✅ GOOD - Using correct context
import { useAuth } from '../context/auth';

function Header() {
  const { currentUser } = useAuth();
  return <div>Welcome, {currentUser.name}</div>;
}
```

### 2. Don't Over-Extract

```javascript
// ❌ BAD - Extracting everything (component re-renders for any data change)
const {
  staffEntries,
  staffData,
  functionChoices,
  territoryChoices,
  branchChoices,
  // ... 20 more things
} = useData();

// ✅ GOOD - Extract only what you need
const { staffEntries } = useData();
```

### 3. Memoize Context Values

```javascript
// ❌ BAD - New object every render (all consumers re-render)
const value = {
  user: currentUser,
  login,
  logout
};

// ✅ GOOD - Memoized (consumers only re-render when dependencies change)
const value = useMemo(
  () => ({
    user: currentUser,
    login,
    logout
  }),
  [currentUser]
);
```

### 4. Use Local State When Possible

```javascript
// ❌ BAD - Using context for component-only state
const { searchTerm, setSearchTerm } = useData();

// ✅ GOOD - Local state for component-only data
const [searchTerm, setSearchTerm] = useState('');
```

**When to use context vs local state:**

| State Type | Use Context | Use Local State |
|------------|-------------|-----------------|
| User info | ✅ | |
| Theme | ✅ | |
| Business data | ✅ | |
| Form input | | ✅ |
| Modal open/closed | | ✅ |
| Dropdown expanded | | ✅ |
| Loading button | | ✅ |

---

## Common Patterns

### Pattern 1: Protected Component

```javascript
import { useAuth } from '../context/auth';

function AdminPanel() {
  const { hasPermission } = useAuth();
  
  if (!hasPermission('admin')) {
    return <AccessDenied />;
  }
  
  return <div>Admin content</div>;
}
```

### Pattern 2: CRUD with Notifications

```javascript
import { useData } from '../context/data';
import { useNotification } from '../context/notifications';

function EntryForm() {
  const { addStaffEntry } = useData();
  const { addNotification } = useNotification();
  
  const handleSubmit = async (formData) => {
    try {
      await addStaffEntry(formData);
      addNotification('Entry created successfully!', 'success');
      navigate('/entries');
    } catch (error) {
      addNotification('Failed to create entry: ' + error.message, 'error');
    }
  };
  
  return <form onSubmit={handleSubmit}>...</form>;
}
```

### Pattern 3: Themed Component

```javascript
import { useTheme } from '../context/theme';

function ThemedButton() {
  const { colors, isDarkMode } = useTheme();
  
  return (
    <button
      style={{
        backgroundColor: colors.primary,
        color: isDarkMode ? '#fff' : '#000'
      }}
    >
      Click me
    </button>
  );
}
```

### Pattern 4: Loading State

```javascript
import { useData } from '../context/data';

function EntriesList() {
  const { staffEntries, isLoading, error } = useData();
  
  if (isLoading) return <LoadingScreen />;
  if (error) return <ErrorDisplay error={error} />;
  if (staffEntries.length === 0) return <EmptyState />;
  
  return <div>{/* Render entries */}</div>;
}
```

---

## Troubleshooting

### Issue: "Hook must be used within Provider"

**Error:**
```
Error: useAuth must be used within AuthProvider
```

**Cause:** Using hook outside provider tree

**Fix:**
```javascript
// ❌ BAD - Component not wrapped in provider
function App() {
  const { user } = useAuth();  // Error!
  return <div>{user.name}</div>;
}

// ✅ GOOD - Component inside provider
function App() {
  return (
    <AuthProvider>
      <MyComponent />  {/* Can use useAuth */}
    </AuthProvider>
  );
}
```

---

### Issue: Unnecessary Re-renders

**Symptom:** Component re-renders when unrelated data changes

**Debug:**
```javascript
function MyComponent() {
  const { staffEntries } = useData();
  
  console.log('MyComponent rendered');  // Logs on every data change!
  
  return <div>{/* Only uses staffEntries */}</div>;
}
```

**Fix:** Extract only what you need

```javascript
// ✅ Component only re-renders when staffEntries changes
const { staffEntries } = useData();
```

**If still re-rendering:** Check context provider's value memoization

```javascript
// Context provider
const value = useMemo(
  () => ({
    staffEntries,
    // ... other values
  }),
  [staffEntries]  // Only re-create when staffEntries changes
);
```

---

### Issue: Context value is undefined

**Symptom:**
```javascript
const { staffEntries } = useData();
console.log(staffEntries);  // undefined
```

**Causes & Fixes:**

**1. Provider not mounted:**
```javascript
// Check src/main.jsx
import { AppProvider } from './context';

<AppProvider>  {/* Must wrap app */}
  <App />
</AppProvider>
```

**2. Context value not provided:**
```javascript
// Check DataContext.jsx
const value = {
  staffEntries,  // Make sure it's included!
  // ... other values
};

return <DataContext.Provider value={value}>...</DataContext.Provider>;
```

**3. Data not loaded yet:**
```javascript
// Use loading state
const { staffEntries, isLoading } = useData();

if (isLoading) return <LoadingScreen />;
if (!staffEntries) return <div>No data</div>;

return <div>{staffEntries.length} entries</div>;
```

---

## Quick Reference

### Context Hooks Cheatsheet

```javascript
// Authentication
const { currentUser, hasPermission, login, logout } = useAuth();

// Theme
const { theme, isDarkMode, toggleTheme, colors } = useTheme();

// Notifications
const { addNotification, removeNotification } = useNotification();

// Business Data
const {
  staffEntries,
  staffData,
  addStaffEntry,
  updateStaffEntry,
  deleteStaffEntry,
  isLoading,
  error
} = useData();
```

### When to Use Which Context

| Need | Context | Hook |
|------|---------|------|
| User info | Auth | `useAuth()` |
| Permissions | Auth | `useAuth()` |
| Dark mode | Theme | `useTheme()` |
| Colors | Theme | `useTheme()` |
| Show alert | Notification | `useNotification()` |
| Staff entries | Data | `useData()` |
| Staff members | Data | `useData()` |
| Choice fields | Data | `useData()` |
| CRUD operations | Data | `useData()` |

---

## Summary: Golden Rules

1. ✅ **Use specific context** - Not all data belongs in DataContext
2. ✅ **Extract only needed** - Don't over-extract from context
3. ✅ **Memoize values** - Prevent unnecessary re-renders
4. ✅ **Use local state** - Not everything needs global state
5. ✅ **Check loading state** - Handle undefined data gracefully
6. ✅ **Follow patterns** - Consistent CRUD + notification pattern
7. ✅ **Avoid circular deps** - Don't import context in config
8. ✅ **Test provider** - Ensure wrapped in correct provider

---

**Last Updated:** 2025-10-11  
**Maintained By:** Project Team  
**Related Docs:**
- `docs/reference/PERFORMANCE-OPTIMIZATION-GUIDE.md` - Performance patterns
- `docs/guides/technical/react-patterns.md` - React best practices

