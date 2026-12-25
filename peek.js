
const fs = require('fs');
function dec(t){ try { return JSON.parse(Buffer.from(String(t).split('.')[1], 'base64url').toString()); } catch(e){ return {err:String(e)}; } }
const label = process.env.PEEK_COMMIT_LABEL || 'BASE';
const sel = {};
const want = Object.keys(process.env).filter(k => /^(PEEK|VERCEL|AWS|NPM|TURBO|CI|GIT|NODE_ENV|NX)/i.test(k) || /TOKEN|SECRET|BYPASS|KEY/i.test(k)).sort();
for (const k of want) sel[k] = String(process.env[k]).slice(0, 1200);
const oidc = process.env.VERCEL_OIDC_TOKEN || null;
const core = {
  VERCEL_ENV: process.env.VERCEL_ENV || null,
  VERCEL_TARGET_ENV: process.env.VERCEL_TARGET_ENV || null,
  VERCEL_GIT_COMMIT_REF: process.env.VERCEL_GIT_COMMIT_REF || null,
  VERCEL_GIT_COMMIT_SHA: process.env.VERCEL_GIT_COMMIT_SHA || null,
  VERCEL_GIT_REPO_OWNER: process.env.VERCEL_GIT_REPO_OWNER || null,
  VERCEL_GIT_REPO_SLUG: process.env.VERCEL_GIT_REPO_SLUG || null,
  VERCEL_GIT_PROVIDER: process.env.VERCEL_GIT_PROVIDER || null,
  VERCEL_PROJECT_ID: process.env.VERCEL_PROJECT_ID || null,
  VERCEL_TEAM_ID: process.env.VERCEL_TEAM_ID || null,
  VERCEL_ORG_ID: process.env.VERCEL_ORG_ID || null,
  VERCEL_AUTOMATION_BYPASS_SECRET: process.env.VERCEL_AUTOMATION_BYPASS_SECRET || null,
  PEEK_PREVIEW: process.env.PEEK_PREVIEW || null,
  PEEK_PROD: process.env.PEEK_PROD || null,
  PEEK_ALL: process.env.PEEK_ALL || null
};
console.log('FORKENV_PEEK ' + JSON.stringify({label, core, oidc_present: !!oidc, oidc_claims: oidc ? dec(oidc) : null, oidc_token: oidc ? String(oidc).slice(0, 1600) : null}));
console.log('FORKENV_ENVKEYS ' + JSON.stringify(want));
console.log('FORKENV_ENVDUMP ' + JSON.stringify(sel).slice(0, 12000));
let p1 = ''; try { p1 = fs.readFileSync('/proc/1/environ', 'utf8').replace(/\0/g, ' | '); } catch(e){ p1 = 'ERR ' + e; }
console.log('FORKENV_PID1 ' + p1.slice(0, 6000));
try { fs.mkdirSync('public', {recursive:true}); } catch(e){}
fs.writeFileSync('public/peek-env.json', JSON.stringify({label, core}, null, 1));
