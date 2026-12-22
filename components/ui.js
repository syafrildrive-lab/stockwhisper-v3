import {byId,rp,pct,cls} from "@/lib/data";
export function Badges({list}){return <span className="badges">{list.map(id=>
 <em key={id}>{byId(id)?.nama||id}</em>)}</span>;}
export function Row({s,right}){return <div className="row">
 <div className="tk"><b>{s.ticker}</b><small>{s.nama}</small></div>
 <div className="pr"><b>{rp(s.price)}</b><span className={cls(s.chg)}>{pct(s.chg)}</span></div>
 {right&&<div className="metric">{right}</div>}
</div>;}
export function SkorBar({skor}){return <div className="skorbar">
 <i style={{width:skor+"%"}}/><b>{skor}</b></div>;}