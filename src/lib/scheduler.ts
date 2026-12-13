// In-process scheduler fallback. Production: BullMQ + Redis worker (see DEPLOYMENT.md) calling the same syncDueRepositories().
let started=false;
export function startScheduler(){
 if(started||process.env.DISABLE_SCHEDULER==='1')return; started=true;
 const tick=async()=>{ try{ const {syncDueRepositories}=await import('./repository'); await syncDueRepositories(); }catch(e){console.error('[scheduler]',e)} };
 setTimeout(tick,15_000);
 setInterval(tick,30*60_000); // checks every 30m; per-repo interval default 6h
}
