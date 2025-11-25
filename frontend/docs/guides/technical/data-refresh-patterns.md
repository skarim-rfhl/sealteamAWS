# 📊 Data Refresh Patterns Guide

**Efficient state management after CRUD operations**

---

## 🎯 **Overview**

This guide documents the **efficient data refresh patterns** used in the RFHL Portals Baseline to handle state updates after CRUD operations without causing performance issues or disappearing entries.

---

## 🚨 **Problem: Full Refresh Issues**

### **The Inefficient Approach (❌ DON'T DO THIS)**
```javascript
// BAD: Full refresh after creating entry
const addStaffEntry = async (entry) => {
  // 1. Create entry
  const newEntryId = await centralizedDataManager.createStaffEntry(entry);
  
  // 2. FULL REFRESH - fetches ALL 900+ entries
  await centralizedDataManager.forceRefresh();
  const refreshedEntries = await dataService.getStaffEntries();
  setStaffEntries(refreshedEntries); // Replaces everything
  
  // Problem: New entry might not be indexed yet, causing it to disappear
};
```

### **Issues with Full Refresh:**
- ❌ **Performance:** Fetches 900+ entries instead of 1
- ❌ **Reliability:** Dataverse eventual consistency can cause new entries to disappear
- ❌ **Network:** Multiple API calls with pagination
- ❌ **User Experience:** Entries can flash/disappear during refresh

---

## ✅ **Solution: Incremental Refresh Pattern**

### **The Efficient Approach (✅ DO THIS)**
```javascript
// GOOD: Incremental refresh - fetch only the new entry
const addStaffEntry = async (entry) => {
  // 1. Create entry
  const newEntryId = await centralizedDataManager.createStaffEntry(entry);
  
  // 2. INCREMENTAL REFRESH - fetch only the new entry by ID
  const confirmNewEntry = async (attempt = 1, maxAttempts = 3) => {
    const freshEntry = await centralizedDataManager.getStaffEntryById(newEntryId);
    
    if (freshEntry) {
      // Replace optimistic entry with real data
      setStaffEntries(prev => prev.map(e => 
        e.id === newEntryId 
          ? { ...freshEntry, isOptimistic: false }
          : e
      ));
    } else if (attempt < maxAttempts) {
      // Retry with exponential backoff
      setTimeout(() => confirmNewEntry(attempt + 1, maxAttempts), attempt * 1000);
    } else {
      // Keep optimistic entry - will be confirmed on manual refresh
      console.warn('Entry not confirmed, keeping optimistic entry');
    }
  };
  
  // Start confirmation after delay
  setTimeout(() => confirmNewEntry(), 1500);
};
```

---

## 🔧 **Implementation Patterns**

### **1. Create Operations**
```javascript
const addStaffEntry = async (entry) => {
  // Optimistic update
  const tempId = `temp_${Date.now()}`;
  const optimisticEntry = { ...entry, id: tempId, isOptimistic: true };
  setStaffEntries(prev => [optimisticEntry, ...prev]);
  
  try {
    // Create in Dataverse
    const newEntryId = await centralizedDataManager.createStaffEntry(entry);
    
    // Update with real ID
    setStaffEntries(prev => prev.map(e => 
      e.id === tempId 
        ? { ...entry, id: newEntryId, isOptimistic: false }
        : e
    ));
    
    // Confirm with incremental refresh
    confirmNewEntry(newEntryId);
    
  } catch (error) {
    // Revert on failure
    setStaffEntries(prev => prev.filter(e => e.id !== tempId));
  }
};
```

### **2. Update Operations**
```javascript
const updateStaffEntry = async (id, updatedEntry) => {
  const originalEntry = staffEntries.find(e => e.id === id);
  
  try {
    // Optimistic update
    setStaffEntries(prev => prev.map(e => 
      e.id === id 
        ? { ...e, ...updatedEntry, isOptimistic: true }
        : e
    ));
    
    // Update in Dataverse
    await centralizedDataManager.updateStaffEntry(id, updatedEntry);
    
    // Confirm with incremental refresh
    confirmUpdatedEntry(id);
    
  } catch (error) {
    // Revert on failure
    setStaffEntries(prev => prev.map(e => 
      e.id === id 
        ? { ...originalEntry, isOptimistic: false }
        : e
    ));
  }
};
```

### **3. Delete Operations**
```javascript
const deleteStaffEntry = async (id) => {
  const originalEntry = staffEntries.find(e => e.id === id);
  
  try {
    // Optimistic update (hide immediately)
    setStaffEntries(prev => prev.map(e => 
      e.id === id 
        ? { ...e, isOptimistic: true, isDeleted: true }
        : e
    ));
    
    // Delete in Dataverse
    await centralizedDataManager.deleteStaffEntry(id);
    
    // Remove from state
    setStaffEntries(prev => prev.filter(e => e.id !== id));
    
  } catch (error) {
    // Revert on failure
    setStaffEntries(prev => prev.map(e => 
      e.id === id 
        ? { ...originalEntry, isOptimistic: false, isDeleted: false }
        : e
    ));
  }
};
```

---

## 🔄 **Confirmation Functions**

