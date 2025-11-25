# Authentication Usage Examples

## Overview

This app uses AWS Cognito for authentication with in-memory token storage. The Bearer token can be used for API calls to authenticated endpoints.

## Configuration

### 1. Set Cognito Configuration

**Option A: Environment Variables (Recommended)**

Add to your `.env` file:

```bash
VITE_COGNITO_REGION=us-east-1
VITE_COGNITO_USER_POOL_ID=us-east-1_YOUR_POOL_ID
VITE_COGNITO_CLIENT_ID=YOUR_APP_CLIENT_ID
```

**Option B: Direct Configuration**

Edit `src/config/authConfig.js`:

```javascript
export const authConfig = {
  region: "us-east-1",
  userPoolId: "us-east-1_YOUR_POOL_ID",       // Replace with your actual User Pool ID
  clientId: "YOUR_APP_CLIENT_ID"              // Replace with your actual App Client ID
};
```

## Using Authentication in Components

### Basic Usage

```javascript
import { useAuth } from '../context/auth';
import oneBankRailService from '../services/oneBankRailService';

function MyComponent() {
  const { isAuthenticated, token, userEmail, login, logout } = useAuth();

  // Check if user is authenticated
  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  // Use token for API calls
  const handleCreateTransfer = async (transferData) => {
    try {
      const result = await oneBankRailService.createTransfer(transferData, token);
      console.log('Transfer created:', result);
    } catch (error) {
      console.error('Failed to create transfer:', error);
    }
  };

  return (
    <div>
      <p>Welcome, {userEmail}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### Example: NewTransfer Component

```javascript
import { useAuth } from '../context/auth';
import oneBankRailService from '../services/oneBankRailService';

function NewTransfer() {
  const { token, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({...});

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      alert('Please log in first');
      return;
    }

    try {
      // Pass token to API call
      const result = await oneBankRailService.createTransfer(formData, token);
      console.log('Transfer created:', result);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
    </form>
  );
}
```

### Example: TransfersDashboard Component

```javascript
import { useAuth } from '../context/auth';
import oneBankRailService from '../services/oneBankRailService';

function TransfersDashboard() {
  const { token, isAuthenticated } = useAuth();
  const [transfer, setTransfer] = useState(null);

  const handleLookup = async (transferId) => {
    if (!isAuthenticated) {
      alert('Please log in first');
      return;
    }

    try {
      // Pass token to API call
      const result = await oneBankRailService.getTransferById(transferId, token);
      setTransfer(result);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div>
      {/* lookup form */}
    </div>
  );
}
```

### Example: MetricsView Component

```javascript
import { useAuth } from '../context/auth';
import oneBankRailService from '../services/oneBankRailService';

function MetricsView() {
  const { token, isAuthenticated } = useAuth();
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchMetrics = async () => {
      try {
        // Pass token to API call
        const data = await oneBankRailService.getMetricsSummary(token);
        setMetrics(data);
      } catch (error) {
        console.error('Error:', error);
      }
    };

    fetchMetrics();
  }, [isAuthenticated, token]);

  return (
    <div>
      {/* metrics display */}
    </div>
  );
}
```

## API Service Methods

All One Bank Rail service methods accept an optional `token` parameter:

```javascript
// Create transfer
await oneBankRailService.createTransfer(data, token);

// Get transfer by ID
await oneBankRailService.getTransferById(id, token);

// Get metrics summary
await oneBankRailService.getMetricsSummary(token);

// Run reconciliation
await oneBankRailService.runReconciliation(token);
```

## Protected Routes

To protect routes, check authentication status:

```javascript
import { useAuth } from '../context/auth';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

function ProtectedComponent() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) {
    return null; // or a loading spinner
  }

  return <div>Protected content</div>;
}
```

## Token Storage

- **In-memory only**: Tokens are stored in React state (no localStorage/sessionStorage)
- **Session-based**: Token is cleared on page refresh
- **Secure**: No persistent storage reduces XSS risk

## Error Handling

```javascript
import { useAuth } from '../context/auth';
import oneBankRailService from '../services/oneBankRailService';

function MyComponent() {
  const { token, isAuthenticated } = useAuth();

  const handleApiCall = async () => {
    if (!isAuthenticated) {
      console.error('User not authenticated');
      return;
    }

    try {
      const result = await oneBankRailService.createTransfer(data, token);
      // Success
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        // Token expired or invalid - redirect to login
        console.error('Authentication failed');
      } else {
        // Other error
        console.error('API error:', error);
      }
    }
  };
}
```

