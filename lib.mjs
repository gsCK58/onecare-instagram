// Shared helpers: tiny CSV reader/writer (handles quotes, commas and line breaks in fields).
import fs from 'node:fs';
export function readCsv(file){
  const s=fs.readFileSync(file,'utf8').replace(/^﻿/,'');
  const rows=[];let row=[],f='',q=false;
  for(let i=0;i<s.length;i++){const c=s[i];
    if(q){if(c=='"'){if(s[i+1]=='"'){f+='"';i++}else q=false}else f+=c}
    else if(c=='"')q=true; else if(c==','){row.push(f);f=''}
    else if(c=='\n'||c=='\r'){if(c=='\r'&&s[i+1]=='\n')i++;row.push(f);f='';if(row.some(x=>x!==''))rows.push(row);row=[]}
    else f+=c}
  if(f!==''||row.length){row.push(f);rows.push(row)}
  const [h,...data]=rows;return data.map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]??''])));
}
export function writeCsv(file,items){
  const h=Object.keys(items[0]);const esc=v=>/[",\n\r]/.test(v)?'"'+String(v).replace(/"/g,'""')+'"':String(v);
  fs.writeFileSync(file,'﻿'+[h.join(','),...items.map(r=>h.map(k=>esc(r[k]??'')).join(','))].join('\r\n')+'\r\n');
}
export function loadConfig(){return JSON.parse(fs.readFileSync(new URL('./config.json',import.meta.url),'utf8'))}
export function fullCaption(post,cfg){return [post.caption.trim(),'',...cfg.captionFooter,'',cfg.hashtags.join(' ')].join('\n')}
