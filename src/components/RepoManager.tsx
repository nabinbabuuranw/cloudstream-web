'use client'; import {useState} from 'react'; import {useRouter} from 'next/navigation';
export default function RepoManager({repos,isAdmin}:{repos:any[];isAdmin:boolean}){
 const router=useRouter(); const [url,setUrl]=useState(''); const [msg,setMsg]=useState(''); const [busy,setBusy]=useState('');
 async function call(path:string,method:string,body?:any,label=''){ setBusy(label||path); setMsg('');
  const r=await fetch(path,{method,headers:{'content-type':'application/json'},body:body?JSON.stringify(body):undefined});
  const j=await r.json().catch(()=>({})); setBusy(''); setMsg(j.message||j.error||(r.ok?'Done':'Failed')); router.refresh(); }
 return <div>
  {isAdmin?<form className="flex gap-2 mt-4 max-w-2xl" onSubmit={e=>{e.preventDefault();call('/api/repositories','POST',{url},'add')}}>
   <input className="input" placeholder="https://…/repo.json" value={url} onChange={e=>setUrl(e.target.value)} required/>
   <button className="btn" disabled={!!busy}>{busy==='add'?'Adding…':'Add Repository'}</button></form>
  :<p className="text-sm text-slate-400 mt-3">Repository changes are admin-only. Login as admin to add/sync repositories.</p>}
  {msg&&<p className="mt-3 text-sm bg-[#141a22] border border-[#2a3542] rounded p-3">{msg}</p>}
  <div className="mt-6 space-y-4">{repos.map(r=><div key={r.id} className="card p-4">
   <div className="flex flex-wrap gap-2 items-center"><h3 className="font-semibold">{r.name||'Unnamed repository'}</h3>
    <span className="badge">{r.plugins?.length??r._count?.plugins??0} providers</span>
    <span className="badge">manifest v{r.manifestVersion}</span>
    <span className={`badge ${r.lastSyncStatus==='success'?'bg-emerald-900':r.lastSyncStatus==='failed'?'bg-red-900':''}`}>{r.lastSyncStatus}</span>
    {!r.enabled&&<span className="badge bg-amber-900">disabled</span>}</div>
   <p className="text-sm text-slate-400 mt-1 break-all">{r.url}</p>
   {r.description&&<p className="text-sm mt-1">{r.description}</p>}
   <p className="text-xs text-slate-500 mt-2">Last sync: {r.lastSyncAt?new Date(r.lastSyncAt).toLocaleString():'never'} · auto every {r.syncIntervalHours}h</p>
   {r.lastSyncError&&<p className="text-xs text-red-400 mt-1">Error: {r.lastSyncError}</p>}
   {isAdmin&&<div className="flex gap-2 mt-3 flex-wrap">
    <button className="btn" disabled={!!busy} onClick={()=>call(`/api/repositories/${r.id}/sync`,'POST',undefined,'sync'+r.id)}>{busy==='sync'+r.id?'Syncing…':'Sync now'}</button>
    <button className="btn2" onClick={()=>call(`/api/repositories/${r.id}`,'PATCH',{enabled:!r.enabled})}>{r.enabled?'Disable':'Enable'}</button>
    <button className="btn2" onClick={()=>{if(confirm('Remove this repository and its provider metadata? Catalog content is preserved.'))call(`/api/repositories/${r.id}`,'DELETE')}}>Remove</button>
   </div>}
   {r.syncRuns?.length>0&&<details className="mt-3 text-xs text-slate-400"><summary className="cursor-pointer">Sync history</summary>
    {r.syncRuns.map((s:any)=><div key={s.id} className="mt-1">{new Date(s.startedAt).toLocaleString()} — {s.status} — {s.message} (+{s.added} ~{s.updated} ={s.unchanged})</div>)}</details>}
  </div>)}</div>
  {!repos.length&&<p className="text-slate-400 mt-6">No repositories yet.</p>}
 </div>}
