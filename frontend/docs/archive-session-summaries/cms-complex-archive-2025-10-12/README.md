# RFHL Portal Config CMS

**Visual Configuration Editor for RFHL Portal Builder**

## Overview

The Config CMS is a local web application that provides a visual interface for editing the portal's configuration files. It runs on your local machine and directly modifies the config files in the project.

## Architecture

```
cms/
├── server/              # Node.js/Express backend
│   ├── index.js        # Main server entry point
│   ├── routes/         # API routes for config operations
│   ├── services/       # Business logic for config management
│   └── utils/          # Helper utilities
├── client/             # React frontend (CMS UI)
│   ├── src/
│   │   ├── pages/      # CMS pages (choice fields, tables, etc.)
│   │   ├── components/ # Reusable UI components
│   │   ├── services/   # API client for backend
│   │   └── utils/      # Frontend utilities
│   ├── public/
│   └── package.json
├── shared/             # Shared code between server and client
│   ├── types/          # TypeScript types
│   └── constants/      # Shared constants
└── README.md           # This file

## Features

### 1. Choice Field Editor
- View all choice fields
- Add/edit/delete choice options
- Reorder options
- Bulk import/export

### 2. Relationship Manager
- Visual relationship editor
- Drag & drop interface
- Relationship validation
- Mapping preview

### 3. Table & Field Manager
- Create new tables
- Define fields with metadata
- Configure field types
- Preview schema

### 4. Branding Editor
- Color picker for theme
- Logo upload
- Live preview
- CSS generation

### 5. Form Builder
- Visual form designer
- Field placement
- Validation rules
- Preview mode

### 6. Schema Exporter
- Generate Dataverse schema JSON
- Validation & preview
- Export for Phase 3

## Tech Stack

- **Backend:** Node.js + Express
- **Frontend:** React 18 + TailwindCSS
- **Database:** Direct JSON file manipulation
- **Real-time Preview:** WebSocket for live updates

## Getting Started

```bash
# Install dependencies
cd cms
npm install

# Start the CMS server
npm run dev

# Open in browser
# http://localhost:3001
```

## Usage

1. Run `npm run cms` from project root
2. CMS opens at `http://localhost:3001`
3. Make changes visually
4. Changes save directly to config files
5. See live preview in portal at `http://localhost:5173`
6. Build and deploy portal when ready

## Development

```bash
# Run in development mode (hot reload)
npm run dev

# Build for production
npm run build

# Run tests
npm test
```

## Security

⚠️ **IMPORTANT:** The CMS is designed for LOCAL USE ONLY. Never expose it to the internet as it has direct file system access.

## Architecture Decisions

### Why Local?
- Direct file access (no complex sync)
- Faster development
- No deployment overhead
- Git-based version control

### Why Separate from Portal?
- Different concerns (editing vs. runtime)
- Independent versioning
- Cleaner separation
- Can be optional

### Why JSON Files?
- Simple to edit
- Git-friendly
- No database needed
- Easy to backup

## File Operations

The CMS directly modifies config files in:
- `configs/` - All configuration files
- `src/database/` - Local database files

All changes are:
- ✅ Validated before writing
- ✅ Backed up automatically
- ✅ Git-trackable
- ✅ Immediately reflected in portal

## Next Steps

See `docs/PHASE-2-IMPLEMENTATION.md` for detailed implementation plan.




