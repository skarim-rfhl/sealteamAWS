# 🏠 Local Development Guide

**How to work on this project locally with mock data**

---

## 🎯 Overview

This baseline is designed to work **both locally (with mock data)** and **in Dataverse (with real data)** with automatic environment detection.

---

## 🔄 How It Works

### Automatic Environment Detection

The app automatically detects where it's running:

```javascript
// src/config/environment.js
export const USE_MOCK_DATA = !isDataverseEnvironment();
```

- **In Dataverse** (`window.Xrm` exists): Uses real Dataverse data
- **Local development** (no `window.Xrm`): Uses mock data
- **Force mock mode**: Set `FORCE_MOCK_DATA = true` in `environment.js`

---

## 🚀 Quick Start (Local Development)

### 1. Install Dependencies
```bash
cd C:\GitHub\RFHL_Portals_Baseline
pnpm install
```

### 2. Start Dev Server
```bash
pnpm dev
```

### 3. Open Browser
Navigate to `http://localhost:5173`

**You'll see mock data automatically!**

---

## 🎭 Mock Data

### What's Mocked

The app provides mock implementations for:

- ✅ **Staff Entries** - Sample rejection records
- ✅ **Staff Management** - Sample staff members
- ✅ **Choice Fields** - Territory, Function, Status options
- ✅ **Current User** - Demo user with role
- ✅ **Audit Logging** - Console logging
- ✅ **CRUD Operations** - Full create/read/update/delete

### Mock Data Location

All mock data is in:
- **File**: `src/services/mockData.js`
- **Environment Config**: `src/config/environment.js`

### Customizing Mock Data

Edit `src/services/mockData.js`:

```javascript
export const mockStaffEntries = [
  {
    sk_staff_entryid: '1',
    sk_name: 'Your Name',
    sk_territory: 'Your Territory',
    sk_amount: 150,
    // ... add more fields
  },
  // ... add more entries
];
```

---

## 🔧 Configuration

### Force Mock Data (even in Dataverse)

Edit `src/config/environment.js`:

```javascript
const FORCE_MOCK_DATA = true; // Always use mock data
```

### Disable Mock Data (force Dataverse)

```javascript
const FORCE_MOCK_DATA = false; // Auto-detect environment
export const USE_MOCK_DATA = FORCE_MOCK_DATA; // Remove the auto-detect
```

---

## 📊 Environment Information

The app logs environment info on startup:

```javascript
🌍 Environment Info: {
  isDev: true,
  isProd: false,
  isDataverse: false,
  useMockData: true,
  mode: 'development'
}
🎭 Using MOCK DATA for development
```

Check your browser console to see this info.

---

## 🔄 Switching Between Mock and Real Data

### Method 1: Automatic (Recommended)

No changes needed! The app detects the environment:

- **Local dev** (`pnpm dev`): Uses mock data automatically
- **Dataverse** (web resource): Uses real data automatically

### Method 2: Manual Toggle

Edit `src/config/environment.js`:

```javascript
const FORCE_MOCK_DATA = true; // or false
```

Then refresh your browser.

---

## 🧪 Testing Local Development

### 1. Verify Mock Data is Loading

Open browser console and check for:
```
🎭 Using MOCK DATA for development
```

### 2. Check Dashboard

You should see:
- Mock KPI values
- Sample entries
- Territory/Function breakdowns

### 3. Test CRUD Operations

- **Create**: Add a new entry → stays in local state
- **Read**: View entries → from mock data
- **Update**: Edit an entry → updates local state
- **Delete**: Remove entry → removes from local state

**Note**: Changes are NOT persistent (refresh = reset)

---

## 🌐 Deploying to Dataverse

### 1. Build for Production

```bash
pnpm build
```

This creates `dist/index.html` with **NO mock data dependencies**.

### 2. Upload to Dataverse

Upload `dist/index.html` as a web resource.

### 3. Automatic Data Switch

The app will **automatically detect Dataverse** and use real data!

No code changes needed. ✨

---

## 🐛 Troubleshooting

### Issue: "Still stuck on loading screen"

**Cause**: Services are trying to load from Dataverse but failing

**Solution**: 
1. Check `src/config/environment.js`
2. Set `FORCE_MOCK_DATA = true`
3. Restart dev server

### Issue: "Console errors about Xrm"

**Cause**: Code trying to access `window.Xrm` when it doesn't exist

**Solution**: Use environment check:
```javascript
import { isDataverseEnvironment, getXrmWebApi } from './config/environment';

if (isDataverseEnvironment()) {
  const xrm = getXrmWebApi();
  // Use Xrm
} else {
  // Use mock data
}
```

### Issue: "Mock data not updating"

**Cause**: Mock data is in-memory only

**Solution**: Refresh the page to reset mock data

### Issue: "Build includes mock data"

**Cause**: Mock data imported but not tree-shaken

**Solution**: Mock data is only loaded when `USE_MOCK_DATA = true`, which is false in production builds

---

## 📋 Environment Detection Logic

```javascript
// Check for Dataverse environment
function isDataverseEnvironment() {
  return !!(window.Xrm?.WebApi || window.parent?.Xrm?.WebApi);
}

// Use mock data if NOT in Dataverse
export const USE_MOCK_DATA = !isDataverseEnvironment();
```

Simple and automatic! ✨

---

## 🎯 Best Practices

### Development
1. ✅ Always use mock data locally
2. ✅ Test with realistic mock data
3. ✅ Add mock data for new features
4. ✅ Don't hardcode `USE_MOCK_DATA = true`

### Production
1. ✅ Build creates clean bundle
2. ✅ Upload `dist/index.html` only
3. ✅ No mock data in production
4. ✅ Automatic Dataverse detection

---

## 🔗 Related Files

- **Environment Config**: `src/config/environment.js`
- **Mock Data**: `src/services/mockData.js`
- **App Context**: `src/context/AppContext.jsx`
- **Build Config**: `vite.config.js`

---

## 📞 Quick Commands

```bash
# Start dev (uses mock data)
pnpm dev

# Build for Dataverse (no mock data)
pnpm build

# Install deps
pnpm install

# Clean and rebuild
rm -rf node_modules dist
pnpm install
pnpm build
```

---

**Last Updated**: October 8, 2025  
**Status**: Ready for local development with mock data! 🚀
