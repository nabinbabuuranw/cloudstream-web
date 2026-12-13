import {db} from '@/lib/db'; import MediaCard from '@/components/MediaCard'; import {internetArchiveAdapter} from '@/providers/adapters';
export const dynamic='force-dynamic'; export const metadata={title:'Search'};
export default async function Page({searchParams}:{searchParams:Promise<any>}){
 const sp=await searchParams; const q=String(sp.q||'').trim();
 const local=q?await db.mediaItem.findMany({where:{OR:[{title:{contains:q}},{description:{contains:q}}]},take:40}):[];
 const ia=q?await internetArchiveAdapter.search(q).catch(()=>[]):[];
 return <div className="mt-6"><h1 className="text-2xl font-bold">Search</h1>
 <form className="flex gap-2 mt-4 max-w-xl"><input name="q" defaultValue={q} placeholder="Search movies, series, anime…" className="input"/><button className="btn">Search</button></form>
 {q&&<><h2 className="mt-8 font-semibold">Catalog results ({local.length})</h2><div className="flex flex-wrap gap-3 mt-3">{local.map(m=><MediaCard key={m.id} m={m}/>)}</div>
 {!local.length&&<p className="text-slate-400 mt-3">No catalog matches.</p>}
 <h2 className="mt-8 font-semibold">Internet Archive (live, public-domain/licensed)</h2>
 <div className="mt-3 space-y-2">{ia.map((m:any)=><div key={m.id} className="card p-3 flex gap-3 items-center">{m.posterUrl&&<img src={m.posterUrl} alt="" className="w-12 h-16 object-cover rounded"/>}<div><div className="font-medium">{m.title}</div><div className="text-xs text-slate-400">{m.year||''} · archive.org</div></div><a className="btn2 ml-auto" href={`https://archive.org/details/${m.id.replace('ia:','')}`} target="_blank" rel="noreferrer">Open</a></div>)}</div></>}
 </div>}
