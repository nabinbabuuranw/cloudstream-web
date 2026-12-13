import {cookies} from 'next/headers'; import crypto from 'crypto'; import {db} from './db';
const hash=(t:string)=>crypto.createHash('sha256').update(t).digest('hex');
export async function createSession(userId:string){
 const token=crypto.randomBytes(32).toString('hex');
 await db.session.create({data:{tokenHash:hash(token),userId,expiresAt:new Date(Date.now()+30*864e5)}});
 (await cookies()).set('csw_session',token,{httpOnly:true,sameSite:'lax',path:'/',maxAge:30*86400,secure:process.env.NODE_ENV==='production'});
}
export async function currentUser(){
 const token=(await cookies()).get('csw_session')?.value; if(!token)return null;
 const s=await db.session.findUnique({where:{tokenHash:hash(token)},include:{user:true}});
 if(!s||s.expiresAt<new Date())return null;
 const {passwordHash,...u}=s.user; return u;
}
export async function destroySession(){
 const token=(await cookies()).get('csw_session')?.value;
 if(token)await db.session.deleteMany({where:{tokenHash:hash(token)}});
 (await cookies()).delete('csw_session');
}
export async function requireAdmin(){ const u=await currentUser(); if(!u||u.role!=='ADMIN')throw new Error('Admin only'); return u; }
