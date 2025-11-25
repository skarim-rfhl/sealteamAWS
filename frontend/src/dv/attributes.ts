/**
 * @file attributes.ts - Dataverse attribute creation utilities
 * @purpose Create attributes using Xrm.WebApi.online.execute for reliability
 */

import { getXrm } from "../lib/dvContext";

export type CreateLocalPicklistArgs = {
  entityLogicalName: string;   // "sk_function_choice"
  schemaName: string;          // "sk_test_global_currency"
  displayName: string;         // "TEST Global Currency Field - CREATE"
  required?: boolean;          // default false
};

/**
 * Create a local picklist attribute using the EXACT working solution
 * @param args - Attribute creation parameters
 * @returns Promise that resolves when attribute is created
 */
export async function createLocalPicklistAttribute(args: CreateLocalPicklistArgs): Promise<void> {
  console.log(`[CREATE] Creating local picklist attribute: ${args.schemaName} on ${args.entityLogicalName}`);

  // Get organization URL using the exact pattern provided
  const X = getXrm();
  const org = X.Utility.getGlobalContext().getClientUrl();
  
  const url = `${org}/api/data/v9.2/EntityDefinitions(LogicalName='${args.entityLogicalName}')/Attributes`;
  
  const body = {
    "@odata.type": "Microsoft.Dynamics.CRM.PicklistAttributeMetadata",
    "SchemaName": args.schemaName,
    "DisplayName": {
      "@odata.type": "Microsoft.Dynamics.CRM.Label",
      "LocalizedLabels": [
        { "@odata.type": "Microsoft.Dynamics.CRM.LocalizedLabel", "Label": args.displayName, "LanguageCode": 1033 }
      ]
    },
    "RequiredLevel": { "@odata.type":"Microsoft.Dynamics.CRM.AttributeRequiredLevelManagedProperty", "Value": args.required ? "ApplicationRequired" : "None" },
    "AttributeTypeName": { "Value": "PicklistType" },
    // LOCAL option set (create step) — DO NOT bind to global here
    "OptionSet": { "@odata.type": "Microsoft.Dynamics.CRM.OptionSetMetadata", "IsGlobal": false, "Options": [] }
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Accept": "application/json",
      "OData-Version": "4.0",
      "OData-MaxVersion": "4.0"
      // omit MSCRM.SolutionUniqueName while debugging
    },
    body: JSON.stringify(body)
  });
  
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to create attribute: ${res.status} ${errorText}`);
  }
  
  console.log(`[SUCCESS] Created local picklist attribute: ${args.schemaName}`);
}
