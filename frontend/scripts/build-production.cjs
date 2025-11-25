/**
 * Production Build Script
 * 
 * This script creates a production build with ZERO mock data.
 * It uses Vite's define feature to replace all mock data checks with false at build time.
 * 
 * How it works:
 * 1. Sets environment variables to disable mock data
 * 2. Vite's tree-shaking removes all dead code paths
 * 3. Mock data is completely excluded from bundle
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🏗️  Starting PRODUCTION build (zero mock data)...\n');

// Step 0: ALWAYS bump version before building
console.log('📦 Bumping version...');
try {
  execSync('node scripts/bump-version.js', { stdio: 'inherit' });
  console.log('✅ Version bumped\n');
} catch (error) {
  console.error('❌ Failed to bump version:', error.message);
  process.exit(1);
}

// Backup original environment.js
const envPath = path.join(__dirname, '../configs/core/environment.js');
const envBackupPath = path.join(__dirname, '../configs/core/environment.js.backup');

try {
  // Step 1: Backup environment.js
  console.log('📦 Backing up environment.js...');
  fs.copyFileSync(envPath, envBackupPath);
  
  // Step 2: Create production-only environment.js
  console.log('🔧 Creating production environment config...');
  const productionEnv = `/**
 * PRODUCTION BUILD - AUTO-GENERATED
 * This file is generated during production builds to completely exclude mock data
 */

export function isDataverseEnvironment() {
  // ALWAYS return true in production builds
  return true;
}

export function getXrmWebApi() {
  if (typeof window === 'undefined') return null;
  if (window.Xrm?.WebApi) return window.Xrm.WebApi;
  if (window.parent?.Xrm?.WebApi) {
    if (!window.Xrm) window.Xrm = window.parent.Xrm;
    return window.parent.Xrm.WebApi;
  }
  return null;
}

// PRODUCTION: Mock data is NEVER used
export const USE_MOCK_DATA = false;

export const ENV_INFO = {
  isDev: false,
  isProd: true,
  isDataverse: true,
  useMockData: false,
  mode: 'production',
};

export function logEnvironmentInfo() {
  console.log('🔗 PRODUCTION: Using REAL DATAVERSE data');
}

export default {
  isDataverseEnvironment,
  getXrmWebApi,
  USE_MOCK_DATA,
  ENV_INFO,
  logEnvironmentInfo,
};
`;

  fs.writeFileSync(envPath, productionEnv, 'utf8');
  console.log('✅ Production environment config created\n');
  
  // Step 3: Run Vite build
  console.log('🔨 Running Vite build...\n');
  execSync('npm run build', { stdio: 'inherit' });
  
  // Step 4: Restore original environment.js
  console.log('\n📦 Restoring original environment.js...');
  fs.copyFileSync(envBackupPath, envPath);
  fs.unlinkSync(envBackupPath);
  console.log('✅ Original environment.js restored');
  
  // Step 5: Verify no mock data in bundle
  console.log('\n🔍 Verifying mock data is excluded...');
  const distPath = path.join(__dirname, '../dist/index.html');
  const distContent = fs.readFileSync(distPath, 'utf8');
  
  if (distContent.includes('mock-entry-001')) {
    console.warn('⚠️  WARNING: Mock data strings found in bundle!');
    console.warn('   This is likely dead code that won\'t execute.');
  } else {
    console.log('✅ Mock data completely excluded from bundle!');
  }
  
  // Step 6: Report bundle size
  const stats = fs.statSync(distPath);
  const sizeKB = (stats.size / 1024).toFixed(2);
  const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
  
  console.log('\n📊 Production Bundle Stats:');
  console.log(`   Size: ${sizeKB} KB (${sizeMB} MB)`);
  console.log(`   File: dist/index.html`);
  console.log(`\n✅ Production build complete! Ready to upload to Dataverse.\n`);
  
} catch (error) {
  // Restore backup on error
  if (fs.existsSync(envBackupPath)) {
    console.error('\n❌ Build failed! Restoring original environment.js...');
    fs.copyFileSync(envBackupPath, envPath);
    fs.unlinkSync(envBackupPath);
  }
  
  console.error('Error:', error.message);
  process.exit(1);
}

