import {requireAdmin} from '@/lib/auth'; import {syncRepository} from '@/lib/repository'; import {rateLimit,clientIp} from '@/lib/security';
export async function POST(req:Request,{params}:{params:Promise<{id:string}>}){ try{await requireAdmin()}catch{return Response.json({error:'Admin only'},{status:403})}
 if(!rateLimit('sync:'+clientIp(req),30))return Response.json({error:'Too many syncs'},{status:429});
 const {id}=await params; const s=await syncRepository(id);
 return Response.json({ok:s.ok,message:s.message},{status:s.ok?200:502}); }
