# 🎯 Rules Rebuild Plan - Zero Duplication

> **Problem Identified:** Massive duplication between Index and Core Principles
> **Solution:** Single lean index, everything else is reference

---

## 🔍 **Audit Results**

### **Current Duplication:**
1. **Index lists 8 core principles** (lines 25-32)
2. **Core Principles file lists same 8 principles** (full detail)
3. **Index also has action mappings** (lines 38-76)
4. **Index also has usage instructions** (repeated)

**Result:** ~50% duplication, confusing structure

---

## 🎯 **New Design: Single Source of Truth**

###  **Philosophy:**
- **ONE index** with minimal checklist
- **NO duplication** - each concept lives in ONE place
- **Clear routing** - index says "for X, see Y"
- **Lean & fast** - index is literally just a router

---

## 📋 **New Structure**

### **.cursor/rules/ (7 KB total)**
```
INDEX.md                    ~2 KB    ← ONLY router/checklist
core-principles.md          ~3 KB    ← ONLY principles (no routing)
error-handling-quick.md     ~2 KB    ← Quick ref only
```

### **docs/guides/behavioral/** 
```
terminal-management.md
documentation-management.md
memory-management.md
meta-rule-creation.md
```

### **docs/guides/technical/**
```
architecture.md
dataverse.md
react-patterns.md
config-driven.md
naming-conventions.md
error-handling.md (full)
testing.md
git-workflow.md
forbidden.md
```

---

## 🎯 **What INDEX.md Contains (ONLY)**

###  **Minimal Checklist:**
```markdown
# AI Behavior Index

Before responding, check:
1. [ ] What type of action is this?
2. [ ] Which guide(s) do I need?
3. [ ] Am I following core principles?

## Action Types:

### Terminal/File Operations
→ Load: docs/guides/behavioral/terminal-management.md
Quick: Always `cd "workspace_path" ; command`

### Documentation
→ Load: docs/guides/behavioral/documentation-management.md
Quick: Only README.md at root

### Decisions
→ Load: docs/guides/behavioral/memory-management.md
Quick: Propose ADR, wait for approval

### Patterns (3+ times)
→ Load: docs/guides/behavioral/meta-rule-creation.md
Quick: Propose new rule with evidence

### Dataverse
→ Load: docs/guides/technical/dataverse.md

### React
→ Load: docs/guides/technical/react-patterns.md

### Errors
→ Load: .cursor/rules/error-handling-quick.md (always loaded)
→ Full: docs/guides/technical/error-handling.md

## Core Principles
→ See: .cursor/rules/core-principles.md (always loaded)
```

**That's it. 2 KB. Just routing.**

---

## 🎯 **What core-principles.md Contains (ONLY)**

```markdown
# Core Principles

## 1. Never Remove Features
[Details]

## 2. Publisher Prefix
[Details]

## 3. Audit Everything
[Details]

[... etc]

## 8. Consistency
[Details]

No routing, no "see X for details" - just the principles.
```

**That's it. 3 KB. Just principles.**

---

## 🎯 **What Quick Refs Are (ONLY)**

```markdown
# Error Handling - Quick Reference

## When
Writing async code

## Quick Rule
```
try {
  await operation();
} catch (error) {
  console.error('[Context] Error:', error);
  throw error;
}
```

## Full Guide
docs/guides/technical/error-handling.md

**That's it. 2 KB. Just the quick rule.**
```

---

## ✅ **Zero Duplication Rules**

1. **Each concept lives in ONE place**
2. **Index only routes** - no content
3. **Quick refs only have quick rules** - no explanations
4. **Full guides have full details** - no routing
5. **Core principles standalone** - no dependencies

---

## 🎯 **What AI Checks in Index**

### **Single Checklist:**
```
1. What action type?
   - Terminal → terminal-management.md
   - Docs → documentation-management.md
   - Decision → memory-management.md
   - Pattern → meta-rule-creation.md
   - Dataverse → dataverse.md
   - React → react-patterns.md
   - Error → error-handling-quick.md

2. Following core principles?
   - Check core-principles.md

3. Need more detail?
   - Load relevant full guide
```

**That's the entire index. Simple.**

---

## 🎯 **Implementation Steps**

1. ✅ Delete all current .cursor/rules/ files
2. ✅ Create new INDEX.md (2 KB, routing only)
3. ✅ Create new core-principles.md (3 KB, principles only)
4. ✅ Create error-handling-quick.md (2 KB, quick ref only)
5. ✅ Organize docs/guides/ into behavioral/ and technical/
6. ✅ Move all full guides to proper categories
7. ✅ Verify ZERO duplication

---

## 🎯 **Additional Index Ideas**

### **Could Add:**
- **State management** → Check if using Context vs Zustand
- **Component creation** → Check naming, structure
- **API calls** → Check error handling, normalization
- **Build/deployment** → Check version, output
- **Performance** → Check for common anti-patterns
- **Security** → Check for auth, validation

### **User Suggestions Welcome!**

---

## 📊 **Expected Results**

### **Before:**
- 7 files in rules (27.7 KB)
- 50% duplication
- Confusing overlap

### **After:**
- 3 files in rules (~7 KB)
- ZERO duplication
- Crystal clear routing

### **Savings:**
- 20 KB less always-loaded
- Clear single source of truth
- Easier to maintain

---

**Ready to rebuild!**



