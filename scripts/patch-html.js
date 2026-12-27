const fs = require('fs');
const path = require('path');

const htmlPath = path.join(process.cwd(), 'dist', 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

// Ensure viewport-fit=cover for edge-to-edge iOS standalone PWA
if (!html.includes('viewport-fit=cover')) {
  html = html.replace('shrink-to-fit=no', 'shrink-to-fit=no, viewport-fit=cover');
}

// Replace/inject full-bleed iOS PWA CSS so #root never leaves a white status bar strip
const fullBleedStyle = `<style id="oria-pwa-fix">
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    background-color: #F6F4EE;
    overflow: hidden;
    overscroll-behavior: none;
  }
  #root {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;
    width: 100%;
    height: 100%;
    background-color: #F6F4EE;
  }
</style>`;

const pwaMeta = [
  '<link rel="manifest" href="/manifest.json"/>',
  '<link rel="apple-touch-icon" href="/icon.png"/>',
  '<meta name="apple-mobile-web-app-capable" content="yes"/>',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"/>',
  '<meta name="apple-mobile-web-app-title" content="Oria"/>',
  fullBleedStyle,
].join('');

html = html.replace('</head>', `${pwaMeta}</head>`);
fs.writeFileSync(htmlPath, html, 'utf8');
console.log('Patched dist/index.html for iOS standalone PWA.');
