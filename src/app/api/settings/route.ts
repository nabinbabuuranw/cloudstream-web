import {db} from '@/lib/db'; import {currentUser} from '@/lib/auth';
export async function POST(req:Request){ const u=await currentUser(); if(!u)return Response.json({error:'Login required'},{status:401});
 const b=await req.json().catch(()=>({}));
 for(const [k,v] of Object.entries(b).slice(0,10))await db.setting.upsert({where:{userId_key:{userId:u.id,key:k}},create:{userId:u.id,key:k,value:String(v)},update:{value:String(v)}});
 return Response.json({ok:true}); }
