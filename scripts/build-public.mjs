import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {build} from 'esbuild';
import {cp, mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';

const output = 'dist-public';
await mkdir(output, {recursive:true});
await cp('public', output, {recursive:true});
await build({
  entryPoints:['scripts/public-entry.tsx'],
  bundle:true, minify:true, jsx:'automatic', outfile:output + '/agency.js',
  define:{'process.env.NODE_ENV':'"production"'}
});
const origin = 'https://empressmanagement.com';
const pages = [
  ['home', 'Empress Management | OnlyFans Creator Management', 'Meet Empress Management and explore content planning, audience growth, and fan engagement support for OnlyFans creators.'],
  ['about', 'About the Agency | Empress Management', 'Learn how Empress Management started, how the team works with creators, and what to expect from a partnership.'],
  ['services', 'OnlyFans Creator Management Services | Empress Management', 'Explore content strategy, promotion, and fan engagement services and book a consultation about your creator business.'],
  ['sourcing', 'Apply for Creator Management | Empress Management', 'See how creator partnerships work, apply for management, or introduce a creator to the Empress team.'],
  ['careers', 'Agency Careers | Empress Management', 'Explore agency roles, review responsibilities, and apply to join the Empress Management team.'],
  ['voices', 'Creator Testimonials | Empress Management', 'Visit the creator feedback page and share your experience of working with Empress Management.'],
  ['book', 'Book a Creator Consultation | Empress Management', 'Request a call with Empress Management to discuss your creator goals and the support you need.'],
];
const canonical = section => origin + (section === 'home' ? '/' : '/' + section);
const temp = await mkdtemp('.prerender-');
try {
  const outfile = resolve(temp, 'render.cjs');
  await build({entryPoints:['scripts/prerender.tsx'], bundle:true, platform:'node', packages:'external', jsx:'automatic', outfile});
  const {render} = createRequire(import.meta.url)(outfile);
  for (const [section, title, description] of pages) {
    const document = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical(section)}">
<link rel="icon" href="/empress.webp"><link rel="stylesheet" href="/agency.css">
<script>try{const t=localStorage.getItem('empress-theme');document.documentElement.dataset.theme=t==='dark'||t==='light'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}catch{}</script>
</head><body><div id="app">${render(section)}</div><script defer src="/agency.js"></script></body></html>`;
    const filename = section === 'home' ? 'index' : section;
    await writeFile(output + '/' + filename + '.html', document);
  }
} finally {
  await rm(temp, {recursive:true, force:true});
}


const urls = pages.map(([section]) => '  <url><loc>' + canonical(section) + '</loc></url>').join('\n');
await writeFile(output + '/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '\n</urlset>\n');
await writeFile(output + '/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n');
