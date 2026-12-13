import {db} from '@/lib/db'; import {currentUser} from '@/lib/auth'; import AdminTools from '@/components/AdminTools'; import {registry} from '@/providers/adapters'; import {tmdbConfigured} from '@/lib/tmdb';
export const dynamic='force-dynamic'; export const metadata={title:'Admin'};
export default async function Page(){
 const u=await currentUser().catch(()=>null);
 if(!u||u.role!=='ADMIN')return <div className="mt-10 card p-8 text-center"><h1 className="text-xl font-bold">Admin</h1><p className="text-slate-400 mt-2">Admin access only (server-side role check).</p><a className="btn mt-4" href="/login">Login</a></div>;
 const [users,repos,plugins,media,sources,syncs,logs,failed]=await Promise.all([
  db.user.findMany({orderBy:{createdAt:'desc'},take:20,select:{id:true,name:true,email:true,role:true,createdAt:true}}),
  db.repository.count(),db.providerPlugin.count(),db.mediaItem.count(),db.playbackSource.count(),
  db.syncRun.findMany({orderBy:{startedAt:'desc'},take:10,include:{repository:true}}),
  db.auditLog.findMany({orderBy:{createdAt:'desc'},take:15}),
  db.syncRun.count({where:{status:'failed'}})]);
 const health=await Promise.all(registry.map(async p=>({name:p.name,...await p.health()})));
 const mediaList=await db.mediaItem.findMany({select:{id:true,title:true},orderBy:{title:'asc'},take:200});
 const stat=(l:string,v:any)=><div className="card p-4"><div className="text-2xl font-bold">{v}</div><div className="text-xs text-slate-400">{l}</div></div>;
 return <div className="mt-6"><h1 className="text-2xl font-bold">Admin Dashboard</h1>
 <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-5">{stat('Users',users.length)}{stat('Repositories',repos)}{stat('Providers',plugins)}{stat('Catalog titles',media)}{stat('Authorized sources',sources)}{stat('Failed syncs',failed)}</div>
 <section className="card p-4 mt-6"><h2 className="font-semibold">Provider / API health</h2>
  {health.map(h=><div key={h.name} className="text-sm mt-2 flex gap-2"><span className={`badge ${h.ok?'bg-emerald-900':'bg-red-900'}`}>{h.ok?'ok':'down'}</span>{h.name} — {h.detail}</div>)}
  <div className="text-sm mt-2 flex gap-2"><span className={`badge ${tmdbConfigured()?'bg-emerald-900':'bg-amber-900'}`}>{tmdbConfigured()?'configured':'no key'}</span>TMDB metadata API</div></section>
 <AdminTools media={mediaList}/>
 <section className="card p-4 mt-6"><h2 className="font-semibold">Recent sync runs</h2>
  {syncs.map(s=><div key={s.id} className="text-sm mt-2">{new Date(s.startedAt).toLocaleString()} — {s.repository.name||s.repository.url} — <b>{s.status}</b> — {s.message}</div>)}{!syncs.length&&<p className="text-slate-400 text-sm mt-2">No syncs yet.</p>}</section>
 <section className="card p-4 mt-6"><h2 className="font-semibold">Users</h2>
  {users.map(x=><div key={x.id} className="text-sm mt-2">{x.name} · {x.email} · <span className="badge">{x.role}</span></div>)}</section>
 <section className="card p-4 mt-6"><h2 className="font-semibold">System logs (audit)</h2>
  {logs.map(l=><div key={l.id} className="text-xs text-slate-400 mt-1.5">{new Date(l.createdAt).toLocaleString()} — {l.action} — {l.detail}</div>)}</section>
 </div>}
