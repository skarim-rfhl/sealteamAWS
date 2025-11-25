# Development Console Controls

## Overview

The development console control system allows you to toggle what gets printed to the console during local development. This helps keep the console clean while still allowing you to enable specific types of logging when needed.

## Usage

Open the browser console and use these commands:

### Master Controls

```javascript
// Master switch - disable all logging
DEV_CONSOLE.ENABLED = false;

// Master switch - enable all logging  
DEV_CONSOLE.ENABLED = true;
```

### Category-Specific Controls

```javascript
// Debug logs (includes [DEBUG] tagged logs)
DEV_CONSOLE.DEBUG = true;

// StaffPage specific logs (includes [StaffPage] tagged logs)
DEV_CONSOLE.STAFF_PAGE = true;

// DataContext logs (includes [DataContext] tagged logs)
DEV_CONSOLE.DATA_CONTEXT = true;

// AuthContext logs (includes [AuthContext] tagged logs)
DEV_CONSOLE.AUTH_CONTEXT = true;

// PowerApps integration logs
DEV_CONSOLE.POWER_APPS = true;

// Dataverse logs (overrides suppression)
DEV_CONSOLE.DATAVERSE = true;

// Success logs (includes [SUCCESS] tagged logs)
DEV_CONSOLE.SUCCESS = true;

// Info logs (includes [INFO] tagged logs)
DEV_CONSOLE.INFO = true;

// Warning logs (includes [WARNING] tagged logs)
DEV_CONSOLE.WARNINGS = true;

// Error logs (includes [ERROR] tagged logs)
DEV_CONSOLE.ERRORS = true;
```

## Examples

### Enable All Debug Logging
```javascript
DEV_CONSOLE.DEBUG = true;
DEV_CONSOLE.STAFF_PAGE = true;
DEV_CONSOLE.DATA_CONTEXT = true;
```

### Enable Only StaffPage Logging
```javascript
DEV_CONSOLE.ENABLED = true;
DEV_CONSOLE.STAFF_PAGE = true;
DEV_CONSOLE.DEBUG = false;
DEV_CONSOLE.DATA_CONTEXT = false;
```

### Enable Dataverse Logs (for debugging)
```javascript
DEV_CONSOLE.DATAVERSE = true;
```

### Disable All Logging
```javascript
DEV_CONSOLE.ENABLED = false;
```

## Features

- **Automatic Setup**: The system automatically sets up when running in development mode
- **Categorized Logging**: Different types of logs can be enabled/disabled independently
- **Dataverse Error Suppression**: Dataverse errors are suppressed by default unless explicitly enabled
- **Essential Logs**: Version info and essential logs always show regardless of settings
- **Browser Console Integration**: Easy to toggle from browser console

## Default Settings

By default, most logging is disabled for a clean console experience:

- `ENABLED`: true (master switch)
- `ERRORS`: true (show errors)
- `DEBUG`: false (hide debug logs)
- `STAFF_PAGE`: false (hide StaffPage logs)
- `DATA_CONTEXT`: false (hide DataContext logs)
- `DATAVERSE`: false (suppress Dataverse errors)

## Benefits

1. **Clean Console**: No more flooded console with debug information
2. **Selective Debugging**: Enable only what you need to debug
3. **Easy Toggle**: Change settings without rebuilding
4. **Production Ready**: Only works in development mode
5. **Flexible**: Can enable/disable any combination of log types





