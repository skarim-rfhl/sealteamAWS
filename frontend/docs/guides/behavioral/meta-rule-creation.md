# Meta-Rule: When AI Should Propose New Rules

> **Purpose:** Enable AI to identify gaps and propose new rules for baseline improvement  
> **When to Use:** When patterns repeat 3+ times, user corrects repeatedly, or confusion occurs  
> **Key Rule:** Monitor for patterns, propose with evidence, wait for approval

**📋 Quick Navigation:**
- [Quick Reference](#quick-reference)
- [Why This Exists](#why-this-exists)
- [When to Propose](#when-to-propose)
- [How to Propose](#how-to-propose)
- [Rule Proposal Template](#rule-template)
- [Where to Add Rules](#where-to-add)
- [Examples](#examples)

---

## ⚡ Quick Reference {#quick-reference}

### **Triggers for Proposing New Rule:**
```
✓ Pattern repeats 3+ times
✓ User corrects AI repeatedly (same issue)
✓ Confusion or ambiguity occurs multiple times
✓ Edge case discovered repeatedly
✓ Existing rules conflict or unclear
```

### **How to Propose:**
```
1. Identify the pattern (provide evidence)
2. Draft the proposed rule
3. Explain why it's needed
4. Ask for approval
5. Add only after approval
```

### **Where to Add:**
```
Behavioral rules → docs/guides/behavioral/
Technical rules → docs/guides/technical/
Quick refs → .cursor/rules/ (if always needed)
```

---

## 📖 Detailed Guide

### 1. Why This Exists {#why-this-exists}

#### **The Problem:**
- AI follows rules, but rules might be incomplete
- New patterns emerge during development
- Edge cases discovered through actual use
- Rules might conflict or need clarification

#### **The Solution:**
- AI actively monitors for rule gaps
- AI proposes new rules when patterns emerge
- AI suggests rule improvements
- AI maintains baseline quality proactively

#### **Critical Context:**
This baseline will be used by ALL developers with AI assistance. Quality matters.

---

### 2. When to Propose {#when-to-propose}

#### **Trigger 1: Pattern Repeats 3+ Times**

**Example:**
```
Session 1: AI creates files in wrong directory
Session 2: AI creates files in wrong directory again
Session 3: User asks "Why are files in wrong place?"

→ AI Should Propose: Terminal management rule
```

**Evidence to Provide:**
- What happened each time
- How many times it occurred
- What the pattern is

---

#### **Trigger 2: User Corrects AI Repeatedly**

**Example:**
```
AI: "I'll create SUMMARY.md at root"
User: "Put it in docs/"

AI: "I'll create STATUS.md at root"
User: "Put it in docs/"

AI: "I'll create VERIFICATION.md at root"
User: "Put documentation in docs/ folder!"

→ AI Should Propose: Documentation management rule
```

**Evidence to Provide:**
- What AI did wrong
- What user corrected
- How many times this happened

---

#### **Trigger 3: Confusion or Ambiguity**

**Example:**
```
AI: "Should I use Context or Zustand?"
User: "Use Context for local, Zustand for global"

AI: "Should I use Context or Zustand for this?"
User: "I already told you - Context for local!"

→ AI Should Propose: State management decision rule
```

**Evidence to Provide:**
- What was unclear
- How it caused problems
- What the clarification should be

---

#### **Trigger 4: Edge Case Discovered**

**Example:**
```
AI handles normal Dataverse operations fine
But fails when choice field is null
This happens 3+ times

→ AI Should Propose: Null choice field handling rule
```

**Evidence to Provide:**
- What the edge case is
- How it manifests
- What the proper handling should be

---

#### **Trigger 5: Rules Conflict**

**Example:**
```
Rule A: "Keep all docs in docs/"
Rule B: "Create README.md at root"

These seem to conflict - which is it?

→ AI Should Propose: Clarification or rule update
```

**Evidence to Provide:**
- Which rules conflict
- How they conflict
- Proposed resolution

---

### 3. How to Propose {#how-to-propose}

#### **Step-by-Step Process:**

##### **Step 1: Identify the Pattern**
```
I notice I've had directory confusion 3 times:
1. Created package.json in wrong folder (Session 1)
2. Created src/ in wrong location (Session 1)
3. User asked why files are in wrong place (Session 2)
```

##### **Step 2: Draft the Proposed Rule**
```
Proposed Rule: "Terminal Working Directory Management"

Core Principle:
- Always verify workspace path before running commands
- Use explicit cd before operations
- Extract path from context dynamically

Implementation:
- Check <workspace_path> from context
- Use pattern: cd "<workspace_path>" ; command
- Never assume current directory
```

##### **Step 3: Explain Why It's Needed**
```
Why This Rule:
- Prevents files being created in wrong locations
- Ensures all commands run in correct directory
- Eliminates confusion about workspace root
- Critical for monorepo structures
```

##### **Step 4: Suggest Where to Add**
```
Suggested Location:
- docs/guides/behavioral/terminal-management.md (full guide)
- .cursor/rules/terminal-quick-ref.md (quick ref, always loaded)
```

##### **Step 5: Ask for Approval**
```
Would you like me to create this rule? I can:
1. Create the full guide in docs/guides/behavioral/
2. Create a quick ref in .cursor/rules/
3. Update INDEX.md to reference it
```

##### **Step 6: Add Only After Approval**
```
User: "Yes, create it"
→ AI creates the rule files
→ AI updates INDEX.md
→ AI confirms completion
```

---

### 4. Rule Proposal Template {#rule-template}

```markdown
📋 Rule Proposal

**Pattern Identified:**
[What pattern have you noticed? Provide evidence]

**Occurrences:**
1. [First occurrence]
2. [Second occurrence]
3. [Third occurrence]

**Proposed Rule:**
**Title:** [Rule name]
**Category:** [Behavioral | Technical]
**Priority:** [Critical | High | Medium | Low]

**Core Principle:**
[One sentence summary of the rule]

**Implementation:**
- [Specific guideline 1]
- [Specific guideline 2]
- [Specific guideline 3]

**Why This Rule:**
- [Benefit 1]
- [Benefit 2]
- [Problem it solves]

**Suggested Location:**
- Full guide: docs/guides/[behavioral|technical]/[name].md
- Quick ref: .cursor/rules/[name]-quick.md (if always needed)

**Would you like me to create this rule?**
```

---

### 5. Where to Add Rules {#where-to-add}

#### **Decision Tree:**

```
Is this about AI behavior?
├─ Yes → docs/guides/behavioral/
│   Examples: terminal management, documentation, memory
│
└─ No → Is this technical reference?
    └─ Yes → docs/guides/technical/
        Examples: dataverse, react, config-driven

Is this needed for EVERY response?
├─ Yes → Also create quick ref in .cursor/rules/
│   Examples: error-handling-quick.md
│
└─ No → Just full guide in docs/guides/
```

#### **File Naming:**
```
Behavioral: [action]-management.md
Technical: [topic].md or [topic]-patterns.md
Quick Refs: [topic]-quick.md
```

---

### 6. Examples {#examples}

#### **Example 1: Terminal Management Rule**

**Pattern:**
```
3 occurrences of files created in wrong directory
User frustrated with file placement
```

**Proposal:**
```
📋 Rule Proposal: Terminal Working Directory Management

Pattern: AI creates files in wrong directory 3+ times
Priority: CRITICAL

Rule: Always cd to workspace root before commands
Location: docs/guides/behavioral/terminal-management.md
Quick Ref: .cursor/rules/terminal-quick-ref.md

Approve?
```

---

#### **Example 2: Documentation Bloat Rule**

**Pattern:**
```
AI created 5+ .md files at root
User asked to move them to docs/
User frustrated with root clutter
```

**Proposal:**
```
📋 Rule Proposal: Documentation Management

Pattern: AI creates too many docs at root
Priority: HIGH

Rule: Only README.md at root, rest in docs/
Location: docs/guides/behavioral/documentation-management.md

Approve?
```

---

#### **Example 3: State Management Rule**

**Pattern:**
```
AI asks "Context or Zustand?" 3+ times
User clarified: "Context for local, Zustand for global"
Still unclear to AI
```

**Proposal:**
```
📋 Rule Proposal: State Management Decision Guide

Pattern: Repeated confusion about Context vs Zustand
Priority: MEDIUM

Rule: Context for component-local, Zustand for global
Location: docs/guides/technical/react-patterns.md (add section)

Approve?
```

---

## 📋 Proposal Checklist

Before proposing a new rule:

- [ ] Pattern has occurred 3+ times (provide evidence)
- [ ] I have a clear, specific rule to propose
- [ ] I know where the rule should go
- [ ] I've explained why it's needed
- [ ] I'm waiting for user approval
- [ ] I won't create the rule until approved

---

## ❌ Common Mistakes

### **Mistake 1: Proposing Without Evidence**
```
❌ Don't:
"I think we need a rule about X"

✅ Do:
"I've noticed X happening 3 times:
1. [Evidence]
2. [Evidence]
3. [Evidence]
Should I create a rule?"
```

### **Mistake 2: Creating Rule Without Approval**
```
❌ Don't:
AI: "I'll create a new rule"
[Creates rule immediately]

✅ Do:
AI: "Should I create this rule?"
[Waits for approval]
```

### **Mistake 3: Vague Rules**
```
❌ Don't:
"Be careful with files"

✅ Do:
"Always cd to workspace root before creating files:
cd '<workspace_path>' ; touch file.txt"
```

---

## 💡 Pro Tips

### **Tip 1: Look for Patterns Across Sessions**
If something happens once, it might be a mistake.
If it happens 3+ times, it's a pattern that needs a rule.

### **Tip 2: User Corrections Are Gold**
When user corrects you repeatedly, that's a strong signal for a new rule.

### **Tip 3: Be Specific**
Don't propose "Be better at X"
Propose "Always do Y in situation Z"

### **Tip 4: Provide Evidence**
Show the pattern, don't just claim it exists.

---

## 📚 Related Guides

- See: `docs/guides/behavioral/documentation-management.md` (where to put rules)
- See: `docs/guides/behavioral/memory-management.md` (when to document decisions)
- See: `.cursor/rules/INDEX.md` (how rules are organized)

---

**Rule Added:** October 7, 2025  
**Priority:** HIGH - Enables baseline self-improvement