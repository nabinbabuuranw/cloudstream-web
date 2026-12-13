import {db} from '@/lib/db'; import {requireAdmin} from '@/lib/auth';
export async function PATCH(req:Request,{params}:{params:Promise<{id:string}>}){ try{await requireAdmin()}catch{return Response.json({error:'Admin only'},{status:403})}
 const {id}=await params; const b=await req.json().catch(()=>({}));
 await db.repository.update({where:{id},data:{enabled:Boolean(b.enabled)}}); return Response.json({ok:true,message:'Repository updated'}); }
export async function DELETE(_:Request,{params}:{params:Promise<{id:string}>}){ try{await requireAdmin()}catch{return Response.json({error:'Admin only'},{status:403})}
 const {id}=await params; await db.repository.delete({where:{id}});
 await db.auditLog.create({data:{action:'repository.remove',detail:id}});
 return Response.json({ok:true,message:'Repository removed (catalog preserved)'}); }
