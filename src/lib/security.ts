import dns from 'dns/promises'; import net from 'net';
const priv=(ip:string)=>{ if(net.isIPv4(ip)){const[a,b]=ip.split('.').map(Number);return a===10||a===127||a===0||(a===172&&b>=16&&b<=31)||(a===192&&b===168)||(a===169&&b===254)||a>=224;} const l=ip.toLowerCase();return l==='::1'||l.startsWith('fe80')||l.startsWith('fc')||l.startsWith('fd'); };
export async function validatePublicHttpsUrl(raw:string):Promise<URL>{
 let u:URL; try{u=new URL(raw)}catch{throw new Error('Invalid URL')}
 if(u.protocol!=='https:')throw new Error('Only HTTPS URLs are allowed');
 if(u.username||u.password)throw new Error('URLs with credentials are not allowed');
 const host=u.hostname.toLowerCase();
 if(host==='localhost'||host.endsWith('.local')||host.endsWith('.internal'))throw new Error('Local/internal hosts are blocked');
 if(net.isIP(host)){ if(priv(host))throw new Error('Private IP blocked'); }
 else { const addrs=await dns.lookup(host,{all:true}); if(!addrs.length||addrs.some(a=>priv(a.address)))throw new Error('Host resolves to a private IP'); }
 return u;
}
export async function safeFetchJson(raw:string,maxBytes=2_000_000,timeoutMs=10_000):Promise<any>{
 let url=raw;
 for(let hop=0;hop<4;hop++){
  await validatePublicHttpsUrl(url);
  const ctrl=new AbortController(); const t=setTimeout(()=>ctrl.abort(),timeoutMs);
  let res:Response;
  try{ res=await fetch(url,{signal:ctrl.signal,redirect:'manual',headers:{'user-agent':'CloudStreamWeb/1.0 (metadata only)'}}); }
  finally{clearTimeout(t)}
  if(res.status>=300&&res.status<400){ const loc=res.headers.get('location'); if(!loc)throw new Error('Redirect without location'); url=new URL(loc,url).toString(); continue; }
  if(!res.ok)throw new Error(`HTTP ${res.status} fetching manifest`);
  const buf=await res.arrayBuffer(); if(buf.byteLength>maxBytes)throw new Error('Response too large');
  return JSON.parse(new TextDecoder().decode(buf));
 }
 throw new Error('Too many redirects');
}
// in-memory rate limiter (per instance; use Redis in production)
const buckets=new Map<string,{n:number,reset:number}>();
export function rateLimit(key:string,limit:number,windowMs=60_000):boolean{
 const now=Date.now(); const b=buckets.get(key);
 if(!b||now>b.reset){buckets.set(key,{n:1,reset:now+windowMs});return true}
 if(b.n>=limit)return false; b.n++; return true;
}
export const clientIp=(req:Request)=>req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'local';
