# 🏗️ PROJECT REBUILD PLAN - Ground-Up Modular Architecture

**Date**: October 8, 2025  
**Status**: 🔴 Critical - Needs Major Refactoring  
**Current State**: 30% Complete - Missing Core Features

---

## 🚨 CURRENT STATE AUDIT

### ✅ What We Have (Good)
1. **@rfhl Packages** - 100% modular, well-documented
2. **Config System** - One-line prefix change works perfectly
3. **Basic Structure** - 4 pages, routing, context
4. **Dataverse Integration** - Basic CRUD working

### 🔴 What's Missing (Critical)
1. **No Design System** - Inconsistent styling, no theme system
2. **Incomplete Pages** - Basic shells, missing features
3. **No Component Library** - Duplicated code everywhere
4. **Poor Data Flow** - Context is bloated, no proper state management
5. **No Error Handling** - App crashes on errors
6. **No Loading States** - Bad UX during data fetches
7. **No Form Validation** - Can submit invalid data
8. **No Notifications** - No feedback on actions
9. **No Search/Filter** - Can't find data easily
10. **No Pagination** - Will break with large datasets
11. **No Export** - Can't export data
12. **No Bulk Actions** - One at a time only
13. **No Responsive Design** - Mobile experience broken
14. **No Accessibility** - Not WCAG compliant

---

## 🎯 VISION: Enterprise-Grade Modular Application

### Core Principles
1. **Config-Driven Everything** - No hardcoded values
2. **Component-Based** - Reusable, composable, testable
3. **Theme System** - CSS variables, dark mode, brand colors
4. **Data Layer** - Centralized, cached, optimized
5. **User Experience** - Fast, intuitive, accessible
6. **Developer Experience** - Easy to understand, extend, maintain

---

## 📊 ARCHITECTURE LAYERS

### Layer 1: Foundation (Theme & Design System)
```
@rfhl/theme
├── CSS Variables (colors, spacing, typography)
├── Tailwind Config (extended with brand colors)
├── Component Tokens (button sizes, card styles)
└── Dark Mode System
```

### Layer 2: Core Components (@rfhl/ui)
```
@rfhl/ui
├── Layout
│   ├── Page, Section, Container
│   ├── Grid, Flex, Stack
│   └── Sidebar, Header, Footer
├── Forms
│   ├── Input, Select, Textarea, Checkbox
│   ├── FormField (with label, error, help text)
│   ├── Form (with validation)
│   └── SearchInput, DatePicker, TimePicker
├── Data Display
│   ├── Table (with sorting, pagination, selection)
│   ├── Card, List, Badge, Tag
│   ├── Stats, KPI, Metric
│   └── Chart (wrapper for ECharts)
├── Feedback
│   ├── Alert, Toast, Notification
│   ├── Modal, Dialog, Drawer
│   ├── Loading, Spinner, Skeleton
│   └── EmptyState, ErrorBoundary
├── Navigation
│   ├── Tabs, Breadcrumbs
│   ├── Menu, Dropdown
│   └── Pagination
└── Actions
    ├── Button, IconButton
    ├── ButtonGroup
    └── ActionMenu
```

### Layer 3: Data Layer (@rfhl/data - Enhanced)
```
@rfhl/data
├── DataManager (existing - CRUD)
├── QueryManager (NEW)
│   ├── useQuery (fetch with cache)
│   ├── useMutation (create/update/delete)
│   ├── useInfiniteQuery (pagination)
│   └── queryCache (centralized cache)
├── ChoiceFieldService (existing)
└── DataTransformers (NEW)
    ├── normalizers (existing)
    ├── validators
    └── formatters
```

### Layer 4: Feature Modules
```
src/features/
├── entries/
│   ├── components/
│   │   ├── EntryForm.jsx
│   │   ├── EntryTable.jsx
│   │   ├── EntryFilters.jsx
│   │   └── EntryDetails.jsx
│   ├── hooks/
│   │   ├── useEntries.js
│   │   ├── useEntryForm.js
│   │   └── useEntryFilters.js
│   ├── pages/
│   │   ├── EntriesListPage.jsx
│   │   ├── EntryCreatePage.jsx
│   │   └── EntryEditPage.jsx
│   └── utils/
│       ├── entryValidation.js
│       └── entryFormatters.js
├── staff/
│   └── (same structure)
├── analytics/
│   └── (same structure)
└── settings/
    └── (same structure)
```

