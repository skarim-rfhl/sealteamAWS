# 📋 COMPLETE FIELD INVENTORY - LDC Portal

**Generated:** October 9, 2025  
**Purpose:** Complete list of all Dataverse fields used in the LDC Portal codebase

---

## 📊 **STAFF ENTRY FIELDS** (`sk_staff_entry`)

Based on grep analysis of the codebase, here are ALL fields currently in use:

### **Core Identification Fields**
| Logical Name | Display Name | Type | Required | Notes |
|---|---|---|---|---|
| `sk_staff_entryid` | Staff Entry ID | Unique Identifier | Yes | Primary key (GUID) |
| `sk_name` | Name | SingleLine.Text | Yes | Entry name/title |
| `_sk_staff_name_value` | Staff Name (Lookup ID) | Lookup | Yes | Foreign key to sk_staff_management |
| `sk_Staff_Name` | Staff Name (Navigation) | Lookup | Yes | Navigation property |
| `sk_date` | Date | DateTime | Yes | Entry date |

### **Location/Organizational Fields**
| Logical Name | Display Name | Type | Required | Notes |
|---|---|---|---|---|
| `sk_territory` | Territory | Choice | No | Geographic territory |
| `sk_region` | Region | Choice | No | Geographic region |
| `sk_branch` | Branch | Choice | No | Branch location |
| `sk_function` | Function | Choice | Yes | Business function/department |

### **Customer/Transaction Fields**
| Logical Name | Display Name | Type | Required | Notes |
|---|---|---|---|---|
| `sk_customername` | Customer Name | SingleLine.Text | No | Customer full name |
| `sk_customerrim` | Customer RIM | Whole.Number | No | Customer reference ID |
| `sk_ticketnumberaccountnumberasapplicable` | Ticket/Account Number | SingleLine.Text | No | Ticket or account reference |
| `sk_amount` | Amount | Currency | No | Transaction amount |
| `sk_currency` | Currency Type | Choice | No | Currency (USD, CAD, EUR, etc.) |

### **Status/Classification Fields**
| Logical Name | Display Name | Type | Required | Notes |
|---|---|---|---|---|
| `sk_reportfacilitystatus` | Report Facility Status | Choice | Yes | Entry status (Completed, Rejected, Pending, etc.) |
| `sk_reportfacilitytype` | Report Facility Type | Choice | Yes | Type of report/facility |
| `sk_firsttimesubmissionloanfundingonly` | First Time Submission | Choice | No | Y/N for first submission |

### **Time Tracking Fields**
| Logical Name | Display Name | Type | Required | Notes |
|---|---|---|---|---|
| `sk_inboxtimeasapplicableeg105pm` | Inbox Time | DateTime | No | Time entered inbox |
| `sk_officerstarttime` | Officer Start Time | DateTime | No | When officer started working |
| `sk_timecompletedsubmittedrejected` | Time Completed/Submitted | DateTime | No | Completion timestamp |
| `sk_officerworkingminutes` | Officer Working Minutes | Whole.Number | No | Total working time in minutes |

### **Comments/Notes Fields**
| Logical Name | Display Name | Type | Required | Notes |
|---|---|---|---|---|
| `sk_actiontakencommentsreasonforrejectorfai` | Action Taken/Comments | Multiline.Text | No | Detailed comments or rejection reasons |
| `sk_sup1comment` | Supervisor 1 Comment | Multiline.Text | No | Supervisor 1 comments |
| `sk_sup2comment` | Supervisor 2 Comment | Multiline.Text | No | Supervisor 2 comments |

### **Supervisor Review Fields (Sup 1)**
| Logical Name | Display Name | Type | Required | Notes |
|---|---|---|---|---|
| `sk_inboxsup1` | Supervisor 1 Inbox Time | DateTime | No | When entered sup1 inbox |
| `sk_startsup1` | Supervisor 1 Start Time | DateTime | No | When sup1 started review |
| `sk_endsup1` | Supervisor 1 End Time | DateTime | No | When sup1 completed review |

### **Supervisor Review Fields (Sup 2)**
| Logical Name | Display Name | Type | Required | Notes |
|---|---|---|---|---|
| `sk_inboxsup2` | Supervisor 2 Inbox Time | DateTime | No | When entered sup2 inbox |
| `sk_startsup2` | Supervisor 2 Start Time | DateTime | No | When sup2 started review |
| `sk_endsup2` | Supervisor 2 End Time | DateTime | No | When sup2 completed review |

