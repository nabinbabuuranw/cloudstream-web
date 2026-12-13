import Link from 'next/link'; import {Home,Search,Film,Tv,Sparkles,Bookmark,History,Puzzle,Database,Settings,Shield,LogIn} from 'lucide-react'; import {currentUser} from '@/lib/auth';
const links:[string,string,any][]=[['/','Home',Home],['/search','Search',Search],['/movies','Movies',Film],['/series','Series',Tv],['/anime','Anime',Sparkles],['/watchlist','Watchlist',Bookmark],['/history','History',History],['/extensions','Extensions',Puzzle],['/repositories','Repositories',Database],['/settings','Settings',Settings]];
export default async function Nav(){ const u=await currentUser().catch(()=>null); return (
<header className="sticky top-0 z-40 bg-[#0b0e13]/95 backdrop-blur border-b border-[#232c38]">
 <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
  <Link href="/" className="font-bold text-lg whitespace-nowrap">CloudStream <span className="text-sky-400">Web</span></Link>
  <nav className="hidden lg:flex gap-1 text-sm flex-1">{links.map(([h,l,Icon])=><Link key={h} href={h} className="px-2.5 py-1.5 rounded hover:bg-[#1a222d] flex items-center gap-1.5"><Icon size={15}/>{l}</Link>)}</nav>
  <div className="ml-auto flex gap-2 text-sm">{u?.role==='ADMIN'&&<Link href="/admin" className="btn2 flex items-center gap-1"><Shield size={15}/>Admin</Link>}{u?<span className="badge self-center">{u.email}</span>:<Link href="/login" className="btn flex items-center gap-1"><LogIn size={15}/>Login</Link>}</div>
 </div>
 <nav className="lg:hidden flex gap-1 px-3 pb-2 overflow-x-auto no-scrollbar text-[13px]">{links.map(([h,l])=><Link key={h} href={h} className="px-2.5 py-1.5 rounded bg-[#141a22] whitespace-nowrap">{l}</Link>)}</nav>
</header>)}
