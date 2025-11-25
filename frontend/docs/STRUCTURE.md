# 📁 LDC Portal - Clean Project Structure

> **This folder IS the LDC Portal project with embedded baseline packages**

---

## 🏗️ **Current Structure**

```
LDC REJECTIONS - main/          ← LDC Portal Project Root
│
├── 📁 .cursor/rules/           ← Cursor AI guidance (10 files)
├── 📁 .ai/                     ← AI architecture docs
├── 📁 memory/                  ← Project memory & decisions
│
├── 📁 src/                     ← LDC Portal App Source
│   ├── main.jsx                ← Entry point
│   ├── index.css               ← Styles
│   ├── components/             ← React components
│   ├── context/                ← AppContext
│   └── pages/                  ← Page components
│
├── 📁 configs/                 ← Configuration Files
│   ├── ldc.config.js          ← LDC app config
│   └── template.config.js     ← Template for new projects
│
├── 📁 packages/@rfhl/          ← Baseline Packages (Local Development)
│   ├── types/                  ← TypeScript definitions
│   ├── data/                   ← Dataverse data layer
│   ├── audit/                  ← Audit logging
│   ├── rbac/                   ← Role-based access control
│   └── ui/                     ← UI components & themes
│
├── 📁 scripts/                 ← Build scripts
│   └── bump-version.js        ← Auto version bumper
│
├── 📁 dist/                    ← Build output
│   └── index.html             ← Single-file deployment (1.39 MB)
│
├── 📁 _archive_old_ldc/        ← Old files (archived)
│
├── 📄 package.json             ← Project config & dependencies
├── 📄 vite.config.js           ← Build configuration
├── 📄 tailwind.config.js       ← Tailwind CSS config
├── 📄 postcss.config.js        ← PostCSS config
├── 📄 pnpm-workspace.yaml      ← pnpm workspace definition
├── 📄 index.html               ← HTML entry point
│
├── 📄 README.md                ← Main documentation
├── 📄 PROJECT_STATUS.md        ← Build session log
├── 📄 SUMMARY.md               ← Project summary
├── 📄 NEXT_SESSION.md          ← Next steps guide
└── 📄 STRUCTURE.md             ← This file
```

---

## 🎯 **What This Structure Means**

### **This IS the LDC Portal**
- Not a monorepo with multiple apps
- This folder contains ONE app: LDC Portal
- The `packages/@rfhl/` are local copies for development

### **For New Projects**
When you want to create a new app (e.g., ATS Portal):
1. Create a NEW separate folder/repo
2. Install baseline packages from npm (or local)
3. Copy `template.config.js` as your config
4. Build your app using the same baseline

---

## 🚀 **Common Commands**

```bash
# Install dependencies
pnpm install

# Development mode
pnpm dev

# Build app only
pnpm build

# Build packages + app
pnpm run build:all

# Lint code
pnpm lint
```

---

## 📦 **What's in Each Folder**

### **src/** - LDC Portal Application
The actual LDC Portal app source code:
- `main.jsx` - Entry point, sets up routing & baseline packages
- `components/` - LoadingScreen, Sidebar, etc.
- `context/` - AppContext with state management
- `pages/` - Dashboard, StaffEntries, StaffManagement, Charts

### **packages/@rfhl/** - Baseline Packages
Reusable packages for this and future projects:
- `@rfhl/types` - TypeScript type definitions
- `@rfhl/data` - Dataverse CRUD operations
- `@rfhl/audit` - Audit trail logging
- `@rfhl/rbac` - User service & access control
- `@rfhl/ui` - SmartTimeInput + ECharts theme

### **configs/** - Configuration
- `ldc.config.js` - LDC Portal app configuration
- `template.config.js` - Template for new apps

### **.cursor/rules/** - AI Guidance
Prescriptive rules for Cursor AI:
- Architecture patterns
- Naming conventions
- Error handling
- Testing guidelines

### **dist/** - Build Output
- `index.html` - Single-file build (1.39 MB, 442 KB gzipped)
- Ready for Dataverse deployment

---

## 🧹 **What's Archived**

Everything in `_archive_old_ldc/` is OLD and unused:
- Old src/ folder (pre-baseline)
- Old documentation
- Old config structures
- apps/ folder (after flattening)
- Old AI tool folders (.claude, .continue)

**Don't use these files - they're kept only for reference!**

---

## 🎓 **Philosophy**

### **Config-Driven**
All app settings in `configs/ldc.config.js`:
- App name, branding, colors
- Table names, publisher prefix
- Feature flags
- Routes & RBAC rules

### **AI-Optimized**
- `.cursor/rules/` guide AI behavior
- `.ai/` docs explain architecture
- `memory/` tracks decisions over time
- Consistent patterns everywhere

### **Maintainable**
- Flat structure (no deep nesting)
- Clear separation of concerns
- Baseline packages are isolated
- Everything is documented

---

## 📊 **Build Output**

Current build:
- **Version:** 1.0.2
- **Size:** 1.39 MB (442 KB gzipped)
- **Format:** Single HTML file
- **Status:** ✅ Ready for deployment

---

## 🔗 **Related Documentation**

- [README.md](README.md) - Main project docs
- [PROJECT_STATUS.md](PROJECT_STATUS.md) - Build session log
- [SUMMARY.md](SUMMARY.md) - Project summary
- [NEXT_SESSION.md](NEXT_SESSION.md) - Testing guide

---

**Last Updated:** October 7, 2025  
**Status:** Clean & Production-Ready ✅



