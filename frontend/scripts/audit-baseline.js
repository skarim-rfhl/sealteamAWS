/**
 * @file audit-baseline.js - Comprehensive baseline audit script
 * @purpose Scan all files for headers, modularity issues, and hardcoded values
 */

const fs = require('fs');
const path = require('path');

// Patterns to check
const HARDCODED_PATTERNS = {
  colors: /#[0-9a-fA-F]{6}|rgba?\(|rgb\(/g,
  prefixes: /['"]sk_|['"]rfhl_|['"]ldc_/g,
  brandNames: /LDC Portal|Loan Delivery|Staff Entry/gi,
};

const EXCLUDED_DIRS = ['node_modules', 'dist', '.git', 'docs', 'memory'];
const FILE_EXTENSIONS = ['.js', '.jsx', '.ts', '.tsx'];

// Results
const report = {
  totalFiles: 0,
  missingHeaders: [],
  hardcodedColors: [],
  hardcodedPrefixes: [],
  hardcodedBrands: [],
  largeFiles: [],
};

// Check if file has header
function hasHeader(content) {
  const firstLines = content.split('\n').slice(0, 10).join('\n');
  return firstLines.includes('@file') || firstLines.startsWith('/**') || firstLines.startsWith('//');
}

// Scan directory recursively
function scanDirectory(dir) {
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      if (!EXCLUDED_DIRS.some(excluded => fullPath.includes(excluded))) {
        scanDirectory(fullPath);
      }
    } else if (FILE_EXTENSIONS.some(ext => fullPath.endsWith(ext))) {
      report.totalFiles++;
      const content = fs.readFileSync(fullPath, 'utf8');
      const relativePath = path.relative(process.cwd(), fullPath).replace(/\\/g, '/');
      
      // Check for header
      if (!hasHeader(content)) {
        report.missingHeaders.push(relativePath);
      }
      
      // Check for hardcoded values
      const colorMatches = content.match(HARDCODED_PATTERNS.colors);
      if (colorMatches && colorMatches.length > 0) {
        report.hardcodedColors.push({
          file: relativePath,
          count: colorMatches.length,
          samples: colorMatches.slice(0, 3)
        });
      }
      
      const prefixMatches = content.match(HARDCODED_PATTERNS.prefixes);
      if (prefixMatches && prefixMatches.length > 0) {
        report.hardcodedPrefixes.push({
          file: relativePath,
          count: prefixMatches.length,
        });
      }
      
      const brandMatches = content.match(HARDCODED_PATTERNS.brandNames);
      if (brandMatches && brandMatches.length > 0) {
        report.hardcodedBrands.push({
          file: relativePath,
          count: brandMatches.length,
        });
      }
      
      // Check file size
      const lines = content.split('\n').length;
      if (lines > 500) {
        report.largeFiles.push({
          file: relativePath,
          lines: lines,
        });
      }
    }
  }
}

// Run audit
console.log('🔍 Starting baseline audit...\n');
scanDirectory('./src');
scanDirectory('./configs');

// Print report
console.log('📊 AUDIT REPORT\n');
console.log(`Total files scanned: ${report.totalFiles}\n`);

console.log(`❌ Missing Headers: ${report.missingHeaders.length}`);
if (report.missingHeaders.length > 0) {
  report.missingHeaders.forEach(file => console.log(`  - ${file}`));
}
console.log('');

console.log(`⚠️  Hardcoded Colors: ${report.hardcodedColors.length} files`);
report.hardcodedColors.slice(0, 10).forEach(item => {
  console.log(`  - ${item.file} (${item.count} instances)`);
});
if (report.hardcodedColors.length > 10) {
  console.log(`  ... and ${report.hardcodedColors.length - 10} more`);
}
console.log('');

console.log(`⚠️  Hardcoded Prefixes: ${report.hardcodedPrefixes.length} files`);
report.hardcodedPrefixes.slice(0, 10).forEach(item => {
  console.log(`  - ${item.file} (${item.count} instances)`);
});
if (report.hardcodedPrefixes.length > 10) {
  console.log(`  ... and ${report.hardcodedPrefixes.length - 10} more`);
}
console.log('');

console.log(`⚠️  Hardcoded Brand Names: ${report.hardcodedBrands.length} files`);
report.hardcodedBrands.slice(0, 10).forEach(item => {
  console.log(`  - ${item.file} (${item.count} instances)`);
});
if (report.hardcodedBrands.length > 10) {
  console.log(`  ... and ${report.hardcodedBrands.length - 10} more`);
}
console.log('');

console.log(`📏 Large Files (>500 lines): ${report.largeFiles.length}`);
report.largeFiles.forEach(item => {
  console.log(`  - ${item.file} (${item.lines} lines)`);
});

// Write detailed report to file
const detailedReport = `# Baseline Audit Report

**Date:** ${new Date().toISOString()}
**Total Files:** ${report.totalFiles}

## Missing Headers (${report.missingHeaders.length})

${report.missingHeaders.map(f => `- ${f}`).join('\n') || 'None!'}

## Hardcoded Colors (${report.hardcodedColors.length} files)

${report.hardcodedColors.map(item => `- ${item.file} (${item.count} instances): ${item.samples.join(', ')}`).join('\n')}

## Hardcoded Prefixes (${report.hardcodedPrefixes.length} files)

${report.hardcodedPrefixes.map(item => `- ${item.file} (${item.count} instances)`).join('\n')}

## Hardcoded Brand Names (${report.hardcodedBrands.length} files)

${report.hardcodedBrands.map(item => `- ${item.file} (${item.count} instances)`).join('\n')}

## Large Files (${report.largeFiles.length})

${report.largeFiles.map(item => `- ${item.file} (${item.lines} lines)`).join('\n')}
`;

fs.writeFileSync('AUDIT-REPORT.md', detailedReport);
console.log('\n✅ Detailed report saved to AUDIT-REPORT.md');

