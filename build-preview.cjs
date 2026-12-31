const fs = require('node:fs/promises');
const path = require('node:path');
const esbuild = require('esbuild');
const postcss = require('postcss');
const tailwind = require('tailwindcss');

const component = 'happy_new_year_2027_hanabi_wishing_website.tsx';

async function buildPreview() {
  const [bundle, styles] = await Promise.all([
    esbuild.build({
      stdin: {
        contents: `import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './${component}';
createRoot(document.getElementById('root')).render(React.createElement(App));`,
        resolveDir: __dirname,
        loader: 'jsx',
      },
      bundle: true,
      loader: { '.jpeg': 'dataurl' },
      minify: true,
      write: false,
    }),
    postcss([tailwind({ content: [path.join(__dirname, component)] })]).process(
      '@tailwind base; @tailwind components; @tailwind utilities;',
      { from: undefined },
    ),
  ]);

  const script = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>Hanabi 2027</title>
  <style>${styles.css}</style>
</head>
<body>
  <div id="root"></div>
  <script>${script}</script>
</body>
</html>
`;

  await Promise.all([
    fs.writeFile(path.join(__dirname, 'hanabi-preview.html'), html),
    fs
      .mkdir(path.join(__dirname, 'dist'), { recursive: true })
      .then(() => fs.writeFile(path.join(__dirname, 'dist', 'index.html'), html)),
  ]);
}

buildPreview().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
