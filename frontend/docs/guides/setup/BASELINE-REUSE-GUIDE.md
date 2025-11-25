# 🚀 BASELINE REUSE GUIDE

**How to Copy This Baseline to New Projects**

---

## 📋 Overview

This baseline project is designed to be **copied and reused** for any new Dataverse portal project. Just like you can change the publisher prefix in one line, you can rebrand and customize the entire application in minutes!

---

## 🎯 What You Get

When you copy this baseline, you get:

✅ **Modular Theme System** - One-line rebrand  
✅ **25 Production-Ready Components** - Buttons, forms, modals, toasts, etc.  
✅ **Complete CRUD System** - With validation, error handling, loading states  
✅ **RBAC Integration** - Role-based access control  
✅ **Audit Logging** - Automatic change tracking  
✅ **Dark Mode** - Full support everywhere  
✅ **Responsive Design** - Mobile-friendly  
✅ **100% Documented** - JSDoc everywhere  

---

## 🚀 QUICK START (5 Minutes)

### Step 1: Copy the Baseline

```bash
# Copy the entire project
cp -r "LDC REJECTIONS - main" "MyNewProject"
cd "MyNewProject"

# Or copy just the essentials
mkdir MyNewProject
cd MyNewProject

# Copy theme system
cp -r ../LDC/configs/theme.config.js ./configs/
cp -r ../LDC/src/index.css ./src/
cp -r ../LDC/tailwind.config.js ./

# Copy component library
cp -r ../LDC/src/components/ui/ ./src/components/

# Copy @rfhl packages
cp -r ../LDC/packages/@rfhl/ ./packages/
```

### Step 2: Customize the Theme (1 Line!)

```javascript
// configs/theme.config.js

// ===== CHANGE THESE TO REBRAND ENTIRE APP =====
const BRAND_NAME = "My New Portal";
const PRIMARY_COLOR = "#FF6B6B";      // Your brand color
const PRIMARY_HOVER = "#EE5A5A";      // Hover state
const FONT_FAMILY = "Roboto";          // Your font
// ==============================================
```

That's it! Your entire app is now rebranded.

### Step 3: Configure Your Data

```javascript
// configs/mynew.config.js

// ===== CHANGE ONLY THIS LINE TO UPDATE ENTIRE APP =====
const PREFIX = "mynew_";  // Your publisher prefix
// =====================================================

const field = (name) => `${PREFIX}${name}`;
const table = (name) => `${PREFIX}${name}`;

const config = {
  publisherPrefix: PREFIX,
  appName: "My New Portal",
  
  tables: {
    myEntity: table("my_entity"),
    // ... your tables
  },
  
  fields: {
    myEntity: {
      name: field("name"),
      // ... your fields
    }
  },
  
  // ... rest of config
};
```

### Step 4: Install Dependencies

```bash
pnpm install
```

### Step 5: Start Building!

```javascript
// src/pages/MyPage.jsx
import { Button, Card, Input, Modal, useToast } from '../components/ui';

function MyPage() {
  const toast = useToast();
  
  return (
    <Card title="My Feature">
      <Input placeholder="Enter data" />
      <Button onClick={() => toast.success('Saved!')}>
        Save
      </Button>
    </Card>
  );
}
```

---

## 📦 WHAT TO COPY

### Essential Files (Required)

```
configs/
├── theme.config.js          ← Theme system
└── mynew.config.js          ← Your data config

src/
├── components/ui/           ← Component library (25 components)
├── index.css                ← CSS variables & utilities
└── main.jsx                 ← Entry point template

packages/@rfhl/              ← Baseline packages
├── data/                    ← Dataverse CRUD
├── audit/                   ← Audit logging
├── rbac/                    ← Role-based access
└── ui/                      ← ECharts theme

tailwind.config.js           ← Tailwind extensions
package.json                 ← Dependencies
pnpm-workspace.yaml          ← Monorepo config
vite.config.js               ← Build config
```

