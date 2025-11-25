/**
 * @file template.config.js - Template configuration for new apps
 * @purpose Provide a starting point for creating new app configurations
 * 
 * @config
 * @description
 * This is a TEMPLATE configuration that shows the complete structure
 * needed for a modular RFHL app. Copy this file and customize it for
 * your new application.
 * 
 * STEPS TO CREATE A NEW APP:
 * 1. Copy this file to `yourapp.config.js`
 * 2. Change `app_` prefix to your publisher prefix (e.g., `atsp_`)
 * 3. Update app name, description, and version
 * 4. Customize tables and fields for your needs
 * 5. Configure RBAC roles and permissions
 * 6. Configure audit logging
 * 7. Import and use: `import config from './configs/yourapp.config.js'`
 * 
 * OR use the interactive setup wizard:
 * ```
 * node configs/setup-wizard.js
 * ```
 * 
 * @example
 * // After customizing, use with @rfhl packages:
 * import config from './configs/yourapp.config.js';
 * 
 * const auditService = createAuditService(config.audit);
 * const accessControl = createAccessControl(config.rbac);
 * const dataManager = createDataManager({
 *   entityName: config.tables.mainEntity,
 *   selectFields: Object.values(config.fields.mainEntity)
 * });
 * 
 * @see docs/guides/setup/SETUP-WIZARD.md
 * @see configs/app.config.js (active config example)
 * @see configs/setup-wizard.js (interactive setup)
 * 
 * @version 1.0.0
 */

// ===== CHANGE ONLY THIS LINE TO UPDATE ENTIRE APP =====
const PREFIX = "rfhl_";  // Your app prefix (e.g., "atsp_", "ldcp_", "ccu_")
// =====================================================

/**
 * Helper function to build field names with prefix
 */
const field = (name) => `${PREFIX}${name}`;

/**
 * Helper function to build table names with prefix
 */
const table = (name) => `${PREFIX}${name}`;

/**
 * Template Configuration Object
 * @type {Object}
 */
const config = {
  // ===== APP IDENTITY =====
  // TODO: Customize these for your app
  appName: "RFHL Portal",
  appDescription: "RFHL Business Application - Powered by Dataverse",
  appVersion: "1.0.0",
  
  // ===== DATAVERSE CONFIGURATION =====
  publisherPrefix: PREFIX,
  solutionName: "RFHLPortalSolution",
  
  // ===== TABLES =====
  // TODO: Define your Dataverse tables
  tables: {
    mainEntity: table("main_entity"),
    auditTrail: table("audittrail"),
    staffManagement: table("staff_management")
    // Add more tables: customTable: table("custom_table")
  },
  
  // ===== FIELD MAPPINGS =====
  // TODO: Define ALL fields for each table
  fields: {
    // Main Entity Fields
    mainEntity: {
      name: field("name"),
      date: field("date"),
      amount: field("amount"),
      description: field("description"),
      status: field("status"),
      category: field("category"),
      relatedRecord: field("related_record"),
      
      // System fields
      id: field("main_entityid"),
      createdOn: "createdon",
      modifiedOn: "modifiedon"
    },
    
    // Audit Trail Fields
    auditTrail: {
      actionType: field("actiontype"),
      user: field("user"),
      userRole: field("userrole"),
      fieldChanges: field("fieldchanges"),
      entryLookup: field("entry_id"),
      id: field("audittrailid"),
      timestamp: "createdon"
    },
    
    // Staff Management Fields
    staffManagement: {
      name: field("name"),
      position: field("position"),
      department: field("department"),
      email: field("email"),
      phone: field("phone"),
      active: field("active"),
      id: field("staff_managementid"),
      createdOn: "createdon"
    }
  },
  
  // ===== BRANDING =====
  // TODO: Customize colors, logo, and favicon
  branding: {
    primaryColor: "#3b82f6",          // Your primary color
    primaryHover: "#2563eb",
    primaryLight: "rgba(59,130,246,0.1)",
    primaryBorder: "rgba(59,130,246,0.2)",
    
    accentColor: "#8b5cf6",           // Your accent color
    
    logo: "/assets/logo.png",
    favicon: "/assets/favicon.ico",
    appTitle: "Your App"
  },
  
  // ===== FEATURES =====
  // TODO: Enable/disable features as needed
  features: {
    audit: true,              // Enable audit logging?
    rbac: true,               // Enable role-based access control?
    export: true,             // Enable data export?
    charts: true,             // Enable analytics charts?
    backgroundRefresh: true,  // Enable background data refresh?
    darkMode: false           // Enable dark mode?
  },
  
  // ===== ROUTES =====
  // TODO: Define your app's routes
  routes: [
    { 
      path: "/", 
      component: "Dashboard", 
      roles: ["all"],  // ["all"] or specific roles
      label: "Dashboard",
      icon: "📊"
    },
    { 
      path: "/data", 
      component: "DataView", 
      roles: ["all"], 
      label: "Data",
      icon: "📋"
    },
    { 
      path: "/admin", 
      component: "Admin", 
      roles: ["Admin", "Supervisor"],  // Restricted to specific roles
      label: "Admin",
      icon: "⚙️"
    }
    // Add more routes as needed
  ],
  
};

