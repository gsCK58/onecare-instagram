// Renders posts whose "format" column is "reel" to images/<date>.mp4 (1080x1920, 9 s, 30 fps)
// plus a cover image images/<date>-cover.jpg. Needs Playwright and ffmpeg.
// Usage: node reel.mjs            (all reels)    node reel.mjs 2026-12-06   (one date)
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import path from 'node:path';import fs from 'node:fs';import os from 'node:os';import {execFileSync} from 'node:child_process';
import {readCsv} from './lib.mjs';
const dir=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const only=process.argv[2];const FPS=30,SECS=9;
const posts=readCsv(path.join(dir,'calendar.csv')).filter(p=>p.format==='reel'&&(!only||p.date===only));
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1080,height:1920}});
for(const p of posts){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'reel-'));
  await page.goto('file://'+path.join(dir,'template','reel.html'));
  await page.evaluate(()=>document.fonts.ready);
  await page.evaluate(p=>window.fill(p),p);
  for(let f=0;f<FPS*SECS;f++){
    await page.evaluate(ms=>window.seek(ms),f*1000/FPS);
    await page.screenshot({path:path.join(tmp,String(f).padStart(4,'0')+'.jpg'),type:'jpeg',quality:92});
  }
  const out=path.join(dir,'images',p.date+'.mp4');
  execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(FPS),'-i',path.join(tmp,'%04d.jpg'),
    '-i',path.join(dir,'music','onecare-calm.wav'),'-shortest',
    '-c:v','libx264','-pix_fmt','yuv420p','-profile:v','high','-crf','18','-movflags','+faststart',
    '-c:a','aac','-b:a','128k',out]);
  fs.copyFileSync(path.join(tmp,String(FPS*SECS-1).padStart(4,'0')+'.jpg'),path.join(dir,'images',p.date+'-cover.jpg'));
  fs.rmSync(tmp,{recursive:true});console.log('rendered',out);
}
await browser.close();
