# 🔄 Dataverse Schema Sync Guide

## 🎯 **The Complete Workflow**

### **Understanding the Setup:**
- **Local Project** → Your computer (configs, development)
- **Dataverse** → Online environment (where schema gets created)
- **Web Resource** → Single HTML file uploaded to Dataverse
- **JSON Files** → Bridge between local config and Dataverse

---

## 📋 **Step-by-Step Process**

### **Step 1: Local Development**
```bash
# 1. Develop your configs locally
# 2. Use ConfigEditor to generate JSON (optional)
# 3. Or use the test script:
node scripts/generate-test-schema.js

# 4. Build the web resource
pnpm build
```

### **Step 2: Upload to Dataverse**
```bash
# 1. Upload dist/index.html to Dataverse as web resource
# 2. Set up the DataverseSchemaInspector page
# 3. Open it in your Dataverse environment
```

### **Step 3: Import Schema to Dataverse**
1. **Open DataverseSchemaInspector** in Dataverse
2. **Go to Bulk Operations tab**
3. **Click "Import from Project"**
4. **Upload JSON file** (from Step 1)
5. **Watch the magic happen!** ✨

### **Step 4: Verify Creation**
- Check that choice fields were created
- Check that tables were created  
- Check that fields were created
- Check that relationships were created

### **Step 5: Export Back (Optional)**
1. **Click "Export to Project"**
2. **Download current Dataverse state**
3. **Compare with local configs**
4. **Update local configs if needed**

---

## 🎯 **Available JSON Files**

### **Generated Test File:**
- `test-dataverse-schema.json` - Complete test schema (3 choice fields, 2 tables, 9 fields, 1 relationship)

### **ConfigEditor Generated:**
- Use ConfigEditor → "Export Dataverse Schema" button
- Generates JSON from your actual project configuration

---

## 🚀 **Quick Test**

1. **Generate test JSON:**
   ```bash
   node scripts/generate-test-schema.js
   ```

2. **Build web resource:**
   ```bash
   pnpm build
   ```

3. **Upload to Dataverse:**
   - Upload `dist/index.html` as web resource
   - Open DataverseSchemaInspector

4. **Import schema:**
   - Bulk Operations → Import from Project
   - Select `test-dataverse-schema.json`

5. **Verify in Dataverse:**
   - Check that entities were created
   - Use "Export to Project" to see current state

---

## 💡 **Key Benefits**

✅ **Local Development** - Work with configs locally  
✅ **Easy Deployment** - Single file upload  
✅ **Smart Sync** - Automatic dependency resolution  
✅ **Bidirectional** - Import and export  
✅ **Error Handling** - Graceful failure management  
✅ **Real-time Feedback** - See what's happening  

---

## 🔧 **Troubleshooting**

### **Import Fails:**
- Check JSON format is correct
- Ensure you're in the right Dataverse environment
- Check console for detailed error messages

### **Entities Not Created:**
- Check Dataverse permissions
- Verify solution access
- Check for naming conflicts

### **Export Issues:**
- Ensure you have data loaded first
- Check Dataverse API access
- Verify web resource permissions

---

**This workflow gives you the perfect bridge between local development and Dataverse deployment!** 🎉






