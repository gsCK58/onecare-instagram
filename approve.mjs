// Marks posts as approved so the daily job may publish them.
// Usage: node approve.mjs 2026-12-01                 (one date)
//        node approve.mjs 2026-12-01 2026-12-07      (a range)
//        node approve.mjs --undo 2026-12-05          (back to draft)
import path from 'node:path';import {readCsv,writeCsv} from './lib.mjs';
const dir=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
let a=process.argv.slice(2);const undo=a[0]==='--undo';if(undo)a=a.slice(1);
const [from,to=from]=a;if(!from){console.log('Give a date, e.g. node approve.mjs 2026-12-01');process.exit(1)}
const csv=path.join(dir,'calendar.csv');const posts=readCsv(csv);let n=0;
for(const p of posts)if(p.date>=from&&p.date<=to&&p.status!=='posted'){p.status=undo?'draft':'approved';n++}
writeCsv(csv,posts);console.log(`${n} post(s) set to ${undo?'draft':'approved'}.`);
