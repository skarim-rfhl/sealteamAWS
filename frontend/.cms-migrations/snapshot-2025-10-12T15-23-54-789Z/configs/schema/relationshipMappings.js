/**
 * @file relationshipMappings.js - Choice Field Relationship Mappings
 * @purpose Define how choice fields relate to each other
 * 
 * These mappings define parent-child relationships between choice fields.
 * For example: selecting a Territory filters available Branches.
 * 
 * Format:
 * {
 *   sourceField: "fieldName",
 *   targetField: "fieldName",
 *   mappings: { sourceValue: [targetValue1, targetValue2, ...] }
 * }
 */

export const relationshipMappings = {
  /**
   * Territory → Branch Mapping
   * Which branches belong to which territories
   */
  territoryToBranch: {
    sourceField: "sk_territory",
    targetField: "sk_branch",
    description: "Maps territories to their branches",
    mappings: {
      // Trinidad and Tobago
      126480008: [
        126480000, // Arima
        126480001, // Atlantic Plaza
        126480002, // Auchenskeoch, Tobago
        126480003, // Centre City
        126480004, // Couva
        126480005, // Crown Point Agency
        126480006, // Main Street, Tobago
        126480007, // San Juan
        126480008, // Sangre Grande
        126480009, // Shops of Arima
        126480010, // Trincity
        126480011, // Tunapuna
        126480012, // UWI
        126480013, // Valpark/Grand Bazaar
        126480033, // Republic House
        126480034, // Diego Martin
        126480035, // Ellerslie Court
        126480036, // Glencoe
        126480037, // Independence Square
        126480038, // Long Circular Mall
        126480039, // Park Street
        126480040, // Promenade Centre
        126480041, // Tragarete Road
        126480042, // Westmall / Crews Inn
        126480043, // Woodbrook
        126480044, // Cipero Street
        126480045, // Fyzabad
        126480046, // Gulf View
        126480047, // Harris Promenade
        126480048, // High Street
        126480049, // Marabella
        126480050, // Mayaro
        126480051, // Penal
        126480052, // Point Fortin
        126480053, // Princes Town
        126480054, // Rio Claro
        126480055, // Siparia
        126480056, // South Park
        126480057  // Hilton Agency
      ],
      // St Kitts and Nevis
      126480004: [
        126480014, // Basseterre
        126480015, // Bird Rock
        126480017  // Charlestown
      ],
      // St Lucia
      126480005: [
        126480016, // Castries
        126480024, // Rodney Bay
        126480028  // Vieux Fort
      ],
      // Grenada
      126480003: [
        126480018, // Grand Anse
        126480029, // Melville
        126480030, // Grenville
        126480031, // Gouyave
        126480032  // Carriacou
      ],
      // St Vincent and the Grenadines
      126480007: [
        126480020  // Kingstown
      ],
      // Dominica
      126480002: [
        126480025  // Roseau
      ],
      // St Maarten
      126480006: [
        126480022, // Philipsburg
        126480026  // Simpsons Bay
      ],
      // BVI
      126480001: [
        126480023  // Road Town
      ],
      // Anguilla
      126480000: [
        126480027  // The Valley
      ],
      // NA
      126480009: [
        126480019, // Halifax/Republic Business Centre
        126480021  // NA
      ]
    }
  },

  /**
   * Branch → Region Mapping
   * Which regions branches belong to (primarily for T&T)
   */
  branchToRegion: {
    sourceField: "sk_branch",
    targetField: "sk_region",
    description: "Maps branches to their geographic regions",
    mappings: {
      // North Region
      126480000: 126480002, // Arima
      126480001: 126480002, // Atlantic Plaza
      126480007: 126480002, // San Juan
      126480009: 126480002, // Shops of Arima
      126480010: 126480002, // Trincity
      126480011: 126480002, // Tunapuna
      126480012: 126480002, // UWI
      126480034: 126480002, // Diego Martin
      126480035: 126480002, // Ellerslie Court
      126480036: 126480002, // Glencoe
      126480037: 126480002, // Independence Square
      126480038: 126480002, // Long Circular Mall
      126480039: 126480002, // Park Street
      126480040: 126480002, // Promenade Centre
      126480041: 126480002, // Tragarete Road
      126480042: 126480002, // Westmall / Crews Inn
      126480043: 126480002, // Woodbrook
      
      // South Region
      126480044: 126480003, // Cipero Street
      126480045: 126480003, // Fyzabad
      126480046: 126480003, // Gulf View
      126480047: 126480003, // Harris Promenade
      126480048: 126480003, // High Street
      126480049: 126480003, // Marabella
      126480050: 126480003, // Mayaro
      126480051: 126480003, // Penal
      126480052: 126480003, // Point Fortin
      126480053: 126480003, // Princes Town
      126480054: 126480003, // Rio Claro
      126480055: 126480003, // Siparia
      126480056: 126480003, // South Park
      
      // Central & Tobago Region
      126480004: 126480000, // Couva
      126480008: 126480000, // Sangre Grande
      126480002: 126480000, // Auchenskeoch, Tobago
      126480005: 126480000, // Crown Point Agency
      126480006: 126480000, // Main Street, Tobago
      
      // N/A (for non-T&T branches)
      126480003: 126480001, // Centre City
      126480013: 126480001, // Valpark/Grand Bazaar
      126480014: 126480001, // Basseterre
      126480015: 126480001, // Bird Rock
      126480016: 126480001, // Castries
      126480017: 126480001, // Charlestown
      126480018: 126480001, // Grand Anse
      126480019: 126480001, // Halifax/Republic Business Centre
      126480020: 126480001, // Kingstown
      126480021: 126480001, // NA
      126480022: 126480001, // Philipsburg
      126480023: 126480001, // Road Town
      126480024: 126480001, // Rodney Bay
      126480025: 126480001, // Roseau
      126480026: 126480001, // Simpsons Bay
      126480027: 126480001, // The Valley
      126480028: 126480001, // Vieux Fort
      126480029: 126480001, // Melville
      126480030: 126480001, // Grenville
      126480031: 126480001, // Gouyave
      126480032: 126480001, // Carriacou
      126480033: 126480001, // Republic House
      126480057: 126480001  // Hilton Agency
    }
  },

  /**
   * Function → Report Type Mapping
   * Which report types are valid for specific functions
   */
  functionToReportType: {
    sourceField: "sk_reportfacilitytype",
    targetField: "sk_function",
    description: "Maps business functions to their valid report types",
    mappings: {
      // Loan Funding
      126480006: [
        126480000, // Emails
        126480003, // Amendments
        126480005  // Project team requests
      ],
      // CSU Reports
      126480002: [
        126480006, // Audit Confirmation
        126480007, // Balance Report
        126480008, // Incoming
        126480009, // Outgoing
        126480010, // LIENS
        126480011, // FIRE - Lapsed
        126480012, // FIRE - Expired
        126480013, // MBS - Duplicate Vehicle#
        126480014, // LIFE - Lapsed
        126480015, // LIFE - Expired
        126480016  // MBS - Re-Registration
      ],
      // DSX Reports
      126480003: [
        126480017, // Emails
        126480018, // Amendments
        126480019  // Project Team Request
      ],
      // Filing/E-Filing
      126480004: [
        126480020  // Log on to system applications
      ],
      // Queries
      126480007: [
        126480021, // Emails
        126480022, // PHX
        126480023, // Stats
        126480024, // PMR
        126480025  // tests
      ],
      // ROLA
      126480015: [
        126480026, // ROLA
        126480027  // Batches
      ],
      // Batches
      126480016: [
        126480028, // Emails
        126480029, // Amendments
        126480030  // Project Team Request
      ]
    }
  }
};

/**
 * Helper function to get filtered options based on a parent field value
 * @param {string} mappingName - Name of the relationship mapping
 * @param {number} sourceValue - Value of the source/parent field
 * @returns {Array<number>} Array of valid target field values
 */
export function getFilteredOptions(mappingName, sourceValue) {
  const mapping = relationshipMappings[mappingName];
  if (!mapping) return [];
  
  return mapping.mappings[sourceValue] || [];
}

/**
 * Helper function to validate if a target value is valid for a source value
 * @param {string} mappingName - Name of the relationship mapping
 * @param {number} sourceValue - Value of the source/parent field
 * @param {number} targetValue - Value to validate
 * @returns {boolean} True if valid
 */
export function isValidMapping(mappingName, sourceValue, targetValue) {
  const validOptions = getFilteredOptions(mappingName, sourceValue);
  return validOptions.includes(targetValue);
}

export default relationshipMappings;

