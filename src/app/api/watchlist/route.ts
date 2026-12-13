import {db} from '@/lib/db'; import {currentUser} from '@/lib/auth';
export async function POST(req:Request){ const u=await currentUser(); if(!u)return Response.json({error:'Login required'},{status:401});
 const {mediaId}=await req.json().catch(()=>({})); if(!mediaId)return Response.json({error:'mediaId required'},{status:400});
 await db.watchlistItem.upsert({where:{userId_mediaId:{userId:u.id,mediaId}},create:{userId:u.id,mediaId},update:{}}); return Response.json({ok:true}); }
export async function DELETE(req:Request){ const u=await currentUser(); if(!u)return Response.json({error:'Login required'},{status:401});
 const {mediaId}=await req.json().catch(()=>({})); await db.watchlistItem.deleteMany({where:{userId:u.id,mediaId}}); return Response.json({ok:true}); }
