import {catalogAdapter,internetArchiveAdapter} from '@/providers/adapters';
export async function GET(req:Request){ const q=new URL(req.url).searchParams.get('q')||'';
 const [local,ia]=await Promise.all([catalogAdapter.search(q),internetArchiveAdapter.search(q).catch(()=>[])]);
 return Response.json({local,internetArchive:ia}); }
