const fs = require('fs');
const path = require('path');

const DIST = path.join(__dirname, 'dist');

// Clean and create dist directory
if (fs.existsSync(DIST)) {
  fs.rmSync(DIST, { recursive: true });
}
fs.mkdirSync(DIST, { recursive: true });

// Copy all files from decl-main131 (main website) to dist root
const mainSiteDir = path.join(__dirname, 'decl-main131');
const skipFiles = new Set(['test-results.md']);
for (const file of fs.readdirSync(mainSiteDir)) {
  if (skipFiles.has(file)) continue;
  fs.copyFileSync(path.join(mainSiteDir, file), path.join(DIST, file));
}

// Copy dashboard pages into their URL paths
const pages = [
  { src: 'dashboard/pages/login.html', dest: 'auth/login/index.html' },
  { src: 'dashboard/pages/admin.html', dest: 'admin/index.html' },
  { src: 'dashboard/pages/owner.html', dest: 'admin/owner/index.html' },
  { src: 'dashboard/pages/lookup.html', dest: 'admin/lookup/index.html' },
  { src: 'dashboard/pages/player-lookup.html', dest: 'player/lookup/index.html' },
];

for (const { src, dest } of pages) {
  const destPath = path.join(DIST, dest);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.copyFileSync(path.join(__dirname, src), destPath);
}

console.log('Build complete. Files in dist:');
// Print directory tree
function listDir(dir, prefix = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    console.log(`${prefix}${entry.name}${entry.isDirectory() ? '/' : ''}`);
    if (entry.isDirectory()) {
      listDir(path.join(dir, entry.name), prefix + '  ');
    }
  }
}
listDir(DIST);