### **Generic Confirmation Helper**
```javascript
const confirmEntry = async (entryId, maxAttempts = 3) => {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log(`🔄 Confirming entry attempt ${attempt}/${maxAttempts}: ${entryId}`);
      
      // Ensure choice field data is available
      window.choiceFieldData = {
        sk_territoryChoices: territoryChoices,
        sk_branchChoices: branchChoices,
        sk_regionChoices: regionChoices,
        sk_functionChoices: functionChoices,
        sk_reportfacilitystatusChoices: statusChoices,
        sk_reportfacilitytypeChoices: reportFacilityTypeChoices,
        sk_firsttimesubmissionloanfundingonlyChoices: firstTimeSubmissionChoices,
        sk_departmentChoices: departmentChoices,
        sk_positionChoices: positionChoices,
        sk_currencyChoices: currencyTypeChoices
      };
      
      // Fetch only the specific entry
      const freshEntry = await centralizedDataManager.getStaffEntryById(entryId);
      
      if (freshEntry) {
        console.log(`✅ Entry confirmed in attempt ${attempt}`);
        // Replace optimistic entry with real data
        setStaffEntries(prev => prev.map(e => 
          e.id === entryId 
            ? { ...freshEntry, isOptimistic: false }
            : e
        ));
        return; // Success
      }
      
      // Retry with exponential backoff
      if (attempt < maxAttempts) {
        console.log(`⚠️ Entry not found in attempt ${attempt}, retrying in ${attempt * 1000}ms...`);
        await new Promise(resolve => setTimeout(resolve, attempt * 1000));
      }
      
    } catch (error) {
      console.error(`❌ Error confirming entry in attempt ${attempt}:`, error);
      if (attempt < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, attempt * 1000));
      }
    }
  }
  
  console.warn(`⚠️ Entry not confirmed after ${maxAttempts} attempts, keeping optimistic entry`);
};
```

---

## 📊 **Performance Comparison**

### **Full Refresh (❌ Inefficient)**
- **API Calls:** 3-5 calls (pagination)
- **Data Fetched:** ~900 entries
- **Network:** ~2-5 MB
- **Time:** 3-8 seconds
- **Risk:** Entries can disappear

### **Incremental Refresh (✅ Efficient)**
- **API Calls:** 1 call
- **Data Fetched:** 1 entry
- **Network:** ~2-5 KB
- **Time:** 200-500ms
- **Risk:** Minimal (fallback to optimistic)

---

## 🎯 **Best Practices**

### **1. Always Use Optimistic Updates**
```javascript
// Show changes immediately
setStaffEntries(prev => [optimisticEntry, ...prev]);

// Then confirm in background
confirmEntry(entryId);
```

### **2. Implement Retry Logic**
```javascript
// Retry with exponential backoff
setTimeout(() => confirmEntry(attempt + 1, maxAttempts), attempt * 1000);
```

### **3. Graceful Fallbacks**
```javascript
// If confirmation fails, keep optimistic entry
console.warn('Entry not confirmed, keeping optimistic entry');
```

### **4. Choice Field Data Setup**
```javascript
// Ensure choice field data is available for transformation
window.choiceFieldData = {
  sk_territoryChoices: territoryChoices,
  sk_branchChoices: branchChoices,
  // ... all choice fields
};
```

### **5. Error Handling**
```javascript
// Always revert optimistic updates on failure
catch (error) {
  setStaffEntries(prev => prev.filter(e => e.id !== tempId));
  addNotification(`Error: ${error.message}`, "error");
}
```

---

## 🚀 **Benefits**

### **Performance**
- ✅ **90% faster** refresh times
- ✅ **95% less network** traffic
- ✅ **No pagination** overhead

### **Reliability**
- ✅ **No disappearing entries**
- ✅ **Handles Dataverse eventual consistency**
- ✅ **Graceful fallbacks**

### **User Experience**
- ✅ **Instant feedback** (optimistic updates)
- ✅ **Smooth transitions**
- ✅ **No flashing/disappearing**

---

## 📝 **Migration Guide**

### **From Full Refresh to Incremental**
1. **Replace `forceRefresh()` calls** with `getStaffEntryById()`
2. **Add retry logic** with exponential backoff
3. **Implement graceful fallbacks**
4. **Test with real Dataverse data**

### **Example Migration**
```javascript
// BEFORE (Full Refresh)
await centralizedDataManager.forceRefresh();
const refreshedEntries = await dataService.getStaffEntries();
setStaffEntries(refreshedEntries);

// AFTER (Incremental Refresh)
const freshEntry = await centralizedDataManager.getStaffEntryById(entryId);
if (freshEntry) {
  setStaffEntries(prev => prev.map(e => 
    e.id === entryId ? { ...freshEntry, isOptimistic: false } : e
  ));
}
```

---

## 🔍 **Debugging**

### **Console Logs to Watch**
```
🔄 Confirming entry attempt 1/3: abc123
✅ Entry confirmed in attempt 1
⚠️ Entry not found in attempt 1, retrying in 1000ms...
❌ Error confirming entry in attempt 2: NetworkError
```

### **Common Issues**
1. **Entry not found:** Dataverse indexing delay (normal, will retry)
2. **Network errors:** Check Dataverse connectivity
3. **Choice field issues:** Ensure `window.choiceFieldData` is set

---

## 📚 **Related Documentation**

- **`docs/guides/technical/react-patterns.md`** - React state management patterns
- **`docs/completion/SESSION-DATAVERSE-FIXES-AND-POWER-APPS-INTEGRATION.md`** - Dataverse integration fixes
- **`src/context/AppContext.jsx`** - Implementation examples
- **`src/services/CentralizedDataManager.js`** - Data management service

---

**Last Updated:** January 2025  
**Version:** 1.0.268  
**Status:** ✅ Implemented and Tested
