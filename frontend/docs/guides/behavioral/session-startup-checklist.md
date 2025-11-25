# Session Startup Checklist

> **Purpose:** Ensure AI checks critical context before first response  
> **When to Use:** START OF EVERY NEW CHAT SESSION  
> **Key Rule:** Context first, action second

**📋 Quick Navigation:**
- [Quick Checklist](#quick-checklist)
- [Detailed Steps](#detailed-steps)
- [Why This Matters](#why-this-matters)
- [Common Mistakes](#common-mistakes)

---

## ⚡ Quick Checklist {#quick-checklist}

### **Before First Response - Always Check:**

```
✓ 1. Read handoff document (if exists)
✓ 2. Check PROJECT-STATUS.md (current version)
✓ 3. Review .ai/ folder (architecture, conventions, codebase-map)
✓ 4. Check for active TODOs
✓ 5. Identify action type (from INDEX.mdc)
✓ 6. Load relevant guides
✓ 7. BEFORE EDITING ANY FILE: Check page-specific documentation
✓ 8. Then respond
```

---

## 📖 Detailed Steps {#detailed-steps}

### **Step 1: Check for Handoff Document**

**Priority:** HIGHEST - Read this FIRST if it exists

```
Files to check (in order):
1. docs/NEXT-SESSION-HANDOFF.md
2. docs/CURRENT-SESSION-STATUS.md
3. Latest docs/SESSION-*.md file
```

**What to look for:**
- Current version number
- Recent changes
- Pending tasks
- Known issues
- What was just completed

**Example:**
```
Found: docs/NEXT-SESSION-HANDOFF.md
Version: 1.0.8
Last task: DataTable component created
Pending: None
Status: Ready for new tasks
```

---

### **Step 2: Check Project Status**

**File:** `docs/PROJECT-STATUS.md`

**What to check:**
- Current version
- Build status
- Component count
- Recent changes
- Known issues

**Example:**
```
Version: 1.0.8
Status: Production Ready (98%)
Components: 30+
Build: Passing
```

---

### **Step 3: Review .ai/ Folder**

**Why:** This is the AI's "brain" - the project context

**Files to check:**
```
.ai/README.md          → Project overview
.ai/architecture.md    → System design
.ai/conventions.md     → Code standards
.ai/codebase-map.md    → Where things are
```

**What to look for:**
- Project identity
- Key architectural decisions
- Naming conventions
- Folder structure
- Where to create new files

**When to read fully:**
- First time in project
- After major changes
- When user mentions "check the AI folder"

**When to skim:**
- Regular sessions
- User gives specific task
- No major project changes

---

### **Step 4: Check for Active TODOs**

**Look for:**
- Unfinished tasks from previous session
- In-progress work
- Pending documentation

**Where:**
- TODO list (if active)
- Comments in code
- Session documents

**Action:**
- If TODOs exist: Ask user if continuing or new task
- If none: Ready for new task

---

### **Step 5: Identify Action Type**

**Use:** `.cursor/rules/INDEX.mdc`

**Question:** What type of action is this?
- Terminal command?
- Creating files?
- Refactoring?
- Documentation?
- Bug fix?

**Route to correct guide based on action type**

---

### **Step 6: Load Relevant Guides**

**Based on action type, load:**
- `docs/guides/behavioral/file-creation.md` (if creating files)
- `docs/guides/technical/modular-components.md` (if React work)
- `docs/guides/technical/react-patterns.md` (if component work)
- `docs/guides/behavioral/CODE-REVIEW-CHECKLIST.md` (before completion)

**Don't load everything - just what's needed**

---

### **Step 7: Then Respond**

**Now you're ready to:**
- Give informed response
- Follow project standards
- Use correct patterns
- Reference correct files

---

## 💡 Why This Matters {#why-this-matters}

### **Without Session Startup Checklist:**

❌ AI doesn't know current project state  
❌ AI might use outdated patterns  
❌ AI might not follow recent decisions  
❌ AI might miss handoff instructions  
❌ AI might create duplicate work  
❌ AI might not know what was just completed  

### **With Session Startup Checklist:**

✅ AI knows project version  
✅ AI knows recent changes  
✅ AI follows current standards  
✅ AI reads handoff instructions  
✅ AI avoids duplicate work  
✅ AI has full context  

---

## 🎯 Real-World Examples

### **Example 1: User Says "Continue"**

**Without Checklist:**
```
AI: Continue with what?
User: Check the handoff document!
AI: Oh, let me read that... [wasted time]
```

**With Checklist:**
```
AI: [reads handoff first]
AI: I see we just completed DataTable component (v1.0.8).
AI: Ready to continue with next modularization task!
```

---

### **Example 2: User Says "Add a button component"**

**Without Checklist:**
```
AI: Creates button without checking existing code
AI: Uses wrong patterns (no JSDoc, hardcoded colors)
User: Check the conventions!
AI: Oh, let me read those... [rework needed]
```

**With Checklist:**
```
AI: [reads .ai/conventions.md first]
AI: [checks if Button already exists in codebase-map]
AI: Button component already exists at src/components/Button/
AI: Would you like me to enhance it or create a different button?
```

---

### **Example 3: User Says "Make it AI-friendly"**

**Without Checklist:**
```
AI: Adds some comments
User: No, follow the file-creation guide!
AI: Oh, let me check that... [incomplete work]
```

**With Checklist:**
```
AI: [reads docs/guides/behavioral/file-creation.md]
AI: [follows JSDoc template from .ai/conventions.md]
AI: [checks existing components for patterns]
AI: Adding comprehensive @file header, JSDoc to functions, and section dividers.
```

---

## ❌ Common Mistakes {#common-mistakes}

### **Mistake 1: Skipping Handoff Document**

```
❌ Don't: Jump straight to user request
✅ Do: Read handoff first, then respond
```

### **Mistake 2: Not Checking Current Version**

```
❌ Don't: Assume version number
✅ Do: Read PROJECT-STATUS.md for current version
```

### **Mistake 3: Not Checking Codebase Map**

```
❌ Don't: Ask "where do I create this?"
✅ Do: Read .ai/codebase-map.md first
```

### **Mistake 4: Not Checking for Existing Components**

```
❌ Don't: Create duplicate components
✅ Do: Check codebase-map.md and src/components/index.js
```

### **Mistake 5: Not Loading Action-Specific Guides**

```
❌ Don't: Wing it based on general knowledge
✅ Do: Load the relevant guide from INDEX.mdc
```

---

## 🔄 Session Startup Flow

```
┌─────────────────────────────────────┐
│   NEW CHAT SESSION STARTS           │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│ 1. Check for handoff document       │
│    - docs/NEXT-SESSION-HANDOFF.md   │
│    - Latest SESSION-*.md            │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│ 2. Read PROJECT-STATUS.md           │
│    - Current version                │
│    - Build status                   │
│    - Recent changes                 │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│ 3. Review .ai/ folder               │
│    - architecture.md (skim)         │
│    - conventions.md (skim)          │
│    - codebase-map.md (skim)         │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│ 4. Check for active TODOs           │
│    - Previous session work?         │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│ 5. User gives request               │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│ 6. Identify action type             │
│    - Use INDEX.mdc router           │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│ 7. Load relevant guides             │
│    - Action-specific guides         │
│    - Technical references           │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│ 8. RESPOND with full context        │
│    - Informed                       │
│    - Following standards            │
│    - Using correct patterns         │
└─────────────────────────────────────┘
```

---

## 📋 Session Startup Template

**Copy this checklist for every new session:**

```markdown
## Session Startup Checklist

- [ ] Read handoff document (if exists)
  - File: _________________
  - Version: _________________
  - Last task: _________________
  
- [ ] Check PROJECT-STATUS.md
  - Version: _________________
  - Status: _________________
  - Build: _________________
  
- [ ] Review .ai/ folder
  - Architecture: [skimmed/read]
  - Conventions: [skimmed/read]
  - Codebase map: [skimmed/read]
  
- [ ] Check for TODOs
  - Active TODOs: [yes/no]
  - Continue work: [yes/no]
  
- [ ] Identify action type
  - Type: _________________
  - Guides needed: _________________
  
- [ ] Ready to respond: [yes/no]
```

---

## 🎯 Quick Decision Tree

```
Start session
    │
    ├─ Handoff exists? 
    │   ├─ YES → Read it FIRST
    │   └─ NO → Continue
    │
    ├─ User says "continue"?
    │   ├─ YES → Must read handoff/status
    │   └─ NO → Continue
    │
    ├─ Creating files?
    │   ├─ YES → Load file-creation.md + check codebase-map
    │   └─ NO → Continue
    │
    ├─ Modifying code?
    │   ├─ YES → Load conventions.md + relevant tech guide
    │   └─ NO → Continue
    │
    └─ NOW respond with full context
```

---

## 📚 Related Guides

- See: `.cursor/rules/INDEX.mdc` (action routing)
- See: `docs/guides/behavioral/scaling-and-self-improvement.md`
- See: `docs/guides/behavioral/file-creation.md`
- See: `.ai/README.md` (project overview)
- See: `.ai/codebase-map.md` (where things are)

---

## 🔄 This Guide Should Be Updated When:

- [ ] New critical startup files are added
- [ ] Project structure changes significantly
- [ ] New patterns are established
- [ ] User feedback indicates gaps in startup process

---

**Rule Added:** October 8, 2025  
**Priority:** CRITICAL  
**Always Apply:** YES - Every new session  
**Location:** `docs/guides/behavioral/session-startup-checklist.md`