### Layer 5: Application Shell
```
src/
├── App.jsx (routing, layout, providers)
├── main.jsx (entry point)
├── providers/
│   ├── ThemeProvider.jsx
│   ├── DataProvider.jsx
│   ├── AuthProvider.jsx
│   └── NotificationProvider.jsx
├── layouts/
│   ├── AppLayout.jsx
│   ├── AuthLayout.jsx
│   └── EmptyLayout.jsx
└── routes/
    └── index.jsx (route definitions)
```

---

## 🎨 PHASE 1: DESIGN SYSTEM (Week 1)

### 1.1 Theme Foundation
**Goal**: Establish CSS variable system with brand colors

**Tasks**:
- [ ] Create `@rfhl/theme` package
- [ ] Define CSS variables for:
  - Colors (primary, secondary, success, warning, error, neutral)
  - Typography (font families, sizes, weights, line heights)
  - Spacing (margins, paddings, gaps)
  - Shadows, borders, radii
  - Transitions, animations
- [ ] Implement dark mode toggle
- [ ] Update Tailwind config to use CSS variables
- [ ] Create theme documentation

**Files to Create**:
```
packages/@rfhl/theme/
├── src/
│   ├── index.js
│   ├── variables.css
│   ├── dark-mode.css
│   └── tailwind-preset.js
├── package.json
└── README.md
```

**CSS Variables Structure**:
```css
:root {
  /* Brand Colors */
  --color-primary: #1e99c6;
  --color-primary-hover: #1a87b3;
  --color-primary-light: rgba(30,153,198,0.1);
  
  /* Tier Colors */
  --color-tier-1: #1e99c6;
  --color-tier-2: #C93593;
  --color-tier-3: #95348D;
  --color-tier-4: #F78c2b;
  
  /* Status Colors */
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --color-error: #EF4444;
  --color-info: #3B82F6;
  
  /* Neutral Colors */
  --color-gray-50: #F9FAFB;
  --color-gray-100: #F3F4F6;
  /* ... up to 900 */
  
  /* Typography */
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'Fira Code', monospace;
  
  /* Spacing Scale */
  --spacing-1: 0.25rem;
  --spacing-2: 0.5rem;
  /* ... */
  
  /* Shadows */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  /* ... */
}
```

### 1.2 Component Tokens
**Goal**: Define reusable design tokens for components

**Tasks**:
- [ ] Button variants (primary, secondary, ghost, danger)
- [ ] Input states (default, focus, error, disabled)
- [ ] Card styles (default, hover, selected)
- [ ] Table styles (header, row, hover, selected)
- [ ] Modal/Dialog styles
- [ ] Toast/Notification styles

---

## 🧩 PHASE 2: COMPONENT LIBRARY (Week 2-3)

### 2.1 Core Components (Priority 1)
**Goal**: Build essential, reusable components

**Components to Build**:
1. **Button** - All variants, sizes, states
2. **Input** - Text, number, email, with validation
3. **Select** - Dropdown with search
4. **FormField** - Wrapper with label, error, help
5. **Card** - Container for content
6. **Table** - With sorting, selection, pagination
7. **Modal** - For dialogs and forms
8. **Toast** - For notifications
9. **Loading** - Spinner, skeleton, progress
10. **EmptyState** - For no data scenarios

**Component Structure** (Example: Button):
```jsx
/**
 * Button Component
 * 
 * @component
 * @example
 * <Button variant="primary" size="md" onClick={handleClick}>
 *   Click Me
 * </Button>
 */
export function Button({
  children,
  variant = 'primary', // primary | secondary | ghost | danger
  size = 'md',         // sm | md | lg
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  onClick,
  ...props
}) {
  const classes = cn(
    'btn',
    `btn-${variant}`,
    `btn-${size}`,
    {
      'btn-loading': loading,
      'btn-disabled': disabled,
      'btn-full-width': fullWidth,
    }
  );
  
  return (
    <button
      className={classes}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {leftIcon && <span className="btn-icon-left">{leftIcon}</span>}
      {loading ? <Spinner size="sm" /> : children}
      {rightIcon && <span className="btn-icon-right">{rightIcon}</span>}
    </button>
  );
}
```

### 2.2 Form Components (Priority 2)
**Goal**: Complete form system with validation

