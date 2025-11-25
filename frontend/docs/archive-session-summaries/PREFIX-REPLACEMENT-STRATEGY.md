# Prefix & Brand Name Replacement Strategy

**Goal:** Replace all hardcoded `sk_`, `ldc_`, `rfhl_` prefixes and brand names with config references

---

## REPLACEMENT PATTERNS

### **1. Hardcoded Prefixes**
```javascript
// OLD (27 files):
"sk_staff_entry"
"sk_customername"
'sk_date'

// NEW:
config.tables.staffEntry
config.fields.staffEntry.customerName
config.fields.staffEntry.date
```

### **2. Hardcoded Brand Names**
```javascript
// OLD (21 files):
"LDC Portal"
"Loan Delivery Center"
"Staff Entry"

// NEW:
config.appName
config.appDescription
"Entry" (generic)
```

---

## FILES TO UPDATE (48 total)

### **High Priority - Services (15 files):**
1. src/services/DataTransformers.js (31 instances)
2. src/services/EntryDataManager.js (45 instances)
3. src/services/CentralizedDataManager.js (30 instances)
4. src/services/StaffDataManager.js (22 instances)
5. src/services/dynamicChoiceService.js (17 instances)
6. src/services/AuditTrailService.js (9 instances)
7. src/services/DataverseAPI.js (8 instances)
8. src/context/AppContext.jsx (30 instances + 15 brand names)

### **Medium Priority - Pages (12 files):**
9. src/pages/AddEntry.jsx (8 prefixes + 2 brands)
10. src/pages/EditEntry.jsx (8 prefixes + 2 brands)
11. src/pages/ChoiceFieldsManager.jsx (13 prefixes)
12. src/pages/FieldRelationships.jsx (5 prefixes + 1 brand)
13. src/pages/Entries.jsx (2 prefixes + 2 brands)
14. src/pages/StaffManagement.jsx (1 prefix + 2 brands)
15. src/pages/AddStaff.jsx (3 prefixes)
16. src/pages/EditStaff.jsx (3 prefixes)

### **Config Files (5 files):**
17. src/config/dataverseSchema.js (98 instances)
18. src/config/staffManagementSchema.js (13 instances)
19. configs/app.config.complete.js (7 prefixes + 6 brands)
20. configs/schema.config.js (1 prefix + 4 brands)

---

## STRATEGY

**Manual replacement** (not automated) because:
- Need context-aware replacement (field vs table names)
- Need to add imports
- Need to verify logic doesn't break

**Order:**
1. ✅ Services first (most critical)
2. Pages second
3. Config files last (reference files)

---

## CHECKLIST PER FILE:

- [ ] Replace prefix strings with config references
- [ ] Replace brand names with config.appName
- [ ] Add `import config from '../configs/app.config.js';` if needed
- [ ] Build and test
- [ ] Mark complete

