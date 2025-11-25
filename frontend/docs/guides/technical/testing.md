# Testing Guidelines

## What to Test

### ✅ DO Test:
- **Service methods** (data operations, business logic)
- **Utility functions** (pure functions, helpers)
- **Component rendering** (basic UI, props)
- **RBAC logic** (permission checks)
- **Data normalization** (choice fields, dates, empty values)
- **Error handling** (catch blocks, error states)
- **Form validation** (required fields, formats)

### ❌ DON'T Test:
- **Xrm.WebApi calls** (mock them instead)
- **Third-party libraries** (React, TailwindCSS, etc.)
- **Trivial getters/setters**
- **Implementation details** (internal state)
- **Styling** (visual appearance)

---

## Test Structure

### Standard Pattern
```javascript
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('ServiceName', () => {
  // Setup
  beforeEach(() => {
    // Reset mocks, state, etc.
    vi.clearAllMocks();
  });
  
  // Test cases
  it('should perform expected behavior', () => {
    // Arrange
    const input = { field: 'value' };
    
    // Act
    const result = functionUnderTest(input);
    
    // Assert
    expect(result).toBe(expectedValue);
  });
  
  it('should handle edge case', () => {
    // ...
  });
  
  it('should throw error on invalid input', () => {
    expect(() => functionUnderTest(null)).toThrow();
  });
});
```

---

## Service Testing

### Mock Xrm.WebApi
```javascript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AuditTrailService } from './AuditTrailService';

// Mock Xrm
global.Xrm = {
  WebApi: {
    createRecord: vi.fn(),
    retrieveRecord: vi.fn(),
    updateRecord: vi.fn(),
    deleteRecord: vi.fn(),
  },
};

describe('AuditTrailService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  
  it('should log creation with user role', async () => {
    // Arrange
    const mockUser = { id: 'user-123', name: 'John Doe', role: 'Developer' };
    const mockData = { sk_name: 'Test Entry', sk_amount: 100 };
    
    Xrm.WebApi.createRecord.mockResolvedValue({ id: 'audit-123' });
    
    // Mock getCurrentUser
    vi.spyOn(AuditTrailService, 'getCurrentUser').mockResolvedValue(mockUser);
    
    // Act
    await AuditTrailService.logCreation('record-123', mockData);
    
    // Assert
    expect(Xrm.WebApi.createRecord).toHaveBeenCalledWith(
      'sk_ldcaudittrail',
      expect.objectContaining({
        sk_recordid: 'record-123',
        sk_actiontype: 'Create',
        sk_username: 'John Doe',
        sk_userrole: 'Developer',
      })
    );
  });
  
  it('should detect changed fields correctly', () => {
    // Arrange
    const oldData = { sk_name: 'Old Name', sk_amount: 100 };
    const newData = { sk_name: 'New Name', sk_amount: 100 };
    
    // Act
    const changes = AuditTrailService.findChangedFields(oldData, newData);
    
    // Assert
    expect(changes).toEqual([
      {
        field: 'sk_name',
        oldValue: 'Old Name',
        newValue: 'New Name',
      },
    ]);
  });
});
```

---

## Utility Function Testing

### Pure Functions (Easy to Test)
```javascript
import { describe, it, expect } from 'vitest';
import { formatDateTime, isValidEmail } from './helpers';

describe('formatDateTime', () => {
  it('should format ISO date to readable string', () => {
    const input = '2025-10-07T14:30:00Z';
    const result = formatDateTime(input);
    expect(result).toMatch(/10\/7\/2025/); // Locale-dependent
  });
  
  it('should return "--" for null input', () => {
    expect(formatDateTime(null)).toBe('--');
    expect(formatDateTime('')).toBe('--');
    expect(formatDateTime(undefined)).toBe('--');
  });
});

describe('isValidEmail', () => {
  it('should validate correct email', () => {
    expect(isValidEmail('test@example.com')).toBe(true);
  });
  
  it('should reject invalid email', () => {
    expect(isValidEmail('invalid')).toBe(false);
    expect(isValidEmail('test@')).toBe(false);
    expect(isValidEmail('@example.com')).toBe(false);
  });
});
```

