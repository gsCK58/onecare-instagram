// Publishes today's post (India time) to Instagram, only if its status in calendar.csv is "approved".
// Usage: node post.mjs                 -> dry run: shows what would be posted, sends nothing
//        node post.mjs --live          -> really publishes
//        node post.mjs --live --date 2026-12-05   -> publish a specific date's post
// Needs environment variables IG_USER_ID and IG_ACCESS_TOKEN (see SETUP.md).
import path from 'node:path';
import {readCsv,writeCsv,loadConfig,fullCaption} from './lib.mjs';
const dir=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const cfg=loadConfig();
const args=process.argv.slice(2);const live=args.includes('--live');
const di=args.indexOf('--date');
const today=di>=0?args[di+1]:new Intl.DateTimeFormat('en-CA',{timeZone:cfg.timezone}).format(new Date());
const csv=path.join(dir,'calendar.csv');const posts=readCsv(csv);
const post=posts.find(p=>p.date===today);
if(!post){console.log(`No post planned for ${today}. Nothing to do.`);process.exit(0)}
if(post.status==='posted'){console.log(`${today} is already posted.`);process.exit(0)}
if(post.status!=='approved'){console.log(`::warning::${today} is "${post.status}", not "approved". Skipping, nothing was posted.`);process.exit(0)}
const isReel=post.format==='reel';
const imageUrl=cfg.imageBaseUrl+today+(isReel?'.mp4':'.jpg');const caption=fullCaption(post,cfg);
console.log(`Post for ${today} (${isReel?'Reel':'image'})\nMedia: ${imageUrl}\n--- caption ---\n${caption}\n---------------`);
if(!live){console.log('Dry run: nothing sent. Add --live to publish.');process.exit(0)}
const {IG_USER_ID:uid,IG_ACCESS_TOKEN:token}=process.env;
if(!uid||!token){console.error('Missing IG_USER_ID or IG_ACCESS_TOKEN.');process.exit(1)}
// Tokens from "Instagram login" start with IG and use graph.instagram.com.
// Tokens from Meta's business (Facebook Login for Business / system user) setup start with EAA and use graph.facebook.com.
const host=token.startsWith('EAA')?'https://graph.facebook.com':cfg.graphHost;
const base=`${host}/${cfg.graphVersion}`;
async function call(method,url,params){
  const body=new URLSearchParams({...params,access_token:token});
  const r=method==='GET'?await fetch(url+'?'+body):await fetch(url,{method,body});
  const j=await r.json();if(!r.ok||j.error)throw new Error(JSON.stringify(j.error||j));return j;
}
// 1) Check the image/video is reachable before asking Instagram to fetch it
const head=await fetch(imageUrl,{method:'HEAD'});
if(!head.ok){console.error(`Image not reachable (${head.status}): ${imageUrl}`);process.exit(1)}
// 2) Create the media container
const media_params=isReel
  ?{media_type:'REELS',video_url:imageUrl,cover_url:cfg.imageBaseUrl+today+'-cover.jpg',share_to_feed:'true',caption}
  :{image_url:imageUrl,caption};
const {id:creation}=await call('POST',`${base}/${uid}/media`,media_params);
// 3) Wait until Instagram has processed it
for(let i=0;i<(isReel?60:20);i++){  // videos take longer to process
  const {status_code}=await call('GET',`${base}/${creation}`,{fields:'status_code'});
  if(status_code==='FINISHED')break;
  if(status_code==='ERROR'||status_code==='EXPIRED')throw new Error('Container '+status_code);
  await new Promise(r=>setTimeout(r,isReel?5000:3000));
}
// 4) Publish
const {id:media}=await call('POST',`${base}/${uid}/media_publish`,{creation_id:creation});
post.status='posted';post.notes=(post.notes?post.notes+' | ':'')+'Instagram media '+media;
writeCsv(csv,posts);
console.log(`Published ${today} as Instagram media ${media}`);
