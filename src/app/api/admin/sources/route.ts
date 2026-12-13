import {requireAdmin} from '@/lib/auth'; import {db} from '@/lib/db'; import {validatePublicHttpsUrl} from '@/lib/security'; import {z} from 'zod';
export async function POST(req:Request){ try{await requireAdmin()}catch{return Response.json({error:'Admin only'},{status:403})}
 const b=await req.json().catch(()=>({}));
 const p=z.object({mediaId:z.string().min(1),label:z.string().min(1).max(80),url:z.string().url(),kind:z.enum(['mp4','hls']),subtitleUrl:z.string().optional().default(''),authorizedNote:z.string().min(3).max(300)}).safeParse(b);
 if(!p.success)return Response.json({error:'Invalid input — authorization note required'},{status:400});
 try{ await validatePublicHttpsUrl(p.data.url); if(p.data.subtitleUrl)await validatePublicHttpsUrl(p.data.subtitleUrl); }
 catch(e:any){ return Response.json({error:String(e.message||e)},{status:400}); }
 await db.playbackSource.create({data:p.data});
 await db.auditLog.create({data:{action:'source.add',detail:p.data.url}});
 return Response.json({ok:true,message:'Authorized source added'}); }
