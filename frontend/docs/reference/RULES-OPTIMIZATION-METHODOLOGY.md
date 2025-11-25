# Rules Optimization Methodology

**Date**: 2025-01-13  
**Version**: 1.0  
**Status**: ✅ Complete & Transferable

## Overview

This document provides a complete methodology for optimizing rules systems across any project. It was developed and validated through the optimization of three projects: RFHL Baseline, CCU2, and Compliance Portal.

## The Optimization Process

### Phase 1: Audit Current State

**Objective**: Understand what exists and what's missing

**Steps**:
1. **Count existing rules** - List all `.mdc` files
2. **Check metadata status** - Which rules have YAML frontmatter?
3. **Measure verbosity** - Count lines per rule
4. **Identify missing rules** - Compare against baseline set
5. **Document architecture differences** - Tech stack, domain, patterns

**Deliverable**: Audit report with metrics and gaps

### Phase 2: Create Missing Rules

**Objective**: Fill gaps with focused, metadata-rich rules

**Steps**:
1. **Create INDEX.mdc** - Central routing hub
2. **Create FIELD-ADDITION.mdc** - Complete lifecycle process
3. **Create UI-UX-RULES.mdc** - Modern UI/UX patterns
4. **Create DATAVERSE-BASICS.mdc** - Type safety and audit patterns
5. **Adapt for architecture** - TypeScript, Zustand, React Context, etc.

**Deliverable**: Complete set of focused rules

### Phase 3: Optimize Existing Rules

**Objective**: Add metadata, reduce verbosity, improve cross-references

**Steps**:
1. **Add YAML frontmatter** - description, globs, alwaysApply
2. **Reduce line count** - Target <150 lines per rule
3. **Add cross-references** - Link to related rules and guides
4. **Merge related rules** - Combine DOC-SELF-HEALING into DOCUMENTATION
5. **Update content** - Make more concise and actionable

**Deliverable**: Optimized existing rules

### Phase 4: Update Memory System

**Objective**: Reflect optimization completion in project memory

**Steps**:
1. **Update project.yml** - Status, completion items, date
2. **Add ADR** - Document optimization process
3. **Update completion percentage** - Reflect 100% status
4. **Add new completion items** - Rules optimization, field addition lifecycle

**Deliverable**: Updated memory system

### Phase 5: Validate and Document

**Objective**: Ensure everything works and document results

**Steps**:
1. **Run build test** - Ensure no errors introduced
2. **Check metadata** - All rules have proper frontmatter
3. **Verify cross-references** - Links work correctly
4. **Create summary document** - Document what was accomplished
5. **Update handoff** - Prepare for next session

**Deliverable**: Validation report and summary document

## Rule Templates

### Standard YAML Frontmatter

```yaml
---
description: "Brief description of what this rule covers. Load when: specific trigger conditions."
globs: src/**, configs/**, types/**
alwaysApply: false
---
```

### INDEX.mdc Template

