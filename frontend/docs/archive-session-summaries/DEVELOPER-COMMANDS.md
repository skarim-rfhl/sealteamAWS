# Developer Commands - AI Control Reference

**Purpose:** Commands for HUMANS to effectively control AI behavior  
**For:** YOU (the developer) to get AI to do what you want  
**Last Updated:** 2025-10-11  
**Status:** ✅ Production-Ready Reference

---

## 🎯 HOW TO USE THIS GUIDE

**This guide is YOUR command reference to control AI.**

**Visual Legend:**
- 📘 **COMMAND** - What you type/say to AI
- 🟢 **AI BEHAVIOR** - What AI will do
- 🟡 **WHEN TO USE** - Timing/context
- 🟠 **EXAMPLE** - Practical use case

When you want AI to:
- ✅ Start a new session correctly
- ✅ Read specific documentation
- ✅ Fix a bug using docs
- ✅ Add a feature properly
- ✅ Update documentation
- ✅ End a session and prepare handoff

**Use the commands in this guide - they're designed to trigger specific AI behaviors!**

---

## Quick Navigation

- [Session Commands](#session-commands)
- [Documentation Commands](#documentation-commands)
- [Feature Development Commands](#feature-development-commands)
- [Bug Fix Commands](#bug-fix-commands)
- [Code Review Commands](#code-review-commands)
- [Maintenance Commands](#maintenance-commands)

---

## Session Commands

### Start New Session

📘 **COMMAND:**
```
@memory/project.yml @docs/NEXT-SESSION-HANDOFF.md

Read these files carefully, then start the priority task listed in the handoff doc.
```

🟢 **AI WILL DO:**
1. Load project context from `memory/project.yml`
2. Load session handoff document
3. Understand current project status
4. Identify primary task
5. Read relevant docs (Dataverse, Config, etc.)
6. Start working on the task

🟡 **WHEN TO USE:** Beginning of EVERY new chat session

🟠 **EXAMPLE:**
```
User starts new chat:
"@memory/project.yml @docs/NEXT-SESSION-HANDOFF.md"

AI reads both files, sees priority task is "Fix date filter bug"
AI automatically reads TROUBLESHOOTING-QUICK.md
AI starts debugging the date filter
```

---

### End Session / Prepare Handoff

📘 **COMMAND:**
```
update handoff
```

**Or:**
```
prepare for next session
```

🟢 **AI WILL DO:**
1. Update `docs/NEXT-SESSION-HANDOFF.md` with:
   - What was accomplished this session
   - Current project status
   - PRIMARY TASK for next AI
2. Stage all changes (`git add -A`)
3. Commit with comprehensive message
4. Include session highlights in commit

🟡 **WHEN TO USE:** End of EVERY session before closing

🟠 **EXAMPLE:**
```
User at end of session:
"update handoff"

AI updates NEXT-SESSION-HANDOFF.md:
✅ Fixed date filter bug
✅ Updated TROUBLESHOOTING-QUICK.md
PRIMARY TASK: Review vision document

AI commits all changes with detailed message
```

---

### Quick Status Check

**Command:**
```
Read memory/project.yml and summarize current status
```

**What AI Will Do:**
- Load project metadata
- Summarize version, status, recent changes
- Highlight any critical issues

**When to Use:** Mid-session status check

---

## Documentation Commands

### Force AI to Read Docs Before Work

📘 **COMMANDS:**

**For Dataverse Work:**
```
Before doing ANY Dataverse work, read docs/reference/DATAVERSE-COMPLETE-GUIDE.md first
```

**For Config Changes:**
```
Before modifying config, read docs/reference/CONFIG-DRIVEN-COMPLETE-GUIDE.md
```

**For Performance Work:**
```
Before optimizing, read docs/reference/PERFORMANCE-OPTIMIZATION-GUIDE.md
```

**For Component Work:**
```
Before adding components, read docs/reference/COMPONENT-SYSTEM-GUIDE.md
```

**For State Management:**
```
Before touching context, read docs/reference/STATE-MANAGEMENT-GUIDE.md
```

**For Theme/Styling:**
```
Before changing colors/theme, read docs/reference/THEME-SYSTEM-GUIDE.md
```

🟢 **AI WILL DO:**
- Load the specified comprehensive guide
- Scan for relevant patterns
- Apply documented best practices
- Follow established conventions

🟡 **WHEN TO USE:** When AI is about to work on a specific system

🟠 **EXAMPLE:**
```
User: "Add CSV export feature"
You: "Before adding this, read docs/reference/CONFIG-DRIVEN-COMPLETE-GUIDE.md"

AI reads guide, sees all features must be config-driven
AI adds feature flag to configs/business/features.js
AI implements following documented pattern
```

---

### Check If Something Exists

**Command:**
```
Check if this exists first: [describe what you want to add]
```

**Example:**
```
Check if this exists first: a utility function to format currency
```

**What AI Will Do:**
1. Search codebase using `grep` and `codebase_search`
2. Check `src/utils/`, `src/services/`, `src/components/`
3. Report if found or confirm it doesn't exist

**When to Use:** Before adding new code/features

---

## Feature Development Commands

### Add New Feature (Config-Driven)

📘 **COMMAND TEMPLATE:**
```
Add [feature name] feature following config-driven architecture.
Check docs/reference/CONFIG-DRIVEN-COMPLETE-GUIDE.md for patterns.
```

🟠 **EXAMPLE:**
```
Add CSV export feature following config-driven architecture.
Check docs/reference/CONFIG-DRIVEN-COMPLETE-GUIDE.md for patterns.
```

🟢 **AI WILL DO:**
1. Read config-driven guide
2. Create config entries in `configs/`
3. Add feature flag if needed
4. Implement using config values
5. Test build

🟡 **WHEN TO USE:** Adding any new feature

**Why This Works:**
- 📘 Specific feature name
- 🟡 References the guide (forces AI to read it)
- 🟢 AI follows documented patterns (no reinventing)

---

### Add New Page

**Command:**
```
Add new [page name] page following these patterns:
- Use PageWrapper component
- Import components from src/components/index.js
- Use config for all values
- Follow existing pages as reference

Check docs/reference/COMPONENT-SYSTEM-GUIDE.md
```

**Example:**
```
Add new Reports page following these patterns:
- Use PageWrapper component
- Import components from src/components/index.js
- Use config for all values
- Follow existing pages as reference

Check docs/reference/COMPONENT-SYSTEM-GUIDE.md
```

**What AI Will Do:**
1. Read component guide
2. Use PageWrapper for layout
3. Import from component index
4. Follow established patterns
5. Add route to config

---

### Add New Component

**Command:**
```
Add [component name] component following modular structure:
- Create folder: src/components/ComponentName/
- Files: ComponentName.jsx, index.js, ComponentName.module.css (if needed)
- Export from src/components/index.js
- Follow docs/reference/COMPONENT-SYSTEM-GUIDE.md
```

**Example:**
```
Add FileUpload component following modular structure:
- Create folder: src/components/FileUpload/
- Files: FileUpload.jsx, index.js, FileUpload.module.css (if needed)
- Export from src/components/index.js
- Follow docs/reference/COMPONENT-SYSTEM-GUIDE.md
```

**What AI Will Do:**
1. Create proper folder structure
2. Add component with proper JSDoc
3. Create barrel export
4. Add to main index.js
5. Follow component patterns

---

## Bug Fix Commands

### Fix Dataverse Bug

**Command:**
```
[Describe the bug]

Check docs/reference/TROUBLESHOOTING-QUICK.md first, then docs/reference/DATAVERSE-COMPLETE-GUIDE.md if needed
```

**Example:**
```
Staff table showing numbers instead of text for position/department.

Check docs/reference/TROUBLESHOOTING-QUICK.md first, then docs/reference/DATAVERSE-COMPLETE-GUIDE.md if needed
```

**What AI Will Do:**
1. Check TROUBLESHOOTING-QUICK.md for known issues
2. Apply documented fix if found
3. If not found, read DATAVERSE-COMPLETE-GUIDE.md
4. Debug using console logs
5. Apply fix following patterns

**When to Use:** Any Dataverse-related bug

---

### Fix Performance Issue

**Command:**
```
[Describe performance issue]

Check docs/reference/PERFORMANCE-OPTIMIZATION-GUIDE.md for patterns
```

**Example:**
```
Search is laggy when typing. App feels slow.

Check docs/reference/PERFORMANCE-OPTIMIZATION-GUIDE.md for patterns
```

**What AI Will Do:**
1. Read performance guide
2. Identify issue (debouncing, memoization, etc.)
3. Apply documented pattern
4. Test performance

---

### Fix State Management Issue

**Command:**
```
[Describe state issue]

Check docs/reference/STATE-MANAGEMENT-GUIDE.md for context patterns
```

**Example:**
```
Component re-rendering too much. Hook must be within provider error.

Check docs/reference/STATE-MANAGEMENT-GUIDE.md for context patterns
```

**What AI Will Do:**
1. Read state management guide
2. Check context usage
3. Fix hook usage or provider wrapping
4. Optimize re-renders if needed

---

## Code Review Commands

### Review for Hardcoded Values

**Command:**
```
grep -r "[search pattern]" src/

Check if these should be in config. Reference docs/reference/CONFIG-DRIVEN-COMPLETE-GUIDE.md
```

**Examples:**
```
grep -r "sk_staff" src/
grep -r "#3b82f6" src/
grep -r "126480" src/

Check if these should be in config. Reference docs/reference/CONFIG-DRIVEN-COMPLETE-GUIDE.md
```

**What AI Will Do:**
1. Search for hardcoded patterns
2. Check if they belong in config
3. Move to appropriate config file
4. Update code to use config
5. Test changes

**When to Use:** Regular code audits

---

### Review Component Imports

**Command:**
```
Check all component imports. Ensure importing from src/components/index.js, not direct files.

Reference docs/reference/COMPONENT-SYSTEM-GUIDE.md
```

**What AI Will Do:**
1. Scan all files for component imports
2. Find direct imports (not from index)
3. Fix to import from barrel export
4. Test build

**When to Use:** After adding new components

---

### Check Documentation Compliance

**Command:**
```
Verify the project follows:
1. Config-driven architecture (CONFIG-DRIVEN-COMPLETE-GUIDE.md)
2. Performance patterns (PERFORMANCE-OPTIMIZATION-GUIDE.md)
3. Component patterns (COMPONENT-SYSTEM-GUIDE.md)

Report any violations.
```

**What AI Will Do:**
1. Load all comprehensive guides
2. Scan codebase for violations
3. Report issues with line numbers
4. Suggest fixes

**When to Use:** Pre-release code review

---

## Maintenance Commands

### Update Documentation

**Command:**
```
Add this architectural decision to memory/decisions.md: [explain decision]
```

**Example:**
```
Add this architectural decision to memory/decisions.md: We're using multi-context pattern instead of single context for better performance (60-70% fewer re-renders)
```

**What AI Will Do:**
1. Open `memory/decisions.md`
2. Add new ADR entry
3. Include date, decision, rationale
4. Commit change

---

### Build & Verify

**Command:**
```
Run pnpm build and verify it passes
```

**What AI Will Do:**
1. Run build command
2. Check for errors
3. Report build status
4. Show bundle size

**When to Use:** After significant changes

---

### Find Something in Codebase

**Command:**
```
Where is [thing]? Check src/components/index.js, src/services/, src/utils/, and configs/
```

**Example:**
```
Where is the function to format currency? Check src/components/index.js, src/services/, src/utils/, and configs/
```

**What AI Will Do:**
1. Search component index
2. Search services folder
3. Search utils folder
4. Search configs
5. Report location with file/line

---

## Advanced Commands

### Create New Context

**Command:**
```
Create new [ContextName]Context following multi-context pattern.

Reference docs/reference/STATE-MANAGEMENT-GUIDE.md "Creating New Context" section.

Include:
1. Context file in src/context/[name]/
2. Hook export in index.js
3. Add to AppProvider
4. Export from src/hooks/index.js
```

**What AI Will Do:**
1. Read state management guide
2. Create context file
3. Create barrel export
4. Update AppProvider
5. Update hooks index
6. Test integration

---

### Optimize Existing Feature

**Command:**
```
Optimize [feature name] for performance:
1. Check docs/reference/PERFORMANCE-OPTIMIZATION-GUIDE.md
2. Apply memoization where needed
3. Use incremental refresh instead of full
4. Add optimistic updates if CRUD
5. Test with React DevTools Profiler
```

**What AI Will Do:**
1. Read performance guide
2. Analyze current implementation
3. Apply optimization patterns
4. Add memoization
5. Implement smart refresh
6. Test performance

---

### Rebrand for New Client

**Command:**
```
Rebrand this baseline for [new app name]:
1. Update configs/core/identity.js
2. Update configs/schema/tables.js
3. Update configs/visual/branding.js
4. Test build

Reference docs/reference/CONFIG-DRIVEN-COMPLETE-GUIDE.md "How to Rebrand in 5 Minutes"
```

**What AI Will Do:**
1. Read config-driven guide
2. Update identity config
3. Update table names
4. Update branding
5. Test all pages work
6. Verify no broken imports

---

## Emergency Commands

### Something Broke - Full Diagnosis

**Command:**
```
Something broke. Full diagnosis:
1. Check browser console for errors
2. Check linter errors
3. Run build
4. Check relevant docs:
   - If Dataverse: TROUBLESHOOTING-QUICK.md
   - If performance: PERFORMANCE-OPTIMIZATION-GUIDE.md
   - If state: STATE-MANAGEMENT-GUIDE.md
   - If components: COMPONENT-SYSTEM-GUIDE.md
5. Report findings
```

**What AI Will Do:**
1. Run `read_lints` to check errors
2. Check build status
3. Load relevant troubleshooting docs
4. Analyze error messages
5. Propose fixes based on docs

---

### Reset to Known Good State

**Command:**
```
Show me the last 10 commits. I want to see what changed recently.

git log --oneline -10
```

**What AI Will Do:**
1. Show recent commits
2. Help identify problematic commit
3. (If you want) Help revert changes

**When to Use:** Something broke, need to track down when

---

## Quick Reference Card

### Copy These Commands (Color-Coded):

```
📘 START SESSION:
@memory/project.yml @docs/NEXT-SESSION-HANDOFF.md

📘 END SESSION:
update handoff

🟡 BEFORE DATAVERSE WORK:
Read docs/reference/DATAVERSE-COMPLETE-GUIDE.md first

🟡 BEFORE CONFIG CHANGES:
Read docs/reference/CONFIG-DRIVEN-COMPLETE-GUIDE.md first

🟡 BEFORE PERFORMANCE WORK:
Read docs/reference/PERFORMANCE-OPTIMIZATION-GUIDE.md first

📘 FIX BUG:
[describe bug]
Check docs/reference/TROUBLESHOOTING-QUICK.md first

📘 ADD FEATURE:
Add [feature] following config-driven architecture
Check docs/reference/CONFIG-DRIVEN-COMPLETE-GUIDE.md

📘 BUILD & TEST:
Run pnpm build and verify it passes

📘 FIND SOMETHING:
Where is [thing]? Check src/components/index.js, src/services/, src/utils/, configs/

📘 CHECK IF EXISTS:
Check if this exists first: [describe]
```

**Color Key:**
- 📘 = Direct command (copy-paste)
- 🟡 = Read docs command (forces AI to load guide)

---

## Tips for Effective AI Commands

### ✅ DO:
1. **Be specific** - "Update handoff" is clear and triggers specific action
2. **Reference docs** - "Check DATAVERSE-COMPLETE-GUIDE.md" makes AI read it
3. **@mention files** - Forces AI to load them into context
4. **Use exact patterns** - Commands in this guide are tested and work

### ❌ DON'T:
1. **Be vague** - "Fix it" doesn't tell AI what to fix
2. **Assume AI remembers** - Always reference docs when needed
3. **Skip session commands** - Start/end properly EVERY time
4. **Forget to test** - Always request `pnpm build` after changes

---

## Why These Commands Work

**These commands are designed to trigger specific AI behaviors:**

1. **`@filename`** - Forces file load into context
2. **"Check X first"** - Makes AI read docs before acting
3. **"Following Y pattern"** - References established patterns
4. **"update handoff"** - Triggers handoff update action (defined in rules)
5. **"Read X"** - Explicit instruction to load documentation

**The AI rules (`.cursor/rules/`) are configured to recognize these commands!**

---

## Summary: Essential Commands

**Visual Command System:**

| Color | Meaning | Example |
|-------|---------|---------|
| 📘 | **Direct Command** | `update handoff` |
| 🟢 | **AI Behavior** | What AI will automatically do |
| 🟡 | **Doc Reference** | Forces AI to read specific guide |
| 🟠 | **Example Use** | Real-world scenario |

**Every Session:**
1. 📘 **Start:** `@memory/project.yml @docs/NEXT-SESSION-HANDOFF.md`
2. 📘 **End:** `update handoff`

**When Working:**
1. 🟡 **Dataverse:** Read `DATAVERSE-COMPLETE-GUIDE.md` first
2. 🟡 **Config:** Read `CONFIG-DRIVEN-COMPLETE-GUIDE.md` first
3. 🟡 **Performance:** Read `PERFORMANCE-OPTIMIZATION-GUIDE.md` first
4. 🟡 **Components:** Read `COMPONENT-SYSTEM-GUIDE.md` first

**When Fixing:**
1. 🟡 Check `TROUBLESHOOTING-QUICK.md` first
2. 🟡 Then check relevant complete guide
3. 🟢 AI applies documented patterns automatically

---

**Last Updated:** 2025-10-11  
**Maintained By:** YOU (the developer)  
**Keep This Handy:** Bookmark this page for quick reference!

**Tip:** Print the Quick Reference Card and keep it by your desk!

