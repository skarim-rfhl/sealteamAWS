# RFHL Portals Baseline

> **Build production-ready Dataverse portals in 5 minutes**

A config-driven, reusable baseline for creating Microsoft Dataverse portal applications with React, Vite, and Power Apps integration.

**Hackathon Project:** One Bank Rail - Payments transfer system with AWS backend integration.

---

## 🎯 What Is This?

**This is a BASELINE PROJECT** - copy it, change ONE config line, and you have a working portal for your new app.

**Current Example:** LDC Portal (Loan Documentation Center) - but this baseline works for ANY Dataverse app.

**Hackathon Feature:** One Bank Rail - A payments transfer system demonstrating:
- AWS Cognito authentication (OIDC/OAuth 2.0)
- AWS API Gateway REST API integration
- Serverless backend (Lambda + DynamoDB)
- Real-time metrics and reconciliation
- Load testing capabilities

---

## ⚡ Quick Start

### **Copy & Rebrand (5 minutes)**

```bash
# 1. Copy the baseline
cp -r RFHL_Portals_Baseline My_New_Portal

# 2. Change ONE config line
# Edit configs/core/identity.js:
PREFIX = "mynew_"  # Was: "sk_"

# 3. Install and run
pnpm install
pnpm dev
```

**That's it!** The entire portal adapts to your prefix automatically.

---

## 🧩 Tech Stack

### Frontend
- **React 19** - Modern UI components
- **Vite 5** - Lightning-fast builds (single-file output)
- **Tailwind CSS 4** - Utility-first styling
- **react-oidc-context** - AWS Cognito authentication
- **ECharts** - Professional data visualizations

### Backend Integration
- **Microsoft Dataverse** - Backend data + Power Apps integration (baseline)
- **AWS API Gateway** - REST API for One Bank Rail (hackathon)
- **AWS Cognito** - User authentication (Hosted UI)
- **AWS Lambda + DynamoDB** - Serverless backend (hackathon)

---

## 📁 Project Structure

```
RFHL_Portals_Baseline/
├── configs/              # ALL settings (tables, fields, colors, features)
│   ├── core/            # Identity, company, environment
│   ├── schema/          # Dataverse tables & fields
│   ├── business/        # RBAC, audit, features
│   └── visual/          # Branding, colors, KPIs
├── src/
│   ├── components/      # 60+ reusable UI components
│   ├── pages/           # Main application pages
│   ├── services/        # Dataverse API operations
│   ├── utils/           # Helper functions
│   └── context/         # React state management
├── docs/                # Comprehensive documentation
├── .cursor/rules/       # AI behavior rules (6 lean files)
└── memory/              # Project context & decisions
```

---

## 🎨 Key Features

### **1. Config-Driven Architecture**
Every setting is configurable - zero hardcoded values:
```javascript
// configs/core/identity.js
export const PREFIX = 'sk_';  // Change this, everything else adapts

// configs/visual/branding.js
export const BRAND_COLORS = {
  primary: '#1e99c6',
  accent: '#95348D'
};

// configs/schema/tables.js
export const TABLES = {
  staffEntry: `${PREFIX}staff_entries`,
  auditTrail: `${PREFIX}audittrail`
};
```

### **2. Role-Based Access Control (RBAC)**
```javascript
// Protect pages by user role
const ProtectedPage = withRoleAccess(StaffManagement, {
  excludeRole: 'Clerical',
  pageName: 'Staff Management'
});
```

### **3. Complete Audit Trail**
All create/update/delete operations automatically logged with human-readable field labels.

### **4. Modern UI/UX**
- Responsive design (mobile-first)
- Dark mode support
- Accessible (WCAG 2.1 AA)
- Professional color system
- Smooth animations

### **5. Single-File Deployment**
```bash
pnpm build
# → dist/index.html (single file, ready for Dataverse)
```

---

## 📖 Documentation

### **Getting Started:**
- **[Local Development Guide](docs/guides/setup/local-development.md)** - Setup & run locally
- **[Baseline Reuse Guide](docs/guides/setup/BASELINE-REUSE-GUIDE.md)** - Copy for new project
- **[Theme Customization](docs/guides/setup/THEME-CUSTOMIZATION.md)** - Colors & branding

### **Technical Guides:**
- **[Config-Driven Architecture](docs/guides/technical/config-driven.md)** - How configs work
- **[Dataverse Integration](docs/guides/technical/dataverse.md)** - API operations
- **[React Patterns](docs/guides/technical/react-patterns.md)** - Component standards

### **Reference:**
- **[Complete Field Inventory](docs/reference/complete-field-inventory.md)** - All schema fields
- **[Configuration System](docs/reference/configuration-system.md)** - Config structure
- **[UI/UX Design System](docs/UI-UX-DESIGN-SYSTEM.md)** - Design standards

---

## 🚀 Development

### Prerequisites

- **Node.js** 18+ and **pnpm** installed
- **AWS Cognito** User Pool configured (for One Bank Rail authentication)
- **Backend API** running (or use production API Gateway URL)

### Environment Variables

Create a `.env.local` file (optional, for local development):

```bash
# One Bank Rail API Configuration
VITE_API_BASE_URL=https://05c3z52cid.execute-api.us-east-1.amazonaws.com/prod
VITE_ONEBANK_API_KEY=your-api-key-here  # Optional, if API Gateway requires key
```

**Note:** In development, the Vite proxy (`/one-bank/api`) automatically routes to the API Gateway, so `VITE_API_BASE_URL` is optional for local dev.

### Local Development