```markdown
---
description: Start here - Quick routing only
globs: **/*
alwaysApply: true
---

# START HERE - [PROJECT NAME]

## 🎯 **USER COMMANDS - RECOGNIZE THESE!**

### **If user says: "update handoff" or "prepare for next session"**
→ Update `docs/NEXT-SESSION-HANDOFF.md` with:
- What we accomplished this session
- Current project status
- What next AI should do (PRIMARY TASK)

→ Then commit all changes with a detailed description:
- Use `git add -A` to stage everything
- Write a comprehensive commit message explaining what was accomplished
- Include session highlights and next session priority

### **If user @mentions these files at start:**
- `@memory/project.yml` + `@docs/NEXT-SESSION-HANDOFF.md`
- **ACTION:** Read both carefully, start the priority task from handoff doc

---

## 🚀 New Session?
1. `memory/project.yml` - Project context (read this FIRST - 30 sec)
2. `docs/NEXT-SESSION-HANDOFF.md` - Current state & priorities
3. `.cursor/rules/CORE.mdc` - 9 essential rules
4. `.cursor/rules/COMPREHENSIVE-GUIDES.mdc` - Guide to all comprehensive references
5. `.cursor/rules/DOCUMENTATION.mdc` - Self-healing docs with quality controls
6. `.cursor/rules/DATAVERSE.mdc` - Dataverse integration rules (CRITICAL!)
7. `.cursor/rules/DATAVERSE-BASICS.mdc` - Dataverse type safety and audit patterns
8. `.cursor/rules/FIELD-ADDITION.mdc` - Field/table addition lifecycle (CRITICAL!)
9. `.cursor/rules/UI-UX-RULES.mdc` - UI/UX patterns and component guidelines
10. `.cursor/rules/MEMORY.mdc` - How to use memory system
11. `.cursor/rules/WORKFLOW.mdc` - Token optimization
12. `.cursor/rules/REFACTOR-SAFETY.mdc` - CRITICAL: Refactoring protection
13. `.cursor/rules/DEBUG-CONTROL.mdc` - Debug logging control system
14. `.cursor/rules/REACT-BEST-PRACTICES.mdc` - React focus and event management
15. `.cursor/rules/CHARTS.mdc` - Interactive charts development patterns
16. `.cursor/rules/BAR-CHART.mdc` - Bar chart implementation guidelines

## 📋 Quick Refs - **COMPREHENSIVE GUIDES** (MUST USE!)

### Core References:
- Components: `src/components/` (or `src/components/index.js`)
- Types: `src/types/` (if TypeScript)
- Store: `src/store/` (if Zustand)
- Services: `src/services/` (Data operations)
- UI/UX: `docs/UI-UX-DESIGN-SYSTEM.md`

### 🔥 Comprehensive Technical Guides (Read BEFORE working):
1. **Dataverse**: `docs/reference/DATAVERSE-COMPLETE-GUIDE.md` (or `DATAVERSE-INTEGRATION-GUIDE.md`)
2. **Config-Driven**: `docs/reference/CONFIG-DRIVEN-COMPLETE-GUIDE.md`
3. **Performance**: `docs/reference/PERFORMANCE-OPTIMIZATION-GUIDE.md`
4. **State Management**: `docs/reference/STATE-MANAGEMENT-GUIDE.md`
5. **Components**: `docs/reference/COMPONENT-SYSTEM-GUIDE.md`
6. **Theme/Styling**: `docs/reference/THEME-SYSTEM-GUIDE.md`
7. **Interactive Charts**: `docs/guides/development/INTERACTIVE-CHARTS-DEVELOPMENT-GUIDE.md`
8. **Form Fields**: `docs/reference/FORM-FIELD-CHECKLIST.md`
9. **Form Styling**: `docs/reference/FORM-FIELD-STYLING-GUIDE.md`
10. **React Best Practices**: `.cursor/rules/REACT-BEST-PRACTICES.mdc`
11. **Generic Bar Chart**: `docs/reference/GENERIC-BARCHART-GUIDE.md`
12. **Field Addition**: `docs/reference/FIELD-TABLE-ADDITION-COMPLETE-GUIDE.md`

### 📖 Quick Troubleshooting:
- `docs/reference/TROUBLESHOOTING-QUICK.md` (Check FIRST for bugs!)

### 👨‍💻 For Humans (YOU!):
- `docs/DEVELOPER-COMMANDS.md` (Commands to control AI)
- `docs/AI-PROMPTING-GUIDE.md` (How to write effective prompts)

### 🐛 Debugging & Troubleshooting:
- `.cursor/rules/DEBUG-CONTROL.mdc` (Debug logging control system)
- `docs/reference/TROUBLESHOOTING-QUICK.md` (Check FIRST for bugs!)

## 🎯 Working on Specific Feature?
- **Dataverse**: READ `DATAVERSE-COMPLETE-GUIDE.md` FIRST!
- **Config changes**: READ `CONFIG-DRIVEN-COMPLETE-GUIDE.md` FIRST!
- **Performance**: READ `PERFORMANCE-OPTIMIZATION-GUIDE.md` FIRST!
- **State/Context**: READ `STATE-MANAGEMENT-GUIDE.md` FIRST!
- **UI/Components**: READ `COMPONENT-SYSTEM-GUIDE.md` FIRST!
- **Colors/Theme**: READ `THEME-SYSTEM-GUIDE.md` FIRST!
- **Charts/InteractiveCharts**: READ `INTERACTIVE-CHARTS-DEVELOPMENT-GUIDE.md` FIRST! (See `.cursor/rules/CHARTS.mdc`)
- **Form Styling/Centering**: READ `FORM-FIELD-STYLING-GUIDE.md` FIRST!
- **Adding Bar Charts**: READ `GENERIC-BARCHART-GUIDE.md` FIRST! (See `.cursor/rules/BAR-CHART.mdc`)
- **Adding Fields/Tables**: READ `FIELD-TABLE-ADDITION-COMPLETE-GUIDE.md` FIRST! (See `.cursor/rules/FIELD-ADDITION.mdc`)

**Rule:** ALWAYS read relevant guide BEFORE starting work!

**That's it. No routing maze.**

---

## 🏗️ **[PROJECT NAME] SPECIFICS**

### **Architecture:**
- **[Tech Stack]** (React + TypeScript + Zustand, React + Context, etc.)
- **[Key Architecture]** (Universal Data Source, Config-driven, etc.)
- **[Domain]** (Compliance, LDC, CCU, etc.)

### **Key Differences from RFHL Baseline:**
- **[State Management]**: [Zustand store, React Context, etc.]
- **[Type Safety]**: [TypeScript interfaces, JavaScript, etc.]
- **[Domain]**: [Compliance/audit workflows, LDC loan processing, etc.]
- **[Data Sources]**: [Multiple backend switching, single Dataverse, etc.]

### **File Structure:**
```
src/
├── components/     # [TypeScript + baseline JS components, or React components]
├── types/          # [TypeScript definitions, or not applicable]
├── store/          # [Zustand state management, or not applicable]
├── services/       # Data operations
├── pages/          # Page components
└── contexts/       # [React contexts, or not applicable]
```

### **When Working with [Project Name]:**
- Reference `src/types/` for TypeScript interfaces (if applicable)
- Use [Zustand store patterns, React Context patterns, etc.]
- Follow [Universal Data Source Architecture, Config-driven patterns, etc.]
- Maintain [compliance/audit domain context, LDC domain context, etc.]
- Preserve existing functionality (NEVER break!)

---

**Remember:** This is a [PROJECT NAME] with [ARCHITECTURE] architecture!
```

