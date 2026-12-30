// Exercise the startup policy as arithmetic. No device performance is inferred.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
const read=path=>readFileSync(path,'utf8');
const realm={seamSpec:JSON.parse(read('factories/portal.nexus'))};
runInNewContext(read('display.js')+'\n'+read('portal.js'),realm);
const cases=[
 [390,3,true,false,960],[849,2,true,false,960],[850,1,true,false,1280],
 [1366,1,true,false,1376],[1280,1.25,true,false,1600],
 [1920,2,true,false,1920],[3440,1,true,false,1920],
 [1440,2,true,true,960],[1440,2,false,true,640]
];
for(const [width,dpr,gl,software,expected] of cases){
 const value=realm.startupWidth(width,dpr,gl,software);
 assert.equal(value,expected);
 assert(Number.isInteger(value*9/16));
}
const matrix=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
for(const [w,h] of [[960,540],[1920,1080]]){
 assert.deepEqual([...realm.portalScissor(matrix,[.5,-.5,.5],w,h)],[w/4-5,h/4-5,w/2+10,h/2+10]);
 const offscreen=matrix.slice();offscreen[12]=3;
 assert.equal(realm.portalScissor(offscreen,[.5,-.5,.5],w,h),null);
 const crossing=matrix.slice();crossing[3]=4;
 assert.deepEqual([...realm.portalScissor(crossing,[.5,-.5,.5],w,h)],[0,0,w,h]);
}
const html=read('game.html');
for(const source of ['display.js','raster.js','portal.js'])assert(html.includes(read(source)));
assert(!html.includes('#include "'));
const rows=cases.map(([cssWidth,density,webgl,software,expectedWidth])=>
 ({cssWidth,density,webgl,software,expectedWidth}));
const result={source:createHash('sha256').update(html).digest('hex'),scope:'Policy and opening projection only',rows,clipCases:6};
writeFileSync('evidence/sharp-grid.json',JSON.stringify(result,null,2)+'\n');
console.log('startup sizing and aperture projection passed');