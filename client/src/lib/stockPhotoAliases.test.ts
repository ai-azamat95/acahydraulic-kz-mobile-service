import {describe,it,expect} from 'vitest';
import {mergeStock} from './stockSearch';

describe('evidenced stock photo identities in general catalog search',()=>{
 it('finds 68598 by both confirmed spellings without retaining the incorrect kit',()=>{
  for(const query of ['68598','068598']){const rows=mergeStock([],query).filter(row=>row.sku==='68598');expect(rows).toHaveLength(1);expect(rows[0].stockPath).toBe('/stock/68598/');expect(JSON.stringify(rows[0])).not.toMatch(/0?68347/);}
  for(const query of ['68347','068347'])expect(mergeStock([],query).some(row=>row.sku==='68598')).toBe(false);
 });
 it('accepts only the evidenced leading-zero shaft-kit alias',()=>{
  expect(mergeStock([],'068800').filter(row=>row.sku==='68800')).toHaveLength(1);
  expect(mergeStock([],'063421').some(row=>row.sku==='63421')).toBe(false);
 });
 it('keeps component/assembly and rod execution identities separate',()=>{
  const component=mergeStock([],'112.06.007.07');expect(component[0].sku).toBe('112.06.007.07');expect(component.filter(row=>row.sku==='112.06.007.07')).toHaveLength(1);expect(component.find(row=>row.sku==='112.06.007.07')?.stockPath).not.toBe(component.find(row=>row.sku==='212.06.707.07')?.stockPath);
  for(const query of ['211.24.625.01','211.24.625.04'])expect(mergeStock([],query).some(row=>row.sku==='211.24.625.03')).toBe(false);
 });
});
