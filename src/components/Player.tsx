'use client'; import {useEffect,useRef,useState} from 'react';
export default function Player({mediaId,sources,trailerYoutubeId,title}:{mediaId:string;sources:any[];trailerYoutubeId:string;title:string}){
 const videoRef=useRef<HTMLVideoElement>(null); const [idx,setIdx]=useState(0); const [speed,setSpeed]=useState(1); const [err,setErr]=useState('');
 const src=sources[idx];
 useEffect(()=>{ const v=videoRef.current; if(!v||!src)return; setErr('');
  const saved=Number(localStorage.getItem('progress:'+mediaId)||0);
  const onMeta=()=>{ if(saved>5&&saved<v.duration-10)v.currentTime=saved; };
  v.addEventListener('loadedmetadata',onMeta);
  let hls:any;
  if(src.kind==='hls'&&!v.canPlayType('application/vnd.apple.mpegurl')){ import('hls.js').then(m=>{ const Hls=m.default; if(Hls.isSupported()){hls=new Hls();hls.loadSource(src.url);hls.attachMedia(v);hls.on(Hls.Events.ERROR,(_:any,d:any)=>{if(d.fatal)setErr('HLS playback error')});} else setErr('HLS not supported in this browser'); }); }
  else v.src=src.url;
  const onTime=()=>{ localStorage.setItem('progress:'+mediaId,String(v.currentTime));
   if(Math.floor(v.currentTime)%10===0)fetch('/api/history',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({mediaId,progress:v.currentTime,duration:v.duration||0})}).catch(()=>{}); };
  v.addEventListener('timeupdate',onTime);
  return ()=>{v.removeEventListener('loadedmetadata',onMeta);v.removeEventListener('timeupdate',onTime);if(hls)hls.destroy()};
 },[idx,mediaId]);
 useEffect(()=>{ if(videoRef.current)videoRef.current.playbackRate=speed; },[speed]);
 if(!sources.length&&trailerYoutubeId)return <div><div className="aspect-video w-full rounded-lg overflow-hidden bg-black"><iframe className="w-full h-full" src={`https://www.youtube-nocookie.com/embed/${trailerYoutubeId}`} title={title+' trailer'} allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen/></div><p className="text-sm text-slate-400 mt-3">Official trailer via YouTube. No authorized full playback source configured.</p></div>;
 if(!sources.length)return <div className="card p-8 text-center text-slate-400">No authorized playback source for this title yet.<br/><span className="text-xs">Admins can add licensed/public-domain HLS or MP4 sources. Unauthorized streams are never integrated.</span></div>;
 return <div>
  <video ref={videoRef} controls playsInline className="w-full aspect-video bg-black rounded-lg" crossOrigin="anonymous">
   {src.subtitleUrl&&<track kind="subtitles" src={src.subtitleUrl} default label="Subtitles"/>}
  </video>
  {err&&<p className="text-red-400 text-sm mt-2">{err}</p>}
  <div className="flex gap-2 mt-3 flex-wrap items-center">
   {sources.map((s,i)=><button key={i} onClick={()=>setIdx(i)} className={i===idx?'btn':'btn2'}>{s.label}</button>)}
   <label className="text-sm ml-2">Speed <select value={speed} onChange={e=>setSpeed(Number(e.target.value))} className="bg-[#141a22] border border-[#2a3542] rounded px-2 py-1.5">{[0.5,0.75,1,1.25,1.5,2].map(s=><option key={s} value={s}>{s}×</option>)}</select></label>
   <button className="btn2" onClick={()=>videoRef.current?.requestFullscreen()}>Fullscreen</button>
  </div>
  {src.authorizedNote&&<p className="text-xs text-slate-500 mt-2">{src.authorizedNote}</p>}
  <p className="text-xs text-slate-500 mt-1">Keyboard: space play/pause, ←/→ seek, f fullscreen (native controls). Progress auto-saved for resume.</p>
 </div>}
