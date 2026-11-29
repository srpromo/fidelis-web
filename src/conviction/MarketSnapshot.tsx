import {performanceStyle,pathChange} from '../performance';
import type {Quote} from './CalibrationSession';
const money=(v:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(v);
export function MarketSnapshot({quote:q}:{quote?:Quote}){
 if(!q)return <span className="market-snapshot"><small>Loading dated market evidence…</small></span>;
 const points=q.chart??[],lo=Math.min(...points.map(p=>p.price)),hi=Math.max(...points.map(p=>p.price)),first=points[0]?Date.parse(points[0].at):0,last=points.length?Date.parse(points[points.length-1].at):0;
 const xy=(p:{at:string;price:number})=>`${8+264*(Date.parse(p.at)-first)/Math.max(1,last-first)},${72-56*(p.price-lo)/Math.max(.01,hi-lo)}`;
 const segments:string[][]=[];points.forEach((p,i)=>{if(!i||Date.parse(p.at)-Date.parse(points[i-1].at)>5*60000)segments.push([]);segments[segments.length-1].push(xy(p))});
 const delta=pathChange(points.map(p=>p.price));
 const current=q.chart_status==='CURRENT_SESSION_REFERENCE';
 return <span className="market-snapshot">
 <span className="market-close" style={performanceStyle(q.change)}>{q.last!==null?money(q.last):'Close unavailable'}<small>End-of-day close · {q.session_date??'date unavailable'}</small></span>
 <span className="market-change" style={performanceStyle(q.change)}>{q.change!==null&&q.change_percentage!==null?`${q.direction} ${q.change>0?'+':''}${money(q.change)} (${q.change_percentage>0?'+':''}${q.change_percentage.toFixed(2)}%)`:'Change unavailable'}<small>From preceding session · split-aware price change</small></span>
 {points.length>1?<><svg style={{...performanceStyle(delta),fill:'currentColor'}} viewBox="0 0 280 84" role="img" aria-label={`${q.symbol} ${q.chart_date} actual 5-minute reference prices`}><path d="M8 79H272" className="path-axis"/>{segments.map((p,i)=><polyline key={i} points={p.join(' ')} fill="none" stroke="currentColor" strokeWidth="1.6"/>)}{points.map((p,i)=><circle key={i} cx={xy(p).split(',')[0]} cy={xy(p).split(',')[1]} r="1"/>)}</svg><small>{current?'Current session':'Completed session'} · {q.chart_date} · 5 min</small><small style={performanceStyle(delta)}>{delta===null?'Change unavailable':delta>0?'↑ Up':delta<0?'↓ Down':'Flat'} from first displayed bar</small><small>Reference {money(points[points.length-1].price)} · {new Date(points[points.length-1].at).toLocaleTimeString('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'})} ET</small></>:<span className="market-chart-unavailable">Intraday chart unavailable<small>{q.chart_date??'Session date unavailable'} · no invented price path</small></span>}
 <small className="market-source">Tiingo · derived intraday reference data</small>
 </span>
}
