import {db} from '@/lib/db'; import {currentUser} from '@/lib/auth'; import MediaCard from '@/components/MediaCard';
export const dynamic='force-dynamic'; export const metadata={title:'Watchlist'};
export default async function Page(){ const u=await currentUser().catch(()=>null);
 if(!u)return <div className="mt-10 card p-8 text-center"><h1 className="text-xl font-bold">Watchlist</h1><p className="text-slate-400 mt-2">Login to save titles across devices. Guests can browse freely.</p><a className="btn mt-4" href="/login">Login</a></div>;
 const items=await db.watchlistItem.findMany({where:{userId:u.id},include:{media:true},orderBy:{createdAt:'desc'}});
 return <div className="mt-6"><h1 className="text-2xl font-bold">Watchlist</h1><div className="flex flex-wrap gap-3 mt-5">{items.map(i=><MediaCard key={i.id} m={i.media}/>)}</div>{!items.length&&<p className="text-slate-400 mt-4">Nothing saved yet.</p>}</div>}
