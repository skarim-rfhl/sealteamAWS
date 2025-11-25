# Architecture Rules

## Package Import Patterns

### ✅ CORRECT:
```javascript
// Import from @rfhl packages
import { AuditTrailService } from '@rfhl/audit';
import { CentralizedDataManager } from '@rfhl/data';
import { withRoleAccess } from '@rfhl/rbac';
import { SmartTimeInput } from '@rfhl/ui';
import type { DataverseEntity } from '@rfhl/types';
```

### ❌ WRONG:
```javascript
// Don't use relative paths for shared code
import AuditTrailService from '../../../services/AuditTrailService';
import { something } from '../../utils/helper';
```

## Config Usage

### ✅ CORRECT:
```javascript
import config from '@/config';

const appName = config.appName;
const tableName = config.tables.staffEntry;
const primaryColor = config.branding.primaryColor;
const prefix = config.publisherPrefix;

// Dynamic table name
const fullTableName = `${config.publisherPrefix}staff_entry`;
```

### ❌ WRONG:
```javascript
// Never hardcode these values
const appName = "LDC Portal";
const tableName = "sk_staff_entry";
const primaryColor = "#3b82f6";
```

## File Organization

### Package Structure
- **Services** → `packages/@rfhl/[service]/src/`
- **Components** → `packages/@rfhl/ui/src/components/`
- **Types** → `packages/@rfhl/types/src/`
- **Utils** → `packages/@rfhl/[package]/src/utils/`

### App Structure
- **Pages** → `apps/[app-name]/src/pages/`
- **Components** → `apps/[app-name]/src/components/` (app-specific only)
- **Config** → `apps/[app-name]/src/config.js` (loads from `configs/`)
- **Utils** → `apps/[app-name]/src/utils/` (app-specific only)

## Dependency Rules

### Package Dependencies
```
@rfhl/types (no dependencies)
  ↑
@rfhl/data (depends on: types)
  ↑
@rfhl/audit (depends on: types, data)
  ↑
@rfhl/rbac (depends on: types, data)
  ↑
@rfhl/ui (depends on: types)
  ↑
apps/[app-name] (depends on: all packages)
```

### Rules:
1. **Packages can depend on other packages**
2. **Apps depend on packages** (via `workspace:*`)
3. **Never create circular dependencies**
4. **Types package has no dependencies** (foundation layer)

## Import Order

```javascript
// 1. External packages (React, etc.)
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// 2. Internal packages (@rfhl/*)
import { AuditTrailService } from '@rfhl/audit';
import { CentralizedDataManager } from '@rfhl/data';

// 3. Local files (relative imports)
import config from './config';
import { helper } from './utils/helper';
```

## Module Boundaries

### What Goes in Packages:
- ✅ **Reusable** across multiple apps
- ✅ **Generic** (not app-specific)
- ✅ **Stable** (rarely changes)
- ✅ **Well-tested**

### What Stays in Apps:
- ✅ **App-specific** logic
- ✅ **Business rules** unique to one app
- ✅ **Custom pages/components**
- ✅ **Experimental** features

## Build System

### Vite Configuration
- Each package has its own `vite.config.js`
- Apps use `vite-plugin-singlefile` for single-file output
- Packages build to ES modules (`dist/`)
- Apps bundle everything into `dist/index.html`

### Build Order
1. Build packages first: `pnpm -r --filter './packages/**' build`
2. Build apps: `pnpm -r --filter './apps/**' build`
3. Or build all: `pnpm build` (uses workspace dependencies)


