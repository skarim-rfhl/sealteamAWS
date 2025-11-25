# RFHL Portal CMS - Quick Start

## What Is This?

A simple local web app to edit your portal's configuration files visually instead of manually editing JSON.

Think of it as: **"File Editor with a Nice UI"** 🎨

## How It Works

```
┌─────────────────────┐
│  Your Browser       │
│  (Port 3002)        │  ← Pretty UI to click buttons
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Local Server       │
│  (Port 3001)        │  ← Reads/writes JSON files
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Project Files      │
│  src/database/      │  ← Your actual config files
│  configs/           │
└─────────────────────┘
```

It's literally just:
1. You click "Add Option" in the browser
2. Browser tells local server "hey, add this to branch.json"
3. Server edits `src/database/choiceFields/branch.json`
4. Done! File saved, Git tracks it

**No database, no cloud, no deployment, no auth, no nothing.**

## Getting Started

### 1. Install Dependencies

```bash
# From project root
npm run cms
```

This will:
- Install CMS dependencies
- Start the file helper server (port 3001)
- Start the CMS UI (port 3002)

### 2. Open CMS

Browser opens automatically at: **http://localhost:3002**

### 3. Edit Configs

Click around, add options, save changes. That's it!

### 4. See Changes

Your config files update immediately. Check Git to see the diff!

## What Can You Do?

### ✅ Available Now

**Choice Fields Editor:**
- View all 10 choice fields
- Add new options (value + label)
- Delete existing options
- See option counts

**Relationships Viewer:**
- View all 3 relationships
- See mapping counts
- Inspect parent→child mappings

**Schema Exporter:**
- Generate complete Dataverse schema JSON
- Download for Phase 3
- Copy to clipboard

### 🚧 Coming Soon

- Visual relationship mapper (drag & drop)
- Table & field definitions editor
- Branding editor
- Form builder

## Ports

- **3001** - File helper server (Node.js/Express)
- **3002** - CMS UI (React/Vite)
- **5173** - Portal (your main app)

## Files Modified

When you use the CMS, it modifies:
- `src/database/choiceFields/*.json` - Choice field options
- `src/database/relationships/*.json` - Relationship mappings
- `configs/**/*.js` - Portal configs (coming soon)

## Safety

✅ **Git-Tracked** - All changes show in Git, easy to revert
✅ **Local Only** - Never exposed to internet
✅ **Direct Edits** - No sync issues, just file writes
✅ **Instant** - Changes happen immediately

## Workflow

```bash
# Terminal 1: Run portal
npm run dev

# Terminal 2: Run CMS
npm run cms

# Edit in CMS → See live in portal → Commit to Git!
```

That's it! Simple, local, Git-friendly. 🎉