### FIELD-ADDITION.mdc Template

```markdown
---
description: "Complete field/table addition lifecycle. Load when: user says 'add field', 'add column', 'add table', 'create field', or when AI detects field addition intent."
globs: src/**, [types/**, store/**] (adapt for architecture)
alwaysApply: false
---

# FIELD ADDITION RULES - MANDATORY PROCESS

## 🚨 CRITICAL: Missing Even ONE Step Causes Data Loss!

**Based on real production experience:** Field addition requires updates in **10 touchpoints**. Missing any single touchpoint causes silent data loss or display failures.

---

## 📚 MANDATORY: Read This Guide FIRST

**Before adding ANY field or table:**

1. **Read:** `docs/reference/FIELD-TABLE-ADDITION-COMPLETE-GUIDE.md` (5 min scan)
2. **Check:** `docs/reference/FIELD-ADDITION-QUICK-REF.md` (1 min)
3. **Understand:** The 10-step process is NON-NEGOTIABLE

**If user reports field not working:** Check TROUBLESHOOTING-QUICK.md first!

---

## 🎯 The 10-Step Process (MANDATORY)

**AI MUST follow ALL 10 steps for EVERY field addition:**

1. **Create in Dataverse** - Field must exist in Dataverse first
2. **[Schema Definition/TypeScript Interface]** - Add to `[configs/schema/fields/[entity].js, src/types/[entity].ts]`
3. **Schema Mappings** - Add to `[configs/schema/dataverseSchema.js, src/services/schema.ts]` + SAFE_SELECT_FIELDS
4. **Data Loading** - Add to `[src/services/CentralizedDataManager.js, src/services/[entity]Service.ts]` query
5. **Data Transformation** - Add to `[src/services/DataTransformers.js, src/services/dataTransformers.ts]`
6. **CRUD Operations** - Add to `[src/services/EntryDataManager.js, src/services/[entity]Service.ts]`
7. **[Add Form/Zustand Store]** - Add to `[src/pages/AddEntry.jsx, src/pages/Add[Entity].tsx]` (state + JSX + submission)
8. **Edit Form** - Add to `[src/pages/EditEntry.jsx, src/pages/Edit[Entity].tsx]` (state + JSX + load + save)
9. **Details Display** - Add to `[src/pages/EntryDetails.jsx, src/pages/[Entity]Details.tsx]`
10. **[Audit Trail/Zustand Store]** - Add to `[src/services/AuditTrailService.js, src/store/[entity]Store.ts]`

**Missing ANY step = Silent data loss!**

---

## 🔧 Field Type Patterns

### Text Fields
```[javascript/typescript]
// [Schema/TypeScript Interface]
[fieldName: {
  logicalName: Qe("fieldname"),
  type: "Text",
  dataverseType: "StringAttributeMetadata"
}]

