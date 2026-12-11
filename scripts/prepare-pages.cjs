const fs = require('fs');
const path = require('path');
// CSS public URLs need the repository prefix too; Next handles Link and chunks.
const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
function walk(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, item.name);
    if (item.isDirectory()) walk(file);
    else if (file.endsWith('.css')) {
      const css = fs.readFileSync(file, 'utf8');
      fs.writeFileSync(file, css.replace(/url\((['"]?)\/images\//g, `url($1${base}/images/`));
    }
  }
}
walk('out');
fs.writeFileSync('out/.nojekyll', '');
