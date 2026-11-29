import {build} from 'esbuild';
import {mkdir, readFile, writeFile} from 'node:fs/promises';

const {outputFiles} = await build({
  stdin: {
    contents: "import {createRoot} from 'react-dom/client'; import Site from './app/site'; import React from 'react'; createRoot(document.getElementById('app')).render(React.createElement(Site,{section:'admin'}));",
    resolveDir:process.cwd()
  },
  bundle:true, write:false, minify:true, jsx:'automatic',
  define:{'process.env.NODE_ENV':'"production"'}
});
const css = await readFile('app/globals.css','utf8');
const js = outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Agency admin | Empress Management</title><link rel="icon" href="/empress.webp"><style>${css}</style></head><body><div id="app"></div><script>try{document.documentElement.dataset.theme=localStorage.getItem('empress-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch{}</script><script>${js}</script></body></html>`;
const handler = `const page=${JSON.stringify(page)};
export default {fetch(request) {
  if(new URL(request.url).pathname !== '/dashboard.html') return Response.redirect('https://empress-management-studio.bigcarp16.chatgpt.site/admin',302);
  return new Response(request.method==='HEAD'?null:page,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-empress-dashboard':'neon'}});
}};`;
await mkdir('dist/neon-dashboard',{recursive:true});
await writeFile('dist/neon-dashboard/index.mjs',handler);
