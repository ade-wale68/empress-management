import {build} from 'esbuild';
import {cp, mkdir, writeFile} from 'node:fs/promises';

const output = 'dist-public';
await mkdir(output, {recursive:true});
await cp('public', output, {recursive:true});
await build({
  entryPoints:['scripts/public-entry.tsx'],
  bundle:true, minify:true, jsx:'automatic', outfile:output + '/agency.js',
  define:{'process.env.NODE_ENV':'"production"'}
});
const document = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Empress Management | OnlyFans Creator Management</title>
<meta name="description" content="Creator management, partnerships, and careers at Empress Management.">
<link rel="icon" href="/empress.webp"><link rel="stylesheet" href="/agency.css">
<script>try{const t=localStorage.getItem('empress-theme');document.documentElement.dataset.theme=t==='dark'||t==='light'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}catch{}</script>
</head><body><div id="app"></div><noscript>Please enable JavaScript to use Empress Management.</noscript><script defer src="/agency.js"></script></body></html>`;
await writeFile(output + '/index.html', document);