### Optional Files (Nice to Have)

```
docs/                        ← Documentation
.cursor/rules/               ← AI rules
memory/                      ← Project memory
configs/setup-wizard.js      ← Setup wizard
configs/config-builder.js    ← Config builder
```

---

## 🎨 CUSTOMIZATION GUIDE

### 1. Theme Customization

**Change Brand Colors**:
```javascript
// configs/theme.config.js
const PRIMARY_COLOR = "#your-color";
```

**Change Fonts**:
```javascript
const FONT_FAMILY = "Your Font";
```

**Add New Colors**:
```javascript
const config = {
  colors: {
    // ... existing colors
    myCustomColor: "#123456",
  }
};
```

**See**: `docs/guides/setup/THEME-CUSTOMIZATION.md` for details

### 2. Data Configuration

**Add New Tables**:
```javascript
tables: {
  myNewTable: table("my_new_table"),
}
```

**Add New Fields**:
```javascript
fields: {
  myEntity: {
    myNewField: field("my_new_field"),
  }
}
```

**Add Choice Fields**:
```javascript
choiceFields: {
  myEntity: {
    myStatus: ['Active', 'Inactive', 'Pending']
  }
}
```

### 3. Add New Pages

```javascript
// src/pages/MyNewPage.jsx
import { Card, Button, useToast } from '../components/ui';
import { useApp } from '../context/AppContext';

export default function MyNewPage() {
  const { config } = useApp();
  const toast = useToast();
  
  return (
    <div className="p-8 animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-dark-text">
        My New Feature
      </h1>
      
      <Card title="Content">
        {/* Your content */}
      </Card>
    </div>
  );
}
```

**Register Route**:
```javascript
// src/main.jsx
import MyNewPage from './pages/MyNewPage';

<Routes>
  <Route path="/mynew" element={<MyNewPage />} />
</Routes>
```

---

## 🧩 USING THE COMPONENTS

### Forms

```javascript
import { Form, FormField, Input, Select, Button } from '../components/ui';

<Form onSubmit={handleSubmit}>
  <FormField label="Name" error={errors.name} required>
    <Input
      value={name}
      onChange={(e) => setName(e.target.value)}
      placeholder="Enter name"
    />
  </FormField>
  
  <FormField label="Status">
    <Select
      options={['Active', 'Inactive']}
      value={status}
      onChange={(e) => setStatus(e.target.value)}
    />
  </FormField>
  
  <Button type="submit" loading={isSubmitting}>
    Save
  </Button>
</Form>
```

### Modals

```javascript
import { Modal, Button } from '../components/ui';

const [showModal, setShowModal] = useState(false);

<Button onClick={() => setShowModal(true)}>
  Open Modal
</Button>

<Modal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  title="My Modal"
>
  <p>Modal content here</p>
</Modal>
```

### Toast Notifications

```javascript
import { useToast } from '../components/ui';

const toast = useToast();

toast.success('Saved successfully!');
toast.error('Something went wrong');
toast.warning('Please review');
toast.info('FYI: Something happened');
```

### Loading States

```javascript
import { Loading, Skeleton, SkeletonCard } from '../components/ui';

{isLoading && <Loading text="Loading data..." />}

{isLoading ? <SkeletonCard /> : <Card>{content}</Card>}
```

### Empty States

```javascript
import { EmptyState, Button } from '../components/ui';

{data.length === 0 && (
  <EmptyState
    title="No data yet"
    description="Get started by adding your first item"
    action={<Button onClick={handleAdd}>Add Item</Button>}
  />
)}
```

---

## 🔧 COMMON TASKS

### Task 1: Add a New Entity Type

1. **Update Config**:
```javascript
// configs/mynew.config.js
tables: {
  myEntity: table("my_entity"),
},
fields: {
  myEntity: {
    name: field("name"),
    status: field("status"),
  }
}
```

