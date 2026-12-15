// Exercise the CPU worker in an isolated JS context without a browser.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class ImageData {
  constructor(w,h){ this.width=w;this.height=h;this.data=new Uint8ClampedArray(w*h*4) }
}
let output;
const ctx=vm.createContext({
  ImageData,postMessage(data){output=data},
  importScripts(...files){for(const f of files)run(fs.readFileSync(f.split('?')[0],'utf8'))}
});
const run=code=>vm.runInContext(code,ctx);
run(fs.readFileSync('raster-worker.js','utf8'));
run(fs.readFileSync('models.js','utf8'));
run(fs.readFileSync('world.js','utf8'));
run(fs.readFileSync('harbor.js','utf8'));
run(`
 const map=city(null),auto=automobile(0,0).upload(null);
 const geometry=[...map,auto].map((o,id)=>({id,x:o.x,z:o.z,far:o.far,cpu:o.cpu}));
 const data={w:480,h:360,c:camera([237.7,1.8,47.9],[240.7,2.1,42],4/3,.89),
   time:0,light:1,geometry,area:map.map((_,i)=>i),actors:[[map.length,242,0,42,0]]};
 onmessage({data});
`);
const cover=new Uint32Array(output.buffer);
assert.equal(cover.length,480*360);
assert(new Set(cover).size>500);
run('data.geometry=[];data.actors[0][1]=244;onmessage({data})');
assert(cover.some((c,i)=>c!==new Uint32Array(output.buffer)[i]));
run('data.w=320;data.h=480;data.light=.35;onmessage({data})');
assert.equal(output.buffer.byteLength,320*480*4);
console.log('Worker rendered the coast, refreshed moving geometry and handled resizing.');
