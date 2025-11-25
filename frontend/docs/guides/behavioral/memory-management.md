# Memory Management

> **Purpose:** Guide AI on when/how to propose updates to `memory/` folder  
> **When to Use:** After significant decisions, new terminology, breaking changes  
> **Key Rule:** Propose ADR for major decisions, wait for user approval

**📋 Quick Navigation:**
- [Quick Reference](#quick-reference)
- [What is Memory Folder](#what-is-memory)
- [When to Update](#when-to-update)
- [How to Propose Updates](#how-to-propose)
- [ADR Template](#adr-template)
- [Glossary Guidelines](#glossary)
- [Project YAML Updates](#project-yaml)

---

## ⚡ Quick Reference {#quick-reference}

### **Memory Folder Contains:**
```
memory/
├── project.yml       ← Project identity & quick reference
├── decisions.md      ← Architecture Decision Records (ADRs)
└── glossary.md       ← Domain & technical terms
```

### **When to Propose Update:**
```
✓ Major architectural decision
✓ Technology selection
✓ Breaking change
✓ New domain terminology
✓ Project identity change
```

### **How to Propose:**
```
1. Identify what changed
2. Determine which file to update
3. Draft the proposed content
4. Ask user for approval
5. Update only after approval
```

---

## 📖 Detailed Guide

### 1. What is Memory Folder? {#what-is-memory}

The `memory/` folder contains **human-curated project documentation** that preserves critical context across AI sessions and for team members.

#### **This is NOT:**
- ❌ Cursor's chat history
- ❌ Auto-generated documentation
- ❌ Session logs

#### **This IS:**
- ✅ Manually maintained project context
- ✅ Architecture Decision Records (ADRs)
- ✅ Domain terminology & glossary
- ✅ Project identity & metadata

---

### 2. When to Update {#when-to-update}

#### **Always Update For:**

##### **Major Architectural Decisions**
Examples:
- Choosing state management (Context → Zustand)
- Database/data layer changes
- API design decisions
- Routing strategy changes
- Build system modifications

**Action:** Add ADR to `memory/decisions.md`

##### **Technology Selections**
Examples:
- Choosing a new library (TanStack Query, Recharts)
- Adopting framework features (React 19)
- Switching build tools (Webpack → Vite)
- Package manager changes (npm → pnpm)

**Action:** Add ADR to `memory/decisions.md`

##### **Breaking Changes**
Examples:
- Removing features (rare, but document)
- Changing API contracts
- Modifying database schema significantly
- Restructuring project folders

**Action:** Add ADR to `memory/decisions.md` + update `project.yml` if structure changes

##### **New Domain Terminology**
Examples:
- Introducing acronyms (LDC, ATS, CCU, RFHL)
- Defining Dataverse entity names
- Creating project-specific terms
- Clarifying business logic terms

**Action:** Add entry to `memory/glossary.md`

##### **Project Identity Changes**
Examples:
- Version bumps (major/minor)
- New packages added
- New apps created
- Core principles modified
- Tech stack changes

**Action:** Update `memory/project.yml`

---

#### **Usually Update For:**

##### **Pattern Adoptions**
Examples:
- Establishing code patterns
- Creating reusable utilities
- Defining component structures

**Action:** Add ADR to `memory/decisions.md` (if significant) OR document in `docs/guides/`

##### **Configuration Changes**
Examples:
- Adding new config options
- Changing publisher prefixes
- Modifying RBAC rules

**Action:** Add ADR if significant, or just update config

---

#### **Don't Update For:**

##### **Implementation Details**
- ❌ Bug fixes
- ❌ Minor refactoring
- ❌ Code formatting
- ❌ Variable renaming
- ❌ Comment updates

##### **Temporary Changes**
- ❌ Debugging code
- ❌ Experimental features (until decided)
- ❌ Work-in-progress

---

### 3. How to Propose Updates {#how-to-propose}

#### **Step-by-Step Process:**

##### **Step 1: Identify What Changed**
```
Example:
"We just decided to use Zustand for global state management 
instead of React Context."
```

##### **Step 2: Determine Which File**
```
- Major decision? → memory/decisions.md (ADR)
- New term? → memory/glossary.md
- Project change? → memory/project.yml
```

##### **Step 3: Draft Proposed Content**
```markdown
I recommend adding this ADR to memory/decisions.md:

## ADR-005: Adopt Zustand for Global State Management

**Date:** 2025-10-07
**Status:** Accepted

**Context:**
React Context was causing unnecessary re-renders...

**Decision:**
We will use Zustand for global state management...

**Consequences:**
- Better performance
- Simpler API
- Need to add zustand dependency
```

##### **Step 4: Ask for Approval**
```
Would you like me to add this ADR to memory/decisions.md?
```

##### **Step 5: Update Only After Approval**
```
User: "Yes, add it"
→ AI updates memory/decisions.md
```

---

### 4. ADR Template {#adr-template}

```markdown
## ADR-XXX: [Title]

**Date:** YYYY-MM-DD
**Status:** [Proposed | Accepted | Deprecated | Superseded]

**Context:**
What is the issue we're facing? What factors are relevant?

**Decision:**
What are we doing? What's the change?

**Consequences:**
What becomes easier or harder as a result?
- Positive consequence
- Negative consequence
- Trade-offs

**Alternatives Considered:**
- Alternative 1: Why not this?
- Alternative 2: Why not this?

**Related:**
- See: [Related ADR or doc]
```

---

### 5. Glossary Guidelines {#glossary}

#### **When to Add to Glossary:**
- New acronym introduced
- Domain-specific term
- Dataverse entity name
- Business logic term
- Project-specific concept

#### **Glossary Entry Format:**
```markdown
### [Term]
**Definition:** Clear, concise definition
**Context:** Where/how it's used
**Example:** `ldc_staff_entry` - Dataverse entity for staff entries
**Related:** [Other terms]
```

#### **Example:**
```markdown
### LDC
**Definition:** Labour Distribution Centre
**Context:** One of the RFHL applications using this baseline
**Example:** LDC Portal tracks staff entries and rejections
**Related:** ATS, CCU, RFHL

### Publisher Prefix
**Definition:** Unique prefix for Dataverse entities (e.g., `ldc_`, `ats_`)
**Context:** Used to avoid naming collisions in Dataverse
**Example:** `ldc_staff_entry`, `ats_application`
**Related:** Dataverse, Config-Driven Development
```

---

### 6. Project YAML Updates {#project-yaml}

#### **When to Update project.yml:**
- Version changes (major/minor)
- New packages added
- New apps created
- Tech stack changes
- Core principles modified

#### **What to Update:**
```yaml
version: "1.0.0"  # Bump as needed

packages:
  - name: "@rfhl/data"
    # Add new packages here

apps:
  - name: "ldc-portal"
    # Add new apps here

tech_stack:
  # Update if tech changes
```

---

## 📋 Proposal Checklist

Before proposing a memory update:

- [ ] Is this a significant decision/change?
- [ ] Will this be useful for future AI sessions?
- [ ] Will this help team members understand context?
- [ ] Have I identified the correct file to update?
- [ ] Have I drafted the proposed content?
- [ ] Am I waiting for user approval?

---

## ❌ Common Mistakes

### **Mistake 1: Auto-Updating Without Approval**
```
❌ Don't:
AI: "I'll update memory/decisions.md"
[Updates without asking]

✅ Do:
AI: "Should I add this ADR to memory/decisions.md?"
[Waits for approval]
```

### **Mistake 2: Documenting Implementation Details**
```
❌ Don't:
"Fixed bug in line 42 of DataService.js"

✅ Do:
"Adopted error-first callback pattern for all async operations"
```

### **Mistake 3: Vague ADRs**
```
❌ Don't:
"We're using Zustand now."

✅ Do:
"ADR-005: Adopt Zustand for Global State Management
[Full context, decision, consequences]"
```

---

## 📚 Related Guides

- See: `docs/guides/behavioral/documentation-management.md` (where to put docs)
- See: `docs/guides/behavioral/meta-rule-creation.md` (proposing new rules)
- See: `memory/README.md` (memory folder structure)

---

**Rule Added:** October 7, 2025  
**Priority:** MEDIUM - Maintains project context quality