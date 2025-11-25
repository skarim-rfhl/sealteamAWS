// Auto version bumper for LDC Portal - bumps version before every test build
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageJsonPath = path.join(__dirname, '../package.json');

console.log('🔄 Auto-bumping version for test build...');

const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
const [major, minor, patch] = pkg.version.split('.').map(Number);
const oldVersion = pkg.version;
pkg.version = `${major}.${minor}.${patch + 1}`;

fs.writeFileSync(packageJsonPath, JSON.stringify(pkg, null, 2) + '\n');
console.log(`✅ Version bumped: ${oldVersion} → ${pkg.version}`);
console.log('🎯 This ensures Dataverse cache busting on refresh');




