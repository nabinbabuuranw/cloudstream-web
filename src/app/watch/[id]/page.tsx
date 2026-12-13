import {db} from '@/lib/db'; import {notFound} from 'next/navigation'; import Player from '@/components/Player';
export const dynamic='force-dynamic';
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params; const m=await db.mediaItem.findUnique({where:{id},include:{sources:true,episodes:{orderBy:[{season:'asc'},{number:'asc'}]}}});
 if(!m)notFound();
 return <div className="mt-6"><a href={`/details/${m.id}`} className="text-sky-400 text-sm">← {m.title}</a>
 <h1 className="text-2xl font-bold mt-2 mb-4">{m.title}</h1>
 <Player mediaId={m.id} sources={m.sources} trailerYoutubeId={m.trailerYoutubeId} title={m.title}/>
 {m.episodes.length>0&&<section className="mt-8"><h2 className="font-semibold">Episodes</h2><div className="flex gap-2 mt-3 flex-wrap">{m.episodes.map(e=><span key={e.id} className="badge">S{e.season}E{e.number} {e.title}</span>)}</div></section>}
 </div>}
