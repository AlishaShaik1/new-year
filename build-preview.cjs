const fs = require('node:fs/promises');
const path = require('node:path');
const esbuild = require('esbuild');
const postcss = require('postcss');
const tailwind = require('tailwindcss');

const component = 'happy_new_year_2027_hanabi_wishing_website.tsx';
const IMAGE_MIME_TYPES = {
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

async function loadPrivatePhotoDataUrl() {
  const privateDir = path.join(__dirname, '.private');
  let entries;
  try {
    entries = await fs.readdir(privateDir, { withFileTypes: true });
  } catch {
    return '';
  }

  const imageEntry = entries.find(
    (entry) => entry.isFile() && IMAGE_MIME_TYPES[path.extname(entry.name).toLowerCase()],
  );
  if (!imageEntry) return '';

  const ext = path.extname(imageEntry.name).toLowerCase();
  const bytes = await fs.readFile(path.join(privateDir, imageEntry.name));
  return `data:${IMAGE_MIME_TYPES[ext]};base64,${bytes.toString('base64')}`;
}

async function bundleScript(contents, loader, define = {}) {
  const bundle = await esbuild.build({
    stdin: { contents, resolveDir: __dirname, loader },
    bundle: true,
    loader: { '.jpeg': 'dataurl' },
    define,
    minify: true,
    write: false,
  });
  return bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
}

function renderAppHtml(script, css) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>Hanabi 2027</title>
  <style>${css}</style>
</head>
<body>
  <div id="root"></div>
  <script>${script}</script>
</body>
</html>
`;
}

async function buildPreview() {
  const appEntry = `import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './${component}';
createRoot(document.getElementById('root')).render(React.createElement(App));`;
  const privatePhoto = await loadPrivatePhotoDataUrl();

  const [publicScript, distScript, backgroundScript, styles] = await Promise.all([
    bundleScript(appEntry, 'jsx', { __HANABI_PHOTO__: '""' }),
    privatePhoto
      ? bundleScript(appEntry, 'jsx', { __HANABI_PHOTO__: JSON.stringify(privatePhoto) })
      : Promise.resolve(''),
    bundleScript(`import { mountHanabiBackground } from './hanabi-background';
const canvas = document.querySelector('canvas');
const show = mountHanabiBackground(canvas);
canvas.addEventListener('click', (event) => show?.launchAtScreenPos(event.clientX, event.clientY));
canvas.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  const bounds = canvas.getBoundingClientRect();
  show?.launchAtScreenPos(bounds.left + bounds.width / 2, bounds.top + bounds.height * 0.26);
});`, 'js'),
    postcss([tailwind({ content: [path.join(__dirname, component)] })]).process(
      '@tailwind base; @tailwind components; @tailwind utilities;',
      { from: undefined },
    ),
  ]);

  const html = renderAppHtml(publicScript, styles.css);
  const distHtml = distScript ? renderAppHtml(distScript, styles.css) : html;
  const backgroundHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>Hanabi Fireworks Background</title>
  <style>
    html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; background: #02040d; }
    canvas { display: block; width: 100%; height: 100%; height: 100dvh; cursor: crosshair; }
    canvas:focus-visible { outline: 2px solid #ffd859; outline-offset: -4px; }
  </style>
</head>
<body>
  <canvas tabindex="0" aria-label="New Year fireworks over a riverside city. Tap the sky or press Enter to launch fireworks."></canvas>
  <script>${backgroundScript}</script>
</body>
</html>
`;

  const dist = path.join(__dirname, 'dist');
  await fs.mkdir(dist, { recursive: true });
  await Promise.all([
    fs.writeFile(path.join(__dirname, 'hanabi-preview.html'), html),
    fs.writeFile(path.join(__dirname, 'hanabi-background.html'), backgroundHtml),
    fs.writeFile(path.join(dist, 'index.html'), distHtml),
    fs.writeFile(path.join(dist, 'background.html'), backgroundHtml),
  ]);
}

buildPreview().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
