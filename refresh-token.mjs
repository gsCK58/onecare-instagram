// Instagram long-lived tokens last 60 days. This swaps the current token for a fresh 60-day one.
// Usage: IG_ACCESS_TOKEN=... node refresh-token.mjs   -> prints the new token
import {loadConfig} from './lib.mjs';
const cfg=loadConfig();const t=process.env.IG_ACCESS_TOKEN;
if(!t){console.error('Set IG_ACCESS_TOKEN first.');process.exit(1)}
const r=await fetch(`${cfg.graphHost}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(t)}`);
const j=await r.json();if(!r.ok||j.error){console.error(JSON.stringify(j));process.exit(1)}
console.error(`New token valid for ${Math.round(j.expires_in/86400)} days.`);process.stdout.write(j.access_token);