---

## Component Testing

### Basic Rendering
```javascript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SmartTimeInput } from './SmartTimeInput';

describe('SmartTimeInput', () => {
  it('should render with initial value', () => {
    render(<SmartTimeInput value="14:30" onChange={() => {}} />);
    
    const input = screen.getByRole('textbox');
    expect(input).toBeInTheDocument();
    expect(input.value).toContain('2:30 PM');
  });
  
  it('should call onChange when value changes', () => {
    const handleChange = vi.fn();
    render(<SmartTimeInput value="" onChange={handleChange} />);
    
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '3:45 PM' } });
    
    expect(handleChange).toHaveBeenCalled();
  });
});
```

### RBAC Testing
```javascript
import { describe, it, expect } from 'vitest';
import { canAccessStaffManagement, isUserClerical } from './roleBasedAccess';

describe('roleBasedAccess', () => {
  it('should block Clerical users from staff management', () => {
    const clericalUser = { role: 'Clerical' };
    const staffData = [{ sk_position: 126480000 }]; // Clerical
    
    const hasAccess = canAccessStaffManagement(clericalUser, staffData);
    expect(hasAccess).toBe(false);
  });
  
  it('should allow Supervisor access to staff management', () => {
    const supervisorUser = { role: 'Supervisor' };
    const staffData = [{ sk_position: 126480001 }]; // Supervisor
    
    const hasAccess = canAccessStaffManagement(supervisorUser, staffData);
    expect(hasAccess).toBe(true);
  });
  
  it('should identify Clerical users correctly', () => {
    expect(isUserClerical(126480000)).toBe(true);
    expect(isUserClerical(126480001)).toBe(false);
  });
});
```

---

## Data Normalization Testing

### Choice Field Conversion
```javascript
import { describe, it, expect } from 'vitest';
import { normalizeChoiceField } from './normalizers';

describe('normalizeChoiceField', () => {
  const choiceMap = [
    { value: 126480000, label: 'North' },
    { value: 126480001, label: 'South' },
  ];
  
  it('should convert label to value', () => {
    const result = normalizeChoiceField('North', choiceMap);
    expect(result).toBe(126480000);
  });
  
  it('should return null for empty input', () => {
    expect(normalizeChoiceField('', choiceMap)).toBeNull();
    expect(normalizeChoiceField('--', choiceMap)).toBeNull();
    expect(normalizeChoiceField(null, choiceMap)).toBeNull();
  });
  
  it('should return null for invalid label', () => {
    const result = normalizeChoiceField('Invalid', choiceMap);
    expect(result).toBeNull();
  });
});
```

### Empty Value Handling
```javascript
import { describe, it, expect } from 'vitest';
import { normalizeNumericField } from './normalizers';

describe('normalizeNumericField', () => {
  it('should parse valid numbers', () => {
    expect(normalizeNumericField('123')).toBe(123);
    expect(normalizeNumericField('45.67')).toBe(45.67);
    expect(normalizeNumericField(100)).toBe(100);
  });
  
  it('should return null for empty values', () => {
    expect(normalizeNumericField('')).toBeNull();
    expect(normalizeNumericField('--')).toBeNull();
    expect(normalizeNumericField(null)).toBeNull();
    expect(normalizeNumericField(undefined)).toBeNull();
  });
  
  it('should return null for invalid numbers', () => {
    expect(normalizeNumericField('abc')).toBeNull();
    expect(normalizeNumericField('12.34.56')).toBeNull();
  });
});
```

---

## Error Handling Testing

