export type Objective={mode:string;symbols:string[];direction:string;observation:string;intent_version?:string;capital:number|null;max_loss:number|null;gain:number|null;days:number|null;fee_per_contract:number|null;context_requested:boolean};
export type CalibrationDraft={objective:Objective;timingChosen:boolean;requestId:string};
export const DRAFT_KEY='fidelis-calibration-v1';
export function freshCalibration():CalibrationDraft{return {objective:{mode:'Conviction',symbols:[],direction:'',observation:'',intent_version:'3.1',capital:null,max_loss:null,gain:null,days:null,fee_per_contract:null,context_requested:false},timingChosen:false,requestId:crypto.randomUUID().replaceAll('-','')}}
export function readObjective(raw:unknown):Objective{
 if(!raw||typeof raw!=='object')throw Error('Invalid calibration');
 const v=raw as Record<string,unknown>,base=freshCalibration().objective;
 if(!Array.isArray(v.symbols)||v.symbols.length>2||!v.symbols.every(s=>s==='SPY'||s==='QQQ')||new Set(v.symbols).size!==v.symbols.length)throw Error('Invalid markets');
 if(v.direction!==undefined&&!['','up','down','sideways'].includes(v.direction as string))throw Error('Invalid direction');
 if(v.days!==undefined&&v.days!==null&&(!Number.isInteger(v.days)||Number(v.days)<14||Number(v.days)>180))throw Error('Invalid timing');
 if(v.observation!==undefined&&(typeof v.observation!=='string'||v.observation.length>4000))throw Error('Invalid observation');
 for(const k of ['capital','max_loss','gain','fee_per_contract'])if(v[k]!==undefined&&v[k]!==null&&(typeof v[k]!=='number'||!Number.isFinite(v[k])))throw Error('Invalid saved preference');
 return {...base,symbols:['SPY','QQQ'].filter(x=>(v.symbols as string[]).includes(x)),direction:(v.direction as string)??'',days:(v.days as number|null)??null,observation:(v.observation as string)??'',context_requested:v.context_requested===true,
 capital:(v.capital as number|null)??null,max_loss:(v.max_loss as number|null)??null,gain:(v.gain as number|null)??null,fee_per_contract:(v.fee_per_contract as number|null)??null};
}
export function loadCalibration():CalibrationDraft{
 try{const v=JSON.parse(sessionStorage.getItem(DRAFT_KEY)??'null');if(v&&/^[a-f0-9]{32}$/.test(v.requestId))return {objective:readObjective(v.objective),timingChosen:v.timingChosen===true,requestId:v.requestId}}catch{/* Invalid local drafts never become selected intent. */}
 return freshCalibration();
}
export function calibrationReady(o:Objective,timingChosen:boolean){return o.symbols.length>0&&['up','down'].includes(o.direction)&&timingChosen&&o.observation.length<=4000&&(o.days===null||(Number.isInteger(o.days)&&o.days>=14&&o.days<=180))}
export function intentSummary(o:Objective,timingChosen:boolean){return `${o.symbols.join(' + ')||'Choose a market'} · ${o.direction==='up'?'Upward':o.direction==='down'?'Downward':'Choose a direction'} · ${!timingChosen?'Choose timing':o.days===null?'Help me explore timing':`About ${o.days} calendar days`}`}
