# AWS Cognito Setup Guide

## 🚨 **Current Issue**
You're seeing browser errors like:
- `Refused to apply style from 'https://us-east-1lhw7darrh.auth.us-east-1.amazoncognito.com/null/null/css/bootstrap.min.css'`
- `Failed to load resource: amazon-cognito-advanced-security-data.min.js`

This happens because AWS Cognito is not properly configured with real User Pool credentials.

## 🔧 **Quick Fix**

### Option 1: Create Environment Variables
Create a `.env` file in the project root with your actual Cognito values:

```bash
# Create .env file
VITE_COGNITO_REGION=us-east-1
VITE_COGNITO_USER_POOL_ID=us-east-1_XXXXXXXXX  # Your actual User Pool ID
VITE_COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx  # Your actual Client ID
```

### Option 2: Hardcode Values (Development Only)
Edit `src/config/authConfig.js`:

```javascript
export const authConfig = {
  region: "us-east-1",
  userPoolId: "us-east-1_XXXXXXXXX",     // Replace with your actual User Pool ID
  clientId: "xxxxxxxxxxxxxxxxxxxxxxxxxx" // Replace with your actual Client ID
};
```

## 🏗️ **Complete AWS Cognito Setup**

### Step 1: Create AWS Account
If you don't have one: https://aws.amazon.com/free/

### Step 2: Open Cognito Console
Go to: https://console.aws.amazon.com/cognito/

### Step 3: Create User Pool
1. Click "Create user pool"
2. Choose "Cognito user pool" (not external provider)
3. Configure sign-in options:
   - Email
   - No phone number
4. Configure password policy (keep defaults)
5. Add users (optional for now)

### Step 4: Create App Client
1. In your User Pool, go to "App clients"
2. Click "Create app client"
3. Choose "Public client" (no secret)
4. Enable "Generate client secret" = **NO** (important!)
5. Authentication flows: Enable "User password auth"

### Step 5: Get Your Values
- **User Pool ID**: Found in User Pool → General Settings → Pool ID (format: `us-east-1_XXXXXXXXX`)
- **Client ID**: Found in App clients → Your client → App client ID

### Step 6: Configure Environment
Create `.env` file:
```bash
VITE_COGNITO_REGION=us-east-1
VITE_COGNITO_USER_POOL_ID=us-east-1_XXXXXXXXX
VITE_COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Step 7: Test
1. Restart your dev server: `pnpm dev`
2. Try logging in - no more browser errors!

## 📋 **Example .env File**
```bash
# AWS Cognito Configuration
VITE_COGNITO_REGION=us-east-1
VITE_COGNITO_USER_POOL_ID=us-east-1_ABC123DEF
VITE_COGNITO_CLIENT_ID=1a2b3c4d5e6f7g8h9i0j1k2l

# One Bank Rail API (already configured)
VITE_ONEBANK_API_KEY=your-api-key-here-if-needed
```

## 🔍 **Troubleshooting**

### Still getting errors?
1. Check browser console for exact error messages
2. Verify your User Pool ID format: `REGION_POOLID` (e.g., `us-east-1_ABC123DEF`)
3. Verify Client ID is a UUID (32 characters)
4. Make sure "Generate client secret" = **NO** in App Client settings

### CORS Issues?
Add your development URL to Cognito App Client settings:
- App client → Hosted UI → Allowed callback URLs: `http://localhost:5173/`

## 🎯 **For Hackathon**
If you don't want to set up real Cognito, the app will now show a proper error message instead of browser console errors when you try to log in with placeholder credentials.

## 📚 **Learn More**
- [AWS Cognito Documentation](https://docs.aws.amazon.com/cognito/)
- [Cognito User Pools](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-identity-pools.html)
