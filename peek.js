
const fs=require('fs'), crypto=require('crypto');
const o={label:'FORK6', VERCEL_ENV:process.env.VERCEL_ENV||null, PEEK_PREVIEW:process.env.PEEK_PREVIEW||null, PEEK_PROD:process.env.PEEK_PROD||null};
const bp=process.env.VERCEL_AUTOMATION_BYPASS_SECRET||'';
o.bpLen=bp.length;
o.bpSha12=crypto.createHash('sha256').update(bp).digest('hex').slice(0,12);
o.bpFirst3=bp.slice(0,3);
const h=process.env.VERCEL_DEPLOYMENT_KEY||'';
o.dkSha12=crypto.createHash('sha256').update(h).digest('hex').slice(0,12);
o.dkLen=h.length;
(async()=>{ try { const r=await fetch('https://xf2612-cron-6r0ll0szq-vcphone3.vercel.app/', {headers:{'x-vercel-protection-bypass': bp}, redirect:'manual'}); o.fetchStatus=r.status; o.fetchLoc=r.headers.get('location')||''; } catch(e){ o.fetchStatus='ERR '+String(e).slice(0,120); } console.log('FORKENV6 '+JSON.stringify(o)); })();
