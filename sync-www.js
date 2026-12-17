const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const wwwDir = path.join(rootDir, 'www');
const vendorRootDir = path.join(rootDir, 'vendor');
const vendorWwwDir = path.join(wwwDir, 'vendor');

fs.mkdirSync(wwwDir, { recursive: true });
fs.mkdirSync(vendorRootDir, { recursive: true });
fs.mkdirSync(vendorWwwDir, { recursive: true });

// Copy html-to-image browser bundle
const htmlToImageSrc = path.join(rootDir, 'node_modules', 'html-to-image', 'dist', 'html-to-image.js');
if (fs.existsSync(htmlToImageSrc)) {
  fs.copyFileSync(htmlToImageSrc, path.join(vendorRootDir, 'html-to-image.js'));
  fs.copyFileSync(htmlToImageSrc, path.join(vendorWwwDir, 'html-to-image.js'));
}

// Copy web app assets into www/ for Capacitor iOS
const files = ['index.html', 'styles.css', 'app.js', 'default-data.js'];
for (const file of files) {
  const src = path.join(rootDir, file);
  const dst = path.join(wwwDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dst);
  }
}

console.log('Synced web assets to www/ and vendor/ successfully.');
