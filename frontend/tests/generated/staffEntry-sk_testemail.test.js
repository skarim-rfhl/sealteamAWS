/**
 * Generated tests for Test Email field
 * Entity: staffEntry
 * Generated on: 2025-10-12T15:24:44.677Z
 */

import { describe, it, expect } from 'vitest';
import { staffEntryService } from '../../src/services/staffEntryService';

describe('Test Email Field Tests', () => {
  let service;

  beforeEach(() => {
    service = new staffEntryService();
  });

  it('should accept valid Test Email values', async () => {
    const testData = {
      sk_testemail: "Test Value",
      // ... other required fields
    };
    
    const result = await service.create(testData);
    expect(result.sk_testemail).toBe(testData.sk_testemail);
  });


  it('should reject records without Test Email', async () => {
    const testData = {
      // sk_testemail is missing
    };
    
    await expect(service.create(testData)).rejects.toThrow();
  });







});
