import MediaCard from './MediaCard';
export default function Row({title,items}:{title:string;items:any[]}){ if(!items.length)return null; return (
<section className="mt-8"><h2 className="text-lg font-semibold mb-3">{title}</h2>
<div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">{items.map(m=><MediaCard key={m.id} m={m}/>)}</div></section>)}
