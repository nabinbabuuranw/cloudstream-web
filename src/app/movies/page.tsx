import {db} from '@/lib/db'; import MediaCard from '@/components/MediaCard';
export const dynamic='force-dynamic'; export const metadata={title:'Movies'};
export default async function Page({searchParams}:{searchParams:Promise<any>}){
 const sp=await searchParams; const page=Math.max(1,Number(sp.page||1)); const take=30;
 const items=await db.mediaItem.findMany({where:{type:'movie'},skip:(page-1)*take,take,orderBy:{title:'asc'}});
 const total=await db.mediaItem.count({where:{type:'movie'}});
 return <div className="mt-6"><h1 className="text-2xl font-bold">Movies</h1><p className="text-slate-400 text-sm mt-1">{total} titles · page {page}</p>
 <div className="flex flex-wrap gap-3 mt-5">{items.map(m=><MediaCard key={m.id} m={m}/>)}</div>
 {!items.length&&<p className="text-slate-400 mt-6">No titles yet.</p>}
 <div className="flex gap-2 mt-6">{page>1&&<a className="btn2" href={`/movies?page=${page-1}`}>← Prev</a>}{page*take<total&&<a className="btn2" href={`/movies?page=${page+1}`}>Next →</a>}</div></div>}