**Components**:
1. **Form** - Form wrapper with validation
2. **FormField** - Field with label, error, help
3. **Input** - All input types
4. **Select** - Dropdown with search
5. **Checkbox** - Single and group
6. **Radio** - Radio group
7. **DatePicker** - Date selection
8. **TimePicker** - Time selection (use existing SmartTimeInput)
9. **FileUpload** - File selection
10. **SearchInput** - Search with debounce

**Form Validation**:
```jsx
import { useForm } from '@rfhl/forms'; // NEW package

function EntryForm() {
  const { register, handleSubmit, errors } = useForm({
    schema: entrySchema, // Zod or Yup schema
    defaultValues: {}
  });
  
  const onSubmit = async (data) => {
    await createEntry(data);
  };
  
  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      <FormField
        label="Name"
        error={errors.name}
        required
      >
        <Input
          {...register('name')}
          placeholder="Enter name"
        />
      </FormField>
      
      <Button type="submit">Submit</Button>
    </Form>
  );
}
```

### 2.3 Data Display Components (Priority 3)
**Goal**: Rich data display components

**Components**:
1. **Table** - Advanced table with features
2. **DataGrid** - Excel-like grid
3. **List** - Simple list view
4. **Stats** - KPI display
5. **Chart** - Chart wrapper
6. **Badge** - Status indicators
7. **Tag** - Labels and categories
8. **Avatar** - User avatars
9. **Timeline** - Activity timeline
10. **Tree** - Hierarchical data

**Advanced Table Example**:
```jsx
<Table
  data={entries}
  columns={[
    { key: 'name', label: 'Name', sortable: true },
    { key: 'date', label: 'Date', sortable: true, render: formatDate },
    { key: 'amount', label: 'Amount', sortable: true, render: formatCurrency },
    { key: 'actions', label: 'Actions', render: (row) => <ActionMenu row={row} /> }
  ]}
  selectable
  onSelectionChange={handleSelection}
  pagination={{
    page: 1,
    pageSize: 20,
    total: 100
  }}
  onPageChange={handlePageChange}
  loading={isLoading}
  emptyState={<EmptyState message="No entries found" />}
/>
```

---

## 📡 PHASE 3: DATA LAYER ENHANCEMENT (Week 4)

### 3.1 Query Manager
**Goal**: React Query-like data fetching

**New Package**: `@rfhl/query`

**Features**:
- Automatic caching
- Background refetching
- Optimistic updates
- Loading/error states
- Pagination support

**Usage**:
```jsx
import { useQuery, useMutation } from '@rfhl/query';

function EntriesPage() {
  // Fetch data
  const { data: entries, isLoading, error, refetch } = useQuery({
    queryKey: ['entries'],
    queryFn: () => dataManager.retrieveMultiple(),
    staleTime: 5 * 60 * 1000
  });
  
  // Mutation
  const createEntry = useMutation({
    mutationFn: (data) => dataManager.create(data),
    onSuccess: () => {
      refetch(); // Refetch entries
      toast.success('Entry created!');
    },
    onError: (error) => {
      toast.error(`Failed: ${error.message}`);
    }
  });
  
  if (isLoading) return <Loading />;
  if (error) return <ErrorState error={error} />;
  
  return <EntryTable data={entries} />;
}
```

### 3.2 Form State Management
**Goal**: Robust form handling

**New Package**: `@rfhl/forms`

**Features**:
- Schema validation (Zod/Yup)
- Field-level validation
- Dirty state tracking
- Submit handling
- Error management

---

## 🎭 PHASE 4: FEATURE MODULES (Week 5-6)

### 4.1 Entries Module (Complete)
**Goal**: Full-featured entry management

**Features**:
- [ ] List view with filters
- [ ] Create form with validation
- [ ] Edit form
- [ ] Delete confirmation
- [ ] Bulk actions (delete, export)
- [ ] Search and filter
- [ ] Sort by any column
- [ ] Pagination
- [ ] Export to Excel/CSV
- [ ] Print view
- [ ] Audit trail view

### 4.2 Staff Module (Complete)
**Goal**: Staff management

**Features**:
- [ ] Staff list
- [ ] Add/Edit staff
- [ ] Role assignment
- [ ] Department management
- [ ] Active/Inactive status
- [ ] Search and filter

### 4.3 Analytics Module (Complete)
**Goal**: Rich analytics and reporting

**Features**:
- [ ] Dashboard with KPIs
- [ ] Interactive charts
- [ ] Date range filters
- [ ] Export reports
- [ ] Drill-down views
- [ ] Comparison views

