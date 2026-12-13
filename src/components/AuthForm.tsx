'use client'; import {useState} from 'react'; import {useRouter} from 'next/navigation';
export default function AuthForm({mode}:{mode:'login'|'register'}){
 const router=useRouter(); const [err,setErr]=useState(''); const [busy,setBusy]=useState(false);
 async function submit(e:any){ e.preventDefault(); setBusy(true); setErr('');
  const fd=new FormData(e.target);
  const r=await fetch('/api/auth/'+mode,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:fd.get('name'),email:fd.get('email'),password:fd.get('password')})});
  const j=await r.json().catch(()=>({})); setBusy(false);
  if(!r.ok){setErr(j.error||'Failed');return} router.push('/'); router.refresh(); }
 return <form onSubmit={submit} className="card p-6 mt-6 max-w-sm mx-auto space-y-3">
  <h1 className="text-xl font-bold">{mode==='login'?'Login':'Create account'}</h1>
  {mode==='register'&&<input name="name" required placeholder="Name" className="input"/>}
  <input name="email" type="email" required placeholder="Email" className="input"/>
  <input name="password" type="password" required minLength={8} placeholder="Password (min 8 chars)" className="input"/>
  {err&&<p className="text-red-400 text-sm">{err}</p>}
  <button className="btn w-full" disabled={busy}>{busy?'Please wait…':mode==='login'?'Login':'Register'}</button>
  <p className="text-sm text-slate-400 text-center">{mode==='login'?<a href="/register" className="text-sky-400">Create account</a>:<a href="/login" className="text-sky-400">Already have an account?</a>}</p>
 </form>}