// ===== BUILD DYNAMIC CONFIGS =====
// These reference the fields defined above

config.rbac = {
  staffTableName: config.tables.staffManagement,
  staffNameField: config.fields.staffManagement.name,
  roleField: config.fields.staffManagement.position,
  departmentField: config.fields.staffManagement.department,
  adminRoles: ["Admin", "Supervisor"],
  restrictedRoles: ["Guest", "ReadOnly"],
  roleMatchMode: "contains",
  restrictedPages: {
    admin: ["Admin", "Supervisor"],
    settings: ["Admin"],
    reports: ["Admin", "Supervisor", "Manager"]
  }
};
config.audit = {
  auditTableName: config.tables.auditTrail,
  entityTableName: config.tables.mainEntity,
  entityLookupField: config.fields.auditTrail.entryLookup,
  actionTypeField: config.fields.auditTrail.actionType,
  userField: config.fields.auditTrail.user,
  userRoleField: config.fields.auditTrail.userRole,
  fieldChangesField: config.fields.auditTrail.fieldChanges,
  staffTableName: config.tables.staffManagement,
  staffNameField: config.fields.staffManagement.name,
  roleChoiceFieldName: config.fields.staffManagement.position,
  fieldsToTrack: [
    config.fields.mainEntity.name,
    config.fields.mainEntity.date,
    config.fields.mainEntity.amount,
    config.fields.mainEntity.description,
    config.fields.mainEntity.status,
    config.fields.mainEntity.category
  ],
  choiceFieldMappings: {},
  cacheExpiry: 2 * 60 * 1000
};
config.dataDefaults = {
  mainEntity: {
    entityName: config.tables.mainEntity,
    selectFields: [
      config.fields.mainEntity.name,
      config.fields.mainEntity.date,
      config.fields.mainEntity.amount,
      config.fields.mainEntity.description,
      config.fields.mainEntity.status,
      config.fields.mainEntity.category
    ],
    expandFields: [],
    orderBy: `${config.fields.mainEntity.date} desc`,
    cache: true,
    cacheExpiry: 5 * 60 * 1000
  },
  staffManagement: {
    entityName: config.tables.staffManagement,
    selectFields: [
      config.fields.staffManagement.name,
      config.fields.staffManagement.position,
      config.fields.staffManagement.department,
      config.fields.staffManagement.email,
      config.fields.staffManagement.active
    ],
    orderBy: `${config.fields.staffManagement.name} asc`,
    cache: true,
    cacheExpiry: 10 * 60 * 1000
  }
};

export default config;

/**
 * 🎯 QUICK START - CHANGE PREFIX IN ONE PLACE!
 * 
 * ✅ Step 1: Change line 44: const PREFIX = "app_";
 *    to: const PREFIX = "yourprefix_";  (e.g., "atsp_", "hrp_")
 * 
 * ✅ Step 2: Update appName, appDescription, appVersion (lines 64-66)
 * 
 * ✅ Step 3: Customize field names if needed (lines 85-121)
 *    - Use field("name") format
 *    - All fields automatically get your prefix!
 * 
 * ✅ Step 4: Update RBAC roles (line 189)
 * 
 * ✅ Step 5: That's it! All tables and fields update automatically.
 * 
 * EXAMPLE:
 *   Change: const PREFIX = "atsp_";
 *   Result: All fields become atsp_name, atsp_date, atsp_amount, etc.
 * 
 * NEED HELP?
 * - Run the interactive wizard: `node configs/setup-wizard.js`
 * - See real example: `configs/ldc.config.js`
 * - Read the docs: `docs/guides/setup/SETUP-WIZARD.md`
 */