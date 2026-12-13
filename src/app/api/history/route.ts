import {db} from '@/lib/db'; import {currentUser} from '@/lib/auth';
export async function POST(req:Request){ const u=await currentUser(); if(!u)return Response.json({error:'guest'},{status:401});
 const b=await req.json().catch(()=>({})); if(!b.mediaId)return Response.json({error:'mediaId required'},{status:400});
 await db.historyItem.upsert({where:{userId_mediaId:{userId:u.id,mediaId:b.mediaId}},create:{userId:u.id,mediaId:b.mediaId,progress:Number(b.progress||0),duration:Number(b.duration||0)},update:{progress:Number(b.progress||0),duration:Number(b.duration||0)}});
 return Response.json({ok:true}); }
