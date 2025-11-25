# Interrupt Working Minutes Implementation Plan

## Problem Statement
When an entry has interruptions (tabs), the main entry's `officerWorkingMinutes` includes the interruption time. But we want to show ONLY the main entry's work time (excluding interruptions).

## Solution
Add a new field `interruptWorkingMinutes` that stores the adjusted value (Main time - Sum of interruption times).

---

## Implementation Status

### ✅ COMPLETED

#### 1. Schema Field Added
- **File**: `configs/schema/fields/staffEntry.js`
- **Field**: `interruptWorkingMinutes` (Integer, optional)
- **Logical Name**: `sk_interruptworkingminutes`
- **Purpose**: Stores main entry's working minutes minus interruption time

#### 2. AddEntry.jsx - Calculate & Write
- **File**: `src/pages/AddEntry.jsx`
- **Lines**: 976-1009
- **Logic**:
  ```javascript
  if (tabs.length > 1) {
    // Calculate: Main working minutes - Sum of all interruption minutes
    interruptWorkingMinutes = Math.max(0, mainWorkingMinutes - totalInterruptionMinutes);
    
    // Write to Dataverse
    await updateStaffEntry(mainEntryId, { interruptWorkingMinutes });
  }
  ```
- **When**: After all entries are created, update the main entry

---

### 🔧 PENDING

#### 3. Create Utility Function
- **File**: `src/utils/workingMinutesHelpers.js` (NEW)
- **Function**: `getEffectiveWorkingMinutes(entry)`
- **Logic**:
  ```javascript
  export const getEffectiveWorkingMinutes = (entry) => {
    // If interruptWorkingMinutes exists and is > 0, use it
    // Otherwise, use officerWorkingMinutes
    const interruptMinutes = parseFloat(entry.interruptWorkingMinutes) || 0;
    const regularMinutes = parseFloat(entry.officerWorkingMinutes) || 0;
    
    return interruptMinutes > 0 ? interruptMinutes : regularMinutes;
  };
  ```

#### 4. Update Dashboard.jsx
- **File**: `src/pages/Dashboard.jsx`
- **Changes Needed**:
  - Import `getEffectiveWorkingMinutes`
  - Replace all `entry.officerWorkingMinutes` with `getEffectiveWorkingMinutes(entry)`
  - Locations:
    - Line ~180-190: `processedEntries` calculation
    - Line ~316: Average working minutes KPI
    - Line ~550-600: Staff leaderboard calculations
    - Any other working minutes calculations

#### 5. Update InteractiveCharts.jsx
- **File**: `src/pages/InteractiveCharts.jsx`
- **Changes Needed**:
  - Import `getEffectiveWorkingMinutes`
  - Replace all `entry.officerWorkingMinutes` with `getEffectiveWorkingMinutes(entry)`
  - Locations:
    - Line ~182-183: `processedEntries`
    - Line ~556: Function performance
    - Line ~669: Report types
    - Line ~880: Function performance
    - Line ~1628: Staff performance data
    - Line ~2078: Processing time box plot
    - Line ~2268: Queue vs work time
    - All new charts that use working minutes

#### 6. Update Entries.jsx / EntryRow.jsx
- **File**: `src/components/EntryRow/EntryRow.jsx`
- **Changes Needed**:
  - Import `getEffectiveWorkingMinutes`
  - Display: `getEffectiveWorkingMinutes(entry)` instead of `entry.officerWorkingMinutes`
  - Location: Wherever working minutes are displayed in the table

#### 7. Update EditEntry.jsx
- **File**: `src/pages/EditEntry.jsx`
- **Changes Needed**:
  - Add `interruptWorkingMinutes` to formData state
  - Load it when fetching entry data
  - Display it (read-only) if it exists
  - Optionally show both values:
    - "Officer Working Minutes: 120 min"
    - "Interrupt-Adjusted: 80 min (excludes 40 min interruptions)"

#### 8. Update StaffPerformanceChart
- **File**: `src/components/StaffPerformanceChart/StaffPerformanceChart.jsx`
- **Changes Needed**:
  - Import `getEffectiveWorkingMinutes`
  - Use it in all time calculations

---

## Testing Plan

### 1. Create Entry WITH Interruptions
1. Go to Add Entry
2. Fill main entry with start/end times (e.g., 60 minutes)
3. Add interruption with its own times (e.g., 15 minutes)
4. Submit
5. **Expected**: Main entry has `interruptWorkingMinutes` = 45

### 2. Create Entry WITHOUT Interruptions
1. Go to Add Entry
2. Fill main entry with start/end times (e.g., 60 minutes)
3. Submit (no interruptions)
4. **Expected**: Main entry has `interruptWorkingMinutes` = 0 or null

### 3. Verify Dashboard
1. Go to Dashboard
2. **Expected**: Entries with interruptions show adjusted time
3. **Expected**: Entries without interruptions show regular time

### 4. Verify Charts
1. Go to Interactive Charts
2. **Expected**: All charts use correct working minutes
3. **Expected**: No console errors

### 5. Verify Entries List
1. Go to Entries page
2. **Expected**: Working minutes column shows adjusted time for entries with interruptions

---

## Rollback Plan

If issues occur:
1. The new field is optional, so it won't break existing data
2. If `interruptWorkingMinutes` is 0 or null, system falls back to `officerWorkingMinutes`
3. Can disable the feature by reverting utility function to always return `officerWorkingMinutes`

---

## Notes for User

**Before implementing:**
1. Add the `sk_interruptworkingminutes` field to your Dataverse table
2. Field type: Integer
3. Optional/not required
4. No default value needed

**After implementing:**
- Old entries will continue to use `officerWorkingMinutes`
- New entries WITH interruptions will have `interruptWorkingMinutes` populated
- System automatically chooses the correct field

---

**Created**: 2025-01-13  
**Status**: In Progress (Step 2 of 8 complete)  
**Next**: Create utility function and update all components

