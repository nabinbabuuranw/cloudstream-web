import {requireAdmin} from '@/lib/auth'; import {db} from '@/lib/db';
export async function POST(req:Request){ try{await requireAdmin()}catch{return Response.json({error:'Admin only'},{status:403})}
 const {source}=await req.json().catch(()=>({}));
 try{
  if(source==='tmdb'){ const {tmdbConfigured,importTmdbCatalog}=await import('@/lib/tmdb');
   if(!tmdbConfigured())return Response.json({error:'TMDB_API_KEY not configured in .env'},{status:400});
   const n=await importTmdbCatalog(); return Response.json({ok:true,message:`Imported/updated ${n} TMDB titles`}); }
  // Internet Archive public-domain import (official API)
  const r=await fetch('https://archive.org/advancedsearch.php?q=collection:feature_films+AND+mediatype:movies&fl[]=identifier,title,year,description&rows=30&sort[]=downloads+desc&output=json');
  if(!r.ok)throw new Error('archive.org HTTP '+r.status);
  const j=await r.json(); let n=0;
  for(const d of j.response?.docs||[]){ const ext='ia:'+d.identifier;
   const meta=await (await fetch(`https://archive.org/metadata/${d.identifier}`)).json().catch(()=>null);
   const file=(meta?.files||[]).find((f:any)=>/\.mp4$/i.test(f.name)&&Number(f.size||0)<2e9);
   const item=await db.mediaItem.upsert({where:{externalId:ext},create:{externalId:ext,source:'internet-archive',title:d.title||d.identifier,type:'movie',posterUrl:`https://archive.org/services/img/${d.identifier}`,description:typeof d.description==='string'?d.description.slice(0,1000):'',year:d.year?Number(d.year):null,provider:'Internet Archive'},update:{title:d.title||d.identifier}});
   if(file&&!(await db.playbackSource.findFirst({where:{mediaId:item.id,url:`https://archive.org/download/${d.identifier}/${encodeURIComponent(file.name)}`}})))
    await db.playbackSource.create({data:{mediaId:item.id,label:'Internet Archive MP4',url:`https://archive.org/download/${d.identifier}/${encodeURIComponent(file.name)}`,kind:'mp4',authorizedNote:'Internet Archive item — verify item license on archive.org'}});
   n++; }
  await db.auditLog.create({data:{action:'catalog.import.ia',detail:String(n)}});
  return Response.json({ok:true,message:`Imported/updated ${n} Internet Archive titles`});
 }catch(e:any){ return Response.json({error:String(e.message||e)},{status:502}); } }
