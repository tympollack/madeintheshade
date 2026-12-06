import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const requiredFiles = ['index.html', 'info.html', 'sba-pres.html'];

for (const file of requiredFiles) {
  const fullPath = path.join(root, file);
  if (!fs.existsSync(fullPath)) {
    console.error(`[build-check] Missing required HTML file: ${file}`);
    process.exit(1);
  }
}

const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const assetMatches = indexHtml.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g);
const missingAssets = [];

for (const match of assetMatches) {
  const relPath = match[1].replace(/^\//, '');
  const assetPath = path.join(root, relPath);
  if (!fs.existsSync(assetPath)) {
    missingAssets.push(relPath);
  }
}

if (missingAssets.length > 0) {
  console.error(`[build-check] Missing local assets referenced in index.html: ${missingAssets.join(', ')}`);
  process.exit(1);
}

console.log('[build-check] Verified static HTML entrypoints and local assets.');
