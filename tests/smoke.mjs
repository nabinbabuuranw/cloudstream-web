// Smoke test against a running server: BASE=http://localhost:3000 node tests/smoke.mjs
const BASE=process.env.BASE||'http://localhost:3100';
let pass=0,fail=0; const ok=(n,c)=>{c?pass++:fail++;console.log((c?'PASS':'FAIL'),n)};
for(const p of ['/','/search','/movies','/series','/anime','/watchlist','/history','/extensions','/repositories','/settings','/admin','/login','/register']){
 const r=await fetch(BASE+p); ok('GET '+p+' '+r.status,r.status===200);
 const t=await r.text(); if(p==='/')ok('home has brand',t.includes('CloudStream'));
 if(p==='/repositories')ok('repos page metadata-only note',t.includes('metadata only'));
 if(p==='/admin')ok('admin protected for guest',t.includes('Admin access only'));
}
let r=await fetch(BASE+'/api/repositories'); ok('api repositories',r.status===200);
const repos=(await r.json()).repos; ok('official repo present',repos.some(x=>x.url.includes('recloudstream/extensions')));
r=await fetch(BASE+'/api/search?q=example'); ok('api search',r.status===200);
r=await fetch(BASE+'/api/watchlist',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({mediaId:'x'})});
ok('watchlist requires login 401',r.status===401);
r=await fetch(BASE+'/api/repositories',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url:'https://example.com/repo.json'})});
ok('repo add admin-only 403',r.status===403);
// auth flow
const email='smoke'+Date.now()+'@test.local';
r=await fetch(BASE+'/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'Smoke',email,password:'password123'})});
ok('register',r.status===200); const cookie=r.headers.get('set-cookie')||'';
ok('session cookie httponly',/httponly/i.test(cookie));
r=await fetch(BASE+'/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password:'wrong'})});
ok('bad login 401',r.status===401);
// details/watch for first catalog item via search
r=await fetch(BASE+'/api/search?q=Example'); const j=await r.json();
if(j.local?.length){ const id=j.local[0].id;
 for(const p of ['/details/'+id,'/watch/'+id]){ const rr=await fetch(BASE+p); ok('GET '+p,rr.status===200); }
 r=await fetch(BASE+'/api/watchlist',{method:'POST',headers:{'content-type':'application/json',cookie},body:JSON.stringify({mediaId:id})});
 ok('watchlist add authed',r.status===200);
}
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0);
