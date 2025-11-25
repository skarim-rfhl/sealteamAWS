# Component System - Complete Guide

**Purpose:** Comprehensive guide to using the modular component library  
**For:** AI systems, developers building UI  
**Last Updated:** 2025-10-11  
**Status:** ✅ Production-Ready Reference

---

## 🎯 Quick Start

**ALL 60+ components are exported from ONE place:**

```javascript
import {
  Button,
  FormField,
  DataTable,
  PageWrapper,
  SearchBar,
  EmptyState,
  // ... 54 more
} from '../components';
```

**Location:** `src/components/index.js` (the barrel export)

---

## Quick Navigation

- [Component Categories](#component-categories)
- [Core UI Components](#core-ui-components)
- [Form Components](#form-components)
- [Data Display Components](#data-display-components)
- [Layout Components](#layout-components)
- [Chart Components](#chart-components)
- [Best Practices](#best-practices)
- [Common Patterns](#common-patterns)

---

## Component Categories

**60+ components organized into 8 categories:**

### 1. Core UI (Buttons, Inputs, Cards)
- Button, Badge, Card, Container, Icon, LoadingScreen

### 2. Forms (Input, Validation, Selection)
- FormField, FormSection, FormGrid, SearchableDropdown, AutocompleteInput

### 3. Data Display (Tables, Lists, Empty States)
- DataTable, EmptyState, StatCard, KPICard

### 4. Layout (Page Structure, Navigation)
- PageWrapper, PageHeader, Sidebar, Layout

### 5. Feedback (Notifications, Loading, Errors)
- NotificationBar, LoadingScreen, ErrorBoundary

### 6. Charts (ECharts wrappers)
- BaseChart, BarChart, LineChart, PieChart, StaffPerformanceChart

### 7. HOCs (Higher-Order Components)
- withRoleAccess

### 8. Utilities (Helpers, Hooks)
- DynamicRelationshipField, RelationshipFilteredDropdown

---

## Core UI Components

### Button

**Purpose:** Styled, accessible button with variants and loading states

**Props:**
```typescript
{
  children: ReactNode,
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'purple',
  size?: 'sm' | 'md' | 'lg',
  disabled?: boolean,
  loading?: boolean,
  icon?: ReactNode,
  onClick?: () => void,
  type?: 'button' | 'submit' | 'reset'
}
```

**Usage:**
```javascript
import { Button } from '../components';

// Primary button
<Button variant="primary" onClick={handleClick}>
  Save
</Button>

// With loading state
<Button loading={isSubmitting}>
  {isSubmitting ? 'Saving...' : 'Save'}
</Button>

// With icon
<Button 
  variant="success" 
  icon={<CheckIcon />}
>
  Approve
</Button>

// Disabled
<Button disabled>
  Cannot Click
</Button>
```

**Variants:**
- `primary` - Blue, main actions
- `secondary` - Gray, secondary actions
- `danger` - Red, delete/destructive
- `success` - Green, approve/confirm
- `purple` - Purple, special features

---

### Badge

**Purpose:** Display status, categories, or tags

**Props:**
```typescript
{
  children: ReactNode,
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'secondary',
  size?: 'sm' | 'md' | 'lg'
}
```

**Usage:**
```javascript
import { Badge } from '../components';

// Status badges
<Badge variant="success">Completed</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="danger">Rejected</Badge>

// Size variants
<Badge size="sm">Small</Badge>
<Badge size="lg">Large</Badge>
```

**⚠️ CRITICAL: Badge Color Pattern**

```javascript
// ✅ CORRECT - Light background + dark text (WCAG compliant)
success:  background: #dcfce7, color: #166534
warning:  background: #fef3c7, color: #92400e
danger:   background: #fee2e2, color: #991b1b

// ❌ WRONG - Solid colors (too harsh, not accessible)
success:  background: #10b981, color: #fff  // NO!
```

---

### Card

**Purpose:** Container with elevation and padding

**Props:**
```typescript
{
  children: ReactNode,
  title?: string,
  subtitle?: string,
  actions?: ReactNode,
  padding?: 'none' | 'sm' | 'md' | 'lg',
  shadow?: boolean
}
```

**Usage:**
```javascript
import { Card } from '../components';

<Card 
  title="Staff Performance" 
  subtitle="Last 30 days"
  actions={<Button>View All</Button>}
>
  <div>Card content here</div>
</Card>
```

---

## Form Components

### FormField

**Purpose:** Labeled input with validation and error display

**Props:**
```typescript
{
  label: string,
  name: string,
  type?: 'text' | 'email' | 'password' | 'number' | 'date' | 'textarea',
  value: any,
  onChange: (value) => void,
  error?: string,
  required?: boolean,
  disabled?: boolean,
  placeholder?: string,
  helperText?: string
}
```

**Usage:**
```javascript
import { FormField } from '../components';

<FormField
  label="Customer Name"
  name="customerName"
  value={formData.customerName}
  onChange={(value) => setFormData({ ...formData, customerName: value })}
  error={errors.customerName}
  required
  placeholder="Enter customer name"
/>

// With helper text
<FormField
  label="Amount"
  type="number"
  value={formData.amount}
  onChange={(value) => setFormData({ ...formData, amount: value })}
  helperText="Enter amount in TTD"
/>
```

---

### SearchableDropdown

**Purpose:** Dropdown with search/filter capability

**Props:**
```typescript
{
  label: string,
  options: Array<{ value: any, label: string }>,
  value: any,
  onChange: (value) => void,
  placeholder?: string,
  searchPlaceholder?: string,
  required?: boolean,
  disabled?: boolean,
  error?: string
}
```

**Usage:**
```javascript
import { SearchableDropdown } from '../components';

<SearchableDropdown
  label="Function"
  options={functionChoices.map(choice => ({
    value: choice.value,
    label: choice.label
  }))}
  value={formData.function}
  onChange={(value) => setFormData({ ...formData, function: value })}
  placeholder="Select function"
  searchPlaceholder="Search functions..."
  required
/>
```

---

### FormSection & FormGrid

**Purpose:** Organize forms into sections with responsive grid

**Usage:**
```javascript
import { FormSection, FormGrid, FormField } from '../components';

<FormSection title="Basic Information">
  <FormGrid columns={2}>
    <FormField label="First Name" {...props} />
    <FormField label="Last Name" {...props} />
    <FormField label="Email" {...props} />
    <FormField label="Phone" {...props} />
  </FormGrid>
</FormSection>

<FormSection title="Address">
  <FormGrid columns={1}>
    <FormField label="Street" {...props} />
  </FormGrid>
  <FormGrid columns={3}>
    <FormField label="City" {...props} />
    <FormField label="State" {...props} />
    <FormField label="Zip" {...props} />
  </FormGrid>
</FormSection>
```

**FormGrid columns:**
- `1` - Single column (full width)
- `2` - Two columns (50/50 split)
- `3` - Three columns (33/33/33 split)
- Responsive: Collapses to 1 column on mobile

---

## Data Display Components

### DataTable

**Purpose:** Full-featured data table with pagination, sorting, actions

**Props:**
```typescript
{
  title?: string,
  description?: string,
  totalItems: number,
  columns: Array<{ label: string, width?: string }>,
  data: Array<any>,
  renderRow: (item, index) => ReactNode,
  emptyState?: ReactNode,
  actions?: ReactNode,
  pagination?: boolean,
  itemsPerPage?: number,
  currentPage?: number,
  onPageChange?: (page) => void
}
```

**Usage:**
```javascript
import { DataTable } from '../components';

<DataTable
  title="Staff Entries"
  description="All staff activity records"
  totalItems={filteredEntries.length}
  columns={[
    { label: 'Date', width: '15%' },
    { label: 'Staff Member', width: '25%' },
    { label: 'Function', width: '20%' },
    { label: 'Status', width: '15%' },
    { label: 'Actions', width: '25%' }
  ]}
  data={currentPageEntries}
  renderRow={(entry) => (
    <tr key={entry.id}>
      <td>{entry.date}</td>
      <td>{entry.staffName}</td>
      <td>{entry.function}</td>
      <td><Badge variant="success">{entry.status}</Badge></td>
      <td>
        <Button size="sm" onClick={() => handleEdit(entry)}>Edit</Button>
      </td>
    </tr>
  )}
  emptyState={
    <EmptyState
      title="No entries found"
      description="Create your first entry to get started"
    />
  }
  actions={
    <Button variant="primary" onClick={() => navigate('/add-entry')}>
      Add Entry
    </Button>
  }
/>
```

---

### EmptyState

**Purpose:** Display when no data available

**Props:**
```typescript
{
  icon?: ReactNode,
  title: string,
  description?: string,
  action?: ReactNode
}
```

**Usage:**
```javascript
import { EmptyState, Button } from '../components';

<EmptyState
  icon={
    <svg className="w-12 h-12">...</svg>
  }
  title="No entries found"
  description="Try adjusting your search or filters"
  action={
    <Button onClick={() => navigate('/add-entry')}>
      Create First Entry
    </Button>
  }
/>
```

---

### StatCard & KPICard

**Purpose:** Display key metrics with optional click handler

**StatCard Props:**
```typescript
{
  icon: ReactNode,
  iconBgColor: string,
  iconColor: string,
  value: string | number,
  valueColor?: string,
  label: string,
  description?: string,
  footer?: string,
  active?: boolean,
  activeBorderColor?: string,
  onClick?: () => void,
  title?: string  // For hover tooltip
}
```

**Usage:**
```javascript
import { StatCard } from '../components';

<StatCard
  icon={<CheckIcon />}
  iconBgColor="#dcfce7"
  iconColor="#166534"
  value="234"
  valueColor="#166534"
  label="Completed"
  description="✓ On Target"
  footer="Last 30 days"
  active={activeMetric === 'completed'}
  activeBorderColor="#10b981"
  onClick={() => setActiveMetric('completed')}
  title="Total completed entries this period"
/>
```

---

## Layout Components

### PageWrapper

**Purpose:** Standard page container with header, padding, max-width

**Props:**
```typescript
{
  children: ReactNode,
  title?: string,
  description?: string,
  actions?: ReactNode,
  breadcrumbs?: Array<{ label: string, href?: string }>,
  maxWidth?: boolean,
  contentPadding?: boolean
}
```

**Usage:**
```javascript
import { PageWrapper, Button } from '../components';

<PageWrapper
  title="Staff Entries"
  description="Manage all staff activity records"
  breadcrumbs={[
    { label: 'Home', href: '/' },
    { label: 'Entries' }
  ]}
  actions={
    <Button onClick={() => navigate('/add-entry')}>
      Add Entry
    </Button>
  }
>
  {/* Page content here */}
</PageWrapper>
```

---

### PageHeader

**Purpose:** Page title with optional actions and breadcrumbs

**Props:**
```typescript
{
  title: string,
  subtitle?: string,
  actions?: ReactNode,
  breadcrumbs?: Array<{ label: string, href?: string }>
}
```

**Usage:**
```javascript
import { PageHeader, Button } from '../components';

<PageHeader
  title="Staff Management"
  subtitle="View and manage staff members"
  breadcrumbs={[
    { label: 'Home', href: '/' },
    { label: 'Staff' }
  ]}
  actions={
    <>
      <Button variant="secondary" onClick={handleExport}>
        Export
      </Button>
      <Button variant="primary" onClick={() => navigate('/add-staff')}>
        Add Staff
      </Button>
    </>
  }
/>
```

---

## Chart Components

### BaseChart

**Purpose:** Wrapper for ECharts with theming and responsive sizing

**Props:**
```typescript
{
  option: EChartsOption,
  height?: string,
  loading?: boolean,
  onChartClick?: (params) => void
}
```

**Usage:**
```javascript
import { BaseChart } from '../components';

const chartOption = {
  title: { text: 'Staff Performance' },
  xAxis: { type: 'category', data: ['Jan', 'Feb', 'Mar'] },
  yAxis: { type: 'value' },
  series: [{
    data: [120, 200, 150],
    type: 'bar'
  }]
};

<BaseChart
  option={chartOption}
  height="400px"
  loading={isLoadingData}
  onChartClick={(params) => console.log('Clicked:', params)}
/>
```

---

### Specialized Charts

**Pre-configured chart components:**

```javascript
// Bar Chart
import { BarChart } from '../components';
<BarChart data={data} xField="name" yField="value" />

// Line Chart
import { LineChart } from '../components';
<LineChart data={data} xField="date" yField="amount" />

// Pie Chart
import { PieChart } from '../components';
<PieChart data={data} nameField="category" valueField="count" />

// Staff Performance Chart (custom)
import { StaffPerformanceChart } from '../components';
<StaffPerformanceChart
  data={staffWithMetrics}
  targetMinutes={27}
  onStaffClick={handleStaffClick}
/>
```

---

## Best Practices

### 1. Always Import from Index

```javascript
// ❌ BAD - Direct import
import Button from '../components/Button/Button.jsx';

// ✅ GOOD - From index
import { Button } from '../components';
```

**Why:** Cleaner imports, easier refactoring, AI-discoverable

---

### 2. Use Semantic HTML

```javascript
// ❌ BAD - Div soup
<div onClick={handleClick}>Submit</div>

// ✅ GOOD - Semantic element
<Button onClick={handleClick}>Submit</Button>
```

---

### 3. Provide Accessible Labels

```javascript
// ❌ BAD - No label
<input type="text" />

// ✅ GOOD - With label
<FormField label="Email" type="email" />
```

---

### 4. Handle Empty States

```javascript
// ❌ BAD - Nothing shown when empty
{data.length > 0 && <DataTable data={data} />}

// ✅ GOOD - Empty state
<DataTable
  data={data}
  emptyState={
    <EmptyState
      title="No data found"
      action={<Button>Create First</Button>}
    />
  }
/>
```

---

### 5. Use Config for Colors

```javascript
// ❌ BAD - Hardcoded color
<Badge style={{ backgroundColor: '#10b981' }}>Active</Badge>

// ✅ GOOD - From config or variant
<Badge variant="success">Active</Badge>

// ✅ ALSO GOOD - From theme config
import config from '../configs';
<div style={{ color: config.colors.success }}>Success</div>
```

---

## Common Patterns

### Pattern 1: Form with Validation

```javascript
import { FormSection, FormGrid, FormField, Button } from '../components';
import { useNotification } from '../context/notifications';

function MyForm() {
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const { addNotification } = useNotification();
  
  const validate = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    try {
      await saveData(formData);
      addNotification('Saved successfully!', 'success');
    } catch (error) {
      addNotification('Save failed', 'error');
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <FormSection title="User Information">
        <FormGrid columns={2}>
          <FormField
            label="Name"
            value={formData.name}
            onChange={(value) => setFormData({ ...formData, name: value })}
            error={errors.name}
            required
          />
          <FormField
            label="Email"
            type="email"
            value={formData.email}
            onChange={(value) => setFormData({ ...formData, email: value })}
            error={errors.email}
            required
          />
        </FormGrid>
      </FormSection>
      
      <Button type="submit" variant="primary">
        Save
      </Button>
    </form>
  );
}
```

---

### Pattern 2: Data Table with Actions

```javascript
import { DataTable, Button, Badge, EmptyState } from '../components';

function EntriesList() {
  const { staffEntries } = useData();
  
  return (
    <DataTable
      title="Staff Entries"
      totalItems={staffEntries.length}
      columns={[
        { label: 'Date', width: '20%' },
        { label: 'Staff', width: '30%' },
        { label: 'Status', width: '20%' },
        { label: 'Actions', width: '30%' }
      ]}
      data={staffEntries}
      renderRow={(entry) => (
        <tr key={entry.id}>
          <td>{entry.date}</td>
          <td>{entry.staffName}</td>
          <td>
            <Badge variant={entry.status === 'Completed' ? 'success' : 'warning'}>
              {entry.status}
            </Badge>
          </td>
          <td>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => handleView(entry)}>
                View
              </Button>
              <Button size="sm" variant="secondary" onClick={() => handleEdit(entry)}>
                Edit
              </Button>
              <Button size="sm" variant="danger" onClick={() => handleDelete(entry)}>
                Delete
              </Button>
            </div>
          </td>
        </tr>
      )}
      emptyState={
        <EmptyState title="No entries" description="Create your first entry" />
      }
    />
  );
}
```

---

### Pattern 3: Dashboard with KPI Cards

```javascript
import { PageWrapper, StatCard } from '../components';
import { useData } from '../context/data';

function Dashboard() {
  const { staffEntries } = useData();
  
  const metrics = useMemo(() => ({
    total: staffEntries.length,
    completed: staffEntries.filter(e => e.status === 'Completed').length,
    pending: staffEntries.filter(e => e.status === 'Pending').length
  }), [staffEntries]);
  
  return (
    <PageWrapper title="Dashboard">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          icon={<TotalIcon />}
          iconBgColor="#dbeafe"
          iconColor="#1e40af"
          value={metrics.total}
          label="Total Entries"
        />
        <StatCard
          icon={<CheckIcon />}
          iconBgColor="#dcfce7"
          iconColor="#166534"
          value={metrics.completed}
          label="Completed"
          description="✓ On Target"
        />
        <StatCard
          icon={<ClockIcon />}
          iconBgColor="#fef3c7"
          iconColor="#92400e"
          value={metrics.pending}
          label="Pending"
        />
      </div>
    </PageWrapper>
  );
}
```

---

## Quick Reference

### Component Import Cheatsheet

```javascript
// Single import for everything
import {
  // UI
  Button, Badge, Card, Container,
  
  // Forms
  FormField, FormSection, FormGrid,
  SearchableDropdown, AutocompleteInput,
  
  // Data Display
  DataTable, EmptyState, StatCard, KPICard,
  
  // Layout
  PageWrapper, PageHeader, Sidebar, Layout,
  
  // Feedback
  NotificationBar, LoadingScreen,
  
  // Charts
  BaseChart, BarChart, LineChart, PieChart,
  
  // HOCs
  withRoleAccess
} from '../components';
```

---

## Summary: Golden Rules

1. ✅ **Import from index** - Never direct imports
2. ✅ **Use semantic HTML** - Button not div with onClick
3. ✅ **Handle empty states** - Always show something
4. ✅ **Provide labels** - Accessibility matters
5. ✅ **Use variants** - Not inline styles
6. ✅ **Config for colors** - Never hardcode
7. ✅ **Validate forms** - Show clear errors
8. ✅ **Responsive design** - FormGrid handles it

---

**Last Updated:** 2025-10-11  
**Maintained By:** Project Team  
**Related Docs:**
- `docs/UI-UX-DESIGN-SYSTEM.md` - Design system & standards
- `docs/reference/THEME-SYSTEM-GUIDE.md` - Theme & styling
- `docs/guides/technical/modular-components.md` - Component patterns

