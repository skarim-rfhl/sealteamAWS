# Config Editor (CMS) - Usage Guide

**Status:** ✅ **COMPLETE & OPERATIONAL** (All 6 tabs fully functional)  
**Last Updated:** 2025-10-13

---

## 🎯 Purpose

The Config Editor is a **development-only** visual interface for managing portal configurations and generating AI-readable change instructions. It eliminates the need for manual config editing and provides a structured way to communicate changes to AI assistants.

## ✅ Key Features

1. **✅ Full Visual Editor**: Edit ALL configs through intuitive UI (tables, fields, choices, relationships, branding, features)
2. **✅ Real-Time Change Tracking**: Automatic diff tracking between original and edited state
3. **✅ Smart AI Instruction Generator**: Creates accurate JSON with correct file paths
4. **✅ Dataverse Schema Exporter**: Generates Dataverse import schema for Power Apps
5. **✅ Dev-Only Protection**: Never included in production builds (100% safe)

## 🚀 How to Access

### In Development Mode

1. Start the dev server: `pnpm dev`
2. Navigate to `http://localhost:5173/#/config-editor`
3. Or click "⚙️ Config Editor (DEV)" in the sidebar

### Production Builds

- The Config Editor is **automatically excluded** from production builds
- Route `/config-editor` returns null in production
- Sidebar link only appears in dev mode

## 📋 Usage Workflow

### 1. **Browse Configs**

Click tabs to view/edit different config sections:

| Tab | What You Can Edit | Features |
|-----|-------------------|----------|
| **Tables** | Entity names | 2-dropdown, prefix badge, add/edit/delete |
| **Fields** | Field definitions | 2-dropdown (table→field), conditional fields, prefix badge |
| **Choices** | Dropdown options | 2-dropdown + search, edit value/label pairs |
| **Relationships** | Field mappings | Visual mapper, checkbox grids, human-readable labels |
| **Branding** | Colors, logos, company | Real field names, accurate file paths, color pickers |
| **Features** | Feature flags | Boolean toggles (audit, rbac, export, charts, etc.) |

### 2. **Edit Configs**

1. Click **"Edit [Tab Name]"** button
2. Make changes through the visual form
3. Click **"Save Changes"** or **"Cancel"**
4. Changes tracked in memory (no files modified yet)

**Example edits:**
- Change app colors (Branding tab)
- Add new branch location (Choices tab → branch)
- Toggle features on/off (Features tab)
- Add new table (Tables tab)
- Edit field properties (Fields tab)
- Map relationships (Relationships tab)

### 3. **Generate AI Instructions**

When changes are made:

1. Click "Generate AI Instructions (X)" button
2. Downloads JSON file: `config-changes-YYYY-MM-DD-X-changes.json`
3. Provide file to AI: `@config-changes-2025-10-12-5-changes.json make these changes`
4. AI reads the structured instructions and applies changes following project patterns

### 4. **Export Dataverse Schema**

To create Dataverse entities from your configs:

1. Click "Export Dataverse Schema" button
2. Downloads JSON file: `dataverse-schema-YYYY-MM-DD.json`
3. Upload to Power Apps web resource
4. Run script to create entities in Dataverse

## 📄 AI Instruction Format

The generated JSON includes:

```json
{
  "version": "1.0",
  "timestamp": "2025-10-12T10:30:00Z",
  "projectContext": {
    "name": "RFHL Portals Baseline",
    "architecture": "Config-driven, AI-forward",
    "rulesLocation": ".cursor/rules/",
    "configsLocation": "configs/"
  },
  "criticalRules": [
    "ALWAYS follow .cursor/rules/CORE.mdc principles",
    "NEVER hardcode values - use configs/",
    "ALWAYS run `pnpm build` after changes"
  ],
  "summary": {
    "totalChanges": 5,
    "affectedFiles": ["configs/schema/tables.js", "configs/visual/branding.js"]
  },
  "changes": [
    {
      "id": 1,
      "type": "modify",
      "file": "configs/visual/branding.js",
      "section": "primaryColor",
      "changeDescription": "Changed primaryColor from \"#1a7fa0\" to \"#2563eb\"",
      "aiInstructions": "In configs/visual/branding.js, change primaryColor from \"#1a7fa0\" to \"#2563eb\"",
      "before": "#1a7fa0",
      "after": "#2563eb"
    }
  ],
  "postChangeChecklist": [
    "[ ] All changes applied following project patterns",
    "[ ] Build passes: `pnpm build`",
    "[ ] Verified in dev mode"
  ]
}
```

## 🔧 Technical Details

### File Structure

- **Page**: `src/pages/ConfigEditor.jsx`
- **Route**: `/config-editor` (dev-only)
- **Guard**: `if (!import.meta.env.DEV) return null;`

### State Management

- `originalConfig`: Loaded from `configs/index.js` (immutable)
- `editedConfig`: In-memory edits (mutable)
- `changes`: Calculated diff (useMemo)

### Change Tracking

Uses deep object diffing to detect:
- **Add**: New config values
- **Modify**: Changed existing values
- **Delete**: Removed config values

### Security

- ✅ No file system access (browser-only)
- ✅ No server required (client-side)
- ✅ No production risk (dev-only code)
- ✅ No Dataverse writes (export-only)

## 🎯 Benefits

### For Developers

1. **Visual Config Management**: No need to manually edit JS files
2. **Change Preview**: See exactly what will change before committing
3. **Error Prevention**: Structured changes reduce typos and mistakes

### For AI

1. **Structured Instructions**: JSON format is easy to parse and understand
2. **Complete Context**: Includes project rules and patterns
3. **Verification Steps**: Built-in checklist ensures proper application

### For Teams

1. **Collaboration**: Share change files for review before applying
2. **Audit Trail**: JSON files serve as documentation of config evolution
3. **Consistency**: AI applies changes following project standards

## 🎯 Key Improvements (Oct 2025)

### **Accurate File Path Detection**
- Smart detection: `company.*` fields → `configs/core/company.js`
- Color fields → `configs/visual/branding.js`
- No more wrong file paths in generated JSON!

### **Real Field Names Only**
- Uses actual config field names (not made-up names)
- `accentColor` (not "secondaryColor")
- `company.name` (not "companyShortName")
- AI can apply changes without confusion

### **2-Dropdown Navigation**
- For large datasets (58+ options)
- Select category → Select item → Edit
- Search functionality for choice fields

### **No Unnecessary Wrappers**
- Clean, direct input rendering
- Removed FormField containers
- Faster, simpler UI

---

## 🚀 Future Enhancements

1. **Live Preview**: See color/branding changes in real-time
2. **Validation**: Pre-flight checks before generating instructions
3. **History**: Track all generated instruction files
4. **Undo/Redo**: Step through changes
5. **Import/Export**: Save config snapshots

## 📚 Related Documentation

- **`docs/guides/development/config-editor-patterns.md`** - Learned patterns for consistency
- **`docs/guides/development/ai-config-changes-guide.md`** - How AI can make config changes directly
- **`docs/reference/CONFIG-DRIVEN-COMPLETE-GUIDE.md`** - Config system overview
- **`.cursor/rules/CORE.mdc`** - Core config-driven principles
- **`configs/index.js`** - The master config file (shows all imports/exports)

---

**Status**: ✅ **COMPLETE & TESTED** (All 6 tabs operational, accurate JSON generation)  
**Next**: Phase 3 - Dataverse Schema Management & Web Resource

