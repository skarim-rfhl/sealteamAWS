# Dataverse Metadata Explorer — AI-Friendly Guide (Markdown)

> This doc teaches an agent how to use (and safely extend) the **Dataverse Metadata Explorer** page you’re running inside your Dataverse environment. It covers how the page works, exactly what API calls it makes, how to perform CRUD on **tables** and **fields**, and how to troubleshoot common errors.
> The UI element IDs here match the code you pasted.

---

## 0) Big Picture

* Everything happens **inside your Dataverse environment** using the **Web API v9.2** at:
  `https://<org>.crm*.dynamics.com/api/data/v9.2`
* The page relies on the existing **authenticated session** (via `fetch` with `credentials: "same-origin"`). No public internet calls.
* Core capabilities implemented:

  1. **Browse** tables (all env or by solution)
  2. **Filter** by publisher prefix / quick search
  3. **Export** current list to JSON
  4. **Create** a custom table (with primary name attribute)
  5. **Rename** a table’s **display name**
  6. **Delete** a table
  7. **Add fields** (attributes): Text, Whole Number, Two Options, Date Only, Choice (local)
  8. **List fields** for a table

---

## 1) Anatomy of the Page

### Key DOM IDs

* **Loaders & Filters**

  * `btnLoadEnv` — Load ALL tables (environment)
  * `btnLoadSolution` — Load tables constrained to a solution
  * `txtSolution` — Solution *unique name* (e.g., `LDC_Rejected`)
  * `txtPrefix` — Publisher prefix filter (e.g., `sk`)
  * `txtSearch` — Quick search
  * `btnExport` — Export current filtered view to JSON

* **Create Table**

  * `crPrefix`, `crName`, `crDisplay`, `crOwnership`, `crPrimaryName`
  * `btnCreate` — Create table

* **Rename / Delete**

  * `rnLogical`, `rnDisplay`, `btnRename`
  * `delLogical`, `btnDelete`

* **Add Field**

  * `afEntity` (table logical name)
  * `afPrefix` (schema prefix)
  * `afSuffix` (schema suffix)
  * `afDisplay` (display label)
  * `afType` (Text, WholeNumber, TwoOptions, DateOnly, Choice)
  * Type-specific inputs:

    * Text: `afTextLen`
    * WholeNumber: `afWholeMin`, `afWholeMax`
    * TwoOptions: `afTrueLabel`, `afFalseLabel`
    * Choice: `afChoiceList` (comma-separated)
  * `btnAddField` — Add field

* **Results & Log**

  * `list` — Tables list
  * `log` — Operation log
  * `status` — Status text

### Keyboard Shortcuts

* `L` — Load ALL tables
* `S` — Load tables for the solution in `txtSolution`
* `/` — Focus quick search

---

## 2) Web API Headers & Helpers

All requests set:

```http
OData-MaxVersion: 4.0
OData-Version: 4.0
Accept: application/json
Content-Type: application/json
Prefer: odata.maxpagesize=500     # on GETs where paging helps
```

Utility functions in code:

* `getWebApiUrlSafe()` — builds `…/api/data/v9.2` using `Xrm.Utility.getGlobalContext()` when available.
* `fetchJsonSafe(url)` — GET with pagination & a fallback for “query parameter not supported”.
* `sendJson(method, url, body, extraHeaders)` — POST/PATCH/DELETE; throws with server text if non-OK.
* `escapeODataString(s)` — Single quote escaping for OData filter segments.
* `toBareGuid(g)` — `{guid}` → `guid` lowercased.

---

## 3) Browsing Data

### 3.1 Load All Tables (Environment)

**Endpoint**

```
GET {base}/EntityDefinitions?$select=LogicalName,SchemaName,DisplayName,IsCustomEntity,ObjectTypeCode
```

* Paged via `@odata.nextLink`.

**UI path**
Click **Load ALL tables (environment)** → `btnLoadEnv`.

### 3.2 Load Tables in a Solution

1. Resolve solution ID:

   ```
   GET {base}/solutions?
     $select=solutionid,uniquename,friendlyname
     &$filter=uniquename eq '{uniqueName}'
   ```
2. Get entity component IDs (componenttype=1):

   ```
   GET {base}/solutioncomponents?
     $select=objectid,componenttype
     &$filter=_solutionid_value eq <bare-guid> and componenttype eq 1
   ```
3. Batch fetch EntityDefinitions by `MetadataId` in OR chunks:

   ```
   GET {base}/EntityDefinitions?
     $select=LogicalName,SchemaName,DisplayName,IsCustomEntity,ObjectTypeCode
     &$filter=MetadataId eq <guid1> or MetadataId eq <guid2> …
   ```

