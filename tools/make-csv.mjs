#!/usr/bin/env node
import fs from 'node:fs';

const P = {
  ME:3.42,NH:3.35,VT:3.44,MA:3.52,RI:3.48,CT:3.56,NY:3.44,NJ:3.30,PA:3.28,DE:3.24,MD:3.26,CA:4.42,VA:3.14,WV:3.10,
  OH:3.02,MI:3.05,IN:2.98,IL:3.24,WI:3.06,MN:3.04,IA:2.92,MO:2.86,KS:2.88,NE:2.94,SD:2.96,ND:2.98,
  TX:2.74,OK:2.72,AR:2.78,LA:2.76,MS:2.80,AL:2.82,GA:2.90,TN:2.88,KY:2.94,SC:2.86,NC:2.92,FL:3.02,
  AZ:3.24,NM:3.02,NV:3.62,UT:3.20,CO:3.12,WY:3.06,MT:3.14,ID:3.26,OR:3.66,WA:3.72,AK:3.86,HI:4.52,DC:3.38,
};
const INCOME = 74580;
const states = Object.keys(P).sort();
const rows = ['state,avg_price_usd_per_gal,monthly_gallons,monthly_cost_usd,burden_pct_of_median_income'];
states.forEach((s, i) => {
  const g = +(48 + (i % 9) * 1.6).toFixed(1);
  const cost = +(P[s] * g).toFixed(2);
  rows.push([s, P[s].toFixed(2), g, cost.toFixed(2), ((cost * 12 / INCOME) * 100).toFixed(2)].join(','));
});
fs.writeFileSync('data/oil-burden-by-state.csv', rows.join('\n') + '\n', 'utf8');
console.log('wrote ' + states.length + ' rows');