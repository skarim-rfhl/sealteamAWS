# Documentation Management

> **Purpose:** Keep root clean, organize docs properly, avoid bloat  
> **When to Use:** Before creating ANY .md file  
> **Key Rule:** Only README.md at root, everything else in `docs/`

**📋 Quick Navigation:**
- [Quick Reference](#quick-reference)
- [Anti-Bloat Rules](#anti-bloat-rules)
- [Root Directory Rules](#root-directory-rules)
- [Folder Organization](#folder-organization)
- [When to Create Docs](#when-to-create-docs)
- [Where to Put Docs](#where-to-put-docs)
- [Session Documentation](#session-documentation)
- [Update vs Create](#update-vs-create)

---

## ⚡ Quick Reference {#quick-reference}

### **Before Creating ANY .md File:**
```
✓ Can this go in existing README.md?
✓ Does docs/ have a relevant file to update?
✓ Is this truly unique content?
✓ Will this be referenced frequently?
```

### **Root Directory Rule:**
```
✅ README.md only
❌ No other .md files
❌ No session logs
❌ No status reports
❌ No "ADDED" or "COMPLETED" files
```

### **Folder Structure:**
```
project-root/
├── README.md           ← ONLY doc at root
├── docs/               ← ALL other docs
│   ├── guides/
│   └── session-logs/
├── .cursor/rules/      ← AI rules
└── memory/             ← ADRs, glossary
```

---

## 📖 Detailed Guide

### 1. Anti-Bloat Rules {#anti-bloat-rules}

#### **Don't Create Multiple Files for Same Info**

**❌ BAD:**
```
├── SUMMARY.md
├── STATUS.md
├── OVERVIEW.md
├── EXPLANATION.md
└── DETAILS.md
```

**✅ GOOD:**
```
├── README.md
└── docs/
    └── project-status.md
```

#### **Why This Matters:**
- This is a baseline for ALL developers
- Clutter makes it hard to find information
- Multiple files = maintenance nightmare
- AI context gets polluted

---

### 2. Root Directory Rules {#root-directory-rules}

#### **ONLY These Files Allowed at Root:**
- ✅ `README.md` - Main project documentation
- ✅ `STRUCTURE.md` - Project structure reference (optional)
- ✅ Config files (`package.json`, `vite.config.js`, etc.)
- ✅ Build files (`.gitignore`, `tsconfig.json`, etc.)

#### **NEVER at Root:**
- ❌ Session logs
- ❌ Status reports
- ❌ Explanation files
- ❌ Multiple summary files
- ❌ Temporary documentation
- ❌ "ADDED" or "COMPLETED" files

---

### 3. Folder Organization {#folder-organization}

```
project-root/
├── README.md                    ← Main entry point ONLY
├── docs/                        ← All documentation
│   ├── guides/
│   │   ├── behavioral/          ← How AI should behave
│   │   └── technical/           ← Technical references
│   ├── architecture.md          ← High-level architecture
│   ├── verification.md          ← Build verification
│   └── session-logs/            ← Session-specific notes
│       └── 2025-10-07.md
├── .cursor/                     ← AI rules
│   └── rules/                   ← Lean rules (always loaded)
├── memory/                      ← Project context
│   ├── project.yml              ← Project identity
│   ├── decisions.md             ← ADRs
│   └── glossary.md              ← Terms
└── src/                         ← Source code
```

---

### 4. When to Create Docs {#when-to-create-docs}

#### **Always Update Existing First**
Before creating a new file, check:
1. Does this info fit in `README.md`?
2. Does `docs/` have a relevant file?
3. Can I update existing doc instead?

#### **Only Create New File If:**
- Topic is substantial (100+ lines)
- Clearly distinct from existing docs
- Will be referenced frequently
- Serves a unique purpose

---

### 5. Where to Put Docs {#where-to-put-docs}

| Document Type | Location | Example |
|---------------|----------|---------|
| **Main project info** | `README.md` | Overview, quick start, features |
| **Architecture** | `docs/architecture.md` | System design, patterns |
| **Structure reference** | `docs/structure.md` | Folder layout |
| **Build/verification** | `docs/verification.md` | Build status, test results |
| **Session notes** | `docs/session-logs/YYYY-MM-DD.md` | What happened in session |
| **AI behavioral rules** | `.cursor/rules/*.md` | How AI should behave |
| **AI technical guides** | `docs/guides/technical/*.md` | Technical references |
| **Project memory** | `memory/*.md` | ADRs, glossary, context |

---

### 6. Session Documentation {#session-documentation}

#### **For Session Logs:**
- **Location:** `docs/session-logs/`
- **Naming:** `YYYY-MM-DD-description.md`
- **Content:** What was done, decisions made, issues resolved
- **Update:** Add to existing session log if same day

#### **Don't Create:**
- ❌ `SESSION_COMPLETE.md` at root
- ❌ `WORK_DONE.md` at root
- ❌ Multiple session files for same day

---

### 7. Update vs Create {#update-vs-create}

#### **Decision Tree:**
```
Need to document something?
│
├─ Is it project overview/quick start?
│  └─ Update README.md
│
├─ Is it session-specific?
│  └─ Add to docs/session-logs/YYYY-MM-DD.md
│
├─ Is it architectural decision?
│  └─ Add ADR to memory/decisions.md
│
├─ Is it a new term/acronym?
│  └─ Add to memory/glossary.md
│
├─ Is it AI behavior rule?
│  └─ Add to .cursor/rules/ (propose first)
│
└─ Is it substantial & unique?
   └─ Create in docs/ with descriptive name
```

---

## 📋 Checklist Before Creating File

Before creating ANY new .md file:

- [ ] I checked if README.md can contain this
- [ ] I checked if existing docs/ file can be updated
- [ ] This content is substantial (100+ lines)
- [ ] This content is unique and distinct
- [ ] I know the correct location (not root!)
- [ ] I have a clear, descriptive filename

---

## ❌ Common Mistakes

### **Mistake 1: Creating Status Files at Root**
```
❌ Don't:
├── STATUS.md
├── PROGRESS.md
└── DONE.md

✅ Do:
└── docs/
    └── project-status.md
```

### **Mistake 2: Session Logs at Root**
```
❌ Don't:
├── SESSION_2025-10-07.md
└── WORK_COMPLETE.md

✅ Do:
└── docs/session-logs/
    └── 2025-10-07.md
```

### **Mistake 3: Multiple Summary Files**
```
❌ Don't:
├── SUMMARY.md
├── OVERVIEW.md
└── EXPLANATION.md

✅ Do:
├── README.md (contains summary)
```

---

## 📚 Related Guides

- See: `docs/guides/behavioral/memory-management.md` (ADRs, glossary)
- See: `docs/guides/behavioral/meta-rule-creation.md` (proposing new rules)

---

**Rule Added:** October 7, 2025  
**Priority:** HIGH - Prevents documentation bloat