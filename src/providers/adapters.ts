import type {MediaProvider,MediaItemDTO} from './interfaces';
import {db} from '@/lib/db';
// Native TypeScript adapter: Internet Archive public-domain / licensed content via official archive.org APIs.
export const internetArchiveAdapter:MediaProvider={
 id:'internet-archive',name:'Internet Archive (native web adapter)',language:'en',
 async init(){},
 async search(q){ const r=await fetch(`https://archive.org/advancedsearch.php?q=${encodeURIComponent(q)}+AND+mediatype:movies&fl[]=identifier,title,year,description&rows=20&output=json`,{next:{revalidate:3600}} as any); if(!r.ok)return[]; const j=await r.json(); return (j.response?.docs||[]).map((d:any)=>({id:'ia:'+d.identifier,title:d.title||d.identifier,type:'movie',year:d.year?Number(d.year):null,posterUrl:`https://archive.org/services/img/${d.identifier}`,description:typeof d.description==='string'?d.description:'',source:'internet-archive',provider:'Internet Archive'})); },
 async discover(){return this.search('collection:feature_films')},
 async getDetails(id){ const ident=id.replace('ia:',''); const r=await fetch(`https://archive.org/metadata/${ident}`); if(!r.ok)return null; const j=await r.json(); const m=j.metadata||{}; return {id,title:m.title||ident,type:'movie',year:m.year?Number(m.year):null,posterUrl:`https://archive.org/services/img/${ident}`,description:typeof m.description==='string'?m.description:'',source:'internet-archive',provider:'Internet Archive',genres:[],cast:[]}; },
 async getEpisodes(){return[]},
 async getSources(id){ const ident=id.replace('ia:',''); const r=await fetch(`https://archive.org/metadata/${ident}`); if(!r.ok)return[]; const j=await r.json(); return (j.files||[]).filter((f:any)=>/\.(mp4)$/i.test(f.name)).slice(0,4).map((f:any)=>({label:f.name,url:`https://archive.org/download/${ident}/${encodeURIComponent(f.name)}`,kind:'mp4' as const,authorizedNote:'Internet Archive item — verify item license on archive.org'})); },
 async health(){ try{const r=await fetch('https://archive.org/advancedsearch.php?q=test&rows=1&output=json');return{ok:r.ok,detail:'archive.org HTTP '+r.status}}catch(e:any){return{ok:false,detail:String(e.message||e)}} }
};
// Native adapter over the local normalized catalog (TMDB metadata / admin-authorized sources).
export const catalogAdapter:MediaProvider={
 id:'catalog',name:'Local Catalog (TMDB metadata + authorized sources)',
 async init(){},
 async search(q){ const rows=await db.mediaItem.findMany({where:{title:{contains:q}},take:30}); return rows.map(r=>({id:r.id,title:r.title,type:r.type,posterUrl:r.posterUrl,year:r.year,description:r.description,source:r.source,provider:r.provider})); },
 async discover(kind){ const rows=await db.mediaItem.findMany({where:kind?{type:kind}:{},take:30,orderBy:{createdAt:'desc'}}); return rows.map(r=>({id:r.id,title:r.title,type:r.type,posterUrl:r.posterUrl,year:r.year,description:r.description,source:r.source,provider:r.provider})); },
 async getDetails(id){ const r=await db.mediaItem.findUnique({where:{id},include:{episodes:true}}); if(!r)return null; return {id:r.id,title:r.title,type:r.type,posterUrl:r.posterUrl,year:r.year,description:r.description,source:r.source,provider:r.provider,genres:JSON.parse(r.genres||'[]'),cast:JSON.parse(r.cast||'[]'),trailerYoutubeId:r.trailerYoutubeId,episodes:r.episodes}; },
 async getEpisodes(id){ return db.episode.findMany({where:{mediaId:id},orderBy:[{season:'asc'},{number:'asc'}]}); },
 async getSources(id){ const rows=await db.playbackSource.findMany({where:{mediaId:id}}); return rows.map(r=>({label:r.label,url:r.url,kind:(r.kind==='hls'?'hls':'mp4') as any,subtitleUrl:r.subtitleUrl||undefined,authorizedNote:r.authorizedNote})); },
 async health(){ try{await db.mediaItem.count();return{ok:true,detail:'database reachable'}}catch(e:any){return{ok:false,detail:String(e.message||e)}} }
};
export const registry:MediaProvider[]=[catalogAdapter,internetArchiveAdapter];
// Compatibility classification for Android (.cs3/Kotlin) plugins: never executed on web.
const NATIVE:Record<string,string>={InternetArchiveProvider:'native-adapter-available',YoutubeProvider:'trailers-only-via-tmdb',DailymotionProvider:'official-embed-not-implemented',TwitchProvider:'official-embed-not-implemented',InvidiousProvider:'unsupported'};
export function classifyPlugin(internalName:string):string{ return NATIVE[internalName]||'unsupported'; }
export const compatibilityLabel=(c:string)=>({'native-adapter-available':'Native web adapter available','trailers-only-via-tmdb':'Trailers only (TMDB/YouTube)','official-embed-not-implemented':'Unsupported on web (official embed not implemented)','unsupported':'Unsupported on web — Android plugin'} as any)[c]||c;