// [Form]
<Input 
  value={formData.fieldName} 
  onChange={[handleInputChange, (e) => setFormData(prev => ({ ...prev, fieldName: e.target.value }))]} 
/>

// [Transformation]
fieldName: entry.fieldname || ''
```

### Choice Fields
```[javascript/typescript]
// [Schema/TypeScript Interface]
[fieldName: {
  logicalName: Qe("fieldname"),
  type: "Choice",
  options: qi.fieldNameChoices,
  dataverseType: "PicklistAttributeMetadata"
}]

// [Form]
<SearchableDropdown 
  value={formData.fieldName} 
  onChange={(value) => setFormData(prev => ({ ...prev, fieldName: value }))} 
/>

// [Transformation]
fieldName: getOptionSetValue(entry, [F.staffEntry.fieldName, 'fieldname'], 'Not Set')
```

### Lookup Fields
```[javascript/typescript]
// [Schema/TypeScript Interface]
[fieldName: {
  logicalName: Qe("fieldname"),
  type: "Lookup",
  targetEntity: "[sk_staff_management, target_table]",
  dataverseType: "LookupAttributeMetadata"
}]

// [Query (CRITICAL!)]
'[sk_fieldname, fieldname]', '_[sk_fieldname, fieldname]_value', // Add both!
[sk_fieldname, fieldname]($select=[sk_name, name]), // Add to $expand

// [Form]
<SearchableDropdown 
  value={formData.fieldName} 
  onChange={(value) => setFormData(prev => ({ ...prev, fieldName: value }))} 
/>

// [Transformation]
fieldName: entry.[sk_fieldname, fieldname]?.[sk_name, name] || ''

// [CRUD (CRITICAL!)]
if ([entryData, findingData].fieldName && [entryData, findingData].fieldName.trim() !== '') {
  const matchingRecord = lookupCache.get([entryData, findingData].fieldName);
  if (matchingRecord) {
    dataverseData['[sk_fieldname, fieldname]@odata.bind'] = `/[sk_target_table, target_table](${matchingRecord.id})`;
  }
}
```

### DateTime Fields
```[javascript/typescript]
// [Schema/TypeScript Interface]
[fieldName: {
  logicalName: Qe("fieldname"),
  type: "DateTime",
  format: "DateAndTime",
  dataverseType: "DateTimeAttributeMetadata"
}]

// [Form State]
fieldName: "",
fieldNameDate: "",
fieldNameTime: "",

// [Form JSX]
<DateInput 
  value={formData.fieldNameDate} 
  onChange={[(value) => handleInputChange({ target: { name: 'fieldNameDate', value } }), (value) => setFormData(prev => ({ ...prev, fieldNameDate: value }))]} 
/>
<SmartTimeInput 
  name="fieldNameTime" 
  value={formData.fieldNameTime} 
  onChange={[handleInputChange, (e) => setFormData(prev => ({ ...prev, fieldNameTime: e.target.value }))]} 
/>

// [Transformation]
fieldName: entry.[sk_fieldname, fieldname] || ''
```

---

## 🚨 Common Mistakes (AVOID THESE!)

### Mistake 1: Missing from Query
```[javascript/typescript]
// ❌ WRONG - Field not in query
const coreFields = ['[sk_name, title]', '[sk_date, status]']; // Missing new field

// ✅ CORRECT - Field in query
const coreFields = ['[sk_name, title]', '[sk_date, status]', '[sk_fieldname, fieldname]', '_[sk_fieldname, fieldname]_value'];
```

### Mistake 2: Missing Lookup Expansion
```[javascript/typescript]
// ❌ WRONG - Lookup not expanded
$expand=[sk_Staff_Name, assignedTo]($select=[sk_name, name])

