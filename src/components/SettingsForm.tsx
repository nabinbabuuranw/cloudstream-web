'use client'; import {useEffect,useState} from 'react';
export default function SettingsForm({loggedIn}:{loggedIn:boolean}){
 const [p,setP]=useState({language:'en',subtitles:'en',quality:'auto',theme:'dark',autoplay:'off'});
 const [msg,setMsg]=useState('');
 useEffect(()=>{ try{const s=localStorage.getItem('csw-prefs'); if(s)setP({...p,...JSON.parse(s)})}catch{} },[]);
 async function save(){ localStorage.setItem('csw-prefs',JSON.stringify(p));
  if(loggedIn){ const r=await fetch('/api/settings',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(p)}); setMsg(r.ok?'Saved to account + this browser':'Saved to this browser'); }
  else setMsg('Saved to this browser (guest)'); }
 const sel=(k:string,label:string,opts:string[])=><label className="block text-sm">{label}<select className="input mt-1" value={(p as any)[k]} onChange={e=>setP({...p,[k]:e.target.value})}>{opts.map(o=><option key={o}>{o}</option>)}</select></label>;
 return <div className="card p-5 mt-5 max-w-lg space-y-4">
  {sel('language','Language',['en','ne','hi'])}{sel('subtitles','Subtitle language',['en','ne','hi','off'])}{sel('quality','Preferred quality',['auto','1080p','720p','480p'])}{sel('theme','Theme',['dark'])}{sel('autoplay','Autoplay next episode',['off','on'])}
  <button className="btn" onClick={save}>Save settings</button>{msg&&<p className="text-emerald-400 text-sm">{msg}</p>}</div>}
