import {render,screen,cleanup} from '@testing-library/react';
import {afterEach,it,expect} from 'vitest';
import {performanceSign,pathChange,PerformanceValue} from './performance';
afterEach(cleanup);
it('maps signed performance, keeping flat and unavailable neutral',()=>{
 for(const [value,sign] of [[5,'positive'],[-5,'negative'],[0,'neutral'],[null,'neutral'],[undefined,'neutral'],['','neutral'],['-2.3','negative'],[NaN,'neutral'],[Infinity,'neutral']] as const)expect(performanceSign(value)).toBe(sign);
 render(<><PerformanceValue value={5}>+5%</PerformanceValue><PerformanceValue value={-5}>−5%</PerformanceValue><PerformanceValue value={0}>Flat</PerformanceValue><PerformanceValue value={null}>Unavailable</PerformanceValue></>);
 for(const [label,sign] of [['+5%','positive'],['−5%','negative'],['Flat','neutral'],['Unavailable','neutral']])expect(screen.getByText(label)).toHaveAttribute('data-performance',sign);
 expect(pathChange([110,105,100])).toBe(-10);expect(pathChange([100,105,110])).toBe(10);expect(pathChange([100,100])).toBe(0);expect(pathChange([])).toBeNull();expect(pathChange([1,NaN])).toBeNull();
});
