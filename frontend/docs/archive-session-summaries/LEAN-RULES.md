# LEAN RULES - Essential Project Standards

## 🎯 Core Principles (NEVER Break These)

### 1. Config-Driven Everything
- **DO**: Use `configs/` for all settings, field mappings, table names
- **DON'T**: Hardcode anything - table names, field names, choices

### 2. Reuse Before Creating
- **DO**: Check `src/components/index.js` and `src/services/` FIRST
- **DON'T**: Create new components/services without checking existing ones
- **WHY**: Component bloat kills maintainability

### 3. Type Safety (Dataverse)
- **DO**: Wrap string operations: `String(field).toLowerCase()`
- **DO**: Check types: `typeof field === 'string'`
- **DON'T**: Assume Dataverse fields are strings

### 4. Consistent Styling
- **DO**: Use CSS Modules (`Component.module.css`) for new components
- **DO**: Follow FormField base styling (2px borders, proper padding)
- **DON'T**: Mix inline styles with modular components

### 5. Human-Readable Audit Trails
- **DO**: Store choice field LABELS (not numeric IDs) in audit trail
- **DO**: Use `transformFieldChangesToLabels()` before logging
- **DON'T**: Store "126480001" - store "Arima"

---

## 🔧 Technical Standards

### Error Handling
```javascript
try {
  const result = await operation();
  return result;
} catch (error) {
  console.error('❌ [ComponentName] Error:', error);
  throw error;
}
```

### Date Handling
```javascript
// ✅ GOOD: Local timezone
const year = date.getFullYear();
const month = date.getMonth() + 1;

// ❌ BAD: UTC conversion
const dateStr = date.toISOString().split('T')[0];
```

### Component Structure
```
src/components/
├── ComponentName/          ← Folders for complex components
│   ├── ComponentName.jsx
│   ├── ComponentName.module.css
│   └── index.js
├── SimpleComponent.jsx     ← Single file for simple components
```

---

## 📐 UI/UX Standards

### Modern Design (Oct 2025)
- **Light backgrounds** (#f9fafb, #ffffff) with dark text (#111827)
- **WCAG 2.1 AA** contrast ratios (4.5:1 minimum)
- **Clear borders** (2px solid #e5e7eb)
- **Proper padding** (0.75rem vertical, 1rem horizontal)

### Layout Best Practices
- **CSS Grid** for stable layouts (no shifting)
- **Fixed heights** where needed (no jumping)
- **Always render elements** (use visibility: hidden, not conditional rendering)

---

## 🚫 Never Do This

1. **Remove working features** without replacement
2. **Create mock data** for production builds
3. **Skip audit logging** for any CRUD operation
4. **Hardcode prefixes** - use `config.publisherPrefix`
5. **Forget version bumps** - `scripts/bump-version.js` runs automatically
6. **Create components** without checking existing ones first
7. **Use duplicate code** - centralize into utilities/services
8. **Break existing functionality** during refactoring

---

## 📚 Quick References

- **All Components**: `src/components/index.js`
- **Config System**: `configs/app.config.js`
- **Schema Definitions**: `configs/schema/fields/`
- **UI/UX Guidelines**: `docs/UI-UX-DESIGN-SYSTEM.md`
- **Architecture**: `.ai/architecture.md`
- **Conventions**: `.ai/conventions.md`

---

**Remember**: When in doubt, check existing code first. Don't reinvent the wheel.

