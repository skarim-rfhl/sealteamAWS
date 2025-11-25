# Git Workflow

## Commit Messages

### Format
```
type(scope): message

[optional body]

[optional footer]
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `refactor`: Code restructure (no behavior change)
- `docs`: Documentation changes
- `style`: Formatting, whitespace (no code change)
- `test`: Adding or updating tests
- `chore`: Maintenance, dependencies, build config
- `perf`: Performance improvement
- `ci`: CI/CD changes

### Scopes (optional)
- `audit`: Audit trail functionality
- `data`: Data layer, Dataverse operations
- `rbac`: Role-based access control
- `ui`: UI components
- `config`: Configuration files
- `build`: Build system, dependencies

### Examples
```bash
# ✅ CORRECT
feat(audit): add user role to audit log
fix(data): handle null choice fields correctly
refactor(ui): extract SmartTimeInput component
docs(readme): add installation instructions
chore(deps): update React to 19.0.0
test(audit): add tests for field change detection

# ❌ WRONG (too vague)
fix: bug fix
update: changes
wip: work in progress
```

### Message Guidelines
- **Use imperative mood**: "add" not "added" or "adds"
- **Be specific**: What changed and why
- **Keep first line under 72 characters**
- **Add body for complex changes**

---

## Branching Strategy

### Branch Types
```
main              # Production-ready code
develop           # Integration branch (if using)
feature/[name]    # New features
fix/[name]        # Bug fixes
refactor/[name]   # Code improvements
docs/[name]       # Documentation updates
```

### Branch Naming
```bash
# ✅ CORRECT
feature/add-audit-trail
fix/choice-field-mapping
refactor/extract-data-service
docs/update-architecture

# ❌ WRONG
feature-audit  # Use slash, not dash
my-branch      # Not descriptive
test           # Too vague
```

### Workflow
```bash
# 1. Create feature branch from main
git checkout main
git pull origin main
git checkout -b feature/add-background-refresh

# 2. Make changes and commit
git add .
git commit -m "feat(data): add background refresh mechanism"

# 3. Push to remote
git push origin feature/add-background-refresh

# 4. Create Pull Request on GitHub

# 5. After approval, merge to main
# (via GitHub UI or command line)

# 6. Delete feature branch
git branch -d feature/add-background-refresh
git push origin --delete feature/add-background-refresh
```

---

## Pull Requests

### PR Title
- Use same format as commit messages
- `feat(scope): description`
- `fix(scope): description`

### PR Description Template
```markdown
## What Changed
Brief description of the changes.

## Why
Reason for the change (bug fix, feature request, etc.).

## How to Test
1. Step-by-step testing instructions
2. Expected behavior

## Screenshots (if applicable)
[Add screenshots for UI changes]

## Checklist
- [ ] Code follows project conventions
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No linter errors
- [ ] Tested locally
```

### PR Best Practices
- **Keep PRs small** (< 400 lines if possible)
- **One feature per PR**
- **Request reviews** from team members
- **Respond to feedback** promptly
- **Squash commits** before merging (if messy history)

---

## Git Ignore

### What to Ignore
```gitignore
# Dependencies
node_modules/
pnpm-lock.yaml  # (or keep, team decision)

# Build outputs
dist/
build/
*.html  # (generated files)

# Environment
.env
.env.local
.env.*.local

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*

# Temp files
*.tmp
.cache/
```

### What NOT to Ignore
```gitignore
# ✅ Keep these
src/
public/
package.json
vite.config.js
tailwind.config.js
.cursor/rules/
configs/
memory/
```

---

## Commit Frequency

### When to Commit
- ✅ After completing a logical unit of work
- ✅ Before switching tasks
- ✅ After fixing a bug
- ✅ Before refactoring
- ✅ End of day (WIP commits are OK)

### Commit Size
- **Small commits** are better than large ones
- **Atomic commits** (one logical change per commit)
- **Can always squash** later if too granular

---

## Reverting Changes

### Undo Last Commit (not pushed)
```bash
# Keep changes in working directory
git reset --soft HEAD~1

