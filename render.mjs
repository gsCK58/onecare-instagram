// Renders every post in calendar.csv to images/<date>.jpg (JPEG: Instagram only accepts JPEG) (1080x1350, Instagram 4:5).
// Usage: node render.mjs            (all posts)
//        node render.mjs 2026-12-05 (one date)
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import path from 'node:path';import fs from 'node:fs';
import {readCsv} from './lib.mjs';
const dir=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const only=process.argv[2];
const posts=readCsv(path.join(dir,'calendar.csv')).filter(p=>!only||p.date===only);
fs.mkdirSync(path.join(dir,'images'),{recursive:true});
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});
for(const p of posts){
  await page.goto('file://'+path.join(dir,'template','post.html'));
  await page.evaluate(p=>window.fill(p),p);
  await page.evaluate(()=>document.fonts.ready);
  // shrink headline if it wraps past 3 lines
  await page.evaluate(()=>{const h=document.getElementById('hl');let s=parseFloat(getComputedStyle(h).fontSize);while(h.offsetHeight>s*1.06*3.05&&s>50){s-=4;h.style.fontSize=s+'px'}});
  const out=path.join(dir,'images',p.date+'.jpg');
  await page.screenshot({path:out,type:'jpeg',quality:92});
  console.log('rendered',out);
}
await browser.close();