**UI path**
Enter solution unique name → **Load tables for solution** → `btnLoadSolution`.

### 3.3 List Fields for a Table

```
GET {base}/EntityDefinitions(LogicalName='{logical}')/Attributes?
  $select=LogicalName,AttributeType,DisplayName
```

**UI path**
In list row → **Load fields** button.

---

## 4) Create a Custom Table

### 4.1 Inputs

* **Schema prefix** (`crPrefix`) — e.g., `sk`
* **Schema name** (`crName`) — PascalCase (e.g., `Testtablet`)
* **Display name** (`crDisplay`) — e.g., `Test Tablet`
* **Ownership** (`crOwnership`) — `UserOwned` or `OrganizationOwned`
* **Primary name suffix** (`crPrimaryName`) — e.g., `name` ⇒ primary name attribute schema will be `sk_name`

Computed:

* `SchemaName` = `<prefix>_<name>` (e.g., `sk_Testtablet`)
* Primary name attribute **schema** = `<prefix>_<primarySuffix>` (e.g., `sk_name`)
* Primary name **logical** will be the lower-cased schema.

### 4.2 How the code creates it

**Action**: `Microsoft.Dynamics.CRM.CreateEntity` (namespaced).
**Endpoint**

```
POST {base}/CreateEntity           # NOTE: NOT namespaced in the URL; the service resolves it
```

**Payload (simplified)**

```json
{
  "Entity": {
    "@odata.type": "Microsoft.Dynamics.CRM.EntityMetadata",
    "SchemaName": "sk_Testtablet",
    "DisplayName": { "LocalizedLabels": [{ "Label": "Test Tablet", "LanguageCode": 1033 }] },
    "DisplayCollectionName": { "LocalizedLabels": [{ "Label": "Test Tablets", "LanguageCode": 1033 }] },
    "Description": { "LocalizedLabels": [{ "Label": "Created via Web API", "LanguageCode": 1033 }] },
    "OwnershipType": "OrganizationOwned",
    "IsActivity": false,
    "HasActivities": false,
    "HasNotes": true,
    "PrimaryAttribute": {
      "@odata.type": "Microsoft.Dynamics.CRM.StringAttributeMetadata",
      "SchemaName": "sk_name",
      "RequiredLevel": { "Value": "ApplicationRequired" },
      "MaxLength": 100,
      "FormatName": { "Value": "Text" },
      "DisplayName": { "LocalizedLabels": [{ "Label": "Test Tablet Name", "LanguageCode": 1033 }] },
      "Description": { "LocalizedLabels": [{ "Label": "Primary Name", "LanguageCode": 1033 }] }
    }
  },
  "SolutionUniqueName": "LDC_Rejected"   // optional; include to add to that solution
}
```

**UI path**
Fill the Create section → **Create table** (`btnCreate`).

**Success signal**
Log shows `Created table sk_testtablet`.

---

## 5) Rename a Table (Display Name)

**Endpoint**

```
PATCH {base}/EntityDefinitions(LogicalName='{logical}')
If-Match: *
Body: { "DisplayName": { "LocalizedLabels": [{ "Label": "<New>", "LanguageCode": 1033 }] } }
```

**UI path**
`rnLogical`, `rnDisplay` → **Rename** (`btnRename`).

---

## 6) Delete a Table

**Endpoint**

```
DELETE {base}/EntityDefinitions(LogicalName='{logical}')
```

**UI path**
`delLogical` → **Delete** (`btnDelete`) → confirm.

> ⚠️ Irreversible. Removes table and data.

---

## 7) Add Fields (Attributes)

**General pattern**
POST attribute metadata to the table’s `Attributes` navigation:

```
POST {base}/EntityDefinitions(LogicalName='{logical}')/Attributes
Body: <AttributeMetadata payload>
```

### 7.1 Text (String)

**UI**: Type = *Text*, `afTextLen`
**Payload**

```json
{
  "@odata.type": "Microsoft.Dynamics.CRM.StringAttributeMetadata",
  "SchemaName": "sk_description",
  "RequiredLevel": { "Value": "None" },
  "MaxLength": 100,
  "FormatName": { "Value": "Text" },
  "DisplayName": { "LocalizedLabels": [{ "Label": "Description", "LanguageCode": 1033 }] },
  "Description": { "LocalizedLabels": [{ "Label": "Text", "LanguageCode": 1033 }] }
}
```

### 7.2 Whole Number (Integer)

**UI**: Type = *WholeNumber*, `afWholeMin`, `afWholeMax`
**Payload**

