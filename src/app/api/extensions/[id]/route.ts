import {db} from '@/lib/db'; import {requireAdmin} from '@/lib/auth';
export async function PATCH(req:Request,{params}:{params:Promise<{id:string}>}){ try{await requireAdmin()}catch{return Response.json({error:'Admin only'},{status:403})}
 const {id}=await params; const b=await req.json().catch(()=>({}));
 await db.providerPlugin.update({where:{id},data:{enabled:Boolean(b.enabled)}}); return Response.json({ok:true}); }
