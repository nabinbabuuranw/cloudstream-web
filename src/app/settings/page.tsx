import SettingsForm from '@/components/SettingsForm'; import {currentUser} from '@/lib/auth';
export const dynamic='force-dynamic'; export const metadata={title:'Settings'};
export default async function Page(){ const u=await currentUser().catch(()=>null);
 return <div className="mt-6"><h1 className="text-2xl font-bold">Settings</h1>
 <p className="text-slate-400 text-sm mt-2">{u?`Signed in as ${u.email} (${u.role})`:'Guest mode — preferences persist in this browser.'}</p>
 <SettingsForm loggedIn={Boolean(u)}/>
 {u&&<form action="/api/auth/logout" method="post" className="mt-5"><button className="btn2">Logout</button></form>}
 </div>}
