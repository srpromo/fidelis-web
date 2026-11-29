import {useEffect,useState} from 'react';
export type TimingSnapshot={type:string;version:number;snapshot_at:string;input_sha256:string;output_sha256:string;event_definition:string;basis:string;points:{date:string;days:number;values:Record<string,{reference_price:number;probability:number;p10:number;p50:number;p90:number}>}[]};
export function TimingTool({snapshot,selected,initialDate,disabled,onCommit}:{snapshot:TimingSnapshot;selected?:string;initialDate?:string;disabled:boolean;onCommit:(date:string)=>Promise<void>}){
 const [index,setIndex]=useState(0);
 useEffect(()=>{setIndex(Math.max(0,snapshot.points.findIndex(p=>p.date===(selected??initialDate))))},[snapshot.output_sha256,selected,initialDate]);
 const point=snapshot.points[index];if(!point)return <p>No supported timing points in this snapshot.</p>;
 const symbols=Object.keys(point.values),colors=['#7892ff','#b7bece'];
 const x=(i:number)=>50+(snapshot.points[i].days-snapshot.points[0].days)*600/Math.max(1,snapshot.points.at(-1)!.days-snapshot.points[0].days),y=(p:number)=>190-p*150;
 return <section className="timing-tool" aria-label="Underlying time comparison"><span className="overline">First finding · explore time</span><h2>What changes if you allow more time?</h2><p>{snapshot.event_definition}</p>
 <svg viewBox="0 0 700 240" role="img" aria-label="Estimated terminal directional probability across supported dates"><line x1="50" x2="650" y1="190" y2="190" stroke="#555"/>{[0,.5,1].map(p=><g key={p}><line x1="50" x2="650" y1={y(p)} y2={y(p)} stroke="#262626"/><text x="5" y={y(p)+4}>{p*100}%</text></g>)}{symbols.map((s,j)=><g key={s}><polyline fill="none" stroke={colors[j]} strokeWidth="2" points={snapshot.points.map((p,i)=>`${x(i)},${y(p.values[s].probability)}`).join(' ')}/><circle cx={x(index)} cy={y(point.values[s].probability)} r="5" fill={colors[j]}/></g>)}<line x1={x(index)} x2={x(index)} y1="30" y2="195" stroke="#a5a198" strokeDasharray="3 5"/><text x="50" y="225">{snapshot.points[0].date}</text><text x="650" y="225" textAnchor="end">{snapshot.points.at(-1)!.date}</text></svg>
 <label>Explore supported timing<input type="range" min="0" max={snapshot.points.length-1} step="1" value={index} aria-valuetext={`${point.days} days, ${point.date}`} onChange={e=>setIndex(+e.target.value)}/></label>
 <p className="timing-selection" aria-live="polite">{point.date} · {point.days} calendar days from the snapshot{point.date===selected?' · Saved choice':' · Preview only'}</p>
 <div className="conviction-grid">{symbols.map((s,j)=>{const v=point.values[s];return <article key={s}><h3 style={{color:colors[j]}}>{s} · {(v.probability*100).toFixed(1)}% model estimate</h3><p>Reference ${v.reference_price.toFixed(2)}. Terminal price: 10th ${v.p10.toFixed(2)}, median ${v.p50.toFixed(2)}, 90th ${v.p90.toFixed(2)}.</p></article>})}</div>
 <p>More time widens the modeled range of outcomes. It does not guarantee a favorable move. This snapshot does not price extra option time or estimate option profit.</p>
 <button className="conviction-primary" disabled={disabled||point.date===selected} onClick={()=>void onCommit(point.date)}>{selected?'Revise saved timing':'Save this timing'} · no provider calls</button>
 <p className="conviction-note">Calculated from saved evidence dated {snapshot.snapshot_at}. Preview and reopening reuse that snapshot; a saved date is not a live quote.</p>
 <details><summary>Timing method & snapshot identity</summary><p>{snapshot.basis}</p><p>{snapshot.type} v{snapshot.version}</p><p>Input {snapshot.input_sha256}<br/>Output {snapshot.output_sha256}</p></details></section>
}
