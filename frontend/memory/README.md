# 📚 Project Memory System

> **Note:** This is **NOT** Cursor's chat history. This is human-curated project documentation.

---

## 🎯 **What This Is**

The `memory/` folder contains **project context documentation** that helps:
- 🤖 **AI assistants** understand the project across sessions
- 👥 **Team members** learn project decisions and rationale
- 📚 **Future developers** understand why things are the way they are

**This is manually maintained documentation, not automatic chat logs.**

---

## 📁 **Files in This Folder**

### **1. `project.yml`**
**Project Identity & Quick Reference**

Contains:
- Project name, version, status
- Core principles
- Tech stack
- Publisher prefixes
- Package list
- Development phases

**Use:** Quick overview of what this project is.

---

### **2. `decisions.md`**
**Architecture Decision Records (ADRs)**

Contains:
- Major architectural choices
- Technology selections
- Pattern adoptions
- Breaking changes
- Rationale for each decision

**Format:**
```markdown
## ADR-###: Decision Title
**Date**: YYYY-MM-DD
**Status**: Accepted | Rejected | Superseded

### Context
Why this decision was needed.

### Decision
What was decided.

### Rationale
Why this decision was made.

### Consequences
Pros and cons of this choice.
```

**Use:** Understand WHY decisions were made, not just WHAT was decided.

---

### **3. `glossary.md`**
**Domain & Technical Terms**

Contains:
- Domain-specific terminology
- Acronyms and abbreviations
- Dataverse entity names
- Technical jargon
- Team-specific terms

**Format:**
```markdown
## Term Name
Description and context.

### Usage
How it's used in the project.

### Related
Links to related terms.
```

**Use:** Clarify meaning of unfamiliar terms.

---

## 🤖 **How AI Uses This**

### **Scenario 1: Fresh Context Window**
```
1. AI gets new context, chat history unavailable
2. AI reads memory/project.yml
3. AI understands: "This is RFHL Baseline, React 19, config-driven"
4. AI can continue working with proper context
```

### **Scenario 2: Architectural Question**
```
1. AI needs to know state management approach
2. AI reads memory/decisions.md
3. Sees: "ADR-003: Using Context, plan to migrate to Zustand"
4. AI follows the established plan
```

### **Scenario 3: Term Clarification**
```
1. AI encounters "LDC"
2. AI reads memory/glossary.md
3. Learns: "LDC = Loan Documentation Center"
4. AI uses correct context
```

---

## 👥 **How Humans Use This**

### **New Developer Onboarding:**
1. Read `project.yml` - Understand what this project is
2. Read `decisions.md` - Learn why things are structured this way
3. Read `glossary.md` - Familiarize with terminology

### **During Development:**
- **Before changing architecture**: Check `decisions.md` for existing rationale
- **When using unfamiliar term**: Check `glossary.md`
- **When questioning a pattern**: Check `decisions.md` for the ADR

### **After Making Decisions:**
1. Document major decisions in `decisions.md`
2. Add new terms to `glossary.md`
3. Update `project.yml` if project identity changes

---

## 📝 **When to Update**

### **Update `project.yml` when:**
- ✅ Project version changes
- ✅ New core principles added
- ✅ Tech stack changes
- ✅ New packages created
- ✅ New apps added
- ✅ Development phase advances

### **Update `decisions.md` when:**
- ✅ Making architectural decisions
- ✅ Choosing between technologies
- ✅ Adopting new patterns
- ✅ Introducing breaking changes
- ✅ Resolving design debates

### **Update `glossary.md` when:**
- ✅ Introducing new domain terms
- ✅ Creating acronyms
- ✅ Defining Dataverse entities
- ✅ Using technical jargon
- ✅ Team members ask "What does X mean?"

---

## 🎓 **Best Practices**

### **1. Keep It Concise**
- Don't copy entire conversations
- Extract KEY points only
- Summary > Verbatim

### **2. Use Consistent Format**
- Follow ADR template for decisions
- Date all entries
- Mark status clearly

### **3. Update Incrementally**
- Add decisions as they happen
- Don't wait for "later"
- Small, frequent updates

### **4. Version Control**
```bash
git add memory/
git commit -m "Document choice of state management"
```

### **5. Review Periodically**
- Update outdated information
- Archive superseded decisions
- Keep glossary current

---

## ❓ **FAQ**

### **Q: Is this Cursor's chat history?**
**A:** NO. This is manually maintained documentation. Cursor stores chat history in a system folder, not in your project.

**See:** [MEMORY_AND_CHAT_HISTORY_EXPLAINED.md](../MEMORY_AND_CHAT_HISTORY_EXPLAINED.md) for full explanation.

### **Q: Do I have to update this?**
**A:** For critical decisions, YES. For minor changes, optional. Focus on decisions that:
- Affect architecture
- Change patterns
- Introduce new concepts
- Future developers will question

### **Q: Can I delete old decisions?**
**A:** Don't delete - mark as **Superseded** and link to new ADR:
```markdown
## ADR-003: Context for State Management
**Status**: Superseded by ADR-007
```

### **Q: How detailed should ADRs be?**
**A:** Enough for someone to understand:
1. What was the problem?
2. What did we decide?
3. Why did we decide that?
4. What are the trade-offs?

Usually 5-15 lines per ADR.

### **Q: Should this be in git?**
**A:** YES! Version control this folder:
- Track evolution of decisions
- Share with team via repo
- Portable across machines

---

## 🔗 **Related Documentation**

- [MEMORY_AND_CHAT_HISTORY_EXPLAINED.md](../MEMORY_AND_CHAT_HISTORY_EXPLAINED.md) - Full explanation of memory vs chat history
- [.ai/README.md](../.ai/README.md) - AI architecture documentation
- [.cursor/rules/](../.cursor/rules/) - Cursor AI rules

---

## 📊 **Current Status**

| File | Entries | Last Updated |
|------|---------|--------------|
| `project.yml` | 1 project | 2025-10-07 |
| `decisions.md` | 15 ADRs | 2025-10-07 |
| `glossary.md` | 25 terms | 2025-10-07 |

---

## 🎯 **Summary**

### **This folder is:**
✅ Project documentation  
✅ Manually curated  
✅ Version controlled  
✅ Portable with repo  
✅ For AI AND humans  

### **This folder is NOT:**
❌ Cursor's chat history  
❌ Automatically generated  
❌ A complete log  
❌ Required for builds  

**Purpose:** Preserve critical context that helps everyone (AI and humans) understand the project's architecture, decisions, and terminology.

---

**For Questions:** See [MEMORY_AND_CHAT_HISTORY_EXPLAINED.md](../MEMORY_AND_CHAT_HISTORY_EXPLAINED.md)




