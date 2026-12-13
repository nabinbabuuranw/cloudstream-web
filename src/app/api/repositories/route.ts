import {db} from '@/lib/db'; import {requireAdmin} from '@/lib/auth'; import {addRepository,syncRepository} from '@/lib/repository'; import {rateLimit,clientIp} from '@/lib/security';
export async function GET(){ const repos=await db.repository.findMany({include:{_count:{select:{plugins:true}}}}); return Response.json({repos}); }
export async function POST(req:Request){ try{ await requireAdmin(); }catch{ return Response.json({error:'Admin only'},{status:403}); }
 if(!rateLimit('repo:'+clientIp(req),20))return Response.json({error:'Too many requests'},{status:429});
 const {url}=await req.json().catch(()=>({})); if(!url)return Response.json({error:'url required'},{status:400});
 try{ const {repo,duplicate}=await addRepository(String(url).trim());
  if(duplicate)return Response.json({ok:true,message:'Repository already exists (duplicate detected)'});
  const s=await syncRepository(repo.id);
  return Response.json({ok:s.ok,message:s.ok?'Repository added. '+s.message:'Repository added but first sync failed: '+s.message});
 }catch(e:any){ return Response.json({error:String(e.message||e)},{status:400}); } }
