const fs = require('fs');
const path = require('path');

const replacements = [
  // Alerts
  { regex: /bg-red-500\/20 border border-red-500 text-red-100 p-4 rounded-lg mb-6 flex items-center justify-between/g, repl: 'alert alert-error' },
  { regex: /bg-red-500\/20 text-red-100 p-3 rounded-md mb-6 border border-red-500\/30/g, repl: 'alert alert-error' },
  
  // Text colors
  { regex: /text-red-500/g, repl: 'text-danger' },
  { regex: /text-red-400/g, repl: 'text-danger' },
  { regex: /text-red-300/g, repl: 'text-danger' },
  { regex: /text-emerald-500/g, repl: 'text-success' },
  { regex: /text-amber-500/g, repl: 'text-warning' },
  
  // Icon Buttons
  { regex: /text-red-400 hover:text-red-300 transition-colors p-2/g, repl: 'btn-icon danger' },
  { regex: /text-red-400 hover:bg-red-500\/10/g, repl: 'danger hover:bg-surface-hover' },
  
  // Arbitrary var classes
  { regex: /bg-\[var\(--surface-hover\)\]/g, repl: 'bg-surface-hover' },
  { regex: /border-\[var\(--border\)\]/g, repl: 'border-b' }, // Most are border-b anyway in this codebase
  { regex: /text-\[var\(--brand\)\]/g, repl: 'text-info' },
  { regex: /text-\[var\(--accent\)\]/g, repl: 'text-info' },
  { regex: /text-\[var\(--text-muted\)\]/g, repl: 'text-muted' },
  
  // Cleanups
  { regex: /transition-colors/g, repl: '' }, // Handled by standard css transitions
  { regex: /disabled:opacity-50/g, repl: '' }, // Handled by standard component disabled state
];

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.tsx')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('./src');
let modifiedCount = 0;

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;
  
  replacements.forEach(({ regex, repl }) => {
    content = content.replace(regex, repl);
  });
  
  // Fix double spaces
  content = content.replace(/className="([^"]+)"/g, (match, p1) => {
    return `className="${p1.replace(/\s+/g, ' ').trim()}"`;
  });
  
  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf8');
    modifiedCount++;
    console.log(`Updated ${file}`);
  }
});

console.log(`\nComplete! Modified ${modifiedCount} files.`);
