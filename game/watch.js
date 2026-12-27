(()=>{
 const $=id=>document.getElementById(id),guide=$('guide'),status=$('status'),pins=$('pins'),target=$('target');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let level=0,hint=-1,route,stage,t=1,last=0,ready=false;
 const create=c=>({v:c.start.slice(),moves:[],used:0,best:null});
 const plays=BayCharts.map(create),menu=Array.from(document.querySelectorAll('[data-level]'));
 const map=()=>BayCharts[level],state=()=>plays[level];
 function layout(points,out,unit,buoys){
   const slim=innerWidth<=800||innerHeight<=520,w=innerWidth,h=innerHeight;
   const boxes=[...buoys,out],r=slim?19:22;
   const label=(e,x,y,m)=>{
     const xs=Math.max(m,Math.min(w-m,x)),ys=Math.max(18,Math.min(h-19,y));
     e.style.left=xs+'px';e.style.top=ys+'px';e.style.visibility=x<2||x>w-2||y<2||y>h-2?'hidden':'visible'
   };
   const offset=slim?(h<=520?24:29):Math.max(42,Math.min(63,19+w/unit*.48));
   points.forEach(([x,y],i)=>{
     let tx=x,ty=y-offset;
     if(ty<(h<521?53:h/w>1.137||w<=620?124:83)){tx=x-offset;ty=y-offset*.14}
     if(tx<r+8){tx=x+offset}
     // With a compressed projection, step away from a neighbouring label.
     for(let it=0;it<4&&boxes.some(([a,b])=>Math.abs(tx-a)<r*1.8&&Math.abs(ty-b)<r*1.8);it++){
      tx=x+[1.12,-1.12,1.12,-1.12][it]*offset;ty=y+[-.36,-.42,.72,.79][it]*offset
     }
     label(pins.children[i],tx,ty,r+2);boxes.push([tx,ty])
   });
   label(target,out[0],out[1]-(slim?23:34),30)
 }
 function paint(){
   const c=map(),g=state();
   route=BeamRoute.walk(c,g.v);
   const win=route.ok;
   if(win)g.best=Math.min(g.best??Infinity,g.moves.length);
   stage.light(route,g.v);
   const lit=route.lit.length;
   $('lit').textContent=lit+' / '+c.buoys.length;$('moves').textContent=g.moves.length;
   for(let i=0;i<g.v.length;i++){
     const p=pins.children[i];
     p.classList.toggle('hot',route.order.includes(i));p.classList.toggle('indicate',hint===i);
     const s=(i+1)+' 号镜塔，'+['左斜','右斜','已抬起'][g.v[i]]+'，点击调整';
     p.title=s;p.setAttribute('aria-label',s);
   }
   for(let k=0;k<menu.length;k++){
     menu[k].setAttribute('aria-current',String(level===k));menu[k].dataset.ok=String(plays[k].best!==null)
   }
   $('undo').disabled=!g.moves.length;$('hint').disabled=win;
   $('success').hidden=!win;$('bottom').querySelector('.notes').style.visibility=win?'hidden':'visible';
   target.textContent=win?'已接收':route.reason==='short'?'缺少浮标':'接收船';target.classList.toggle('locked',win);
   status.textContent=hint!==-1?'试着转动 '+(hint+1)+' 号镜塔':route.reason==='short'?'光已到船，途中还有浮标未亮':lit===c.buoys.length?'浮标已亮，把光送到船上':'点亮全部浮标，引导船只归港';
   $('clue').textContent=hint!==-1?'一次只转一步　·　再次提示可重算':'点击镜塔转向　·　拖动海面环视';
   if(win){
      $('thanks').textContent=(level===2&&plays.every(s=>s.best!==null))?'三段航道全部点亮':c.name+' · 引航成功';
      $('medal').textContent=(g.moves.length===c.par?'最短路线':'已接通')+'　'+g.moves.length+' 步　·　提示 '+g.used+' 次';
      $('next').textContent=level===2?'重航首图':'下一程 →'
   }
   draw()
 }
 function draw(){
   if(!stage)return;
   stage.frame(t)
 }
 function turn(i){
  const g=state();
  if(guide.open||i<0||i>=g.v.length)return;
  g.moves.push(i);g.v[i]=(g.v[i]+1)%3;hint=-1;paint()
 }
 function undo(){
   const g=state();if(!g.moves.length)return;
   let i=g.moves.pop();g.v[i]=(g.v[i]+2)%3;hint=-1;paint()
 }
 function restart(){
   const best=state().best;plays[level]=create(map());state().best=best;hint=-1;stage.reset();paint()
 }
 function tip(){
  const g=state();if(route.ok)return;
  const a=BeamRoute.plan(map(),g.v);if(!a||!a.length)return;
  hint=a[0];g.used++;paint()
 }
 function switchTo(k){
  level=k;hint=-1;pins.replaceChildren();
  map().towers.forEach((x,i)=>{const p=document.createElement('button');p.className='pin';p.textContent=i+1;p.onclick=()=>turn(i);pins.append(p)});
  stage.setup(map());paint()
 }
 function update(now){
   if(now-last>1000/30){
    if(!document.hidden&&!guide.open&&!media.matches){
      t+=Math.min(.073,(now-last)*.001);draw()
    }else if(stage.dirty())draw();
    last=now
   }
   requestAnimationFrame(update)
 }
 try{
   stage=Harbor(THREE,$('water'),turn,layout);
   switchTo(0);
   menu.forEach((e,i)=>e.onclick=()=>switchTo(i));
   $('undo').onclick=undo;$('reset').onclick=restart;$('hint').onclick=tip;
   $('next').onclick=()=>{if(level===2){plays[0]=create(BayCharts[0]);switchTo(0)}else switchTo(level+1)};
   $('help').onclick=()=>guide.showModal();
   $('home').onclick=()=>{stage.reset();draw()};
   onresize=()=>{stage.size();draw()};
   addEventListener('keydown',e=>{
    if(guide.open||e.ctrlKey||e.altKey||e.metaKey)return;
    const k=e.key.toLowerCase(),v={arrowleft:[-10,0],arrowright:[10,0],arrowup:[0,4],arrowdown:[0,-4]};
    if(Object.prototype.hasOwnProperty.call(v,k)){stage.orbit(...v[k]);draw()}
    else if(k==='home')$('home').click();
    else if(k==='r')restart();else if(k==='z')undo();else if(k==='h')tip();else if(/^[1-7]$/.test(k))turn(+k-1);
    else return;
    e.preventDefault()
   });
   $('loading').hidden=true;document.body.dataset.ready='yes';ready=true;
   requestAnimationFrame(update);
 }catch(err){
   $('loading').textContent='暂时无法显示海面。请保留完整目录并用支持 WebGL 的浏览器重新打开。';throw err
 }
 // Read-only snapshot used to independently check visible towers, rays, buoys and local state.
 window.BeaconRead=()=>({level,ready,hint,values:state().v.slice(),moves:state().moves.length,
  best:plays.map(s=>s.best),lit:route.lit.slice(),hits:route.order.slice(),reason:route.reason,ticks:route.ticks,time:t,scene:stage.assess()})
})();