# Discard changes
git reset --hard HEAD~1
```

### Revert Pushed Commit
```bash
# Create new commit that undoes changes
git revert <commit-hash>
git push origin main
```

### Discard Local Changes
```bash
# Discard all changes
git reset --hard HEAD

# Discard specific file
git checkout -- <file>
```

---

## Merge Conflicts

### Resolving Conflicts
```bash
# 1. Pull latest changes
git pull origin main

# 2. If conflicts, Git will mark them
# Open conflicted files, look for:
<<<<<<< HEAD
Your changes
=======
Their changes
>>>>>>> branch-name

# 3. Edit file to resolve
# Remove conflict markers, keep desired code

# 4. Stage resolved files
git add <file>

# 5. Complete merge
git commit -m "fix: resolve merge conflicts"
```

### Avoiding Conflicts
- **Pull frequently** from main
- **Keep branches short-lived**
- **Communicate** with team about overlapping work
- **Use feature flags** for large changes

---

## Tags and Releases

### Creating Tags
```bash
# Lightweight tag
git tag v1.0.0

# Annotated tag (recommended)
git tag -a v1.0.0 -m "Release version 1.0.0"

# Push tags
git push origin v1.0.0
git push origin --tags  # Push all tags
```

### Semantic Versioning
```
MAJOR.MINOR.PATCH

1.0.0 → 1.0.1  # Patch (bug fix)
1.0.1 → 1.1.0  # Minor (new feature, backward compatible)
1.1.0 → 2.0.0  # Major (breaking change)
```

---

## Git Hooks (Husky)

### Pre-commit Hook
```bash
# .husky/pre-commit
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

# Run linter
pnpm lint

# Run formatter
pnpm format

# Run tests
pnpm test
```

### Commit Message Hook
```bash
# .husky/commit-msg
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

# Validate commit message format
npx --no -- commitlint --edit $1
```

---

## Working with Remotes

### Common Commands
```bash
# View remotes
git remote -v

# Add remote
git remote add origin https://github.com/user/repo.git

# Fetch changes (don't merge)
git fetch origin

# Pull changes (fetch + merge)
git pull origin main

# Push changes
git push origin feature/my-feature

# Push new branch
git push -u origin feature/my-feature
```

---

## Stashing Changes

### Save Work in Progress
```bash
# Stash changes
git stash

# Stash with message
git stash save "WIP: working on feature X"

# List stashes
git stash list

# Apply latest stash
git stash apply

# Apply specific stash
git stash apply stash@{1}

# Apply and remove stash
git stash pop

# Delete stash
git stash drop stash@{0}
```

---

## Best Practices

### DO:
- ✅ Write clear, descriptive commit messages
- ✅ Commit frequently (atomic commits)
- ✅ Pull before pushing
- ✅ Review your changes before committing (`git diff`)
- ✅ Use branches for all changes
- ✅ Keep main branch stable
- ✅ Tag releases

### DON'T:
- ❌ Commit directly to main (use PRs)
- ❌ Commit secrets, API keys, passwords
- ❌ Commit generated files (dist/, node_modules/)
- ❌ Force push to shared branches (`git push --force`)
- ❌ Commit without testing
- ❌ Use vague commit messages ("fix", "update")
- ❌ Leave merge conflicts unresolved

---

## Git Aliases (Optional)

### Useful Shortcuts
```bash
# Add to ~/.gitconfig
[alias]
  st = status
  co = checkout
  br = branch
  ci = commit
  unstage = reset HEAD --
  last = log -1 HEAD
  visual = log --oneline --graph --decorate --all
```

---

## Summary

### Workflow Checklist
1. ✅ Create feature branch
2. ✅ Make changes
3. ✅ Write tests
4. ✅ Run linter/formatter
5. ✅ Commit with clear message
6. ✅ Push to remote
7. ✅ Create Pull Request
8. ✅ Address review feedback
9. ✅ Merge to main
10. ✅ Delete feature branch

### Commit Message Template
```
type(scope): short description

Longer explanation if needed.
- Bullet points for details
- Multiple changes

Closes #123
```


