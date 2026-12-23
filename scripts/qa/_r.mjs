import { chromium } from 'playwright';
import fs from 'fs';
const d='/workspace/softflow-logo', b=await chromium.launch(), p=await b.newPage();
const jobs=[['softflow-icon',1024,1024,'transparent'],['softflow-mark',1024,1024,'transparent'],['softflow-logo-horizontal',2400,0,'transparent'],['softflow-logo-horizontal-white',2400,0,'#6633D1'],['softflow-wordmark',2000,0,'transparent']];
for (const [n,w,h0,bg] of jobs){const svg=fs.readFileSync(`${d}/${n}.svg`,'utf8');const vb=svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);const h=h0||Math.round(w*vb[3]/vb[2]);
await p.setViewportSize({width:w,height:h});await p.setContent(`<html><body style="margin:0;background:${bg}">${svg.replace('<svg ',`<svg width="${w}" height="${h}" `)}</body></html>`);
await p.screenshot({path:`${d}/${n}.png`,omitBackground:bg==='transparent'});}
await b.close();
