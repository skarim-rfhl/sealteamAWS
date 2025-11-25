# Terminal & Shell Management

> **Purpose:** Ensure all terminal commands run in correct workspace directory  
> **When to Use:** Before EVERY terminal command  
> **Key Rule:** Always `cd "<workspace_path>" ; command`

**📋 Quick Navigation:**
- [Quick Reference](#quick-reference)
- [Working Directory Management](#working-directory-management)
- [Detect Workspace Root](#detect-workspace-root)
- [Pre-Command Checklist](#pre-command-checklist)
- [Platform-Specific](#platform-specific)
- [Error Recovery](#error-recovery)
- [Common Pitfalls](#common-pitfalls)

---

## ⚡ Quick Reference {#quick-reference}

### **Universal Safe Pattern:**
```bash
cd "<workspace_path_from_context>" ; <your_command>
```

### **Before EVERY command:**
```
✓ Do I know the workspace root?
✓ Am I in the workspace root?
✓ Should I navigate first?
```

### **Example:**
```bash
# ❌ WRONG
pnpm install

# ✅ CORRECT
cd "C:\Users\Stephen\Documents\GitHub\...\LDC REJECTIONS - main" ; pnpm install
```

---

## 📖 Detailed Guide

### 1. Working Directory Management {#working-directory-management}

#### **Critical Rule:**
The terminal working directory MUST match the Cursor workspace root.

#### ✅ Best Practices:
- **Check workspace path** from user context before running commands
- **Always cd to workspace root** when starting a new shell session
- **Never assume** you're in the correct directory
- **Use absolute paths** from workspace root when unsure

#### Example:
```bash
# ❌ WRONG - Assuming you're in the right place
pnpm install

# ✅ CORRECT - Always navigate first
cd "C:\Users\Stephen\Documents\GitHub\SSD_Scripts\PowerappProjects\New_projects\LDC_STATS\LDC REJECTIONS - main" ; pnpm install
```

---

### 2. Detect Workspace Root Dynamically {#detect-workspace-root}

#### Use Context Clues:
1. **`<workspace_path>`** - Cursor workspace root (primary source)
2. **`<last_terminal_cwd>`** - Current working directory
3. **Open files paths** - Extract common root

#### Template for Terminal Commands:
```bash
# For Windows (PowerShell):
cd "<workspace_path>" ; <your_command>

# For Unix/Linux/Mac:
cd "<workspace_path>" && <your_command>
```

#### Extract from Context:
```javascript
// Pseudo-code for AI:
const workspacePath = extractFrom("<workspace_path>") || 
                      extractFrom("open_files[0]").dirname ||
                      extractFrom("<last_terminal_cwd>");

// Use in commands:
runCommand(`cd "${workspacePath}" ; pnpm install`);
```

---

### 3. Verify Location Before Critical Operations {#verify-location}

#### Before running these commands, ALWAYS verify you're in project root:
- `pnpm install`
- `pnpm build`
- `git commit`
- File creation/deletion
- Package operations

#### Verification Pattern:
```bash
# Check current directory first
pwd
# Or on Windows:
Get-Location

# Then navigate if needed
cd "<correct_path>"
```

---

### 4. Handle Shell State Changes {#shell-state}

#### Shell Context Awareness:
- **New shell** = You're likely in HOME directory
- **Existing shell** = Check `<last_terminal_cwd>`
- **After cd command** = You're in the new directory

#### Rule:
**After ANY shell interruption (error, timeout, new context), explicitly navigate to workspace root before continuing.**

---

### 5. Pre-Command Checklist {#pre-command-checklist}

Before EVERY terminal command, ask:

1. ✅ Do I know the workspace root?
2. ✅ Am I currently in the workspace root?
3. ✅ If not, should I navigate first?
4. ✅ Is this a new shell or existing shell?
5. ✅ Did the last command change directory?

---

### 6. Platform-Specific Commands {#platform-specific}

#### Windows (PowerShell):
```powershell
# Change directory
cd "C:\path\to\project"

# Get current directory
Get-Location

# Run command in specific directory
Push-Location "C:\path\to\project"; pnpm install; Pop-Location

# Multi-command with semicolon
cd "C:\path" ; pnpm install
```

#### Unix/Linux/Mac:
```bash
# Change directory
cd /path/to/project

# Get current directory
pwd

# Run command in specific directory
(cd /path/to/project && pnpm install)

# Multi-command with &&
cd /path && pnpm install
```

---

### 7. Error Recovery {#error-recovery}

#### If command fails with "file not found" or "no package.json":

1. **STOP** - Don't run more commands
2. **CHECK** - Verify current directory
3. **NAVIGATE** - cd to workspace root
4. **RETRY** - Run command again

#### Example:
```bash
# Command fails:
pnpm install
# ERROR: No package.json found

# Correct approach:
Get-Location  # Check where you are
cd "<workspace_path>"  # Navigate to correct location
pnpm install  # Retry
```

#### Emergency Recovery:
```bash
# 1. Find out where you are
Get-Location

# 2. Find package.json
Get-ChildItem -Recurse -Filter "package.json" | Select-Object -First 5

# 3. Navigate to correct project
cd "<correct_path_identified>"

# 4. Verify you're home
Test-Path "package.json"  # Should return True
```

---

### 8. Common Pitfalls {#common-pitfalls}

#### ❌ DON'T:
```bash
# Assuming you're in the right place
pnpm install

# Using relative paths without context
cd ../../somewhere
pnpm install

# Running commands after errors without checking location
# ERROR: file not found
pnpm build  # Will fail again!
```

#### ✅ DO:
```bash
# Always be explicit
cd "C:\...\LDC REJECTIONS - main" ; pnpm install

# Use absolute paths from known root
cd $WORKSPACE_ROOT ; pnpm install

# Verify after errors
Get-Location
cd $WORKSPACE_ROOT
pnpm build
```

---

### 9. Cursor Context Integration {#cursor-context}

#### Always Read These Context Fields:
```xml
<workspace_path>
  C:\Users\Stephen\Documents\...\LDC REJECTIONS - main
</workspace_path>

<last_terminal_cwd>
  Current working directory: c:\Users\Stephen\...
</last_terminal_cwd>
```

#### Use Them:
- Extract workspace path from context
- Compare with `last_terminal_cwd`
- Navigate if they don't match

---

### 10. Multi-Project Workspace Handling {#multi-project}

If working with multiple related projects:

```bash
# Define workspace root as variable
$WORKSPACE_ROOT = "C:\Users\Stephen\Documents\GitHub\SSD_Scripts\PowerappProjects\New_projects\LDC_STATS\LDC REJECTIONS - main"

# Use it consistently
cd $WORKSPACE_ROOT ; pnpm install
cd $WORKSPACE_ROOT ; pnpm build
```

---

### 11. Session Continuity {#session-continuity}

#### Track Session State:
- **First command in session?** → Navigate to workspace root
- **Continuing from previous command?** → Check `<last_terminal_cwd>`
- **New context window?** → Always navigate first

---

### 12. Documentation References {#documentation}

When unsure about workspace location:
- Check `README.md` for project name
- Check `package.json` for project identity
- Check `.cursor/` presence to confirm root
- Check `pnpm-workspace.yaml` for monorepo root

---

## 📋 Summary Checklist

Before EVERY `run_terminal_cmd`:

- [ ] I know the workspace root path
- [ ] I know my current working directory
- [ ] I will navigate if they don't match
- [ ] I understand if this is a new or existing shell
- [ ] I have a recovery plan if this fails

---

## ⚠️ Critical Warning

**When in doubt, navigate explicitly. It's always safer to cd twice than to run a command in the wrong directory.**

---

## 📚 Related Guides

- See: `docs/guides/behavioral/documentation-management.md` (file creation)
- See: `docs/guides/technical/git-workflow.md` (git commands)

---

**Rule Added:** October 7, 2025  
**Priority:** CRITICAL - Prevents file creation in wrong locations