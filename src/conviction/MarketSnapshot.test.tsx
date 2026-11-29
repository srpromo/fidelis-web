import {render,screen,fireEvent,within,cleanup} from '@testing-library/react';
import {afterEach,it,expect} from 'vitest';
import {CalibrationCanvas} from './CalibrationCanvas';
import {MarketSnapshot} from './MarketSnapshot';
import type {Quote,Feed} from './CalibrationSession';
import {freshCalibration} from './calibration';
afterEach(cleanup);
const quote:Quote={symbol:'SPY',last:102,change:2,change_percentage:2,direction:'Up',session_date:'2026-11-27',status:'END_OF_DAY',chart_date:'2026-11-27',chart_status:'COMPLETED_SESSION_REFERENCE',chart_as_of:'2026-11-27T14:45:00Z',interval_minutes:5,chart:[{at:'2026-11-27T14:30:00Z',price:100},{at:'2026-11-27T14:35:00Z',price:101},{at:'2026-11-27T14:45:00Z',price:102}]};
it('shows actual dated chart inside the selectable market tile and preserves gaps',()=>{let selection:string[]=[];const feed:Feed={state:'AVAILABLE',provider_requests:0,snapshot:{id:'fixture',quotes:[quote],source:'Tiingo',feed_entitlement:'Reference',retrieved_at:'2026-11-29'}};render(<CalibrationCanvas objective={freshCalibration().objective} timingChosen={false} feed={feed} onChange={v=>{selection=v.symbols??[]}} onTiming={()=>{}}/>);const tile=screen.getByRole('button',{name:'SPY'});expect(within(tile).getByText('$102.00')).toBeInTheDocument();expect(within(tile).getByText('Up +$2.00 (+2.00%)')).toBeInTheDocument();expect(within(tile).getByRole('img')).toHaveAttribute('aria-label','SPY 2026-11-27 actual 5-minute reference prices');expect(tile.querySelectorAll('polyline')).toHaveLength(2);fireEvent.click(within(tile).getByRole('img'));expect(selection).toEqual(['SPY'])});
it('does not invent a chart or change when data is absent',()=>{render(<MarketSnapshot quote={{...quote,chart:[],change:null,change_percentage:null}}/>);expect(screen.getByText('Change unavailable')).toBeInTheDocument();expect(screen.getByText('Intraday chart unavailable')).toBeInTheDocument();expect(screen.queryByRole('img')).not.toBeInTheDocument()});

it('colors the daily return and the intraday path by their own baselines',()=>{render(<MarketSnapshot quote={{...quote,change:-2,change_percentage:-2,direction:'Down'}}/>);expect(screen.getByText('$102.00').style.color).toBe('var(--performance-negative)');expect(screen.getByRole('img').style.color).toBe('var(--performance-positive)');expect(screen.getByText('↑ Up from first displayed bar')).toBeInTheDocument()});
