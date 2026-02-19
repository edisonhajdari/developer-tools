const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = process.cwd();
const TARGET_DIRS = ['src', 'scripts'];
const IGNORE_DIRS = new Set(['node_modules', '.git', 'frontend', 'uploads', 'k8s']);

function collectJsFiles(dirPath, out) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      collectJsFiles(fullPath, out);
      continue;
    }
    if (entry.isFile() && fullPath.endsWith('.js')) out.push(fullPath);
  }
}

function main() {
  const files = [];
  for (const dir of TARGET_DIRS) {
    const fullDir = path.join(ROOT, dir);
    if (fs.existsSync(fullDir)) collectJsFiles(fullDir, files);
  }

  if (files.length === 0) {
    console.log('No JavaScript files found to lint.');
    return;
  }

  for (const file of files) {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  }

  console.log(`Lint passed (${files.length} files checked).`);
}

try {
  main();
} catch (error) {
  const output = error.stderr ? String(error.stderr) : error.message;
  console.error(output || 'Lint failed.');
  process.exit(1);
}
