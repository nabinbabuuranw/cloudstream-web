import './globals.css'; import Nav from '@/components/Nav'; import type {Metadata} from 'next';
export const metadata:Metadata={title:{default:'CloudStream Web — Unofficial Web Media Center',template:'%s | CloudStream Web'},description:'Unofficial CloudStream-inspired web media center. Metadata, trailers and authorized playback only.',robots:{index:true,follow:true}};
export default function Layout({children}:{children:React.ReactNode}){ return (
<html lang="en"><body><Nav/><main className="max-w-7xl mx-auto px-4 pb-16">{children}</main>
<footer className="border-t border-[#232c38] py-6 text-center text-xs text-slate-400 px-4">CloudStream Web is an unofficial, original web implementation — not affiliated with CloudStream. Android extensions are never executed. Playback is limited to authorized sources (public-domain / licensed / admin-configured). Metadata by TMDB when configured.</footer>
</body></html>)}