```json
{
  "@odata.type": "Microsoft.Dynamics.CRM.IntegerAttributeMetadata",
  "SchemaName": "sk_count",
  "RequiredLevel": { "Value": "None" },
  "Format": "None",
  "MinValue": 0,
  "MaxValue": 2147483647,
  "DisplayName": { "LocalizedLabels": [{ "Label": "Count", "LanguageCode": 1033 }] },
  "Description": { "LocalizedLabels": [{ "Label": "Whole Number", "LanguageCode": 1033 }] }
}
```

### 7.3 Two Options (Boolean)

**UI**: Type = *TwoOptions*, `afTrueLabel`, `afFalseLabel`
**Payload**

```json
{
  "@odata.type": "Microsoft.Dynamics.CRM.BooleanAttributeMetadata",
  "SchemaName": "sk_isactive",
  "RequiredLevel": { "Value": "None" },
  "DisplayName": { "LocalizedLabels": [{ "Label": "Is Active", "LanguageCode": 1033 }] },
  "Description": { "LocalizedLabels": [{ "Label": "Two Options", "LanguageCode": 1033 }] },
  "OptionSet": {
    "@odata.type": "Microsoft.Dynamics.CRM.BooleanOptionSetMetadata",
    "TrueOption":  { "Label": { "LocalizedLabels": [{ "Label": "Yes", "LanguageCode": 1033 }] }, "Value": 1 },
    "FalseOption": { "Label": { "LocalizedLabels": [{ "Label": "No",  "LanguageCode": 1033 }] }, "Value": 0 },
    "IsGlobal": false
  }
}
```

### 7.4 Date Only (DateTime)

**UI**: Type = *DateOnly*
**Payload**

```json
{
  "@odata.type": "Microsoft.Dynamics.CRM.DateTimeAttributeMetadata",
  "SchemaName": "sk_duedate",
  "RequiredLevel": { "Value": "None" },
  "DisplayName": { "LocalizedLabels": [{ "Label": "Due Date", "LanguageCode": 1033 }] },
  "Description": { "LocalizedLabels": [{ "Label": "Date Only", "LanguageCode": 1033 }] },
  "Format": "DateOnly",
  "DateTimeBehavior": "UserLocal"   // or "DateOnly" or "TimeZoneIndependent"
}
```

### 7.5 Choice (Picklist, local)

**UI**: Type = *Choice*, `afChoiceList` (comma-separated labels)
**Payload**

```json
{
  "@odata.type": "Microsoft.Dynamics.CRM.PicklistAttributeMetadata",
  "SchemaName": "sk_status",
  "RequiredLevel": { "Value": "None" },
  "DisplayName": { "LocalizedLabels": [{ "Label": "Status", "LanguageCode": 1033 }] },
  "Description": { "LocalizedLabels": [{ "Label": "Choice", "LanguageCode": 1033 }] },
  "OptionSet": {
    "@odata.type": "Microsoft.Dynamics.CRM.OptionSetMetadata",
    "IsGlobal": false,
    "Options": [
      { "Label": { "LocalizedLabels": [{ "Label": "New", "LanguageCode": 1033 }] }, "Value": 100000000 },
      { "Label": { "LocalizedLabels": [{ "Label": "In Progress", "LanguageCode": 1033 }] }, "Value": 100000001 },
      { "Label": { "LocalizedLabels": [{ "Label": "Closed", "LanguageCode": 1033 }] }, "Value": 100000002 }
    ]
  }
}
```

### 7.6 Pre-flight Duplicate Check

Before creating an attribute, the page checks:

```
GET {base}/EntityDefinitions(LogicalName='{logical}')/Attributes?
  $select=SchemaName&$filter=SchemaName eq '{prefix}_{suffix}'
```

If found, abort and log a warning.

---

## 8) Worked Examples (Use These)

> Table to use: **`sk_testtablet`**

### 8.1 Text “Description”

* Table: `sk_testtablet`
* Prefix: `sk`
* Suffix: `description`
* Display: `Description`
* Type: `Text`
* Max length: `100`
* Click **Add field**.

### 8.2 Whole Number “Score” 0–100

* Prefix: `sk`
* Suffix: `score`
* Display: `Score`
* Type: `WholeNumber`
* Min: `0`
* Max: `100`

### 8.3 Two Options “Is Archived”

* Prefix: `sk`
* Suffix: `isarchived`
* Display: `Is Archived`
* Type: `TwoOptions`
* True label: `Archived`
* False label: `Active`

### 8.4 Date Only “Due Date”

* Prefix: `sk`
* Suffix: `duedate`
* Display: `Due Date`
* Type: `DateOnly`

### 8.5 Choice “Status”

* Prefix: `sk`
* Suffix: `status`
* Display: `Status`
* Type: `Choice`
* Choices: `New, In Progress, Closed`

