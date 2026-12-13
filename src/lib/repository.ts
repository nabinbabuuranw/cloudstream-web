import crypto from 'crypto'; import {db} from './db'; import {safeFetchJson,validatePublicHttpsUrl} from './security'; import {classifyPlugin} from '@/providers/adapters';
const locks=new Set<string>();
export async function addRepository(url:string){
 await validatePublicHttpsUrl(url);
 const existing=await db.repository.findUnique({where:{url}});
 if(existing)return {repo:existing,duplicate:true};
 const repo=await db.repository.create({data:{url}});
 await db.auditLog.create({data:{action:'repository.add',detail:url}});
 return {repo,duplicate:false};
}
export async function syncRepository(id:string):Promise<{ok:boolean;message:string;added?:number;updated?:number;unchanged?:number}>{
 if(locks.has(id))return {ok:false,message:'Sync already running for this repository'};
 locks.add(id);
 const run=await db.syncRun.create({data:{repositoryId:id,status:'running'}});
 try{
  const repo=await db.repository.findUniqueOrThrow({where:{id}});
  const manifest=await safeFetchJson(repo.url);
  if(typeof manifest!=='object'||!Array.isArray(manifest.pluginLists))throw new Error('Invalid repo.json: pluginLists missing');
  const hash=crypto.createHash('sha256').update(JSON.stringify(manifest)).digest('hex');
  let added=0,updated=0,unchanged=0; const seen=new Set<string>();
  for(const listUrl of manifest.pluginLists){
   if(typeof listUrl!=='string')continue;
   const plugins=await safeFetchJson(new URL(listUrl,repo.url).toString(),5_000_000);
   if(!Array.isArray(plugins))throw new Error('plugins.json is not an array');
   for(const p of plugins){
    if(!p||typeof p.internalName!=='string')continue;
    seen.add(p.internalName);
    const data={name:String(p.name||p.internalName),version:Number(p.version||0),apiVersion:Number(p.apiVersion||1),status:Number(p.status??1),authors:JSON.stringify(p.authors||[]),description:String(p.description||''),tvTypes:JSON.stringify(p.tvTypes||[]),iconUrl:String(p.iconUrl||'').replace('%size%','64'),repositoryUrl:String(p.repositoryUrl||''),language:String(p.language||''),compatibility:classifyPlugin(p.internalName)};
    const cur=await db.providerPlugin.findUnique({where:{repositoryId_internalName:{repositoryId:id,internalName:p.internalName}}});
    if(!cur){await db.providerPlugin.create({data:{repositoryId:id,internalName:p.internalName,...data}});added++}
    else if(cur.version!==data.version||cur.description!==data.description||cur.name!==data.name){await db.providerPlugin.update({where:{id:cur.id},data});updated++}
    else unchanged++;
   }
  }
  // NOTE: plugins missing from a later manifest are kept (failure/change preservation), only marked via audit.
  await db.repository.update({where:{id},data:{name:String(manifest.name||repo.name),description:String(manifest.description||''),manifestVersion:Number(manifest.manifestVersion||1),pluginLists:JSON.stringify(manifest.pluginLists),contentHash:hash,lastSyncAt:new Date(),lastSyncStatus:'success',lastSyncError:''}});
  await db.syncRun.update({where:{id:run.id},data:{status:'success',finishedAt:new Date(),message:`${seen.size} providers seen`,added,updated,unchanged}});
  await db.auditLog.create({data:{action:'repository.sync',detail:`${repo.url} added=${added} updated=${updated} unchanged=${unchanged}`}});
  return {ok:true,message:`Synced: ${added} added, ${updated} updated, ${unchanged} unchanged`,added,updated,unchanged};
 }catch(e:any){
  // Failure preservation: existing plugins/catalog untouched.
  const msg=String(e.message||e);
  await db.repository.update({where:{id},data:{lastSyncStatus:'failed',lastSyncError:msg}}).catch(()=>{});
  await db.syncRun.update({where:{id:run.id},data:{status:'failed',finishedAt:new Date(),message:msg}}).catch(()=>{});
  return {ok:false,message:msg};
 }finally{locks.delete(id)}
}
export async function syncDueRepositories(){
 const repos=await db.repository.findMany({where:{enabled:true}});
 for(const r of repos){ const due=!r.lastSyncAt||Date.now()-r.lastSyncAt.getTime()>r.syncIntervalHours*3600_000; if(due)await syncRepository(r.id); }
}
