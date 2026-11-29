import type {CSSProperties,ReactNode} from 'react';
import './performance.css';
export function performanceSign(value:unknown):'positive'|'negative'|'neutral'{
 const n=typeof value==='number'?value:typeof value==='string'&&value.trim()!==''?Number(value):NaN;
 return Number.isFinite(n)&&n!==0?n>0?'positive':'negative':'neutral';
}
export function performanceStyle(value:unknown):CSSProperties{return {color:`var(--performance-${performanceSign(value)})`}}
export function pathChange(values:number[]|null|undefined){return values&&values.length>1&&values.every(Number.isFinite)?values[values.length-1]-values[0]:null}
export function PerformanceValue({value,children}:{value:unknown;children:ReactNode}){return <span data-performance={performanceSign(value)} style={performanceStyle(value)}>{children}</span>}
