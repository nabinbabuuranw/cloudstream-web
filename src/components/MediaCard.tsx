import Link from 'next/link';
export default function MediaCard({m}:{m:any}){ return (
<Link href={`/details/${m.id}`} className="card overflow-hidden shrink-0 w-[150px] sm:w-[170px] hover:border-sky-700 transition">
 {m.posterUrl?<img src={m.posterUrl} alt={m.title} loading="lazy" className="w-full h-[225px] object-cover bg-[#0f141b]"/>:<div className="w-full h-[225px] bg-[#0f141b] flex items-center justify-center text-4xl">🎬</div>}
 <div className="p-2.5"><div className="text-sm font-medium leading-tight line-clamp-2 min-h-[36px]">{m.title}</div>
 <div className="flex gap-1 mt-1.5 flex-wrap"><span className="badge">{m.year||'—'}</span><span className="badge">{m.type}</span>{m.source==='fixture'&&<span className="badge bg-amber-800">DEV FIXTURE</span>}{m.rating?<span className="badge">★ {Number(m.rating).toFixed(1)}</span>:null}</div></div>
</Link>)}