---

## 9) Troubleshooting (Real Errors You Saw)

| Symptom / Message                                                                              | Cause                                                                                  | Fix                                                                                                                                                                    |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Required field 'PrimaryAttribute' is missing for RequestName='CreateEntity'`                  | Trying to create a table without the nested `PrimaryAttribute` object.                 | Use the **CreateEntity action** with `Entity.PrimaryAttribute` populated (StringAttributeMetadata). The page does this now.                                            |
| `Resource not found for the segment 'CreateEntity'` OR `'Microsoft.Dynamics.CRM.CreateEntity'` | Wrong URL path for the action.                                                         | Use `POST {base}/CreateEntity` (the service resolves the namespace).                                                                                                   |
| `Cannot find nested property 'PrimaryAttribute' on ... 'EntityMetadata'`                       | Using the /EntityDefinitions collection with a nested PrimaryAttribute (not accepted). | Don’t POST entity metadata at /EntityDefinitions. Use the **action** instead.                                                                                          |
| `An object of type Entity with same name sk_testtable already exists.`                         | Duplicate schema name.                                                                 | Choose a unique `SchemaName` (prefix_name).                                                                                                                            |
| `400 ... query parameter ... not supported` on GET                                             | Certain `$filter` or `$expand` not supported in your org or build.                     | The page auto-retries with a minimal select when it detects this.                                                                                                      |
| `404` during calls                                                                             | Bad path or env mismatch                                                               | Ensure `getWebApiUrlSafe()` resolves correctly (use inside Dataverse).                                                                                                 |
| Nothing loads / Xrm not detected                                                               | Page opened outside Dataverse                                                          | Host within Dataverse or an iframe where `Xrm` context exists; otherwise the page falls back to `window.location.origin/api/data/v9.2`, which must be your org domain. |

---

## 10) Extending the Page (Field Types)

To add another field type:

1. Create a new builder function like `addDecimal`, `addLookup`, etc.
2. Switch in `addField()` on your new `afType` value.
3. POST to the same `…/EntityDefinitions(LogicalName='…')/Attributes` endpoint with the appropriate `@odata.type` and metadata.

**Common `@odata.type` values**

* Decimal: `Microsoft.Dynamics.CRM.DecimalAttributeMetadata`
* Money: `Microsoft.Dynamics.CRM.MoneyAttributeMetadata`
* Lookup: `Microsoft.Dynamics.CRM.LookupAttributeMetadata` *(requires relationship setup; more complex)*

---

## 11) Safety & Good Citizenship

* Prefer **OrganizationOwned** only when necessary; otherwise **UserOwned** is common.
* Always create tables/fields in a **sandbox** first.
* Keep schema names deterministic: `<prefix>_<PascalCase>` for entities, `<prefix>_<lowercase>` for attributes.
* Use **localized labels** (`LanguageCode: 1033`) consistently.
* For Choice values, start at a high base (e.g., `100000000`) to reduce collisions.
* Avoid bulk operations during business hours; metadata updates can cause app recycle/timeouts.

---

## 12) Quick Reference (Cheat Sheet)

```
# Base URL
{base} = <org>/api/data/v9.2

# List tables
GET {base}/EntityDefinitions?$select=LogicalName,SchemaName,DisplayName,IsCustomEntity,ObjectTypeCode

# List fields for a table
GET {base}/EntityDefinitions(LogicalName='{logical}')/Attributes?$select=LogicalName,AttributeType,DisplayName

# Create table (Action)
POST {base}/CreateEntity
{
  "Entity": { EntityMetadata + PrimaryAttribute(StringAttributeMetadata) },
  "SolutionUniqueName": "..." // optional
}

# Rename table display name
PATCH {base}/EntityDefinitions(LogicalName='{logical}')
If-Match: *
{ "DisplayName": L("New Name") }

# Delete table
DELETE {base}/EntityDefinitions(LogicalName='{logical}')

# Add attribute
POST {base}/EntityDefinitions(LogicalName='{logical}')/Attributes
{ <AttributeMetadata payload> }
```

Helper shorthands used in code:

* `L("Text")` → `{ "LocalizedLabels": [{ "Label": "Text", "LanguageCode": 1033 }] }`

---

## 13) What This Doc Enables

* An agent can confidently:

  * Load and filter tables.
  * Create a table with a correct primary name attribute.
  * Add common attribute types (text, integer, boolean, date, choice).
  * Rename or delete a table.
  * Handle common Web API pitfalls and error messages.
* The agent can extend with more field types by following the attribute pattern.

---

**End of Guide** ✅
If you want, I can also generate a one-page printable PDF version of this Markdown.
