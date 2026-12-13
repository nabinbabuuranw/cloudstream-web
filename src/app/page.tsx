import {db} from '@/lib/db'; import Row from '@/components/Row'; import {currentUser} from '@/lib/auth'; import {tmdbConfigured} from '@/lib/tmdb';
export const dynamic='force-dynamic';
export default async function Home(){
 const u=await currentUser().catch(()=>null);
 const [movies,series,anime,ia,cont]=await Promise.all([
  db.mediaItem.findMany({where:{type:'movie'},take:20,orderBy:{rating:'desc'}}),
  db.mediaItem.findMany({where:{type:'series'},take:20}),
  db.mediaItem.findMany({where:{type:'anime'},take:20}),
  db.mediaItem.findMany({where:{source:'internet-archive'},take:20}),
  u?db.historyItem.findMany({where:{userId:u.id},include:{media:true},orderBy:{watchedAt:'desc'},take:10}):Promise.resolve([] as any[]),
 ]);
 const hero=movies.find(m=>m.backdropUrl)||movies[0];
 return <div>
  {hero&&<section className="relative mt-4 rounded-lg overflow-hidden card">{hero.backdropUrl&&<img src={hero.backdropUrl} alt="" className="w-full h-[320px] sm:h-[420px] object-cover opacity-60"/>}
   <div className="absolute inset-0 flex flex-col justify-end p-6 bg-gradient-to-t from-black/85 to-transparent">
    <span className="badge w-fit mb-2">{hero.source==='fixture'?'DEV FIXTURE — add TMDB key for live catalog':hero.provider||hero.source}</span>
    <h1 className="text-3xl sm:text-5xl font-bold">{hero.title}</h1>
    <p className="text-slate-300 max-w-2xl mt-2 line-clamp-3">{hero.description}</p>
    <div className="flex gap-2 mt-4"><a className="btn" href={`/details/${hero.id}`}>Details</a><a className="btn2" href={`/watch/${hero.id}`}>▶ Watch / Trailer</a></div>
   </div></section>}
  {!tmdbConfigured()&&<p className="mt-4 text-sm bg-amber-950 border border-amber-800 rounded p-3">TMDB API key not configured — showing clearly-labelled dev fixtures plus real Internet Archive public-domain catalog. Add TMDB_API_KEY in .env for live metadata.</p>}
  {cont.length>0&&<Row title="Continue Watching" items={cont.map((c:any)=>c.media)}/>}
  <Row title="Movies" items={movies}/><Row title="TV Series" items={series}/><Row title="Anime" items={anime}/><Row title="Public Domain (Internet Archive)" items={ia}/>
  {!movies.length&&<p className="mt-10 text-slate-400">Catalog empty. Run <code>npm run db:seed</code>.</p>}
 </div>}