### 4.4 Settings Module (New)
**Goal**: App configuration

**Features**:
- [ ] User preferences
- [ ] Theme settings
- [ ] Notification settings
- [ ] Data refresh settings
- [ ] Export preferences

---

## 🚀 PHASE 5: POLISH & OPTIMIZATION (Week 7)

### 5.1 Performance
- [ ] Code splitting
- [ ] Lazy loading
- [ ] Image optimization
- [ ] Bundle size optimization
- [ ] Caching strategy

### 5.2 Accessibility
- [ ] Keyboard navigation
- [ ] Screen reader support
- [ ] ARIA labels
- [ ] Focus management
- [ ] Color contrast

### 5.3 Mobile Responsive
- [ ] Mobile-first design
- [ ] Touch interactions
- [ ] Responsive tables
- [ ] Mobile navigation

### 5.4 Error Handling
- [ ] Error boundaries
- [ ] Retry logic
- [ ] Offline support
- [ ] Error reporting

---

## 📋 IMMEDIATE NEXT STEPS (This Week)

### Priority 1: Theme System (Days 1-2)
1. Create `@rfhl/theme` package
2. Define CSS variables
3. Update Tailwind config
4. Implement dark mode
5. Document theme system

### Priority 2: Core Components (Days 3-5)
1. Button component
2. Input component
3. FormField component
4. Card component
5. Table component (basic)
6. Modal component
7. Toast/Notification system
8. Loading states

### Priority 3: Refactor One Page (Days 6-7)
1. Choose Entries page
2. Refactor using new components
3. Add proper error handling
4. Add loading states
5. Add form validation
6. Test thoroughly

---

## 🎯 SUCCESS METRICS

### Code Quality
- [ ] All components have JSDoc
- [ ] All components have examples
- [ ] No hardcoded values
- [ ] No duplicated code
- [ ] Consistent naming

### User Experience
- [ ] < 2s page load
- [ ] Smooth interactions
- [ ] Clear feedback on actions
- [ ] Intuitive navigation
- [ ] Mobile-friendly

### Developer Experience
- [ ] Easy to add new features
- [ ] Clear documentation
- [ ] Reusable components
- [ ] Type-safe (JSDoc)
- [ ] Well-organized code

---

## 📚 RESEARCH COMPLETED

### Design Systems
- Tailwind CSS + CSS Variables
- Component-driven development
- Design tokens approach

### Data Management
- Repository pattern
- Query/Mutation pattern
- Optimistic updates
- Cache invalidation

### React Patterns
- Feature-based structure
- Custom hooks
- Compound components
- Render props

---

## ⚠️ CONSTRAINTS & LIMITATIONS

### Technical
- Must work in Dataverse (no Node.js backend)
- Single HTML file deployment
- Client-side only
- Limited to Dataverse API

### Business
- Must maintain existing data
- Must support existing workflows
- Must be backwards compatible
- Must work with sk_ prefix

---

## 🤝 DECISION POINTS

### 1. State Management
**Options**: Context API vs Zustand vs Redux
**Recommendation**: Start with Context, add Zustand if needed
**Reason**: Simple, built-in, sufficient for our needs

### 2. Form Library
**Options**: React Hook Form vs Formik vs Custom
**Recommendation**: Build custom `@rfhl/forms` inspired by React Hook Form
**Reason**: Full control, matches our patterns, lightweight

### 3. Component Library
**Options**: Build vs Use (MUI, Ant Design, Chakra)
**Recommendation**: Build our own
**Reason**: Full control, matches brand, lightweight, learning

### 4. Query Library
**Options**: React Query vs SWR vs Custom
**Recommendation**: Build custom `@rfhl/query` inspired by React Query
**Reason**: Matches our patterns, integrates with @rfhl/data

---

## 📅 TIMELINE

**Week 1**: Theme System + Core Components  
**Week 2-3**: Component Library  
**Week 4**: Data Layer Enhancement  
**Week 5-6**: Feature Modules  
**Week 7**: Polish & Optimization  

**Total**: 7 weeks to production-ready

---

**Next Action**: Start Phase 1.1 - Create @rfhl/theme package

**Questions to Answer**:
1. Which page should we refactor first as a proof of concept?
2. Should we build all components before refactoring pages, or do one page at a time?
3. Do we need a component playground/Storybook for development?

---

**Last Updated**: October 8, 2025  
**Status**: Ready to Begin Phase 1
