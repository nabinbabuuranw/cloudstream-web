import {PrismaClient} from '@prisma/client'; import bcrypt from 'bcryptjs';
const db=new PrismaClient();
const OFFICIAL='https://raw.githubusercontent.com/recloudstream/extensions/master/repo.json';
async function main(){
 const email=process.env.ADMIN_EMAIL||'admin@cloudstream.local';
 const pass=process.env.ADMIN_PASSWORD;
 if(pass){
  await db.user.upsert({where:{email},create:{name:'Admin',email,passwordHash:await bcrypt.hash(pass,10),role:'ADMIN'},update:{role:'ADMIN'}});
  console.log('admin seeded:',email);
 } else {
  console.log('ADMIN_PASSWORD not set — admin user NOT seeded (no default password). Use POST /api/admin/setup after deploy.');
 }
 await db.repository.upsert({where:{url:OFFICIAL},create:{url:OFFICIAL,name:'Cloudstream providers repository'},update:{}});
 console.log('official repository registered (sync via UI/API or scheduler)');
 // Labelled dev fixtures (metadata only, no playback) until TMDB key configured
 const fixtures=[
  ['fixture:movie:1','Example Movie (Dev Fixture)','movie',2024,['Drama'],7.5,'Labelled development fixture. Add TMDB_API_KEY for the real live catalog.'],
  ['fixture:series:1','Example Series (Dev Fixture)','series',2023,['Drama'],8.1,'Labelled development fixture series with sample episodes.'],
  ['fixture:anime:1','Example Anime (Dev Fixture)','anime',2024,['Animation'],8.4,'Labelled development fixture anime entry.'],
 ];
 for(const [ext,title,type,year,genres,rating,desc] of fixtures){
  const item=await db.mediaItem.upsert({where:{externalId:ext},create:{externalId:ext,source:'fixture',title,type,year,genres:JSON.stringify(genres),rating,description:desc,provider:'Dev Fixtures',cast:JSON.stringify(['Fixture Actor']),director:'Fixture Director',runtime:95},update:{}});
  if(type!=='movie')for(let n=1;n<=3;n++)await db.episode.upsert({where:{mediaId_season_number:{mediaId:item.id,season:1,number:n}},create:{mediaId:item.id,season:1,number:n,title:'Episode '+n},update:{}});
 }
 console.log('fixtures seeded:',fixtures.length);
 // Real Internet Archive public-domain import (skip when already imported)
 if(await db.mediaItem.count({where:{source:'internet-archive'}})>=20){console.log('IA titles already imported, skipping');}
 else try{
  const r=await fetch('https://archive.org/advancedsearch.php?q=collection:feature_films+AND+mediatype:movies&fl[]=identifier,title,year,description&rows=24&sort[]=downloads+desc&output=json');
  const j=await r.json(); let n=0;
  for(const d of j.response?.docs||[]){
   const meta=await (await fetch(`https://archive.org/metadata/${d.identifier}`)).json().catch(()=>null);
   const file=(meta?.files||[]).find(f=>/\.mp4$/i.test(f.name)&&Number(f.size||0)<2e9);
   const item=await db.mediaItem.upsert({where:{externalId:'ia:'+d.identifier},create:{externalId:'ia:'+d.identifier,source:'internet-archive',title:d.title||d.identifier,type:'movie',posterUrl:`https://archive.org/services/img/${d.identifier}`,description:typeof d.description==='string'?d.description.slice(0,1000):'',year:d.year?Number(d.year):null,provider:'Internet Archive'},update:{title:d.title||d.identifier}});
   if(file){const url=`https://archive.org/download/${d.identifier}/${encodeURIComponent(file.name)}`;
    if(!(await db.playbackSource.findFirst({where:{mediaId:item.id,url}})))
     await db.playbackSource.create({data:{mediaId:item.id,label:'Internet Archive MP4',url,kind:'mp4',authorizedNote:'Internet Archive item — verify item license on archive.org'}});}
   n++;
  }
  console.log('internet archive titles imported:',n);
 }catch(e){console.log('IA import skipped (network):',e.message)}
}
main().finally(()=>db.$disconnect());
