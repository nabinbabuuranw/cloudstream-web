'use client'; import {useState} from 'react'; import {useRouter} from 'next/navigation';
export default function AdminTools({media}:{media:any[]}){
 const router=useRouter(); const [msg,setMsg]=useState('');
 async function post(path:string,body?:any){ const r=await fetch(path,{method:'POST',headers:{'content-type':'application/json'},body:body?JSON.stringify(body):undefined}); const j=await r.json().catch(()=>({})); setMsg(j.message||j.error||'Done'); router.refresh(); }
 return <div className="space-y-6 mt-6">
  {msg&&<p className="text-sm bg-[#141a22] border border-[#2a3542] rounded p-3">{msg}</p>}
  <section className="card p-4"><h2 className="font-semibold">Catalog import</h2>
   <div className="flex gap-2 mt-3 flex-wrap"><button className="btn" onClick={()=>post('/api/admin/import',{source:'internet-archive'})}>Import Internet Archive public-domain</button>
   <button className="btn2" onClick={()=>post('/api/admin/import',{source:'tmdb'})}>Import TMDB (needs key)</button></div></section>
  <section className="card p-4"><h2 className="font-semibold">Add authorized playback source</h2>
   <p className="text-xs text-slate-500 mt-1">Only media you own, licensed, or public-domain. HTTPS MP4/HLS + optional WebVTT subtitles.</p>
   <form className="grid sm:grid-cols-2 gap-2 mt-3" onSubmit={e=>{e.preventDefault();const fd=new FormData(e.target as any);post('/api/admin/sources',{mediaId:fd.get('mediaId'),label:fd.get('label'),url:fd.get('url'),kind:fd.get('kind'),subtitleUrl:fd.get('subtitleUrl'),authorizedNote:fd.get('authorizedNote')})}}>
    <select name="mediaId" className="input" required>{media.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select>
    <input name="label" className="input" placeholder="Label (e.g. 720p)" required/>
    <input name="url" className="input" placeholder="https://…/video.mp4 or .m3u8" required/>
    <select name="kind" className="input"><option value="mp4">MP4</option><option value="hls">HLS</option></select>
    <input name="subtitleUrl" className="input" placeholder="WebVTT subtitle URL (optional)"/>
    <input name="authorizedNote" className="input" placeholder="Authorization note (license/ownership)" required/>
    <button className="btn">Add source</button></form></section>
 </div>}
