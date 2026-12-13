import {db} from '@/lib/db'; import bcrypt from 'bcryptjs'; import {z} from 'zod'; import {createSession} from '@/lib/auth'; import {rateLimit,clientIp} from '@/lib/security';
export async function POST(req:Request){ if(!rateLimit('reg:'+clientIp(req),10))return Response.json({error:'Too many requests'},{status:429});
 const body=await req.json().catch(()=>({}));
 const p=z.object({name:z.string().min(1).max(80),email:z.string().email(),password:z.string().min(8).max(128)}).safeParse(body);
 if(!p.success)return Response.json({error:'Invalid input (password min 8 chars)'},{status:400});
 if(await db.user.findUnique({where:{email:p.data.email}}))return Response.json({error:'Email already registered'},{status:409});
 const user=await db.user.create({data:{name:p.data.name,email:p.data.email,passwordHash:await bcrypt.hash(p.data.password,10)}});
 await createSession(user.id); return Response.json({ok:true,message:'Account created'}); }
