'use client'; import {useState} from 'react';
export default function WatchlistButton({mediaId,initial}:{mediaId:string;initial:boolean}){
 const [on,setOn]=useState(initial); const [msg,setMsg]=useState('');
 async function toggle(){ const r=await fetch('/api/watchlist',{method:on?'DELETE':'POST',headers:{'content-type':'application/json'},body:JSON.stringify({mediaId})});
  if(r.status===401){setMsg('Login required');return} if(r.ok)setOn(!on); }
 return <span className="inline-flex items-center gap-2"><button onClick={toggle} className="btn2">{on?'✓ In Watchlist':'+ Watchlist'}</button>{msg&&<span className="text-amber-400 text-sm">{msg}</span>}</span>}
