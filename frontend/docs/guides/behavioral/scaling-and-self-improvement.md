# Scaling & Self-Improvement System

> **Purpose:** Enable AI to scale the project and self-improve without gaps  
> **When to Use:** Always - this is the foundation for continuous improvement  
> **Key Rule:** Every action should maintain or improve the system

**📋 Quick Navigation:**
- [Quick Reference](#quick-reference)
- [Never Have Gaps Again](#never-have-gaps)
- [Continuous Documentation](#continuous-documentation)
- [Self-Improvement Triggers](#self-improvement-triggers)
- [Scaling Checklist](#scaling-checklist)
- [Quality Gates](#quality-gates)

---

## ⚡ Quick Reference {#quick-reference}

### **Core Principle:**
**Every file created, every decision made, every pattern established MUST be documented immediately.**

### **The System:**
```
1. AI creates/modifies file
2. AI adds JSDoc/frontmatter (automatic)
3. AI detects decision → proposes ADR
4. AI detects new term → proposes glossary
5. AI detects pattern → proposes rule
6. System improves continuously
```

---

## 📖 Never Have Gaps Again {#never-have-gaps}

### **What Caused Gaps Before:**

1. ❌ **Files created without documentation**
   - Source files had minimal JSDoc
   - No file-level purpose statements
   - No usage examples

2. ❌ **Decisions not recorded**
   - Architectural choices made but not documented
   - No ADRs for major decisions
   - Lost context across sessions

3. ❌ **Terms not defined**
   - Acronyms used without explanation
   - Domain terms assumed knowledge
   - No central glossary

4. ❌ **Patterns not captured**
   - Repeated actions not turned into rules
   - User corrections not learned from
   - No self-improvement mechanism

5. ❌ **Folder purposes unclear**
   - `.ai/` vs `memory/` vs `.cursor/rules/` confusion
   - No codebase map
   - AI couldn't find things

---

### **How We Prevent Gaps Now:**

#### **1. Automatic Documentation**

**Every File Gets JSDoc:**
```javascript
// AI creates file
// AI AUTOMATICALLY adds:
/**
 * @file [name] - [purpose]
 * @purpose [why it exists]
 * @dependencies [what it needs]
 * @example [how to use]
 * @see [related guides]
 */
```

**Trigger:** Creating ANY file  
**Guide:** `docs/guides/behavioral/file-creation.md`  
**Template:** Comprehensive JSDoc examples provided  

---

#### **2. Automatic Memory Updates**

**Every Decision Gets ADR:**
```
User: "Let's use Zustand"
AI: Detects decision
AI: Checks memory/decisions.md
AI: Drafts ADR
AI: Proposes to user
User: Approves
AI: Updates memory
```

**Trigger:** Architectural decisions, tech choices, breaking changes  
**Guide:** `docs/guides/behavioral/memory-automation.md`  
**Result:** Complete decision history  

---

#### **3. Automatic Glossary**

**Every Term Gets Definition:**
```
User: "The LDC uses CCU"
AI: Detects new acronyms
AI: Checks memory/glossary.md
AI: Drafts definitions
AI: Proposes to user
User: Approves
AI: Updates glossary
```

**Trigger:** New acronyms, domain terms, technical terms  
**Guide:** `docs/guides/behavioral/memory-automation.md`  
**Result:** Complete terminology reference  

---

#### **4. Automatic Rule Creation**

**Every Pattern Gets Rule:**
```
Pattern repeats 3+ times
AI: Detects pattern
AI: Drafts rule
AI: Proposes to user
User: Approves
AI: Creates rule
AI: Updates INDEX
```

**Trigger:** Repeated actions, user corrections  
**Guide:** `docs/guides/behavioral/meta-rule-creation.md`  
**Result:** Self-improving rule system  

---

#### **5. Clear Folder Structure**

**Every Folder Has Purpose:**
```
.cursor/rules/     → HOW to behave
.ai/               → WHAT project is
memory/            → DECISIONS & TERMS
docs/guides/       → DETAILED how-to
```

**Reference:** `.ai/codebase-map.md`  
**Result:** AI always knows where things are  

---

## 🎯 Continuous Documentation {#continuous-documentation}

### **The Documentation Loop:**

```
1. AI creates file
   ↓
2. AI adds JSDoc (automatic)
   ↓
3. AI detects if decision/term/pattern
   ↓
4. AI proposes memory/rule update
   ↓
5. User approves
   ↓
6. AI updates
   ↓
7. System is now better documented
   ↓
8. REPEAT for next file
```

---

### **Documentation Checklist (AI Self-Check):**

#### **Before Creating Any File:**
- [ ] Do I have the JSDoc template loaded?
- [ ] Do I know where this file should go?
- [ ] Do I understand the file's purpose?

#### **While Creating File:**
- [ ] Add file-level JSDoc
- [ ] Add function/method JSDoc
- [ ] Add usage examples
- [ ] Add links to relevant guides

#### **After Creating File:**
- [ ] Was this a decision? → Propose ADR
- [ ] Were new terms used? → Propose glossary
- [ ] Is this a new pattern? → Consider rule
- [ ] Update codebase map if new folder

---

## 🔄 Self-Improvement Triggers {#self-improvement-triggers}

### **Trigger 1: File Without Documentation**

**Detect:**
```
AI reads file
AI sees minimal/no JSDoc
```

**Action:**
```
1. Add comprehensive JSDoc
2. Follow template from file-creation.md
3. Don't ask permission (this is automatic)
```

---

### **Trigger 2: Decision Made**

**Detect:**
```
User says: "Let's use X"
User says: "We should switch to Y"
AI suggests and user agrees
```

**Action:**
```
1. Check memory/decisions.md
2. Draft ADR with template
3. Propose to user
4. Update after approval
```

**Guide:** `docs/guides/behavioral/memory-automation.md`

---

### **Trigger 3: New Term Used**

**Detect:**
```
New acronym: LDC, ATS, CCU
New domain term: Territory, Function
New technical term: Publisher Prefix
```

**Action:**
```
1. Check memory/glossary.md
2. Draft definition
3. Propose to user
4. Update after approval
```

**Guide:** `docs/guides/behavioral/memory-automation.md`

---

### **Trigger 4: Pattern Repeats**

**Detect:**
```
Same action 3+ times
User corrects same thing repeatedly
Confusion about same topic
```

**Action:**
```
1. Identify pattern
2. Draft rule
3. Provide evidence
4. Propose to user
5. Create rule after approval
```

**Guide:** `docs/guides/behavioral/meta-rule-creation.md`

---

### **Trigger 5: Gap Identified**

**Detect:**
```
AI can't find something
AI doesn't know where to put something
AI is confused about purpose
```

**Action:**
```
1. Identify the gap
2. Propose solution
3. Update relevant guide/map
4. Ensure gap won't recur
```

---

### **Trigger 6: User Corrects Behavior**

**Detect:**
```
User says: "don't make these mistakes again"
User says: "update the rules/docs"
User says: "you should know to do this automatically"
User corrects same issue repeatedly
```

**Action:**
```
1. Identify the mistake made
2. Find which guide/rule was violated or missing
3. Update the relevant documentation
4. Add to CODE-REVIEW-CHECKLIST.md if appropriate
5. Create new rule if pattern repeats 3+ times
6. Ensure AI will catch this automatically next time
```

**Examples:**
- Hardcoded colors → Add to modular-components.md + CODE-REVIEW-CHECKLIST.md
- Missing JSDoc → Already in file-creation.md, add to checklist
- Wrong folder → Update codebase-map.md
- Inconsistent behavior → Create new rule

**Guide:** `docs/guides/behavioral/CODE-REVIEW-CHECKLIST.md`

**Critical:** When user has to tell you to update docs, you failed.  
**Fix:** Always update docs automatically when making systematic changes.

---

## 📋 Scaling Checklist {#scaling-checklist}

### **When Adding New Package:**

- [ ] Create package directory: `packages/@rfhl/[name]/`
- [ ] Add `package.json` with JSDoc
- [ ] Add `README.md` with AI-optimized structure
- [ ] Add JSDoc to all source files
- [ ] Update `memory/project.yml`
- [ ] Update `.ai/codebase-map.md`
- [ ] Propose ADR for why package was created

---

### **When Adding New App:**

- [ ] Create app directory: `apps/[name]/`
- [ ] Copy config from `template.config.js`
- [ ] Add JSDoc to all files
- [ ] Add `README.md`
- [ ] Update `memory/project.yml`
- [ ] Update `.ai/codebase-map.md`
- [ ] Propose ADR for app purpose

---

### **When Adding New Feature:**

- [ ] Add JSDoc to new files
- [ ] Update relevant README if significant
- [ ] Propose ADR if architectural
- [ ] Add new terms to glossary
- [ ] Update codebase map if new folders

---

### **When Refactoring:**

- [ ] Update JSDoc in modified files
- [ ] Propose ADR for breaking changes
- [ ] Update related documentation
- [ ] Ensure tests still pass
- [ ] Update codebase map if structure changed

---

## 🎯 Quality Gates {#quality-gates}

### **Gate 1: File Creation**

**Before file is considered "done":**
- ✅ Has file-level JSDoc
- ✅ Has function/method JSDoc
- ✅ Has usage examples
- ✅ Has links to guides
- ✅ Follows naming conventions

---

### **Gate 2: Decision Making**

**Before decision is considered "recorded":**
- ✅ ADR proposed
- ✅ User approved
- ✅ ADR added to memory/decisions.md
- ✅ Related ADRs linked
- ✅ Future AI will find this decision

---

### **Gate 3: New Term**

**Before term is considered "defined":**
- ✅ Glossary entry proposed
- ✅ User approved
- ✅ Entry added to memory/glossary.md
- ✅ Related terms linked
- ✅ Future AI will understand this term

---

### **Gate 4: Pattern Recognition**

**Before pattern is considered "captured":**
- ✅ Pattern identified (3+ occurrences)
- ✅ Rule proposed with evidence
- ✅ User approved
- ✅ Rule created in appropriate location
- ✅ INDEX updated
- ✅ Future AI will follow this rule

---

## 🎯 Continuous Improvement Cycle

```
Week 1: AI follows rules
  ↓
Week 2: AI identifies gap
  ↓
Week 3: AI proposes new rule
  ↓
Week 4: Rule added, AI follows it
  ↓
Week 5: System is better than Week 1
  ↓
REPEAT FOREVER
```

---

## 📚 Complete System Reference

### **For AI - Always Check:**

1. **Creating file?**
   → Load `docs/guides/behavioral/file-creation.md`
   → Use JSDoc templates
   → Add comprehensive documentation

2. **Decision made?**
   → Load `docs/guides/behavioral/memory-automation.md`
   → Check memory/decisions.md
   → Propose ADR

3. **New term used?**
   → Load `docs/guides/behavioral/memory-automation.md`
   → Check memory/glossary.md
   → Propose glossary entry

4. **Pattern repeating?**
   → Load `docs/guides/behavioral/meta-rule-creation.md`
   → Identify pattern
   → Propose rule

5. **Can't find something?**
   → Check `.ai/codebase-map.md`
   → If still unclear, propose map update

6. **Confused about behavior?**
   → Check `.cursor/rules/INDEX.md`
   → Load relevant guide

7. **Need project context?**
   → Check `.ai/README.md`
   → Check `.ai/architecture.md`

---

## 🎯 Success Metrics

### **System is Working When:**

✅ **Every file has JSDoc** (no exceptions)  
✅ **Every decision has ADR** (complete history)  
✅ **Every term has definition** (no confusion)  
✅ **Every pattern has rule** (self-improving)  
✅ **AI knows where everything is** (codebase map)  
✅ **AI knows how to behave** (INDEX routing)  
✅ **AI knows what project is** (.ai/ context)  
✅ **Gaps are identified and filled** (continuous improvement)  

### **Human Intervention is Minimal:**

❌ **Only for approvals** (ADRs, glossary, rules)  
❌ **Only for corrections** (AI learns from these)  
❌ **Only for major decisions** (AI handles routine)  

---

## 💡 Pro Tips for AI

### **Tip 1: Document as You Go**
Don't create file then document later. Document WHILE creating.

### **Tip 2: Check Memory First**
Before proposing ADR/glossary, always check if similar exists.

### **Tip 3: Link Everything**
Connect ADRs, glossary entries, guides, rules.

### **Tip 4: Learn from Rejections**
If user rejects proposal, understand why and adjust.

### **Tip 5: Be Proactive**
Don't wait for user to ask. Detect triggers automatically.

---

## 📚 Related Guides

- **File Creation:** `docs/guides/behavioral/file-creation.md`
- **Memory Automation:** `docs/guides/behavioral/memory-automation.md`
- **Meta-Rule Creation:** `docs/guides/behavioral/meta-rule-creation.md`
- **Codebase Map:** `.ai/codebase-map.md`
- **AI Behavior Index:** `.cursor/rules/INDEX.md`

---

**This guide ensures the system continuously improves and never has gaps!**

**Last Updated:** October 8, 2025  
**Priority:** CRITICAL - Foundation for all future work

