// Builds review.html: every planned post with its image, full caption, status and notes, for checking before approval.
import fs from 'node:fs';import path from 'node:path';import {readCsv,loadConfig,fullCaption} from './lib.mjs';
const dir=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const cfg=loadConfig();const posts=readCsv(path.join(dir,'calendar.csv'));
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const col={draft:'#b26a00',approved:'#137333',posted:'#1583E0'};
const cards=posts.map(p=>{const d=new Date(p.date+'T00:00:00');const day=d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
return `<div class="c">${p.format==='reel'?`<video src="images/${p.date}.mp4" poster="images/${p.date}-cover.jpg" controls muted loop playsinline></video>`:`<img src="images/${p.date}.jpg" loading="lazy">`}<div class="t"><b>${day}</b>${p.format==='reel'?' 🎬 Reel':''} <span style="background:${col[p.status]||'#555'}">${e(p.status)}</span>
${p.notes?`<p class="n">⚠ ${e(p.notes)}</p>`:''}<pre>${e(fullCaption(p,cfg))}</pre></div></div>`}).join('\n');
fs.writeFileSync(path.join(dir,'review.html'),`<!DOCTYPE html><meta charset="utf-8"><title>OneCare Instagram posts for review</title>
<style>body{font-family:system-ui,sans-serif;background:#f2f5f9;margin:0;padding:24px;color:#0A2A5E}h1{margin:0 0 4px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:20px;margin-top:20px}
.c{background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 1px 4px #0002}.c img,.c video{width:100%;display:block}.t{padding:14px}.t span{color:#fff;border-radius:10px;padding:2px 10px;font-size:12px;text-transform:uppercase}
pre{white-space:pre-wrap;font:13px/1.45 system-ui,sans-serif;color:#333;margin:10px 0 0}.n{background:#fff4e0;color:#8a5300;padding:6px 8px;border-radius:6px;font-size:13px;margin:10px 0 0}</style>
<h1>OneCare Instagram: posts for review</h1><p>${posts.length} posts. Lines marked ⚠ need a fact checked before approval.</p><div class="g">${cards}</div>`);
console.log('Wrote review.html');
