# Error Handling Patterns

## Core Principles

1. **Never silently swallow errors** - Always log and/or re-throw
2. **Provide context** - Include service name, operation, and relevant data
3. **User-friendly messages** - Show helpful errors in UI
4. **Fail gracefully** - Degrade functionality, don't crash

---

## Service Layer Error Handling

### Standard Pattern
```javascript
class MyService {
  async fetchData(id) {
    try {
      console.log(`🔍 [MyService] Fetching data for ID: ${id}`);
      
      const result = await Xrm.WebApi.retrieveRecord(
        "sk_staff_entry",
        id,
        "?$select=sk_name,sk_date"
      );
      
      console.log('✅ [MyService] Data fetched successfully:', result);
      return result;
      
    } catch (error) {
      console.error('❌ [MyService] Error fetching data:', {
        id,
        message: error.message,
        stack: error.stack,
      });
      
      // Re-throw for caller to handle
      throw error;
    }
  }
}
```

### With Retry Logic
```javascript
class DataService {
  async fetchWithRetry(operation, maxRetries = 3) {
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🔄 [DataService] Attempt ${attempt}/${maxRetries}`);
        return await operation();
        
      } catch (error) {
        lastError = error;
        console.warn(`⚠️ [DataService] Attempt ${attempt} failed:`, error.message);
        
        if (attempt < maxRetries) {
          const delay = attempt * 1000; // Exponential backoff
          console.log(`⏳ [DataService] Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    console.error('❌ [DataService] All retry attempts failed');
    throw lastError;
  }
}
```

---

## Component Layer Error Handling

### Standard Pattern
```javascript
function MyComponent() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addNotification } = useAppContext();
  
  useEffect(() => {
    loadData();
  }, []);
  
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await dataService.fetchData(id);
      setData(result);
      
    } catch (error) {
      console.error('❌ [MyComponent] Error loading data:', error);
      setError(error.message);
      
      // Show user-friendly notification
      addNotification(
        'Failed to load data. Please try again.',
        'error'
      );
      
    } finally {
      setLoading(false);
    }
  };
  
  // Render error state
  if (loading) return <LoadingScreen />;
  if (error) return <ErrorDisplay message={error} onRetry={loadData} />;
  if (!data) return <EmptyState />;
  
  return <Content data={data} />;
}
```

### Error Boundary (for unexpected errors)
```javascript
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error, errorInfo) {
    console.error('❌ [ErrorBoundary] Caught error:', {
      error: error.message,
      componentStack: errorInfo.componentStack,
    });
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h2>Something went wrong</h2>
          <p>{this.state.error?.message}</p>
          <button onClick={() => window.location.reload()}>
            Reload Page
          </button>
        </div>
      );
    }
    
    return this.props.children;
  }
}

// Usage in App
function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>{/* ... */}</Routes>
      </Router>
    </ErrorBoundary>
  );
}
```

---

## Dataverse-Specific Error Handling

### Parse Dataverse Errors
```javascript
function parseDataverseError(error) {
  const message = error.message || '';
  
  // Type conversion errors
  if (message.includes('Cannot convert')) {
    const match = message.match(/Cannot convert the literal '(.+?)' to the expected type '(.+?)'/);
    if (match) {
      return {
        type: 'TYPE_MISMATCH',
        value: match[1],
        expectedType: match[2],
        userMessage: `Invalid data format: expected ${match[2]}, got "${match[1]}"`,
      };
    }
  }
  
  // Record not found
  if (message.includes('does not exist')) {
    return {
      type: 'NOT_FOUND',
      userMessage: 'Record not found. It may have been deleted.',
    };
  }
  
  // Permission denied
  if (message.includes('SecLib::AccessCheckEx')) {
    return {
      type: 'PERMISSION_DENIED',
      userMessage: 'You do not have permission to perform this action.',
    };
  }
  
  // Generic error
  return {
    type: 'UNKNOWN',
    userMessage: 'An unexpected error occurred. Please try again.',
  };
}

// Usage
try {
  await Xrm.WebApi.updateRecord(table, id, data);
} catch (error) {
  const parsed = parseDataverseError(error);
  console.error('❌ [DataService] Dataverse error:', parsed);
  
  addNotification(parsed.userMessage, 'error');
  
  if (parsed.type === 'TYPE_MISMATCH') {
    console.error('🔍 Check data types:', {
      value: parsed.value,
      expectedType: parsed.expectedType,
    });
  }
}
```

---

## Validation Errors

### Form Validation
```javascript
function validateFormData(data) {
  const errors = {};
  
  // Required fields
  if (!data.sk_name || data.sk_name.trim() === '') {
    errors.sk_name = 'Name is required';
  }
  
  // Date validation
  if (data.sk_date && isNaN(Date.parse(data.sk_date))) {
    errors.sk_date = 'Invalid date format';
  }
  
  // Numeric validation
  if (data.sk_amount !== null && isNaN(parseFloat(data.sk_amount))) {
    errors.sk_amount = 'Amount must be a number';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

// Usage in component
const handleSubmit = async (e) => {
  e.preventDefault();
  
  const { isValid, errors } = validateFormData(formData);
  
  if (!isValid) {
    setValidationErrors(errors);
    addNotification('Please fix validation errors', 'error');
    return;
  }
  
  try {
    await submitData(formData);
    addNotification('Data saved successfully', 'success');
  } catch (error) {
    console.error('❌ Error submitting form:', error);
    addNotification('Failed to save data', 'error');
  }
};
```

---

## Logging Standards

### Log Levels
```javascript
// ✅ Success (green checkmark)
console.log('✅ [ServiceName] Operation completed successfully');

// ❌ Error (red X)
console.error('❌ [ServiceName] Operation failed:', error);

// ⚠️ Warning (yellow warning)
console.warn('⚠️ [ServiceName] Potential issue detected:', details);

// 🔍 Debug (magnifying glass)
console.debug('🔍 [ServiceName] Debug info:', data);

// 🔄 In Progress (circular arrows)
console.log('🔄 [ServiceName] Processing...');

// ⏳ Waiting (hourglass)
console.log('⏳ [ServiceName] Waiting for response...');
```

### Structured Logging
```javascript
// ✅ CORRECT: Include context
console.error('❌ [AuditTrailService] Failed to log audit entry:', {
  recordId: id,
  operation: 'create',
  error: error.message,
  timestamp: new Date().toISOString(),
});

// ❌ WRONG: Vague logging
console.error('Error:', error);
```

---

## Async Error Handling

### Promise Chains
```javascript
// ✅ CORRECT: Catch at the end
fetchData()
  .then(data => processData(data))
  .then(result => saveResult(result))
  .catch(error => {
    console.error('❌ [Pipeline] Error in data pipeline:', error);
    addNotification('Data processing failed', 'error');
  });
```

### Async/Await
```javascript
// ✅ CORRECT: Try/catch around await
async function processData() {
  try {
    const data = await fetchData();
    const processed = await transformData(data);
    await saveData(processed);
    
    console.log('✅ [ProcessData] Pipeline completed');
    
  } catch (error) {
    console.error('❌ [ProcessData] Pipeline failed:', error);
    throw error; // Re-throw if caller needs to handle
  }
}
```

### Parallel Operations
```javascript
// ✅ CORRECT: Handle individual failures
async function loadMultipleResources() {
  const results = await Promise.allSettled([
    fetchUsers(),
    fetchEntries(),
    fetchAuditLogs(),
  ]);
  
  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      console.error(`❌ [LoadResources] Resource ${index} failed:`, result.reason);
    } else {
      console.log(`✅ [LoadResources] Resource ${index} loaded`);
    }
  });
  
  // Return successful results only
  return results
    .filter(r => r.status === 'fulfilled')
    .map(r => r.value);
}
```

---

## User Notifications

### Notification Patterns
```javascript
const { addNotification } = useAppContext();

// Success
addNotification('Entry created successfully', 'success');

// Error
addNotification('Failed to save entry. Please try again.', 'error');

// Warning
addNotification('Some fields were not saved', 'warning');

// Info
addNotification('Background refresh in progress', 'info');
```

### Error Display Component
```javascript
function ErrorDisplay({ message, onRetry }) {
  return (
    <div className="error-display bg-red-50 dark:bg-red-900/20 p-4 rounded">
      <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
        <span className="text-xl">⚠️</span>
        <p className="font-medium">Error</p>
      </div>
      <p className="mt-2 text-sm text-red-700 dark:text-red-300">
        {message}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
```

---

## Summary

### DO:
- ✅ Always use try/catch for async operations
- ✅ Log errors with context (service name, operation, data)
- ✅ Re-throw errors for caller to handle
- ✅ Show user-friendly error messages
- ✅ Provide retry mechanisms
- ✅ Use structured logging
- ✅ Parse Dataverse errors for better messages

### DON'T:
- ❌ Silently swallow errors (`catch {}`)
- ❌ Log vague messages (`console.error('Error')`)
- ❌ Show technical errors to users
- ❌ Forget to handle promise rejections
- ❌ Crash the entire app on error
- ❌ Skip error logging in production


