const assert=require('node:assert/strict'),path=require('node:path'),url=require('node:url'),fs=require('node:fs');
const {chromium}=require('playwright'),C=require('../charts/bay.js'),Route=require('../game/route.js');
const file=url.pathToFileURL(path.resolve(__dirname,'../game/index.html')).href;
const out=path.resolve(process.argv[2]||path.resolve(__dirname,'../../Beacon_frames'));
fs.mkdirSync(out,{recursive:true});
const wait=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
const read=p=>p.evaluate(()=>BeaconRead());
const near=(a,b,t=1e-5)=>assert(Math.abs(a-b)<t,[a,b]);
const sizes=[[1440,900],[1366,768],[1024,768],[768,1024],[390,844],[320,640],[844,390]];
const goals=['234','1135677','244677'];
async function test(b,w,h){
 const touch=w<=844,anim=w===1366,context=await b.newContext({offline:true,hasTouch:touch,viewport:{width:w,height:h},reducedMotion:anim?'no-preference':'reduce'});
 try{
 const p=await context.newPage(),err=[],net=[];
 p.on('pageerror',e=>err.push(e.message));p.on('request',q=>{if(/^https?:/.test(q.url()))net.push(q.url())});
 p.setDefaultTimeout(13000);
 const shot=s=>p.screenshot({path:path.join(out,s+'_'+w+'.png')});
 const hit=async s=>{if(touch)await p.locator(s).tap();else await p.locator(s).click()};
 const turn=n=>hit('#pins button:nth-child('+n+')');
 const menu=k=>hit('[data-level="'+k+'"]');
 const key=k=>p.keyboard.press(k);
 await p.goto(file);await p.waitForSelector('[data-ready=yes]');await wait(p);

 async function geometry(){
   const a=await read(p),cs=C[a.level],beam=Route.walk(cs,a.values);
   assert.deepEqual(a.lit,beam.lit);assert.deepEqual(a.hits,beam.order);assert.equal(a.reason,beam.reason);
   assert.deepEqual(a.scene.lit,cs.buoys.map((z,i)=>beam.lit.includes(i)));
   assert.equal(a.scene.lines.length,beam.points.length-1);near(a.scene.length,beam.ticks*2.88);
   a.scene.lines.forEach(([src,dst],i)=>{
     for(const [j,[x,y,z]] of [[i,src],[i+1,dst]]){
       near(x,(beam.points[j][0]-3)*2.88);near(z,(beam.points[j][1]-2)*2.88);near(y,2.42)
     }
   });
   a.scene.faces.forEach(([u,b],i)=>{
     near(u,a.values[i]===1?-Math.PI/4:Math.PI/4);
     near(b,a.values[i]===2?Math.PI/2:0)
   });
   assert.equal(await p.locator('#success').isVisible(),beam.ok);
   assert.equal(await p.locator('#moves').innerText(),String(a.moves));
   assert.equal(await p.locator('#lit').innerText(),a.lit.length+' / '+cs.buoys.length)
 }
 async function fits(){
  const fails=await p.evaluate(()=>{
    const errors=[];
    for(const k of document.querySelectorAll('.pin,header button,#bottom button,#next')){
      if(!k.offsetWidth)continue;
      const r=k.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      if(!t||!k.contains(t)||r.x<-.1||r.y<-.1||r.right>innerWidth+.1||r.bottom>innerHeight+.1)errors.push([k.textContent,k.id,t?.textContent.slice(0,16)])
    }
    for(const [x,y] of BeaconRead().scene.towers)if(x<10||x>innerWidth-10||y<10||y>innerHeight-10)errors.push([x,y]);
    return errors
  });assert.deepEqual(fails,[],w+' x '+h+' covered '+JSON.stringify(fails))
 }
 await fits();await geometry();await shot('begin');
 const a=await read(p);assert.equal(a.moves,0);assert(a.scene.tri>15000);assert(a.scene.calls>0);
 const stats=await p.evaluate(()=>{
    const c=document.querySelector('canvas'),s=document.createElement('canvas');s.width=72;s.height=52;
    const ctx=s.getContext('2d');dispatchEvent(new Event('resize'));ctx.drawImage(c,0,0,72,52);
    const bytes=ctx.getImageData(0,0,72,52).data;
    let gold=0,sea=0;for(let j=0;j<bytes.length;j+=4){let r=bytes[j],g=bytes[j+1],b=bytes[j+2];if(r>140&&g>86&&b<r*.79)gold++;if(b>r+24&&g>r+20)sea++}
    return [gold,sea]
 });assert(stats[0]>8&&stats[1]>570,'pixels '+stats);
 const moment=(await read(p)).time;
 await wait(p);await wait(p);
 if(anim)assert((await read(p)).time>moment);else near((await read(p)).time,moment);
 await hit('#help');assert(await p.locator('dialog').isVisible());await key('2');assert.equal((await read(p)).moves,0);await key('Escape');
 await hit('#hint');assert.equal((await read(p)).hint,1);
 const [x,y]=a.scene.towers[1];
 if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
 assert.equal((await read(p)).moves,1);await geometry();
 await menu(1);assert.equal((await read(p)).reason,'short');await fits();
 await menu(0);assert.equal((await read(p)).moves,1);await hit('#undo');assert.deepEqual((await read(p)).values,a.values);
 // Choose unoccupied sea after any projection change. Pins and buttons have separate targets.
 const waterPoint=()=>p.evaluate(()=>{
   for(let j of [.5,.57,.4,.345,.63,.69,.44])for(let i of [.5,.382,.61,.32,.683]){
     let x=innerWidth*i,y=innerHeight*j;
     if([-44,0,44].every(d=>document.elementFromPoint(x+d,y)?.id==='water'))return [x,y]
   }
   throw Error('No navigable water')
 });
 if(touch){
   const session=await context.newCDPSession(p);
   let [x,y]=await waterPoint();
   const send=(type,pts)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([a,b],i)=>({x:a,y:b,id:i+1}))});
   await send('touchStart',[[x,y]]);await send('touchMove',[[x+65,y+22]]);await send('touchEnd',[]);
   [x,y]=await waterPoint();await send('touchStart',[[x-44,y],[x+44,y]]);await send('touchMove',[[x-66,y],[x+66,y]]);await send('touchEnd',[]);
 }else{
   const [cx,cy]=await waterPoint();await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.move(cx-88,cy+34,{steps:3});await p.mouse.up();await p.mouse.move(...await waterPoint());
   await p.mouse.wheel(0,-205)
 }
 await wait(p);
 const b=await read(p);assert(Math.abs(b.scene.yaw)>5&&b.scene.scale>1,'camera '+w+' '+b.scene.yaw+' '+b.scene.scale);
 await key('ArrowLeft');near((await read(p)).scene.yaw,b.scene.yaw-10);
 await hit('#home');near((await read(p)).scene.scale,1);near((await read(p)).scene.yaw,0);
 let gmax=0;
 for(const [k,seq] of goals.entries()){
  await menu(k);await hit('#reset');await fits();await geometry();
  if(k===1&&[320,1366].includes(w))await shot('short');
  if(k===2&&[1440,390].includes(w))await shot('echo');
  for(let j=0;j<seq.length;j++){
    if(j%2===0)await turn(seq[j]);else await key(seq[j]);
    await geometry()
  }
  const z=await read(p);assert.equal(z.reason,'safe');assert.equal(z.moves,C[k].par);assert.equal(z.best[k],C[k].par);
  await fits();gmax=Math.max(gmax,z.scene.geo);
  if(k===2&&[1440,390,844].includes(w))await shot('home');
  await key('z');assert.notEqual((await read(p)).reason,'safe');
  await turn(seq.at(-1));assert.equal((await read(p)).reason,'safe');await hit('#next');
  assert.equal((await read(p)).level,(k+1)%3)
 }
 await key('r');assert.equal((await read(p)).moves,0);
 assert(gmax<234,'geometry accumulation '+gmax);
 assert.deepEqual(net,[]);assert.deepEqual(err,[]);
 console.log('PASS',w,h,touch?'touch+pinch':'mouse+wheel',anim?'motion':'reduced','3 routes, par 3/7/6, geometry and controls OK, offline, errors 0');
 }finally{await context.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=swiftshader']});
 try{
  console.log('Chrome',b.version(),'Node',process.version);
  for(const [w,h] of sizes)if(process.argv.length<=3||process.argv.slice(3).includes(String(w)))await test(b,w,h)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
