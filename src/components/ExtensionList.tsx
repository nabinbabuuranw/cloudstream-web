'use client'; import {useState} from 'react'; import {useRouter} from 'next/navigation';
export default function ExtensionList({plugins,isAdmin}:{plugins:any[];isAdmin:boolean}){
 const router=useRouter(); const [q,setQ]=useState('');
 const list=plugins.filter(p=>(p.name+p.internalName+p.description).toLowerCase().includes(q.toLowerCase()));
 async function toggle(p:any){ await fetch(`/api/extensions/${p.id}`,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({enabled:!p.enabled})}); router.refresh(); }
 return <div><input className="input max-w-md mt-4" placeholder="Filter providers…" value={q} onChange={e=>setQ(e.target.value)}/>
 <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-5">{list.map(p=><div key={p.id} className="card p-4">
  <div className="flex items-center gap-3">{p.iconUrl?<img src={p.iconUrl} alt="" className="w-9 h-9 rounded bg-white/10"/>:<span className="text-2xl">🧩</span>}
   <div><div className="font-semibold leading-tight">{p.name}</div><div className="text-xs text-slate-500">{p.internalName} · v{p.version} · API {p.apiVersion}</div></div></div>
  <p className="text-sm text-slate-400 mt-2 line-clamp-3">{p.description||'No description.'}</p>
  <div className="flex gap-1.5 mt-3 flex-wrap"><span className={`badge ${p.compatibility==='native-adapter-available'?'bg-emerald-900':'bg-amber-900'}`}>{p.compatibilityLabel}</span>
  {p.tvTypes.map((t:string)=><span key={t} className="badge">{t}</span>)}{!p.enabled&&<span className="badge bg-red-900">disabled</span>}</div>
  <p className="text-xs text-slate-500 mt-2">{p.repositoryName} · authors: {p.authors.join(', ')||'—'}</p>
  {isAdmin&&<button className="btn2 mt-3" onClick={()=>toggle(p)}>{p.enabled?'Disable':'Enable'}</button>}
 </div>)}</div>{!list.length&&<p className="text-slate-400 mt-6">No providers match. Add/sync a repository first.</p>}</div>}
