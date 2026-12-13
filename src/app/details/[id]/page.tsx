import {db,parseArr} from '@/lib/db'; import {notFound} from 'next/navigation'; import WatchlistButton from '@/components/WatchlistButton'; import {currentUser} from '@/lib/auth'; import Row from '@/components/Row';
export const dynamic='force-dynamic';
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const m=await db.mediaItem.findUnique({where:{id},include:{episodes:{orderBy:[{season:'asc'},{number:'asc'}]},sources:true}});
 if(!m)notFound();
 const u=await currentUser().catch(()=>null);
 const inWl=u?Boolean(await db.watchlistItem.findUnique({where:{userId_mediaId:{userId:u.id,mediaId:id}}})):false;
 const related=await db.mediaItem.findMany({where:{type:m.type,NOT:{id}},take:12});
 return <div className="mt-6">
  {m.backdropUrl&&<img src={m.backdropUrl} alt="" className="w-full h-[300px] object-cover rounded-lg"/>}
  <div className="flex flex-col sm:flex-row gap-6 mt-6">
   {m.posterUrl&&<img src={m.posterUrl} alt={m.title} className="w-[200px] rounded-lg"/>}
   <div><h1 className="text-3xl font-bold">{m.title}</h1>
    <div className="flex gap-1.5 mt-3 flex-wrap"><span className="badge">{m.year||'—'}</span><span className="badge">{m.type}</span>{m.rating&&<span className="badge">★ {m.rating.toFixed(1)}</span>}{m.runtime&&<span className="badge">{m.runtime} min</span>}<span className="badge">{m.provider||m.source}</span>{m.source==='fixture'&&<span className="badge bg-amber-800">DEV FIXTURE</span>}{parseArr(m.genres).map(g=><span key={g} className="badge">{g}</span>)}</div>
    <p className="text-slate-300 mt-4 max-w-3xl">{m.description||'No description available.'}</p>
    {parseArr(m.cast).length>0&&<p className="mt-3 text-sm text-slate-400">Cast: {parseArr(m.cast).join(', ')}</p>}
    {m.director&&<p className="text-sm text-slate-400">Director: {m.director}</p>}
    <div className="flex gap-2 mt-5 flex-wrap"><a className="btn" href={`/watch/${m.id}`}>▶ Watch / Trailer</a><WatchlistButton mediaId={m.id} initial={inWl}/></div>
    <p className="text-xs text-slate-500 mt-4">{m.sources.length?`${m.sources.length} authorized source(s) configured.`:'No authorized playback source configured — trailer/metadata only.'}</p>
   </div></div>
  {m.episodes.length>0&&<section className="mt-8"><h2 className="font-semibold text-lg">Episodes</h2><div className="mt-3 space-y-2">{m.episodes.map(e=><div key={e.id} className="card p-3 text-sm">S{e.season} E{e.number} — {e.title||'Episode '+e.number}</div>)}</div></section>}
  <Row title="More like this" items={related}/>
 </div>}
