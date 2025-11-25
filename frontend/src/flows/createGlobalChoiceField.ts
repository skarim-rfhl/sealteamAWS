/**
 * @file createGlobalChoiceField.ts - Orchestrator for global choice field creation
 * @purpose Complete flow: create local picklist → bind to global choice → publish
 */

import { createLocalPicklistAttribute } from "../dv/attributes";
import { tryBindAttributeToGlobalChoice } from "../dv/globalChoice";
import { publishEntity } from "../dv/publish";

export type CreateGlobalChoiceFieldArgs = {
  entityLogicalName: string;
  schemaName: string;
  displayName: string;
  globalChoiceName: string;
  required?: boolean;
};

/**
 * Complete flow to create a global choice field
 * 1. Create local picklist attribute
 * 2. Try to bind to global choice (best-effort)
 * 3. Publish the entity
 * @param args - Field creation parameters
 * @returns Promise with creation result
 */
export async function createGlobalChoiceFieldFlow(args: CreateGlobalChoiceFieldArgs): Promise<{
  success: boolean;
  bound: boolean;
  message: string;
}> {
  const { entityLogicalName, schemaName, displayName, globalChoiceName, required = false } = args;

  console.log(`[FLOW] Starting global choice field creation flow:`);
  console.log(`  Entity: ${entityLogicalName}`);
  console.log(`  Schema: ${schemaName}`);
  console.log(`  Display: ${displayName}`);
  console.log(`  Global Choice: ${globalChoiceName}`);

  try {
    // Step 1: Create local picklist attribute
    await createLocalPicklistAttribute({
      entityLogicalName,
      schemaName,
      displayName,
      required
    });

    // Step 2: Try to bind to global choice (best-effort)
    const bound = await tryBindAttributeToGlobalChoice(
      entityLogicalName,
      schemaName,
      globalChoiceName
    );

    // Step 3: Publish the entity
    await publishEntity(entityLogicalName);

    const message = bound 
      ? `✅ Field created and bound to global choice '${globalChoiceName}'`
      : `⚠️ Field created as local picklist. Bind '${schemaName}' to global choice '${globalChoiceName}' in solution designer.`;

    console.log(`[FLOW] Complete: ${message}`);

    return {
      success: true,
      bound,
      message
    };

  } catch (error) {
    const errorMessage = `❌ Failed to create field: ${error.message}`;
    console.error(`[FLOW] Error:`, error);
    
    return {
      success: false,
      bound: false,
      message: errorMessage
    };
  }
}

/**
 * Convenience function for the specific test case
 * @returns Promise with creation result
 */
export async function createTestGlobalChoiceField(): Promise<{
  success: boolean;
  bound: boolean;
  message: string;
}> {
  return createGlobalChoiceFieldFlow({
    entityLogicalName: "sk_function_choice",
    schemaName: "sk_test_global_currency",
    displayName: "TEST Global Currency Field - CREATE",
    globalChoiceName: "sk_currency",
    required: false
  });
}