### Service Error Handling
```javascript
import { describe, it, expect, vi } from 'vitest';
import { DataService } from './DataService';

describe('DataService error handling', () => {
  it('should log and re-throw errors', async () => {
    // Arrange
    const mockError = new Error('Dataverse error');
    Xrm.WebApi.retrieveRecord.mockRejectedValue(mockError);
    
    const consoleError = vi.spyOn(console, 'error').mockImplementation();
    
    // Act & Assert
    await expect(DataService.fetchData('id-123')).rejects.toThrow('Dataverse error');
    
    expect(consoleError).toHaveBeenCalledWith(
      expect.stringContaining('❌'),
      expect.anything()
    );
    
    consoleError.mockRestore();
  });
});
```

---

## Integration Testing (Critical Flows)

### End-to-End User Flow
```javascript
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { App } from './App';

describe('Staff Entry Creation Flow', () => {
  it('should create entry and show in list', async () => {
    // Render app
    render(<App />);
    
    // Navigate to add entry
    const addButton = screen.getByText('Add Entry');
    fireEvent.click(addButton);
    
    // Fill form
    const nameInput = screen.getByLabelText('Name');
    fireEvent.change(nameInput, { target: { value: 'John Doe' } });
    
    const dateInput = screen.getByLabelText('Date');
    fireEvent.change(dateInput, { target: { value: '2025-10-07' } });
    
    // Submit
    const submitButton = screen.getByText('Submit');
    fireEvent.click(submitButton);
    
    // Wait for entry to appear
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });
  });
});
```

---

## Test Coverage Goals

### Minimum Coverage
- **Services**: 80%+ coverage
- **Utilities**: 90%+ coverage
- **Components**: 60%+ coverage (focus on logic, not UI)
- **RBAC**: 100% coverage (critical security)

### Run Coverage
```bash
pnpm test:coverage
```

---

## Mocking Best Practices

### Mock External Dependencies
```javascript
// ✅ CORRECT: Mock at module level
vi.mock('@rfhl/data', () => ({
  CentralizedDataManager: {
    createStaffEntry: vi.fn(),
    updateStaffEntry: vi.fn(),
  },
}));

// ❌ WRONG: Don't mock implementation details
vi.mock('./InternalHelper'); // Test behavior, not internals
```

### Mock Timers
```javascript
import { vi } from 'vitest';

it('should refresh after 5 minutes', () => {
  vi.useFakeTimers();
  
  const refresh = vi.fn();
  startBackgroundRefresh(refresh);
  
  // Fast-forward 5 minutes
  vi.advanceTimersByTime(5 * 60 * 1000);
  
  expect(refresh).toHaveBeenCalled();
  
  vi.useRealTimers();
});
```

---

## Test Organization

### File Structure
```
src/
├── services/
│   ├── AuditTrailService.js
│   └── AuditTrailService.test.js
├── utils/
│   ├── roleBasedAccess.js
│   └── roleBasedAccess.test.js
└── components/
    ├── SmartTimeInput.jsx
    └── SmartTimeInput.test.jsx
```

### Test Naming
```javascript
// ✅ CORRECT: Descriptive test names
it('should log creation with user role', () => {});
it('should detect changed fields correctly', () => {});
it('should return null for empty input', () => {});

// ❌ WRONG: Vague test names
it('works', () => {});
it('test 1', () => {});
```

---

## Running Tests

### Commands
```bash
# Run all tests
pnpm test

# Run specific file
pnpm test AuditTrailService.test.js

# Run in watch mode
pnpm test:watch

# Run with coverage
pnpm test:coverage

# Run integration tests only
pnpm test:integration
```

---

## Summary

### DO:
- ✅ Test business logic thoroughly
- ✅ Mock external dependencies (Xrm, APIs)
- ✅ Use descriptive test names
- ✅ Follow Arrange-Act-Assert pattern
- ✅ Test edge cases and error handling
- ✅ Aim for high coverage on critical code

### DON'T:
- ❌ Test implementation details
- ❌ Skip error case testing
- ❌ Write tests that depend on each other
- ❌ Mock everything (test real logic)
- ❌ Ignore failing tests
- ❌ Test third-party libraries