// ✅ CORRECT - Lookup expanded
$expand=[sk_Staff_Name, assignedTo]($select=[sk_name, name]),[sk_fieldname, fieldname]($select=[sk_name, name])
```

### Mistake 3: Wrong CRUD Format
```[javascript/typescript]
// ❌ WRONG - Sending string to lookup field
dataverseData['[sk_fieldname, fieldname]'] = [entryData, findingData].fieldName; // String!

// ✅ CORRECT - Using @odata.bind for lookup
dataverseData['[sk_fieldname, fieldname]@odata.bind'] = `/[sk_target_table, target_table](${recordId})`;
```

### Mistake 4: Missing from [Submission/Zustand Store]
```[javascript/typescript]
// ❌ WRONG - Field not in [submission/store]
const [submissionData, store] = { ...formData }; // Missing field

// ✅ CORRECT - Field explicitly included
const [submissionData, store] = { 
  ...formData,
  fieldName: formData.fieldName // Explicit inclusion
};
```

---

## 🔍 Validation Checklist (AI MUST CHECK)

**After each field addition:**

- [ ] Field exists in Dataverse
- [ ] Field defined in [schema config/TypeScript interface]
- [ ] Field mapped in [dataverseSchema.js/schema.ts]
- [ ] Field in SAFE_SELECT_FIELDS
- [ ] Field in query $select
- [ ] Field in query $expand (if lookup)
- [ ] Field transformed in [DataTransformers.js/dataTransformers.ts]
- [ ] Field handled in CRUD operations
- [ ] Field added to [AddEntry form/Zustand store]
- [ ] Field added to Edit form
- [ ] Field displayed in Details page
- [ ] Field tracked in [audit trail/Zustand store]
- [ ] Build passes (`[pnpm/npm] build`)
- [ ] Test in Dataverse

---

## 🚀 Quick Validation Commands

```bash
# Check all touchpoints
grep -r "fieldName" [configs/schema/, src/types/]
grep -r "fieldName" [src/services/CentralizedDataManager.js, src/services/]
grep -r "fieldName" [src/services/DataTransformers.js, src/services/dataTransformers.ts]
grep -r "fieldName" [src/services/EntryDataManager.js, src/services/[entity]Service.ts]
grep -r "fieldName" [src/pages/AddEntry.jsx, src/pages/Add[Entity].tsx]
grep -r "fieldName" [src/pages/EditEntry.jsx, src/pages/Edit[Entity].tsx]
grep -r "fieldName" [src/pages/EntryDetails.jsx, src/pages/[Entity]Details.tsx]
grep -r "fieldName" [src/services/AuditTrailService.js, src/store/[entity]Store.ts]

# Validate build
[pnpm/npm] build
```

---

## 🎯 AI Automation Rules

### What AI Can Auto-Detect:
- Field type from context ("add text field" → Text)
- Entity name from request ("add to [staff entries/audit findings]" → [sk_staff_entry/AuditFinding])
- Display location from description ("in [supervisor/compliance] section")

### What AI Must Do Manually:
- Create fields in Dataverse (requires admin access)
- Test in actual Dataverse environment
- Verify field names match exactly

### AI Response Pattern:
```
User: "Add a new field called 'reviewer' to [staff entries/audit findings]"

AI: "I'll add the 'reviewer' field following the 10-step process:
1. ✅ Field type detected: Lookup (to staff management)
2. ✅ Entity: [sk_staff_entry/AuditFinding]
3. ✅ Display: In main form section
4. 🔄 Following FIELD-TABLE-ADDITION-COMPLETE-GUIDE.md
5. 🔄 Implementing all 10 touchpoints
6. 🔄 Running validation after completion
7. 🔄 Testing in Dataverse
8. ✅ Will report results"
```

---

## 📚 Documentation References

- **Complete Guide:** `docs/reference/FIELD-TABLE-ADDITION-COMPLETE-GUIDE.md`
- **Quick Reference:** `docs/reference/FIELD-ADDITION-QUICK-REF.md`
- **Form Fields:** `docs/reference/FORM-FIELD-CHECKLIST.md`
- **Dataverse:** `docs/reference/[DATAVERSE-COMPLETE-GUIDE.md, DATAVERSE-INTEGRATION-GUIDE.md]`
- **Troubleshooting:** `docs/reference/TROUBLESHOOTING-QUICK.md`

---

## ✅ Success Indicators

**Field addition succeeds when:**

- ✅ Field displays in Details page (not "Not set")
- ✅ Field saves from Add form
- ✅ Field loads in Edit form (pre-populated)
- ✅ Field updates from Edit form
- ✅ Field tracked in [audit trail/Zustand store]
- ✅ Build passes without errors
- ✅ No console errors
- ✅ Data persists in Dataverse

---

## 🚨 Emergency Troubleshooting

**If field not displaying:**
1. Check steps 3-5 ([schema, query, transformers])
2. Check cache version bumped
3. Check $expand for lookup fields

**If field not saving:**
1. Check steps 6-8 ([CRUD, forms, store])
2. Check lookup fields use @odata.bind
3. Check field in submission payload

**If build errors:**
1. Check step 2 ([schema definition/TypeScript interface])
2. Check import statements
3. Check field helpers

---

**Remember:** The 10-step process is NON-NEGOTIABLE. Missing even ONE step causes data loss!
```

