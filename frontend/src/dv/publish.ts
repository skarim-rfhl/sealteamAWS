/**
 * @file publish.ts - Dataverse entity publishing utilities
 * @purpose Publish entity changes after attribute creation
 */

import { getXrm } from "../lib/dvContext";

/**
 * Publish entity changes using the EXACT working solution
 * @param entityLogicalName - Entity logical name to publish
 * @returns Promise that resolves when publishing is complete
 */
export async function publishEntity(entityLogicalName: string): Promise<void> {
  console.log(`[PUBLISH] Publishing entity: ${entityLogicalName}`);

  const X = getXrm();
  await X.WebApi.online.execute({
    getMetadata: () => ({
      boundParameter: null,
      operationName: "PublishXml",
      operationType: 1,
      parameterTypes: { ParameterXml: { typeName: "Edm.String", structuralProperty: 1 } }
    }),
    ParameterXml: `<importexportxml><entities><entity>${entityLogicalName}</entity></entities></importexportxml>`
  });
  
  console.log(`[SUCCESS] Published entity: ${entityLogicalName}`);
}
