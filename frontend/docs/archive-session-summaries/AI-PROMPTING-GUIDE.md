# AI Prompting Guide - Get Better Results

**Purpose:** How to write effective prompts to get AI to do what you want  
**For:** YOU (the developer) - Master AI interaction  
**Last Updated:** 2025-10-11  
**Status:** ✅ Production-Ready Reference

---

## 🎯 QUICK START

**Bad Prompt:** "Fix the bug"  
**Good Prompt:** "The staff table shows numbers instead of text for position. Check docs/reference/TROUBLESHOOTING-QUICK.md first."

**Difference:** Specificity + guidance = better results!

---

## Quick Navigation

- [The 5 Principles of Effective Prompts](#the-5-principles)
- [Prompt Patterns](#prompt-patterns)
- [Advanced Techniques](#advanced-techniques)
- [Common Mistakes](#common-mistakes)
- [Prompt Templates](#ready-to-use-templates)

---

## The 5 Principles

**Color Legend:**
- 🔵 **BE SPECIFIC**
- 🟢 **PROVIDE CONTEXT**
- 🟡 **REFERENCE DOCS**
- 🟠 **GIVE EXAMPLES**
- 🟣 **SET CONSTRAINTS**

---

### 1. 🔵 **BE SPECIFIC**

```
❌ BAD:
"Add a form"

✅ GOOD:
🔵 "Add a staff member form with fields: name, email, department (dropdown), position (dropdown)."
🟡 "Follow the pattern in src/pages/AddEntry.jsx."
🟠 "Use FormSection and FormGrid components."
```

**Why:** AI can't read your mind. Specificity = accuracy.

---

### 2. 🟢 **PROVIDE CONTEXT**

```
❌ BAD:
"The table is broken"

✅ GOOD:
🔵 "The staff management table shows numbers instead of text."
🟢 "Location: src/pages/StaffManagement.jsx"
🟢 "Shows: 126480001"
🟢 "Expected: 'Manager'"
🟢 "Columns affected: position and department"
```

**Why:** Context helps AI understand the problem domain.

---

### 3. 🟡 **REFERENCE DOCUMENTATION**

```
❌ BAD:
"Optimize performance"

✅ GOOD:
🔵 "Optimize the Entries page for performance."
🟡 "Read docs/reference/PERFORMANCE-OPTIMIZATION-GUIDE.md first,"
🟡 "then apply memoization and smart refresh patterns."
```

**Why:** Forces AI to follow established patterns.

---

### 4. 🟠 **GIVE EXAMPLES**

```
❌ BAD:
"Make it look better"

✅ GOOD:
🔵 "Style the badge component."
🟠 "Like the existing ones in StaffManagement.jsx:"
🟠 "- Light background (#dcfce7 for success)"
🟠 "- Dark text (#166534)"
🟠 "- Rounded corners"
🟠 "- Small padding"
```

**Why:** Examples clarify expectations.

---

### 5. 🟣 **SET CONSTRAINTS**

```
❌ BAD:
"Add CSV export"

✅ GOOD:
🔵 "Add CSV export feature"
🟣 "Must be config-driven (add to configs/business/features.js)"
🟣 "Use existing Button component"
🟣 "Export visible data only (respect filters)"
🟣 "Don't break existing functionality"
```

**Why:** Constraints prevent unwanted side effects.

---

## Prompt Patterns

### Pattern 1: Bug Report

**Structure:**
```
[What's broken] + [What you see] + [What you expected] + [Where to check]
```

**Example with Visual Markers:**
```
🔵 SPECIFIC: The date filter "Today" button doesn't work.
🟢 CONTEXT: When I click it, entries from last month still show. 
🔵 SPECIFIC: Expected: Only today's entries.

🟡 REFERENCE: Check:
1. src/components/DateFilter.jsx (filter logic)
2. configs/business/dateFiltering.js (default field)
3. docs/reference/TROUBLESHOOTING-QUICK.md (known issues)
```

**Why It Works:** Complete information + guidance = fast fix.

**Which Principles Used:**
- 🔵 **BE SPECIFIC** - Exact button, exact behavior
- 🟢 **PROVIDE CONTEXT** - What happens vs what should happen
- 🟡 **REFERENCE DOCS** - Where to look for solution

---

### Pattern 2: Feature Request

**Structure:**
```
[What you want] + [Why you want it] + [Constraints] + [Reference]
```

**Example with Visual Markers:**
```
🔵 SPECIFIC: Add bulk delete feature for staff entries.

🟢 CONTEXT: Why: Users need to delete multiple test entries at once.

🟣 CONSTRAINTS:
- Admin/Manager only (check RBAC)
- Confirmation dialog before delete
- Show count of selected items
- Audit trail for each deletion

🟡 REFERENCE:
- Similar pattern in StaffManagement.jsx (single delete)
- Use existing withRoleAccess HOC
- Follow docs/reference/COMPONENT-SYSTEM-GUIDE.md for UI

🟠 EXAMPLE: Look at StaffManagement.jsx for single delete pattern
```

**Why It Works:** Clear goal + constraints + references = correct implementation.

**Which Principles Used:**
- 🔵 **BE SPECIFIC** - Exact feature name
- 🟢 **PROVIDE CONTEXT** - Why it's needed
- 🟡 **REFERENCE DOCS** - Where to find patterns
- 🟣 **SET CONSTRAINTS** - What limits to follow
- 🟠 **GIVE EXAMPLES** - Similar implementation to reference

---

### Pattern 3: Refactoring Request

**Structure:**
```
[What to refactor] + [How] + [Why] + [Safety check]
```

**Example with Visual Markers:**
```
🔵 SPECIFIC: Refactor hardcoded page size (25) in Entries.jsx to use config.

🔵 HOW (Specific steps):
1. Add pagination config to configs/visual/pagination.js
2. Import config in Entries.jsx
3. Replace hardcoded 25 with config.visual.pagination.defaultPageSize

🟢 CONTEXT (Why): Make it easy to change page size for rebranding

🟣 CONSTRAINTS (Safety):
- Build must pass
- Test pagination still works
- Check no other files hardcode page size (grep -r "entriesPerPage = 25" src/)
```

**Why It Works:** Clear steps + reasoning + safety = confident refactor.

**Which Principles Used:**
- 🔵 **BE SPECIFIC** - Exact file, exact value, exact steps
- 🟢 **PROVIDE CONTEXT** - Why this matters
- 🟣 **SET CONSTRAINTS** - Safety checks required

---

### Pattern 4: Investigation Request

**Structure:**
```
[What you want to know] + [Where to look] + [What format]
```

**Example:**
```
Find all places where we hardcode color values.

Where to look:
- src/components/**/*.jsx
- src/pages/**/*.jsx
- src/components/**/*.css

What format:
List each file with:
- File path
- Line number
- Hardcoded value
- Should it be in config? (yes/no + reason)
```

**Why It Works:** Clear scope + output format = actionable results.

---

### Pattern 5: Learning Request

**Structure:**
```
[What you want to understand] + [Why] + [Level of detail]
```

**Example:**
```
Explain how the optimistic update pattern works in this project.

Why: I want to add it to a new feature.

Detail level:
- How it works (general concept)
- Where it's implemented (file + function)
- Code example from this project
- What to watch out for (common mistakes)

Reference: docs/reference/PERFORMANCE-OPTIMIZATION-GUIDE.md (Optimistic Updates section)
```

**Why It Works:** Clear learning goal + context = useful explanation.

---

## Advanced Techniques

### Technique 1: Chain of Thought Prompting

**Force AI to think step-by-step:**

```
Before fixing the bug, first:
1. Read the error message carefully
2. Check docs/reference/TROUBLESHOOTING-QUICK.md
3. Explain what you think is causing it
4. Propose a fix
5. THEN implement the fix

Show your thinking at each step.
```

**Why:** Prevents rushing to wrong solution.

---

### Technique 2: Negative Constraints

**Tell AI what NOT to do:**

```
Add search functionality to the entries table.

DON'T:
- Create a new component (use existing SearchBar)
- Add a new dependency
- Filter on every keystroke (use debouncing)
- Search on all fields (only customer name and staff name)
- Break existing pagination

DO:
- Follow pattern in StaffManagement.jsx
- Use useDebouncedValue hook
- Read docs/reference/PERFORMANCE-OPTIMIZATION-GUIDE.md (Search section)
```

**Why:** Prevents common mistakes proactively.

---

### Technique 3: Role-Based Prompting

**Frame AI as an expert:**

```
Act as a senior React developer reviewing this code for performance issues.

Check src/pages/Dashboard.jsx for:
- Unnecessary re-renders
- Missing memoization
- Expensive calculations in render
- Inefficient data transformations

Reference: docs/reference/PERFORMANCE-OPTIMIZATION-GUIDE.md

Provide:
1. List of issues found (with line numbers)
2. Severity (critical/medium/minor)
3. Recommended fix for each
4. Code examples
```

**Why:** Sets expectation for depth of analysis.

---

### Technique 4: Iterative Refinement

**Start broad, then narrow:**

```
STEP 1: "Find all components that use colors"
[AI responds with list]

STEP 2: "Of those, which ones hardcode colors instead of using config?"
[AI responds with filtered list]

STEP 3: "Update FormField.jsx and Badge.jsx to use config colors"
[AI implements]
```

**Why:** Complex tasks easier when broken down.

---

### Technique 5: @File Mentions

**Force AI to load specific files:**

```
@src/pages/AddEntry.jsx @docs/reference/COMPONENT-SYSTEM-GUIDE.md

Create a new AddStaff.jsx page following the exact pattern in AddEntry.jsx.
Use the guide for component usage.
```

**Why:** Ensures AI has exact context loaded.

---

## Common Mistakes

### Mistake 1: Too Vague

```
❌ "It doesn't work"
✅ "The save button in AddEntry.jsx shows loading spinner forever after clicking"
```

**Fix:** Add specifics (what, where, when, expected vs actual).

---

### Mistake 2: No Context

```
❌ "Fix this: src/utils/helpers.js"
✅ "Fix the formatCurrency function in src/utils/helpers.js - it's showing $123 instead of $123.00"
```

**Fix:** Explain WHAT needs fixing and WHY.

---

### Mistake 3: Assuming AI Remembers

```
❌ "Use the same pattern as before"
✅ "Use the same pattern as src/pages/AddEntry.jsx (FormSection + FormGrid + FormField)"
```

**Fix:** Always be explicit, even if you mentioned it earlier.

---

### Mistake 4: No Success Criteria

```
❌ "Optimize this"
✅ "Optimize this to reduce re-renders by at least 50% (use React DevTools to measure)"
```

**Fix:** Define what "done" looks like.

---

### Mistake 5: Ignoring Documentation

```
❌ "Add Dataverse integration"
✅ "Add Dataverse integration. Read docs/reference/DATAVERSE-COMPLETE-GUIDE.md first, 
    then implement following the documented patterns."
```

**Fix:** Always reference relevant docs.

---

## Ready-to-Use Templates

### Template 1: Bug Fix Request

```
BUG: [Brief description]

SYMPTOMS:
- [What you see/error message]
- [Steps to reproduce]

EXPECTED:
- [What should happen]

FILES:
- [Relevant files]

DOCS TO CHECK:
- docs/reference/TROUBLESHOOTING-QUICK.md
- docs/reference/[SYSTEM]-COMPLETE-GUIDE.md

DEBUG STEPS:
1. [What AI should check first]
2. [What AI should check second]
3. ...
```

---

### Template 2: Feature Request

```
FEATURE: [Name]

GOAL: [What user wants to accomplish]

REQUIREMENTS:
- [Functional requirement 1]
- [Functional requirement 2]
- ...

CONSTRAINTS:
- [Must NOT do X]
- [Must use Y pattern]
- [Must follow Z guideline]

REFERENCE IMPLEMENTATION:
- [Similar feature in file X]

DOCS TO READ:
- docs/reference/[SYSTEM]-COMPLETE-GUIDE.md

ACCEPTANCE CRITERIA:
- [ ] Requirement 1 met
- [ ] Requirement 2 met
- [ ] Build passes
- [ ] No existing features broken
```

---

### Template 3: Code Review Request

```
REVIEW: [File/Component name]

FOCUS AREAS:
- [Performance / Security / Patterns / etc.]

SPECIFIC CONCERNS:
- [Thing you're worried about]
- [Thing you want validated]

CHECK AGAINST:
- docs/reference/[SYSTEM]-COMPLETE-GUIDE.md
- [Specific pattern/rule]

OUTPUT FORMAT:
1. Issues found (with line numbers)
2. Severity (critical/medium/low)
3. Recommended fix for each
4. Compliments (what's done well)
```

---

### Template 4: Documentation Request

```
DOCUMENT: [What needs documenting]

AUDIENCE: [AI / Developers / Both]

SCOPE:
- [What to include]
- [What to exclude]

FORMAT:
- Follow existing docs in docs/reference/
- Include code examples
- Include troubleshooting section
- Include quick reference

QUALITY CHECKS:
- [ ] Examples are complete (not snippets)
- [ ] Explains WHY (not just HOW)
- [ ] Cross-references related docs
- [ ] Includes version info
```

---

### Template 5: Investigation Request

```
INVESTIGATE: [What you want to know]

QUESTION: [Specific question]

WHERE TO LOOK:
- [Directory/files to search]
- [Documentation to check]

WHAT TO REPORT:
- [Specific data points]
- [Format for output]

WHY: [What you'll do with this info]
```

---

## Pro Tips

### Tip 1: Use Command Shortcuts

**From docs/DEVELOPER-COMMANDS.md:**

```
# Session start:
@memory/project.yml @docs/NEXT-SESSION-HANDOFF.md

# Force doc reading:
Read docs/reference/[SYSTEM]-COMPLETE-GUIDE.md first

# Bug fix:
[describe bug] Check docs/reference/TROUBLESHOOTING-QUICK.md first
```

**Why:** These trigger specific AI behaviors (defined in rules).

---

### Tip 2: Break Complex Tasks

```
Instead of:
"Refactor the entire app to use Zustand"

Do this:
1. "Explain the current context structure in src/context/"
2. "List what would need to change to switch to Zustand"
3. "What are the risks?"
4. [Only if you proceed] "Convert AuthContext to Zustand, test, then continue"
```

**Why:** Easier to validate each step.

---

### Tip 3: Use Visual Separators

```
Good prompt structure:

WHAT: Add export feature
WHY: Users requested it
HOW: Following existing patterns
WHERE: src/pages/Entries.jsx
CONSTRAINTS: Admin only, CSV format
REFERENCES: @src/components/Button.jsx
```

**Why:** Easier for AI (and you) to parse.

---

### Tip 4: Request Explanation

```
After fix: "Explain what was causing the bug and why your fix works"
```

**Why:** Helps you learn + validates AI understood the issue.

---

### Tip 5: Verify Understanding

```
Before implementation: "Before you implement, explain how you'll approach this"
```

**Why:** Catch misunderstandings early.

---

## Measuring Prompt Effectiveness

### Good Prompt Indicators:

✅ AI asks for clarification (reasonable questions)  
✅ AI references relevant docs automatically  
✅ AI follows project patterns  
✅ First attempt mostly correct  
✅ Build passes  
✅ No breaking changes

### Bad Prompt Indicators:

❌ AI guesses what you meant  
❌ AI invents new patterns  
❌ Multiple iterations needed  
❌ Build fails  
❌ Breaks existing features

---

## Quick Reference Card

### Anatomy of a Great Prompt (Color-Coded):

```
🟢 CONTEXT - What's the situation?
🔵 GOAL - What do you want?
🟣 CONSTRAINTS - What are the limits?
🟡 REFERENCES - What should AI check?
🔵 SUCCESS CRITERIA - How to know it's done?
```

### Example with Color Coding:

```
🟢 CONTEXT: Staff table (src/pages/StaffManagement.jsx) has no search

🔵 GOAL: Add search functionality for staff name and email

🟣 CONSTRAINTS:
- Use existing SearchBar component
- Debounce (300ms)
- Don't break pagination

🟡 REFERENCES:
- src/pages/Entries.jsx (has working search)
- docs/reference/PERFORMANCE-OPTIMIZATION-GUIDE.md (Search section)

🟠 EXAMPLE: Look at Entries.jsx lines 45-67 for the search pattern

🔵 SUCCESS CRITERIA:
- Search updates 300ms after typing stops
- Searches both name and email fields
- Pagination updates to show filtered count
- Build passes
```

**This prompt uses ALL 5 principles!**
- 🔵 Specific goal + exact success criteria
- 🟢 Context about current state
- 🟡 References to docs and working code
- 🟠 Example to follow
- 🟣 Clear constraints

---

## Summary: The Prompt Formula

```
🔵 SPECIFIC + 🟢 CONTEXT + 🟡 GUIDANCE + 🟣 CONSTRAINTS + 🟠 EXAMPLES = GREAT RESULTS
```

**The 5-Color System:**

| Color | Principle | What It Means |
|-------|-----------|---------------|
| 🔵 | **BE SPECIFIC** | Exact details (what, where, when) |
| 🟢 | **PROVIDE CONTEXT** | Background info, why it matters |
| 🟡 | **REFERENCE DOCS** | Point to existing docs/patterns |
| 🟠 | **GIVE EXAMPLES** | Show what you mean |
| 🟣 | **SET CONSTRAINTS** | Limits, requirements, boundaries |

**Quick Check Your Prompt:**
1. ✅ 🔵 Is it specific? (file names, exact behavior)
2. ✅ 🟢 Does it have context? (why, background)
3. ✅ 🟡 Does it reference docs? (guides, patterns)
4. ✅ 🟠 Does it have examples? (show, don't just tell)
5. ✅ 🟣 Does it set constraints? (what NOT to do)
6. ✅ Does it define success? (what does "done" look like?)

---

## Related Resources

- **docs/DEVELOPER-COMMANDS.md** - Command shortcuts
- **docs/reference/DATAVERSE-COMPLETE-GUIDE.md** - When working with data
- **docs/reference/CONFIG-DRIVEN-COMPLETE-GUIDE.md** - When adding features
- **docs/reference/COMPONENT-SYSTEM-GUIDE.md** - When building UI
- **.cursor/rules/*** - How AI is configured

---

**Last Updated:** 2025-10-11  
**Maintained By:** YOU (the developer)  
**Practice:** Try rewriting your last 5 prompts using these patterns!

**Remember:** Good prompts = Good results. Garbage in, garbage out! 🎯

