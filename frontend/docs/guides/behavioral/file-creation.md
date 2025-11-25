# File Creation Best Practices

> **Purpose:** Guide for creating new files with AI-optimized structure  
> **When to Use:** Before creating ANY new file (code or documentation)  
> **Key Rule:** Every file should be AI-readable with clear frontmatter and navigation

**📋 Quick Navigation:**
- [Quick Reference](#quick-reference)
- [AI-Readable File Structure](#ai-readable-structure)
- [Markdown File Template](#markdown-template)
- [Code File Template](#code-file-template)
- [Frontmatter Best Practices](#frontmatter)
- [Navigation Best Practices](#navigation)
- [Examples](#examples)

---

## ⚡ Quick Reference {#quick-reference}

### **Every Markdown File Should Have:**
```markdown
# Title

> **Purpose:** One sentence - what is this file for?
> **When to Use:** Specific triggers/scenarios
> **Key Rule:** Most important rule/concept

**📋 Quick Navigation:**
- [Section 1](#section-1)
- [Section 2](#section-2)

---

## ⚡ Quick Reference {#quick-reference}
[Most important patterns - AI sees this first]

---

## 📖 Detailed Guide
[Full content below]
```

### **Every Code File Should Have:**
```javascript
/**
 * @file Brief description of what this file does
 * @purpose Why this file exists
 * @dependencies What it depends on
 * 
 * @example
 * import { Thing } from './file';
 * const result = Thing.doSomething();
 */
```

---

## 📖 Detailed Guide

### 1. AI-Readable File Structure {#ai-readable-structure}

#### **Why This Matters:**
- AI needs to quickly understand file purpose
- AI should be able to jump to relevant sections
- Humans benefit from clear structure too
- Consistent format = easier maintenance

#### **Key Principles:**
1. **Frontmatter First** - Purpose, when to use, key rule
2. **Table of Contents** - AI can jump directly to sections
3. **Quick Reference** - Most common patterns first
4. **Clear Anchors** - Easy navigation with {#anchor-id}
5. **Visual Hierarchy** - Emojis and formatting for scanning

---

### 2. Markdown File Template {#markdown-template}

```markdown
# [Title]

> **Purpose:** [One sentence - what is this file for?]
> **When to Use:** [Specific triggers/scenarios]
> **Key Rule:** [Most important rule/concept]

**📋 Quick Navigation:**
- [Quick Reference](#quick-reference)
- [Main Section 1](#section-1)
- [Main Section 2](#section-2)
- [Common Mistakes](#common-mistakes)
- [Related Guides](#related-guides)

---

## ⚡ Quick Reference {#quick-reference}

### **Most Important Pattern:**
```
[Code or example of the most common use case]
```

### **Quick Checklist:**
```
✓ Check 1
✓ Check 2
✓ Check 3
```

---

## 📖 Detailed Guide

### 1. [Section Name] {#section-1}

#### **Subsection:**
[Content]

#### ✅ Do This:
[Good examples]

#### ❌ Don't Do This:
[Bad examples]

---

### 2. [Section Name] {#section-2}

[Content]

---

## ❌ Common Mistakes

### **Mistake 1: [Description]**
```
❌ Don't: [Bad example]
✅ Do: [Good example]
```

---

## 📚 Related Guides

- See: [other-guide.md]
- Related: [another-guide.md]

---

**Rule Added:** [Date]
**Priority:** [Level]
```

---

### 3. Code File Template {#code-file-template}

#### **JavaScript/JSX Files:**
```javascript
/**
 * @file [FileName] - Brief description
 * @purpose Why this file exists and what problem it solves
 * 
 * @dependencies
 * - React (for components)
 * - @rfhl/data (for data operations)
 * 
 * @example
 * import { ComponentName } from './ComponentName';
 * 
 * function App() {
 *   return <ComponentName prop="value" />;
 * }
 * 
 * @see docs/guides/technical/react-patterns.md
 */

import React from 'react';
import { dependency } from 'package';

/**
 * ComponentName - Brief description
 * 
 * @param {Object} props - Component props
 * @param {string} props.name - Description of prop
 * @returns {JSX.Element} Rendered component
 * 
 * @example
 * <ComponentName name="John" />
 */
export function ComponentName({ name }) {
  // Implementation
}
```

#### **Service/Utility Files:**
```javascript
/**
 * @file ServiceName - Brief description of service
 * @purpose What this service does and why it exists
 * 
 * @dependencies
 * - Xrm.WebApi (Dataverse operations)
 * - config (app configuration)
 * 
 * @example
 * import { ServiceName } from './ServiceName';
 * 
 * const service = new ServiceName(config);
 * const result = await service.doSomething();
 * 
 * @see docs/guides/technical/dataverse.md
 */

/**
 * ServiceName class
 * 
 * @class
 * @param {Object} config - Configuration object
 */
export class ServiceName {
  constructor(config) {
    this.config = config;
  }

  /**
   * Method description
   * 
   * @param {string} param - Parameter description
   * @returns {Promise<Object>} Result description
   * 
   * @throws {Error} When something goes wrong
   * 
   * @example
   * const result = await service.methodName('value');
   */
  async methodName(param) {
    try {
      // Implementation
    } catch (error) {
      console.error('❌ [ServiceName] methodName error:', error);
      throw error;
    }
  }
}
```

#### **TypeScript Files:**
```typescript
/**
 * @file Type definitions for [domain]
 * @purpose Centralize type definitions for [domain]
 * 
 * @see docs/guides/technical/dataverse.md
 */

/**
 * [TypeName] - Description
 * 
 * @example
 * const item: TypeName = {
 *   id: '123',
 *   name: 'Example'
 * };
 */
export interface TypeName {
  /** Unique identifier */
  id: string;
  
  /** Display name */
  name: string;
  
  /** Optional description */
  description?: string;
}
```

---

### 3a. Comprehensive JSDoc Examples {#comprehensive-jsdoc}

#### **React Component (Full Example):**
```javascript
/**
 * @file LoadingScreen.jsx - Loading screen component
 * @purpose Display loading state during app initialization
 * 
 * @component
 * @dependencies
 * - React (useState, useEffect)
 * 
 * @example
 * import LoadingScreen from './LoadingScreen';
 * 
 * function App() {
 *   return <LoadingScreen />;
 * }
 * 
 * @see docs/guides/technical/react-patterns.md
 */

import React, { useState, useEffect } from 'react';

/**
 * LoadingScreen - Shows loading animation during app initialization
 * 
 * @component
 * @returns {JSX.Element|null} Loading screen or null when hidden
 * 
 * @example
 * <LoadingScreen />
 */
export default function LoadingScreen() {
  const [show, setShow] = useState(true);
  
  useEffect(() => {
    // Hide after 2 seconds or when app initializes
    const timer = setTimeout(() => setShow(false), 2000);
    return () => clearTimeout(timer);
  }, []);
  
  if (!show) return null;
  
  return (
    <div className="loading-screen">
      <div className="text-center">
        <div className="loading-logo">LDC Portal</div>
        <div className="loading-spinner mx-auto"></div>
        <p className="text-white text-lg mt-4">Loading...</p>
      </div>
    </div>
  );
}
```

#### **Service Class (Full Example):**
```javascript
/**
 * @file DataManager.js - Centralized Dataverse data operations
 * @purpose Provide consistent interface for all Dataverse CRUD operations
 * 
 * @class
 * @dependencies
 * - Xrm.WebApi (Dataverse API)
 * - config (app configuration)
 * - normalizers (data normalization)
 * 
 * @example
 * import { createDataManager } from '@rfhl/data';
 * 
 * const dataManager = createDataManager(config);
 * const records = await dataManager.retrieveMultiple('ldc_staff_entry');
 * 
 * @see docs/guides/technical/dataverse.md
 */

/**
 * DataManager - Manages all Dataverse operations
 * 
 * @class
 * @param {Object} config - App configuration
 * @param {string} config.publisherPrefix - Publisher prefix (e.g., 'ldc_')
 * @param {Object} config.tables - Table name mappings
 */
export class DataManager {
  constructor(config) {
    this.config = config;
    this.prefix = config.publisherPrefix;
  }

  /**
   * Retrieve multiple records from Dataverse
   * 
   * @async
   * @param {string} entityName - Entity logical name
   * @param {string} [query=''] - OData query string
   * @returns {Promise<Array<Object>>} Array of records
   * 
   * @throws {Error} When Dataverse operation fails
   * 
   * @example
   * const records = await dataManager.retrieveMultiple(
   *   'ldc_staff_entry',
   *   '?$select=ldc_name,ldc_date&$top=10'
   * );
   */
  async retrieveMultiple(entityName, query = '') {
    try {
      const result = await Xrm.WebApi.retrieveMultipleRecords(
        entityName,
        query
      );
      return result.entities || [];
    } catch (error) {
      console.error(`❌ [DataManager] retrieveMultiple error:`, error);
      throw error;
    }
  }

  /**
   * Create a new record in Dataverse
   * 
   * @async
   * @param {string} entityName - Entity logical name
   * @param {Object} data - Record data to create
   * @returns {Promise<string>} Created record ID
   * 
   * @throws {Error} When Dataverse operation fails
   * 
   * @example
   * const id = await dataManager.create('ldc_staff_entry', {
   *   ldc_name: 'John Doe',
   *   ldc_date: '2025-10-08'
   * });
   */
  async create(entityName, data) {
    try {
      const normalized = this.normalizeData(data);
      const result = await Xrm.WebApi.createRecord(entityName, normalized);
      return result.id;
    } catch (error) {
      console.error(`❌ [DataManager] create error:`, error);
      throw error;
    }
  }

  /**
   * Normalize data before sending to Dataverse
   * 
   * @private
   * @param {Object} data - Raw data
   * @returns {Object} Normalized data
   * 
   * @example
   * const normalized = this.normalizeData({
   *   amount: '',  // Empty string
   *   date: '2025-10-08'
   * });
   * // Returns: { amount: null, date: '2025-10-08' }
   */
  normalizeData(data) {
    // Implementation
  }
}

/**
 * Factory function to create DataManager instance
 * 
 * @function
 * @param {Object} config - App configuration
 * @returns {DataManager} DataManager instance
 * 
 * @example
 * import { createDataManager } from '@rfhl/data';
 * const dataManager = createDataManager(config);
 */
export function createDataManager(config) {
  return new DataManager(config);
}
```

#### **React Context (Full Example):**
```javascript
/**
 * @file AppContext.jsx - Global application context
 * @purpose Provide global state and services to all components
 * 
 * @context
 * @dependencies
 * - React (createContext, useState, useEffect)
 * - @rfhl/data (DataManager)
 * - @rfhl/audit (AuditTrailService)
 * - @rfhl/rbac (UserService)
 * 
 * @example
 * import { AppProvider, useApp } from './context/AppContext';
 * 
 * function App() {
 *   return (
 *     <AppProvider config={config}>
 *       <MyComponent />
 *     </AppProvider>
 *   );
 * }
 * 
 * function MyComponent() {
 *   const { dataManager, user } = useApp();
 *   // Use context
 * }
 * 
 * @see docs/guides/technical/react-patterns.md
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { createDataManager } from '@rfhl/data';
import { createAuditService } from '@rfhl/audit';
import { createUserService } from '@rfhl/rbac';

/**
 * App Context
 * @type {React.Context}
 */
const AppContext = createContext(null);

/**
 * AppProvider - Provides global app context to children
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Object} props.config - App configuration
 * @param {React.ReactNode} props.children - Child components
 * @returns {JSX.Element} Provider component
 * 
 * @example
 * <AppProvider config={config}>
 *   <App />
 * </AppProvider>
 */
export function AppProvider({ config, children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize services
  const dataManager = createDataManager(config);
  const auditService = createAuditService(config);
  const userService = createUserService(config);

  useEffect(() => {
    // Load current user
    async function loadUser() {
      try {
        const currentUser = await userService.getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        console.error('❌ [AppContext] Failed to load user:', error);
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, []);

  const value = {
    config,
    user,
    loading,
    dataManager,
    auditService,
    userService
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

/**
 * useApp - Hook to access app context
 * 
 * @hook
 * @returns {Object} App context value
 * @throws {Error} When used outside AppProvider
 * 
 * @example
 * function MyComponent() {
 *   const { dataManager, user } = useApp();
 *   // Use context
 * }
 */
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
```

#### **Configuration File (Full Example):**
```javascript
/**
 * @file ldc.config.js - LDC Portal configuration
 * @purpose Centralize all app-specific settings for LDC Portal
 * 
 * @config
 * @see docs/guides/technical/config-driven.md
 * @see configs/template.config.js (for creating new apps)
 */

/**
 * LDC Portal Configuration
 * 
 * @type {Object}
 * @property {string} appName - Display name of the application
 * @property {string} publisherPrefix - Dataverse publisher prefix
 * @property {Object} branding - Branding configuration
 * @property {Object} tables - Dataverse table mappings
 * @property {Object} rbac - Role-based access control configuration
 */
export default {
  // App Identity
  appName: 'LDC Portal',
  version: '1.0.0',
  publisherPrefix: 'ldc_',

  // Branding
  branding: {
    primaryColor: '#1e99c6',
    primaryHover: '#1a87b3',
    logo: '/rfhl_logo.svg'
  },

  // Dataverse Tables
  tables: {
    staffEntry: 'ldc_staff_entry',
    customer: 'ldc_customer',
    auditTrail: 'ldc_audittrail'
  },

  // RBAC Configuration
  rbac: {
    roles: {
      admin: 'LDC Administrator',
      manager: 'LDC Manager',
      user: 'LDC User'
    },
    routes: {
      '/admin': ['admin'],
      '/management': ['admin', 'manager'],
      '/entries': ['admin', 'manager', 'user']
    }
  }
};
```

---

### 4. Frontmatter Best Practices {#frontmatter}

#### **Purpose Block:**
```markdown
> **Purpose:** [One sentence - what is this for?]
> **When to Use:** [Specific triggers]
> **Key Rule:** [Most important concept]
```

#### **Why This Format:**
- **Purpose:** AI instantly knows what the file is about
- **When to Use:** AI knows when to load this file
- **Key Rule:** AI gets the most important info first

#### **Examples:**

**Good:**
```markdown
> **Purpose:** Ensure all terminal commands run in correct workspace directory
> **When to Use:** Before EVERY terminal command
> **Key Rule:** Always `cd "<workspace_path>" ; command`
```

**Bad:**
```markdown
> This file is about terminal stuff and how to use it properly
> in various situations when you need to run commands.
```

---

### 5. Navigation Best Practices {#navigation}

#### **Table of Contents:**
```markdown
**📋 Quick Navigation:**
- [Quick Reference](#quick-reference)
- [Main Section](#main-section)
- [Common Mistakes](#common-mistakes)
```

#### **Section Anchors:**
```markdown
### 1. Section Name {#section-name}
```

#### **Why Anchors Matter:**
- AI can jump directly: "See section-name in file.md"
- Humans can link to specific sections
- Better navigation in long files

#### **Anchor Naming:**
```
✅ Good: {#quick-reference}, {#common-mistakes}
❌ Bad: {#1}, {#section}, {#a}
```

---

### 6. Visual Hierarchy {#visual-hierarchy}

#### **Use Emojis for Scanning:**
```markdown
## ⚡ Quick Reference
## 📖 Detailed Guide
## ✅ Do This
## ❌ Don't Do This
## 💡 Pro Tip
## ⚠️ Warning
## 📋 Checklist
## 📚 Related Guides
```

#### **Why This Works:**
- AI can quickly identify section types
- Humans can scan faster
- Visual landmarks in long documents

#### **Consistent Emoji Usage:**
```
⚡ = Quick/Fast/Important
📖 = Detailed/Full Content
✅ = Correct/Do This
❌ = Wrong/Don't Do This
💡 = Tip/Insight
⚠️ = Warning/Caution
📋 = Checklist/List
📚 = References/Links
🎯 = Goal/Purpose
🔍 = Details/Examine
```

---

### 7. Quick Reference Section {#quick-reference-section}

#### **Why It's First:**
- Most common use case
- AI sees it immediately
- Humans get quick answer

#### **What to Include:**
```markdown
## ⚡ Quick Reference

### **Most Common Pattern:**
[Code example or rule]

### **Quick Checklist:**
✓ Check 1
✓ Check 2

### **Example:**
[Concrete example]
```

#### **What NOT to Include:**
- ❌ Full explanations (save for detailed guide)
- ❌ Edge cases (save for detailed guide)
- ❌ Historical context (save for detailed guide)

---

## 📋 File Creation Checklist

Before creating ANY new file:

### **For Markdown Files:**
- [ ] Frontmatter with Purpose, When to Use, Key Rule
- [ ] Table of Contents with anchor links
- [ ] Quick Reference section (most common patterns)
- [ ] Detailed guide sections with clear headings
- [ ] Section anchors {#anchor-name}
- [ ] Visual hierarchy with emojis
- [ ] Common Mistakes section
- [ ] Related Guides section

### **For Code Files:**
- [ ] File-level JSDoc comment
- [ ] Purpose and dependencies documented
- [ ] Usage examples in comments
- [ ] Function/method JSDoc comments
- [ ] Parameter and return type documentation
- [ ] Error handling documented
- [ ] Links to relevant guides

---

## 📖 Examples {#examples}

### **Example 1: Well-Structured Guide**

See: `.cursor/rules/core-principles.md`

**What it does right:**
- ✅ Clear frontmatter
- ✅ Table of contents
- ✅ Section anchors
- ✅ Visual hierarchy
- ✅ Quick reference (principles list)
- ✅ Detailed explanations
- ✅ Do/Don't examples

---

### **Example 2: Well-Documented Code**

See: `packages/@rfhl/data/src/DataManager.js`

**What it does right:**
- ✅ File-level JSDoc
- ✅ Purpose and dependencies
- ✅ Usage examples
- ✅ Method documentation
- ✅ Error handling
- ✅ Links to guides

---

## ❌ Common Mistakes

### **Mistake 1: No Frontmatter**
```markdown
❌ Don't:
# Some Guide
This is a guide about...

✅ Do:
# Some Guide

> **Purpose:** Brief description
> **When to Use:** Triggers
> **Key Rule:** Main concept

**📋 Quick Navigation:**
...
```

### **Mistake 2: No Table of Contents**
```markdown
❌ Don't:
[Long file with no navigation]

✅ Do:
**📋 Quick Navigation:**
- [Section 1](#section-1)
- [Section 2](#section-2)
```

### **Mistake 3: No Section Anchors**
```markdown
❌ Don't:
## Section Name

✅ Do:
## Section Name {#section-name}
```

### **Mistake 4: Detailed Content Before Quick Reference**
```markdown
❌ Don't:
# Title
[10 paragraphs of explanation]
[Finally, the quick pattern]

✅ Do:
# Title
## ⚡ Quick Reference
[Quick pattern first]
## 📖 Detailed Guide
[Full explanation after]
```

---

## 📚 Related Guides

- See: `docs/guides/behavioral/documentation-management.md` (where to put files)
- See: `docs/AI-READABLE-FILE-STANDARDS.md` (detailed standards)
- See: `.cursor/rules/INDEX.md` (example of good structure)

---

**Rule Added:** October 8, 2025  
**Priority:** HIGH - Ensures all files are AI-optimized