## Architecture Adaptation Strategies

### For TypeScript + Zustand Projects

**Replace**:
- `configs/schema/fields/[entity].js` → `src/types/[entity].ts`
- `src/services/CentralizedDataManager.js` → `src/services/[entity]Service.ts`
- `src/services/DataTransformers.js` → `src/services/dataTransformers.ts`
- `src/services/EntryDataManager.js` → `src/services/[entity]Service.ts`
- `src/pages/AddEntry.jsx` → `src/pages/Add[Entity].tsx`
- `src/pages/EditEntry.jsx` → `src/pages/Edit[Entity].tsx`
- `src/pages/EntryDetails.jsx` → `src/pages/[Entity]Details.tsx`
- `src/services/AuditTrailService.js` → `src/store/[entity]Store.ts`

**Add**:
- TypeScript interface definitions
- Zustand store patterns
- Type safety patterns
- Universal Data Source Architecture patterns

### For React Context Projects

**Keep**:
- `configs/schema/fields/[entity].js`
- `src/services/CentralizedDataManager.js`
- `src/services/DataTransformers.js`
- `src/services/EntryDataManager.js`
- `src/pages/AddEntry.jsx`
- `src/pages/EditEntry.jsx`
- `src/pages/EntryDetails.jsx`
- `src/services/AuditTrailService.js`

**Add**:
- React Context patterns
- Config-driven patterns
- Dataverse integration patterns

### For Different Domains

**Compliance Portal**:
- Audit findings, compliance tracking
- Manager approval workflows
- Subsidiary action portals
- Regulatory compliance patterns

**LDC Portal**:
- Loan documentation center
- Staff management
- Entry processing
- Financial workflow patterns

**CCU Portal**:
- A19 relegation case management
- Debtor management
- Facility tracking
- Legal compliance patterns

## Success Criteria

### Rules System Optimization

**All projects should have**:
- ✅ 15 focused rules with proper metadata
- ✅ INDEX.mdc as central routing hub
- ✅ FIELD-ADDITION.mdc for complete lifecycle
- ✅ UI-UX-RULES.mdc for modern patterns
- ✅ DATAVERSE-BASICS.mdc for type safety
- ✅ Cross-references between rules
- ✅ Architecture-specific adaptations

### Memory System

**All projects should have**:
- ✅ Updated project.yml with 100% completion status
- ✅ ADR documenting optimization process
- ✅ Completion items reflecting rules optimization
- ✅ Current date and version

### Validation

**All projects should pass**:
- ✅ Build test (no errors introduced)
- ✅ Metadata check (all rules have frontmatter)
- ✅ Cross-reference check (links work)
- ✅ Summary document created

## Transfer Checklist

**Before applying to new project**:

- [ ] Audit current rules state
- [ ] Identify architecture differences
- [ ] Create missing rules with adaptations
- [ ] Optimize existing rules
- [ ] Update memory system
- [ ] Run validation tests
- [ ] Create summary document
- [ ] Update handoff document

**After applying to new project**:

- [ ] All 15 rules present and optimized
- [ ] Architecture-specific patterns documented
- [ ] Memory system updated
- [ ] Build passes
- [ ] Summary document created
- [ ] Ready for production use

---

**This methodology has been successfully applied to 3 projects and is ready for transfer to any new project.**

