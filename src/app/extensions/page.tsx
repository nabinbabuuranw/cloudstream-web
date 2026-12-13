import {db,parseArr} from '@/lib/db'; import ExtensionList from '@/components/ExtensionList'; import {currentUser} from '@/lib/auth'; import {compatibilityLabel,registry} from '@/providers/adapters';
export const dynamic='force-dynamic'; export const metadata={title:'Extensions'};
export default async function Page(){
 const u=await currentUser().catch(()=>null);
 const rows=await db.providerPlugin.findMany({include:{repository:true},orderBy:{name:'asc'}});
 const plugins=rows.map(p=>({...p,authors:parseArr(p.authors),tvTypes:parseArr(p.tvTypes),repositoryName:p.repository.name||p.repository.url,compatibilityLabel:compatibilityLabel(p.compatibility)}));
 const supported=plugins.filter(p=>p.compatibility==='native-adapter-available').length;
 return <div className="mt-6"><h1 className="text-2xl font-bold">Extensions / Providers</h1>
 <p className="text-slate-400 text-sm mt-2 max-w-3xl">Compatibility report: {plugins.length} Android providers known, {supported} with a native web adapter, {plugins.length-supported} honestly marked unsupported on web. Kotlin/JVM plugins cannot run in a browser and are never executed server-side.</p>
 <div className="card p-4 mt-4"><h2 className="font-semibold">Native web providers (TypeScript adapters)</h2>
 {registry.map(p=><div key={p.id} className="text-sm mt-2 flex gap-2"><span className="badge bg-emerald-900">active</span>{p.name}</div>)}</div>
 <ExtensionList plugins={JSON.parse(JSON.stringify(plugins))} isAdmin={u?.role==='ADMIN'}/></div>}