```bash
# Install dependencies
pnpm install

# Development server (http://localhost:5173)
pnpm dev

# Production build (single-file output)
pnpm build

# Production build with version bump
pnpm build:prod
```

### One Bank Rail Demo Path (For Judges)

1. **Start the app:** `pnpm dev` → Navigate to `http://localhost:5173`
2. **Authentication:** Click "Login" → Redirects to AWS Cognito Hosted UI
3. **Login:** Use test credentials (configured in Cognito)
4. **Transfers Dashboard:** View session transfers and create new transfers
5. **Create Transfer:**
   - Click "New Transfer"
   - Fill form (clientReference, territories, currency, amount)
   - Submit → See success/error feedback
6. **Metrics:** Navigate to `/one-bank/metrics` → View real-time metrics
7. **Reconciliation:** Navigate to `/one-bank/reconciliation` → Run reconciliation
8. **Load Testing:** Use Load Generator on Transfers Dashboard to simulate high volume

**Production URL:** `https://dqpvwdeynxxed.cloudfront.net/` (deployed to CloudFront)

---

## 🎯 What Makes This Special?

### **Before (Traditional Approach):**
- ❌ Hardcoded table names, field names, colors
- ❌ Copy-paste and find-replace for new projects
- ❌ Hours of cleanup and debugging
- ❌ Easy to miss configuration spots

### **After (This Baseline):**
- ✅ Change ONE line (`PREFIX = "new_"`)
- ✅ Everything adapts automatically
- ✅ 5 minutes to working portal
- ✅ Zero hardcoded values

---

## 📊 Current Stats

- **60+ React Components** (all reusable)
- **17 Service Modules** (Dataverse operations)
- **12 Utility Helpers** (field transforms, validation)
- **125 Documentation Files** (comprehensive guides)
- **98% Config-Driven** (2% are React/Vite core)

---

## 🔧 Configuration Files

| Config File | Purpose |
|-------------|---------|
| `configs/core/identity.js` | **START HERE** - Set your PREFIX |
| `configs/core/company.js` | Company name, logo |
| `configs/visual/branding.js` | Colors, theme |
| `configs/schema/tables.js` | Dataverse table names |
| `configs/schema/fields/*.js` | All field definitions |
| `configs/business/rbac.js` | User roles & permissions |
| `configs/business/audit.js` | Audit trail settings |

---

## 🎨 Example: Rebrand for ATS System

```javascript
// 1. Change prefix
// configs/core/identity.js
export const PREFIX = 'ats_';  // Was: 'sk_'

// 2. Update company branding
// configs/core/company.js
export const COMPANY_NAME = 'HR Recruiting Portal';

// 3. Customize colors
// configs/visual/branding.js
export const BRAND_COLORS = {
  primary: '#2563eb',  // Blue
  accent: '#7c3aed'    // Purple
};

// Done! Tables, fields, UI all use 'ats_' prefix now
```

---

## 🚢 Deployment

### **Option 1: AWS CloudFront + S3 (One Bank Rail - Production)**
1. Build: `pnpm build`
2. Upload `dist/index.html` to S3 bucket
3. Configure CloudFront distribution
4. Update `src/config/authConfig.js` with production CloudFront URL
5. Ensure Cognito callback URLs match CloudFront domain

### **Option 2: Dataverse Web Resource (Baseline)**
1. Build: `pnpm build`
2. Upload `dist/index.html` as web resource
3. Configure Power Apps to display it

### **Option 3: Static Hosting**
Deploy `dist/index.html` to any static host (Azure, AWS, Netlify, etc.)

### **Build Output**

- **Location:** `dist/index.html` (single-file bundle)
- **Size:** ~2MB (gzipped: ~550KB)
- **Format:** Self-contained HTML with inline JS/CSS (Vite single-file plugin)
- **Cache Busting:** Version auto-increments on each build (`pnpm build`)

---

## 📚 AI Integration

This project includes comprehensive AI rules for consistent development:

- **`.cursor/rules/`** - 6 lean rule files for AI behavior
- **`memory/`** - Project context & architectural decisions
- **`.ai/architecture.md`** - Current system architecture

New AI sessions automatically understand the project structure and patterns.

---

## 🤝 Contributing

This is a living baseline - improvements welcome!

1. Follow existing patterns (check `src/components/index.js`)
2. Keep it config-driven (no hardcoded values)
3. Document architectural decisions in `memory/decisions.md`
4. Test build: `pnpm build` must pass

---

## 📄 License

ISC © RFHL Development Team

---

## 🔗 Quick Links

### **Baseline Documentation:**
- **[Project Goals](docs/PROJECT-GOAL.md)** - Vision & objectives
- **[Project Structure](docs/STRUCTURE.md)** - Detailed folder guide
- **[Vision: Portal Builder](docs/VISION-PORTAL-BUILDER.md)** - Future direction
- **[Next Session Handoff](docs/NEXT-SESSION-HANDOFF.md)** - Current status

### **Hackathon Documentation:**
- **[Frontend Architecture](docs/ARCHITECTURE_FRONTEND.md)** - Complete frontend structure
- **[Frontend Decisions](docs/FRONTEND_DECISIONS.md)** - Design decisions & trade-offs
- **[AWS Capabilities](What%20We%20Have%20Working%20in%20AWS%20Right%20Now.md)** - Backend architecture
- **[Cognito Setup](COGNITO_SETUP.md)** - Authentication configuration

---

**Ready to build your portal?** Start with `configs/core/identity.js` and change the `PREFIX`! 🚀

**For One Bank Rail:** See `docs/ARCHITECTURE_FRONTEND.md` for complete frontend architecture.
