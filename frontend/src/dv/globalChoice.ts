/**
 * @file globalChoice.ts - Global choice field binding utilities
 * @purpose Bind local picklist attributes to global option sets
 */

import { orgUrl } from "../lib/dvContext";

/**
 * Bind attribute to global choice using UpdateAttribute action
 * @param entityLogicalName - Entity logical name
 * @param schemaName - Attribute schema name
 * @param globalChoiceName - Global choice field name
 * @returns Promise<boolean> - true if binding succeeded, false if failed gracefully
 */
export async function tryBindAttributeToGlobalChoice(
  entityLogicalName: string,
  schemaName: string,
  globalChoiceName: string
): Promise<boolean> {
  
  console.log(`[BIND] UpdateAttribute: ${entityLogicalName}.${schemaName} → global choice: ${globalChoiceName}`);

  try {
    const { getXrm } = await import("../lib/dvContext");
    const X = getXrm();

    // Try name-based binding first (cleanest approach)
    try {
      const req = {
        getMetadata: () => ({
          boundParameter: null,
          operationName: "UpdateAttribute",
          operationType: 1, // Action
          parameterTypes: {
            EntityName: { typeName: "Edm.String", structuralProperty: 1 },
            Attribute:  { typeName: "Microsoft.Dynamics.CRM.AttributeMetadata", structuralProperty: 5 },
            MergeLabels:{ typeName: "Edm.Boolean", structuralProperty: 1 }
          }
        }),
        EntityName: entityLogicalName,
        Attribute: {
          "@odata.type": "Microsoft.Dynamics.CRM.PicklistAttributeMetadata",
          SchemaName: schemaName,
          // Tell it to use an existing GLOBAL option set by NAME
          OptionSet: {
            "@odata.type": "Microsoft.Dynamics.CRM.OptionSetMetadata",
            IsGlobal: true,
            Name: globalChoiceName
          }
        },
        MergeLabels: false
      };

      const resp = await X.WebApi.online.execute(req);
      if (!resp.ok) {
        throw new Error(`UpdateAttribute failed: ${resp.status} ${await resp.text()}`);
      }

      console.log(`[SUCCESS] Bound to global choice via UpdateAttribute (name): ${globalChoiceName}`);
      return true;

    } catch (nameError) {
      console.warn(`[BIND] Name-based bind failed, trying GUID:`, nameError);

      // Fallback: Try GUID-based binding
      const org = X.Utility.getGlobalContext().getClientUrl();
      const gosResp = await fetch(`${org}/api/data/v9.2/GlobalOptionSetDefinitions(Name='${globalChoiceName}')?$select=MetadataId`, {
        headers: { "Accept":"application/json", "OData-Version":"4.0", "OData-MaxVersion":"4.0" }
      });
      const gos = await gosResp.json();
      const gosId = String(gos.MetadataId || "").replace(/[{}]/g,"").toLowerCase();

      console.log(`[BIND] Found MetadataId: ${gosId}, attempting GUID bind`);

      const req2 = {
        getMetadata: () => ({
          boundParameter: null,
          operationName: "UpdateAttribute",
          operationType: 1,
          parameterTypes: {
            EntityName: { typeName: "Edm.String", structuralProperty: 1 },
            Attribute:  { typeName: "Microsoft.Dynamics.CRM.AttributeMetadata", structuralProperty: 5 },
            MergeLabels:{ typeName: "Edm.Boolean", structuralProperty: 1 }
          }
        }),
        EntityName: entityLogicalName,
        Attribute: {
          "@odata.type": "Microsoft.Dynamics.CRM.PicklistAttributeMetadata",
          SchemaName: schemaName,
          OptionSet: {
            "@odata.type": "Microsoft.Dynamics.CRM.OptionSetMetadata",
            IsGlobal: true,
            Name: null,
            GlobalOptionSet: { MetadataId: gosId }
          }
        },
        MergeLabels: false
      };

      const resp2 = await X.WebApi.online.execute(req2);
      if (!resp2.ok) {
        throw new Error(`UpdateAttribute (GUID) failed: ${resp2.status} ${await resp2.text()}`);
      }

      console.log(`[SUCCESS] Bound to global choice via UpdateAttribute (GUID): ${globalChoiceName}`);
      return true;
    }

  } catch (error) {
    console.warn(`[BIND] Could not bind at runtime; bind via Solution instead:`, error);
    return false;
  }
}