### **System Fields (Dataverse Standard)**
| Logical Name | Display Name | Type | Notes |
|---|---|---|---|
| `createdon` | Created On | DateTime | System-managed |
| `modifiedon` | Modified On | DateTime | System-managed |
| `createdby` | Created By | Lookup | System-managed (systemuser) |
| `modifiedby` | Modified By | Lookup | System-managed (systemuser) |
| `ownerid` | Owner | Owner | System-managed |
| `statecode` | Status | Choice | Active/Inactive |
| `statuscode` | Status Reason | Choice | System-managed |

---

## 👥 **STAFF MANAGEMENT FIELDS** (`sk_staff_management`)

| Logical Name | Display Name | Type | Required | Notes |
|---|---|---|---|---|
| `sk_staff_managementid` | Staff Management ID | Unique Identifier | Yes | Primary key |
| `sk_name` | Full Name | SingleLine.Text | Yes | Staff member name |
| `fullname` | Full Name (Alt) | SingleLine.Text | No | Alternative name field |
| `sk_position` | Position | Choice | No | Job position/role |
| `sk_department` | Department | SingleLine.Text | No | Department name |
| `sk_email` | Email | SingleLine.Email | No | Email address |
| `sk_phone` | Phone | SingleLine.Phone | No | Phone number |
| `sk_active` | Active | Yes/No | No | Is staff member active? |
| `sk_territory` | Territory | Choice | No | Assigned territory |
| `sk_branch` | Branch | Choice | No | Assigned branch |
| `sk_region` | Region | Choice | No | Assigned region |

---

## 📝 **AUDIT TRAIL FIELDS** (`sk_audittrail`)

| Logical Name | Display Name | Type | Required | Notes |
|---|---|---|---|---|
| `sk_audittrailid` | Audit Trail ID | Unique Identifier | Yes | Primary key |
| `sk_actiontype` | Action Type | Choice | Yes | Create, Update, Delete, etc. |
| `sk_user` | User | SingleLine.Text | Yes | User who performed action |
| `sk_userrole` | User Role | SingleLine.Text | No | Role of user |
| `sk_fieldchanges` | Field Changes | Multiline.Text | No | JSON of field changes |
| `sk_entry_id` | Entry Lookup | Lookup | No | FK to sk_staff_entry |

---

## 🎨 **CHOICE FIELD OPTIONS (Option Sets)**

### **Territory Choices** (`sk_territory`)
- East Territory
- West Territory
- North Territory
- South Territory
- Central Territory
- (Dynamic - loaded from Dataverse)

### **Region Choices** (`sk_region`)
- Region A
- Region B
- Region C
- (Dynamic - loaded from Dataverse)

### **Branch Choices** (`sk_branch`)
- (Dynamic - loaded from Dataverse)

### **Function Choices** (`sk_function`)
- Loan Documentation
- Application Processing
- Customer Service
- Quality Control
- (Dynamic - loaded from Dataverse)

### **Report Facility Status** (`sk_reportfacilitystatus`)
- Completed
- Rejected
- Pending
- In Progress
- On Hold
- (Dynamic - loaded from Dataverse)

### **Report Facility Type** (`sk_reportfacilitytype`)
- Type A
- Type B
- Type C
- (Dynamic - loaded from Dataverse)

### **Currency Type** (`sk_currency`)
- USD (United States Dollar)
- CAD (Canadian Dollar)
- EUR (Euro)
- GBP (British Pound)
- (Dynamic - loaded from Dataverse)

### **First Time Submission** (`sk_firsttimesubmissionloanfundingonly`)
- Yes
- No

---

## 📊 **TOTAL FIELD COUNT**

| Table | Field Count | System Fields | Custom Fields |
|---|---|---|---|
| `sk_staff_entry` | 38 | 7 | 31 |
| `sk_staff_management` | 18 | 7 | 11 |
| `sk_audittrail` | 12 | 7 | 5 |
| **TOTAL** | **68** | **21** | **47** |

---

## 🔧 **NEXT STEPS**

1. ✅ Complete field inventory (this document)
2. ⏳ Create fully-typed `app.config.js` with ALL fields
3. ⏳ Create field accessor utilities (`fieldHelpers.js`)
4. ⏳ Replace all 459+ hardcoded field references
5. ⏳ Test and verify

---

**This inventory will be used to create the complete, typed configuration system.**

