import {db} from '@/lib/db'; import {currentUser} from '@/lib/auth';
export const dynamic='force-dynamic'; export const metadata={title:'History'};
export default async function Page(){ const u=await currentUser().catch(()=>null);
 if(!u)return <div className="mt-10 card p-8 text-center"><h1 className="text-xl font-bold">Watch History</h1><p className="text-slate-400 mt-2">Login to sync history. Guest resume progress is stored in this browser.</p><a className="btn mt-4" href="/login">Login</a></div>;
 const items=await db.historyItem.findMany({where:{userId:u.id},include:{media:true},orderBy:{watchedAt:'desc'}});
 return <div className="mt-6"><h1 className="text-2xl font-bold">Continue Watching / History</h1>
 <div className="mt-5 space-y-3">{items.map(i=>{const pct=i.duration?Math.min(100,Math.round(i.progress/i.duration*100)):0;return <a key={i.id} href={`/watch/${i.mediaId}`} className="card p-3 flex gap-4 items-center">{i.media.posterUrl&&<img src={i.media.posterUrl} alt="" className="w-12 h-16 object-cover rounded"/>}<div className="flex-1"><div className="font-medium">{i.media.title}</div><div className="h-1.5 bg-[#232c38] rounded mt-2"><div className="h-full bg-sky-500 rounded" style={{width:pct+'%'}}/></div><div className="text-xs text-slate-400 mt-1">{pct}% · {new Date(i.watchedAt).toLocaleString()}</div></div></a>})}</div>
 {!items.length&&<p className="text-slate-400 mt-4">Nothing watched yet.</p>}</div>}
