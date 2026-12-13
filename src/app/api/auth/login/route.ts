import {db} from '@/lib/db'; import bcrypt from 'bcryptjs'; import {z} from 'zod'; import {createSession} from '@/lib/auth'; import {rateLimit,clientIp} from '@/lib/security';
export async function POST(req:Request){ if(!rateLimit('login:'+clientIp(req),10))return Response.json({error:'Too many login attempts'},{status:429});
 const body=await req.json().catch(()=>({}));
 const p=z.object({email:z.string().email(),password:z.string().min(1)}).safeParse(body);
 if(!p.success)return Response.json({error:'Invalid input'},{status:400});
 const user=await db.user.findUnique({where:{email:p.data.email}});
 if(!user||!(await bcrypt.compare(p.data.password,user.passwordHash)))return Response.json({error:'Invalid email or password'},{status:401});
 await createSession(user.id); return Response.json({ok:true,message:'Logged in'}); }
