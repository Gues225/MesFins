const http = require('http');
const path = require('path');
const fs = require('fs');

const distDir = path.resolve(__dirname, '../dist');

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  // GitHub Pages sert depuis /MesFins/ : on retire le préfixe pour retrouver dist/.
  const withoutBase = rel.replace(/^[^/]+\//, '');
  const candidates = withoutBase !== rel ? [rel, withoutBase] : [rel];
  const mimeFor = ext => ({
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.webmanifest': 'application/manifest+json',
  }[ext] || 'application/octet-stream');

  const tryNext = (index) => {
    if (index >= candidates.length) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const filePath = path.join(distDir, candidates[index]);
    fs.readFile(filePath, (err, data) => {
      if (err) {
        tryNext(index + 1);
        return;
      }
      res.writeHead(200, { 'Content-Type': mimeFor(path.extname(filePath)) });
      res.end(data);
    });
  };
  tryNext(0);
});

async function fetchText(url) {
  return new Promise((resolve, reject) => {
    http.get(url, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data }));
    }).on('error', reject);
  });
}

(async () => {
  await new Promise(r => server.listen(5300, r));
  console.log('Serving dist on http://localhost:5300\n');

  const index = await fetchText('http://localhost:5300/');
  // base is '/' for Vercel, '/MesFins/' for GitHub Pages
  const jsPath = index.data.match(/src="([^"]*assets\/index-[^"]+\.js)"/)?.[1];
  const js = jsPath ? await fetchText(`http://localhost:5300${jsPath}`) : { data: '' };
  const hasManifest = index.data.includes('rel="manifest"');
  const hasSW = js.data.includes('serviceWorker') && js.data.includes('/sw.js');

  const manifest = await fetchText('http://localhost:5300/manifest.webmanifest');
  let manifestJson;
  try { manifestJson = JSON.parse(manifest.data); } catch { manifestJson = null; }

  console.log('index.html status:', index.status);
  console.log('  manifest link:', hasManifest);
  console.log('  SW registration:', hasSW);
  console.log('\nmanifest.webmanifest status:', manifest.status);
  console.log('  parsed:', !!manifestJson);
  if (manifestJson) {
    console.log('  name:', manifestJson.name);
    console.log('  short_name:', manifestJson.short_name);
    console.log('  theme_color:', manifestJson.theme_color);
    console.log('  background_color:', manifestJson.background_color);
    console.log('  display:', manifestJson.display);
    console.log('  scope:', manifestJson.scope);
    console.log('  start_url:', manifestJson.start_url);
    console.log('  icons:', manifestJson.icons.map(i => `${i.sizes} ${i.purpose || 'any'}`).join(', '));
  }

  const iconStatus = {};
  for (const icon of manifestJson?.icons || []) {
    const res = await fetchText(`http://localhost:5300/${icon.src}`);
    iconStatus[icon.src] = res.status;
    console.log(`  icon ${icon.src}:`, res.status === 200 ? 'OK' : 'MISSING');
  }

  const sw = await fetchText('http://localhost:5300/sw.js');
  console.log('\nsw.js:', sw.status === 200 ? 'OK' : 'MISSING');

  const iconsOk = (manifestJson?.icons || []).length > 0
    ? (manifestJson.icons || []).every(icon => iconStatus[icon.src] === 200)
    : false;

  const failures = [];
  if (index.status !== 200) failures.push(`index.html (HTTP ${index.status})`);
  if (!jsPath) failures.push('bundle JS introuvable dans index.html');
  if (js.status !== 200) failures.push(`bundle JS (HTTP ${js.status})`);
  if (!hasManifest) failures.push('lien manifest absent');
  if (manifest.status !== 200) failures.push(`manifest.webmanifest (HTTP ${manifest.status})`);
  if (!manifestJson) failures.push('manifest illisible');
  if (!iconsOk) failures.push('une ou plusieurs icônes PWA manquent');
  if (sw.status !== 200) failures.push(`sw.js (HTTP ${sw.status})`);

  server.close();
  if (failures.length) {
    console.error('\n✗ Vérification PWA échouée :');
    for (const f of failures) console.error('  - ' + f);
    process.exitCode = 1;
  } else {
    console.log('\n✓ Vérification PWA réussie');
  }
})();
