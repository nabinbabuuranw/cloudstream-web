// TMDB metadata service (server-side only). Without a key, catalog uses labelled fixtures + Internet Archive.
export const tmdbConfigured=()=>Boolean(process.env.TMDB_API_KEY||process.env.TMDB_ACCESS_TOKEN);
export async function tmdb(path:string){
 const headers:any={'content-type':'application/json'};
 if(process.env.TMDB_ACCESS_TOKEN)headers.authorization=`Bearer ${process.env.TMDB_ACCESS_TOKEN}`;
 const sep=path.includes('?')?'&':'?';
 const url=`https://api.themoviedb.org/3${path}${process.env.TMDB_ACCESS_TOKEN?'':sep+'api_key='+process.env.TMDB_API_KEY}`;
 const r=await fetch(url,{headers,next:{revalidate:3600}} as any);
 if(!r.ok)throw new Error('TMDB HTTP '+r.status);
 return r.json();
}
export async function importTmdbCatalog(){
 const {db}=await import('./db'); let n=0;
 const lists:[string,string][]=[['/trending/movie/week','movie'],['/movie/popular','movie'],['/tv/popular','series'],['/discover/tv?with_genres=16','anime']];
 for(const [path,type] of lists){ const j=await tmdb(path);
  for(const m of (j.results||[]).slice(0,20)){
   const ext='tmdb:'+type+':'+m.id;
   await db.mediaItem.upsert({where:{externalId:ext},create:{externalId:ext,source:'tmdb',title:m.title||m.name||'Untitled',originalTitle:m.original_title||m.original_name||'',type,posterUrl:m.poster_path?'https://image.tmdb.org/t/p/w500'+m.poster_path:'',backdropUrl:m.backdrop_path?'https://image.tmdb.org/t/p/w1280'+m.backdrop_path:'',description:m.overview||'',year:Number((m.release_date||m.first_air_date||'').slice(0,4))||null,rating:m.vote_average||null,language:m.original_language||'',provider:'TMDB'},update:{title:m.title||m.name||'Untitled',description:m.overview||'',rating:m.vote_average||null}});
   n++;
  } }
 return n;
}