2. **Create Data Manager**:
```javascript
// In AppContext or page
const myEntityManager = createDataManager({
  entityName: config.tables.myEntity,
  idFieldName: config.fields.myEntity.id,
  selectFields: [
    config.fields.myEntity.name,
    config.fields.myEntity.status,
  ]
});
```

3. **Create Page**:
```javascript
// src/pages/MyEntityPage.jsx
// Use StaffEntriesPage.jsx as template
```

### Task 2: Change Color Scheme

```javascript
// configs/theme.config.js
const PRIMARY_COLOR = "#your-new-color";
```

Done! Entire app updates.

### Task 3: Add Dark Mode Toggle

```javascript
// src/components/DarkModeToggle.jsx
export function DarkModeToggle() {
  const [dark, setDark] = useState(false);
  
  const toggle = () => {
    setDark(!dark);
    document.documentElement.classList.toggle('dark');
  };
  
  return (
    <button onClick={toggle}>
      {dark ? '☀️' : '🌙'}
    </button>
  );
}
```

### Task 4: Add RBAC Protection

```javascript
// src/main.jsx
import { createWithRoleAccess } from '@rfhl/rbac';

const withRoleAccess = createWithRoleAccess(accessControl);

const ProtectedPage = withRoleAccess(MyPage, {
  excludeRole: 'Viewer',
  pageName: 'My Protected Page'
});

<Route path="/protected" element={<ProtectedPage />} />
```

---

## 📚 REFERENCE

### All Available Components

**Forms**: Button, IconButton, ButtonGroup, Input, Textarea, SearchInput, FormField, Form, FormSection, Select

**Layout**: Card, CardGrid, StatCard

**Feedback**: Spinner, Loading, LoadingOverlay, Skeleton, SkeletonCard, SkeletonTable, Progress, EmptyState, NoResults, ErrorState, Modal, ConfirmDialog, Toast, ToastProvider, useToast

### Component Props Patterns

All components follow consistent patterns:

- `variant`: Style variant (primary, secondary, success, danger, etc.)
- `size`: Size (sm, md, lg)
- `loading`: Loading state
- `disabled`: Disabled state
- `error`: Error state
- `className`: Additional CSS classes

---

## ✅ CHECKLIST FOR NEW PROJECT

- [ ] Copy baseline files
- [ ] Update `theme.config.js` with brand colors
- [ ] Update `mynew.config.js` with publisher prefix
- [ ] Update `package.json` name and version
- [ ] Create Dataverse solution with tables
- [ ] Update `appName` in config
- [ ] Test theme by changing primary color
- [ ] Test prefix by changing to your prefix
- [ ] Build and deploy to Dataverse
- [ ] Test in browser

---

## 🆘 TROUBLESHOOTING

### Issue: Components not styled correctly
**Solution**: Make sure you copied `src/index.css` and `tailwind.config.js`

### Issue: Dark mode not working
**Solution**: Check that `darkMode: 'class'` is in `tailwind.config.js`

### Issue: Toast not showing
**Solution**: Make sure `<ToastProvider>` wraps your app in `main.jsx`

### Issue: Config changes not reflecting
**Solution**: Restart dev server after config changes

---

## 🎓 BEST PRACTICES

1. **Always use config** - Never hardcode table/field names
2. **Always use components** - Don't create custom buttons/inputs
3. **Always use theme colors** - Don't use hardcoded hex colors
4. **Always add JSDoc** - Document your code
5. **Always test dark mode** - Toggle and check
6. **Always validate forms** - Use FormField error prop
7. **Always show loading** - Use Loading component
8. **Always handle errors** - Use toast.error()

---

## 📞 SUPPORT

- **Documentation**: `docs/` folder
- **Component Examples**: See existing pages
- **Config Examples**: `configs/template.config.js`
- **Setup Wizard**: Run `node configs/setup-wizard.js`

---

**Last Updated**: October 8, 2025  
**Version**: 2.0.0  
**Status**: Production Ready 🚀
