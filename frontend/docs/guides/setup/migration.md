# Migration Guide - Modular Components

> **Purpose:** Step-by-step guide for migrating existing pages to use new modular components  
> **Date:** January 10, 2025  
> **Audience:** Developers refactoring existing pages

---

## 📋 **Table of Contents**

1. [Before You Start](#before-you-start)
2. [Migration Patterns](#migration-patterns)
3. [Component Mapping](#component-mapping)
4. [Step-by-Step Examples](#step-by-step-examples)
5. [Common Pitfalls](#common-pitfalls)
6. [Testing Checklist](#testing-checklist)

---

## 🚀 **Before You Start** {#before-you-start}

### **Prerequisites**

- [ ] Review [MODULAR-COMPONENT-LIBRARY-COMPLETE.md](./MODULAR-COMPONENT-LIBRARY-COMPLETE.md)
- [ ] Understand existing page functionality
- [ ] Back up current code (commit to git)
- [ ] Test existing functionality before changes

### **Migration Order (Recommended)**

1. **Easiest First:** Modal implementations (FieldRelationships)
2. **Medium Difficulty:** Form pages (AddEntry, EditEntry)
3. **Complex:** List/table pages (Entries, Dashboard)

---

## 🔄 **Migration Patterns** {#migration-patterns}

### **Pattern 1: Replace Inline Forms**

**Before:**
```jsx
<div className="form-field">
  <label className="label">Name</label>
  <input 
    type="text" 
    value={name} 
    onChange={(e) => setName(e.target.value)}
    className="input"
  />
  {errors.name && <span className="error">{errors.name}</span>}
</div>
```

**After:**
```jsx
import { FormField } from '@/components';

<FormField
  label="Name"
  value={name}
  onChange={setName}
  error={errors.name}
/>
```

### **Pattern 2: Replace Custom Modals**

**Before:**
```jsx
{showModal && (
  <div className="modal-overlay" onClick={handleClose}>
    <div className="modal-content">
      <h2>{title}</h2>
      <div className="modal-body">{children}</div>
      <button onClick={handleClose}>Close</button>
    </div>
  </div>
)}
```

**After:**
```jsx
import { DetailModal } from '@/components';

<DetailModal
  isOpen={showModal}
  onClose={handleClose}
  title={title}
>
  {children}
</DetailModal>
```

### **Pattern 3: Replace Table Markup**

**Before:**
```jsx
<table className="data-table">
  <thead>
    <tr>
      <th onClick={() => handleSort('name')}>Name</th>
      <th onClick={() => handleSort('email')}>Email</th>
    </tr>
  </thead>
  <tbody>
    {data.map(item => (
      <tr key={item.id}>
        <td>{item.name}</td>
        <td>{item.email}</td>
      </tr>
    ))}
  </tbody>
</table>
```

**After:**
```jsx
import { Table } from '@/components';

<Table
  columns={[
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true }
  ]}
  data={data}
  onSort={handleSort}
/>
```

---

## 🗺️ **Component Mapping** {#component-mapping}

### **Forms → New Components**

| Old Pattern | New Component | Import |
|-------------|---------------|--------|
| Custom form fields | `FormField` | `@/components` |
| Field groups | `FormSection` | `@/components` |
| Form grid layouts | `FormGrid` | `@/components` |
| Time inputs | `TimeInput` | `@/components` |
| Date inputs | `DateInput` | `@/components` |
| Currency inputs | `CurrencyInput` | `@/components` |

### **Display → New Components**

| Old Pattern | New Component | Import |
|-------------|---------------|--------|
| Content containers | `Card` | `@/components` |
| Status indicators | `Badge` | `@/components` |
| Data tables | `Table` | `@/components` |
| Hover tooltips | `Tooltip` | `@/components` |

### **Modals → New Components**

| Old Pattern | New Component | Import |
|-------------|---------------|--------|
| Custom modals | `Modal` | `@/components` |
| Confirmation dialogs | `ConfirmModal` | `@/components` |
| Form modals | `FormModal` | `@/components` |
| Detail views | `DetailModal` | `@/components` |

---

## 📖 **Step-by-Step Examples** {#step-by-step-examples}

### **Example 1: Migrate FieldRelationships Modal**

#### **Step 1: Identify Current Implementation**

```jsx
// Current implementation in FieldRelationships.jsx (lines 1200-1350)
{selectedAuditEntry && showAuditModal && (
  <div className="fixed inset-0 z-[1000] flex items-center justify-center backdrop-blur-sm">
    <div className="bg-white dark:bg-gray-800 rounded-lg...">
      {/* Modal content */}
    </div>
  </div>
)}
```

#### **Step 2: Replace with DetailModal**

```jsx
import { DetailModal } from '@/components';

<DetailModal
  isOpen={showAuditModal}
  onClose={closeAuditModal}
  title="Relationship Change Details"
  size="lg"
>
  {selectedAuditEntry && (
    <div className="space-y-4">
      {/* Audit details content */}
    </div>
  )}
</DetailModal>
```

#### **Step 3: Remove Old CSS**

- Remove custom modal styles from component
- Remove z-index management code
- Remove backdrop blur custom implementation

#### **Step 4: Test**

- [ ] Modal opens/closes correctly
- [ ] Content displays properly
- [ ] Escape key closes modal
- [ ] Click outside closes modal
- [ ] Styling matches design

### **Example 2: Migrate AddEntry Form**

#### **Step 1: Import Components and Hooks**

```jsx
import {
  FormSection,
  FormGrid,
  FormField,
  TimeInput,
  DateInput,
  Button
} from '@/components';
import { useFormState } from '@/hooks';
import { createValidator } from '@/utils/validationUtils';
```

#### **Step 2: Set Up Form State**

```jsx
const validator = createValidator({
  customerName: { required: true, minLength: 2 },
  email: { required: true, email: true },
  amount: { required: true, min: 0 }
});

const {
  values,
  errors,
  handleChange,
  handleSubmit,
  isSubmitting
} = useFormState({
  initialValues: {
    customerName: '',
    email: '',
    amount: ''
  },
  onSubmit: handleFormSubmit,
  validate: validator
});
```

#### **Step 3: Replace Form Fields**

```jsx
// Before
<div className="form-field">
  <label>Customer Name *</label>
  <input
    type="text"
    value={customerName}
    onChange={(e) => setCustomerName(e.target.value)}
  />
  {errors.customerName && <span>{errors.customerName}</span>}
</div>

// After
<FormField
  label="Customer Name"
  value={values.customerName}
  onChange={handleChange}
  error={errors.customerName}
  required
/>
```

#### **Step 4: Organize with FormSection and FormGrid**

```jsx
<FormSection title="Customer Information" variant="card">
  <FormGrid columns={2}>
    <FormField
      label="Customer Name"
      value={values.customerName}
      onChange={handleChange}
      error={errors.customerName}
      required
    />
    <FormField
      label="Email"
      type="email"
      value={values.email}
      onChange={handleChange}
      error={errors.email}
      required
    />
  </FormGrid>
</FormSection>

<FormSection title="Transaction Details" variant="card">
  <FormGrid columns={3}>
    <DateInput
      label="Entry Date"
      value={values.entryDate}
      onChange={(date) => handleChange('entryDate', date)}
      error={errors.entryDate}
      required
    />
    <TimeInput
      label="Start Time"
      value={values.startTime}
      onChange={(time) => handleChange('startTime', time)}
      format="12h"
    />
    <CurrencyInput
      label="Amount"
      value={values.amount}
      onChange={(amount) => handleChange('amount', amount)}
      currency="USD"
      error={errors.amount}
      required
    />
  </FormGrid>
</FormSection>
```

---

## ⚠️ **Common Pitfalls** {#common-pitfalls}

### **1. State Management**

❌ **Wrong:**
```jsx
<FormField
  value={name}
  onChange={(e) => setName(e.target.value)}  // Extra wrapper
/>
```

✅ **Correct:**
```jsx
<FormField
  value={name}
  onChange={setName}  // Direct setter
/>
```

### **2. Error Handling**

❌ **Wrong:**
```jsx
<FormField
  error={errors.name ? "Error!" : null}  // Generic message
/>
```

✅ **Correct:**
```jsx
<FormField
  error={errors.name}  // Specific error message
/>
```

### **3. Event Handlers**

❌ **Wrong:**
```jsx
<FormField
  onChange={(value) => {
    setName(value);
    // Additional logic here breaks reusability
    validateName(value);
  }}
/>
```

✅ **Correct:**
```jsx
// Use useFormState hook or separate validation
<FormField
  value={values.name}
  onChange={handleChange}  // Handles validation automatically
  error={errors.name}
/>
```

---

## ✅ **Testing Checklist** {#testing-checklist}

### **Before Migration**

- [ ] Document current functionality
- [ ] Take screenshots of current UI
- [ ] List all interactive features
- [ ] Note any custom behaviors

### **After Migration**

#### **Functionality**
- [ ] All form submissions work
- [ ] Validation triggers correctly
- [ ] Error messages display properly
- [ ] Modal open/close works
- [ ] Table sorting works
- [ ] Filters apply correctly

#### **Accessibility**
- [ ] Keyboard navigation works
- [ ] Focus management is correct
- [ ] Screen reader labels are present
- [ ] ARIA attributes are correct

#### **Responsive**
- [ ] Mobile layout works
- [ ] Tablet layout works
- [ ] Desktop layout works
- [ ] Touch interactions work

#### **Performance**
- [ ] No console errors
- [ ] No performance regressions
- [ ] Page loads quickly
- [ ] Animations are smooth

---

## 🎯 **Quick Wins**

### **1. Start with Modals**
Easiest migration with immediate visual impact.

### **2. Then Forms**
High code reduction, clear before/after.

### **3. Finally Tables**
Most complex but biggest impact.

---

## 📞 **Need Help?**

- Review [MODULAR-COMPONENT-LIBRARY-COMPLETE.md](./MODULAR-COMPONENT-LIBRARY-COMPLETE.md)
- Check component JSDoc for detailed API
- Look at existing components for examples
- Test incrementally, commit often

---

**Last Updated:** January 10, 2025  
**Status:** Ready for use  
**Next:** Start with FieldRelationships modal migration
