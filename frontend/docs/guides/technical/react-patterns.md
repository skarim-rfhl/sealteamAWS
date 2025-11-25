# React Patterns

## Component Structure

### ✅ CORRECT: Functional Component
```javascript
import { useState, useEffect } from 'react';
import config from '@/config';

/**
 * MyComponent - Brief description
 * @param {Object} props
 * @param {string} props.prop1 - Description
 * @param {number} props.prop2 - Description
 */
export function MyComponent({ prop1, prop2 }) {
  // 1. State declarations
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // 2. Effects
  useEffect(() => {
    loadData();
  }, [prop1]); // Dependencies
  
  // 3. Event handlers
  const handleClick = (event) => {
    event.preventDefault();
    // Handle logic
  };
  
  // 4. Helper functions
  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchData();
      setState(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // 5. Conditional rendering checks
  if (loading) return <LoadingScreen />;
  if (!state) return <EmptyState />;
  
  // 6. Return JSX
  return (
    <div className="container">
      {/* Component content */}
    </div>
  );
}
```

### ❌ WRONG:
```javascript
// Don't use class components (legacy)
class MyComponent extends React.Component {
  render() { ... }
}

// Don't mix logic in JSX
return (
  <div>
    {(() => {
      const data = processData();
      return data.map(item => <div>{item}</div>);
    })()}
  </div>
);
```

## State Management

### Local State (useState)
```javascript
// ✅ CORRECT: Simple state
const [count, setCount] = useState(0);
const [user, setUser] = useState(null);
const [items, setItems] = useState([]);

// ✅ CORRECT: Update state immutably
setItems([...items, newItem]); // Add
setItems(items.filter(i => i.id !== id)); // Remove
setItems(items.map(i => i.id === id ? updatedItem : i)); // Update

// ❌ WRONG: Mutate state directly
items.push(newItem); // Don't mutate!
setItems(items); // React won't detect change
```

### Global State (Context)
```javascript
// ✅ CORRECT: Use context for global state
import { useAppContext } from '@/context/AppContext';

function MyComponent() {
  const { currentUser, staffData, addNotification } = useAppContext();
  
  return <div>{currentUser.name}</div>;
}
```

## Event Handlers

### ✅ CORRECT:
```javascript
// Pass function reference
<button onClick={handleClick}>Click</button>

// Pass with arguments (use arrow function)
<button onClick={() => handleClick(id)}>Click</button>

// Handle form events
const handleSubmit = (event) => {
  event.preventDefault(); // Prevent page reload
  const formData = new FormData(event.target);
  // Process form
};

// Handle input changes
const handleChange = (event) => {
  const { name, value } = event.target;
  setFormData({ ...formData, [name]: value });
};
```

### ❌ WRONG:
```javascript
// Don't call function immediately
<button onClick={handleClick()}>Click</button> // Calls on render!

// Don't forget preventDefault on forms
const handleSubmit = (event) => {
  // Missing: event.preventDefault();
  submitData(); // Page will reload!
};
```

## Conditional Rendering

### ✅ CORRECT:
```javascript
// Ternary for if/else
{isLoading ? <LoadingScreen /> : <Content />}

// && for conditional display
{items.length > 0 && <ItemList items={items} />}
{error && <ErrorMessage error={error} />}

// Early returns for complex conditions
if (loading) return <LoadingScreen />;
if (error) return <ErrorDisplay error={error} />;
if (!data) return <EmptyState />;
return <Content data={data} />;

// Nullish coalescing for defaults
<div>{user?.name ?? 'Guest'}</div>
```

### ❌ WRONG:
```javascript
// Don't use ternary with null
{isLoading ? <LoadingScreen /> : null} // Use && instead

// Don't nest ternaries (hard to read)
{loading ? <Spinner /> : error ? <Error /> : data ? <Content /> : <Empty />}
```

## Effects (useEffect)

### ✅ CORRECT:
```javascript
// Fetch data on mount
useEffect(() => {
  loadData();
}, []); // Empty deps = run once

// React to prop/state changes
useEffect(() => {
  if (userId) {
    loadUserData(userId);
  }
}, [userId]); // Re-run when userId changes

// Cleanup (timers, subscriptions)
useEffect(() => {
  const timer = setInterval(() => {
    refreshData();
  }, 5000);
  
  return () => clearInterval(timer); // Cleanup
}, []);

// Event listeners
useEffect(() => {
  const handleEvent = (e) => { /* ... */ };
  window.addEventListener('customEvent', handleEvent);
  
  return () => window.removeEventListener('customEvent', handleEvent);
}, []);
```

### ❌ WRONG:
```javascript
// Don't forget dependencies
useEffect(() => {
  loadData(userId); // Uses userId but not in deps!
}, []); // Missing [userId]

// Don't use async directly
useEffect(async () => { // ❌ Can't return cleanup
  await loadData();
}, []);

// ✅ Correct async pattern:
useEffect(() => {
  const load = async () => {
    await loadData();
  };
  load();
}, []);
```

## Props and Destructuring

### ✅ CORRECT:
```javascript
// Destructure props
function MyComponent({ title, items, onSelect }) {
  return <div>{title}</div>;
}

// Default values
function MyComponent({ title = 'Default', items = [] }) {
  return <div>{title}</div>;
}

// Rest props
function MyComponent({ title, ...rest }) {
  return <div {...rest}>{title}</div>;
}
```

## Lists and Keys

### ✅ CORRECT:
```javascript
// Use unique, stable keys
{items.map(item => (
  <ItemCard key={item.id} item={item} />
))}

// If no ID, use index as last resort
{items.map((item, index) => (
  <ItemCard key={`item-${index}`} item={item} />
))}
```

### ❌ WRONG:
```javascript
// Don't use random keys
{items.map(item => (
  <ItemCard key={Math.random()} item={item} /> // Re-renders every time!
))}

// Don't omit keys
{items.map(item => (
  <ItemCard item={item} /> // Warning in console
))}
```

## Custom Hooks

### ✅ CORRECT:
```javascript
// Extract reusable logic
function useDataverse(entityName, id) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const load = async () => {
      try {
        const result = await Xrm.WebApi.retrieveRecord(entityName, id);
        setData(result);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [entityName, id]);
  
  return { data, loading, error };
}

// Usage
function MyComponent({ id }) {
  const { data, loading, error } = useDataverse('sk_staff_entry', id);
  
  if (loading) return <Spinner />;
  if (error) return <Error error={error} />;
  return <div>{data.sk_name}</div>;
}
```

## Performance Optimization

### When to Use React.memo
```javascript
// ✅ Use for expensive components that receive same props often
export const ExpensiveComponent = React.memo(({ data }) => {
  // Complex rendering logic
  return <div>{/* ... */}</div>;
});

// ❌ Don't memo everything (overhead)
export const SimpleComponent = React.memo(({ text }) => {
  return <div>{text}</div>; // Too simple to benefit
});
```

### When to Use useCallback/useMemo
```javascript
// ✅ useCallback: Prevent function recreation
const handleClick = useCallback(() => {
  doSomething(id);
}, [id]); // Only recreate if id changes

// ✅ useMemo: Expensive calculations
const sortedItems = useMemo(() => {
  return items.sort((a, b) => a.name.localeCompare(b.name));
}, [items]);

// ❌ Don't overuse (premature optimization)
const sum = useMemo(() => a + b, [a, b]); // Too simple!
```


