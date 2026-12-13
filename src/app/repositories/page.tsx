import {db} from '@/lib/db'; import RepoManager from '@/components/RepoManager'; import {currentUser} from '@/lib/auth';
export const dynamic='force-dynamic'; export const metadata={title:'Repositories'};
export default async function Page(){
 const u=await currentUser().catch(()=>null);
 const repos=await db.repository.findMany({include:{plugins:{select:{id:true}},syncRuns:{orderBy:{startedAt:'desc'},take:5}},orderBy:{createdAt:'asc'}});
 return <div className="mt-6"><h1 className="text-2xl font-bold">Repository Manager</h1>
 <p className="text-slate-400 text-sm mt-2 max-w-3xl">Repositories are parsed as <b>metadata only</b> (repo.json → pluginLists → plugins.json). Android/Kotlin extension code (.cs3/.jar) is never downloaded or executed. URLs must be public HTTPS; private IPs and localhost are blocked.</p>
 <RepoManager repos={JSON.parse(JSON.stringify(repos))} isAdmin={u?.role==='ADMIN'}/></div>}
