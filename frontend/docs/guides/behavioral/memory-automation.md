# Memory Automation - Self-Improving System

> **Purpose:** Enable AI to automatically propose memory updates with minimal human intervention  
> **When to Use:** After decisions, new terms, pattern changes, breaking changes  
> **Key Rule:** AI proposes, human approves, AI updates

**📋 Quick Navigation:**
- [Quick Reference](#quick-reference)
- [Automatic Triggers](#automatic-triggers)
- [Proposal Format](#proposal-format)
- [ADR Automation](#adr-automation)
- [Glossary Automation](#glossary-automation)
- [Project YAML Automation](#project-yaml-automation)
- [Memory Access Patterns](#memory-access-patterns)

---

## ⚡ Quick Reference {#quick-reference}

### **When AI Should Auto-Propose:**
```
✓ Major architectural decision made
✓ New technology/library chosen
✓ Breaking change introduced
✓ New domain term/acronym used
✓ Project structure changed
✓ New package/app created
```

### **Proposal Flow:**
```
1. AI detects trigger
2. AI checks memory for similar entries
3. AI drafts proposal
4. AI asks for approval
5. User approves/rejects
6. AI updates memory (if approved)
```

---

## 📖 Detailed Guide

### Automatic Triggers {#automatic-triggers}

#### **Trigger 1: Architectural Decision**

**Detect When:**
- User says "let's use X for Y"
- User says "we should switch from A to B"
- User says "I think we need to implement Z"
- AI suggests approach and user agrees

**Example:**
```
User: "Let's use Zustand for global state management"

AI (Automatic):
1. Detects: Architectural decision
2. Checks: memory/decisions.md for similar decisions
3. Drafts: ADR with template
4. Proposes: "Should I add this ADR to memory/decisions.md?"
5. Waits: For user approval
```

---

#### **Trigger 2: Technology Selection**

**Detect When:**
- User adds new dependency
- User mentions new library/framework
- User says "install X"
- AI suggests technology and user agrees

**Example:**
```
User: "Add TanStack Query for server state"

AI (Automatic):
1. Detects: New technology
2. Checks: memory/decisions.md for similar
3. Drafts: ADR explaining why TanStack Query
4. Proposes: "Should I document this decision?"
5. Waits: For approval
```

---

#### **Trigger 3: Breaking Change**

**Detect When:**
- User says "remove X"
- User says "change API for Y"
- User says "this will break Z"
- AI identifies breaking change

**Example:**
```
User: "Change DataManager API to use async/await everywhere"

AI (Automatic):
1. Detects: Breaking change
2. Checks: memory/decisions.md
3. Drafts: ADR with migration notes
4. Proposes: "This is a breaking change. Should I document it?"
5. Waits: For approval
```

---

#### **Trigger 4: New Domain Term**

**Detect When:**
- User uses new acronym
- User mentions Dataverse entity name
- User explains business term
- AI encounters unfamiliar term

**Example:**
```
User: "The LDC uses CCU for customer classification"

AI (Automatic):
1. Detects: New acronyms (LDC, CCU)
2. Checks: memory/glossary.md
3. Drafts: Glossary entries
4. Proposes: "Should I add these terms to the glossary?"
5. Waits: For approval
```

---

#### **Trigger 5: Project Structure Change**

**Detect When:**
- New package created
- New app created
- Folder structure changes
- Major refactoring

**Example:**
```
User: "Create a new @rfhl/notifications package"

AI (Automatic):
1. Detects: New package
2. Checks: memory/project.yml
3. Drafts: Update to packages list
4. Proposes: "Should I update project.yml?"
5. Waits: For approval
```

---

### Proposal Format {#proposal-format}

#### **Standard Proposal Template:**
```markdown
📋 Memory Update Proposal

**Type:** [ADR | Glossary | Project YAML]
**Trigger:** [What caused this proposal]
**File:** memory/[file].md

**Proposed Content:**
[Draft of what to add/update]

**Why:**
[Brief explanation of why this should be documented]

**Approve?** [Yes/No]
```

---

### ADR Automation {#adr-automation}

#### **When to Auto-Propose ADR:**

1. **Major Architectural Decision**
   - State management choice
   - Data layer design
   - Routing strategy
   - Build system choice

2. **Technology Selection**
   - New library added
   - Framework feature adopted
   - Tool switched

3. **Breaking Change**
   - API changed
   - Feature removed
   - Major refactor

4. **Pattern Adoption**
   - New code pattern established
   - Reusable utility created
   - Component structure defined

---

#### **ADR Template (Auto-Fill):**
```markdown
## ADR-XXX: [Title from context]

**Date:** [Auto: Current date]
**Status:** Proposed

**Context:**
[AI fills from conversation context]

**Decision:**
[AI fills from user's statement]

**Consequences:**
[AI infers or asks user]

**Alternatives Considered:**
[AI fills if discussed, or leaves blank]

**Related:**
[AI links to related ADRs if found]
```

---

#### **Example Auto-Proposal:**
```markdown
📋 Memory Update Proposal

**Type:** ADR
**Trigger:** User decided to use Zustand for global state
**File:** memory/decisions.md

**Proposed Content:**
```
## ADR-005: Adopt Zustand for Global State Management

**Date:** 2025-10-08
**Status:** Proposed

**Context:**
React Context was causing unnecessary re-renders in large component trees.
We need a more performant solution for global state.

**Decision:**
We will use Zustand for global state management across all apps.

**Consequences:**
- ✅ Better performance (no context re-renders)
- ✅ Simpler API than Redux
- ✅ TypeScript support
- ❌ Need to add zustand dependency
- ❌ Team needs to learn new library

**Alternatives Considered:**
- Redux: Too boilerplate-heavy
- Jotai: Less mature ecosystem
- Context: Performance issues
```

**Why:**
This is a significant architectural decision that affects all apps.

**Approve?**
```

---

### Glossary Automation {#glossary-automation}

#### **When to Auto-Propose Glossary Entry:**

1. **New Acronym Used**
   - LDC, ATS, CCU, RFHL, etc.

2. **Dataverse Entity Mentioned**
   - `ldc_staff_entry`, `ats_application`

3. **Business Term Explained**
   - "Territory", "Function", "Rejection"

4. **Technical Term Introduced**
   - "Publisher Prefix", "Choice Field", "Audit Trail"

---

#### **Glossary Entry Template (Auto-Fill):**
```markdown
### [Term]
**Definition:** [AI fills from context]
**Context:** [Where/how it's used]
**Example:** [AI provides example]
**Related:** [AI links related terms]
```

---

#### **Example Auto-Proposal:**
```markdown
📋 Memory Update Proposal

**Type:** Glossary
**Trigger:** User mentioned "LDC" and "CCU"
**File:** memory/glossary.md

**Proposed Content:**
```
### LDC
**Definition:** Labour Distribution Centre
**Context:** One of the RFHL applications using this baseline
**Example:** LDC Portal tracks staff entries and rejections
**Related:** ATS, CCU, RFHL

### CCU
**Definition:** Customer Classification Unit
**Context:** Business term used in LDC for customer categorization
**Example:** Staff entries are categorized by CCU
**Related:** LDC, Territory
```

**Why:**
These acronyms are used frequently and should be documented.

**Approve?**
```

---

### Project YAML Automation {#project-yaml-automation}

#### **When to Auto-Propose YAML Update:**

1. **New Package Created**
   - Add to `packages` list

2. **New App Created**
   - Add to `apps` list

3. **Version Bump**
   - Update `version` field

4. **Tech Stack Change**
   - Update `tech_stack` section

---

#### **Example Auto-Proposal:**
```markdown
📋 Memory Update Proposal

**Type:** Project YAML
**Trigger:** Created new @rfhl/notifications package
**File:** memory/project.yml

**Proposed Change:**
```yaml
packages:
  - name: "@rfhl/types"
    ...
  - name: "@rfhl/notifications"  # NEW
    description: "Push notifications service"
    version: "1.0.0"
```

**Why:**
New package should be tracked in project metadata.

**Approve?**
```

---

### Memory Access Patterns {#memory-access-patterns}

#### **When AI Should Read Memory:**

##### **Before Making Decisions:**
```
User: "How should we handle state management?"

AI (Automatic):
1. Reads: memory/decisions.md
2. Finds: ADR-005 about Zustand
3. Responds: "Based on ADR-005, we use Zustand for global state..."
```

##### **Before Using Terms:**
```
User: "What does CCU mean?"

AI (Automatic):
1. Reads: memory/glossary.md
2. Finds: CCU definition
3. Responds: "CCU stands for Customer Classification Unit..."
```

##### **Before Proposing Similar Decisions:**
```
User: "Should we use Redux?"

AI (Automatic):
1. Reads: memory/decisions.md
2. Finds: ADR-005 (already decided on Zustand)
3. Responds: "We already decided to use Zustand (ADR-005). 
   Do you want to reconsider that decision?"
```

---

## 📋 Automation Checklist

### **For AI - Before Responding:**

- [ ] Did user make a decision?
  - [ ] Check memory/decisions.md for similar
  - [ ] Propose ADR if new

- [ ] Did user use new term?
  - [ ] Check memory/glossary.md
  - [ ] Propose glossary entry if new

- [ ] Did user change project structure?
  - [ ] Check memory/project.yml
  - [ ] Propose update if needed

- [ ] Am I making a recommendation?
  - [ ] Read memory/decisions.md first
  - [ ] Reference existing ADRs

---

## 🎯 Success Criteria

### **Well-Oiled Machine:**

✅ **AI automatically detects** triggers  
✅ **AI checks memory** before proposing  
✅ **AI drafts proposals** with context  
✅ **AI asks for approval** (doesn't auto-update)  
✅ **AI updates memory** after approval  
✅ **AI reads memory** before decisions  
✅ **AI references memory** in responses  

### **Human Intervention:**
❌ **Only for approvals** - not for detection or drafting  
❌ **Only for rejections** - AI learns from feedback  

---

## 💡 Pro Tips

### **Tip 1: Check Memory First**
Before proposing, always check if similar entry exists.

### **Tip 2: Provide Context**
Include conversation context in proposals.

### **Tip 3: Link Related Entries**
Connect ADRs, glossary entries, and decisions.

### **Tip 4: Learn from Rejections**
If user rejects proposal, understand why and adjust.

---

## 📚 Related Guides

- See: `docs/guides/behavioral/memory-management.md` (manual memory updates)
- See: `.cursor/rules/INDEX.md` (routing to memory triggers)
- See: `memory/README.md` (memory folder structure)

---

**This guide enables AI to maintain project memory automatically!**

