/* The projected navigation labels and the click targets are derived from the same world transforms. */
function Harbor(T,canvas,onTap,layout){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),A=HarborCraft(T),{P,U,H,X,Z,root}=A;
 const eye=new T.OrthographicCamera(-10,10,10,-10,.1,116);
 scene.background=new T.Color('#72828d');scene.fog=new T.FogExp2('#86a4b3',.0059);
 const sky=new T.HemisphereLight('#d5deff','#976252',1.79),sun=new T.DirectionalLight('#ffe4a7',3.48),rim=new T.DirectionalLight('#66cfff',1.17);
 sun.position.set(-10,11,4);rim.position.set(2,6,-7);scene.add(sky,sun,rim);
 const sea=Dusk(T,scene,A);
 const white=new T.MeshBasicMaterial({color:'#fff5be'}),yellow=new T.MeshBasicMaterial({color:'#ffb629',transparent:true,opacity:.59,blending:T.AdditiveBlending,depthWrite:false});
 const doneMat=new T.MeshBasicMaterial({color:'#ffe270'}),idleMat=new T.MeshBasicMaterial({color:'#91fbff'}),dropMat=new T.MeshBasicMaterial({color:'#fffde1'});
 const bGeom=new T.SphereGeometry(.15,10,7),dot=new T.SphereGeometry(.075,8,6),tube=new T.CylinderGeometry(1,1,1,9),vec=new T.Vector3();
 const beam=root(scene),dots=root(scene),pieces=[],banks=[],nodes=[],towers=[],lanterns=[];
 let map,world,boat,beamLen=0,a0=0,pitch=0,scale=1,view=0,w=1,h=1,dirty=true;
 const keep=new Set([white,yellow,doneMat,idleMat,dropMat]);
 function release(obj){
   if(!obj)return;
   obj.traverse(o=>{
     if(o.isMesh&&o.geometry!==tube&&o.geometry!==bGeom&&o.geometry!==dot)o.geometry.dispose();
     if(o.isSprite&&!keep.has(o.material))o.material.dispose();
   });obj.removeFromParent()
 }
 function pin(coords,k){return root(world,X(coords[0]),0,Z(coords[1]),k)}
 function setup(c){
  release(world);map=c;world=root(scene,0,0,0,c.name);nodes.length=0;towers.length=0;lanterns.length=0;
  A.reset(981+c.towers.length*11+c.boat[1]);
  sea.config(c.source,c.boat);
  const start=pin(c.source,'Source');A.tower(start);sea.wash(start,1.73);sea.glow(start,0,H,0,4.28,'#ff8e28',.82);
  const end=pin(c.boat,'Exit');end.rotation.y=-.258;boat=A.cutter(end);sea.wash(end,.64,1.98);
  sea.glow(end,0,.814,.147,1.654,'#ff9130',.58);
  const flash=sea.glow(end,0,H,0,2.36,'#ffdd4c');lanterns.push(flash);
  for(let i=0;i<c.towers.length;i++){
   const place=pin(c.towers[i],'Diverter '+(i+1));A.foundation(place);sea.wash(place,1.067);
   const q=A.relay(place);q.glow=sea.glow(place,0,H,0,1.64,'#ffb32b',.66);q.place=place;
   towers.push(q);nodes.push(new T.Vector3(place.position.x,H,place.position.z));
  }
  c.buoys.forEach((a,i)=>{
   const place=pin(a,'Buoy '+(i+1));A.buoy(place);sea.wash(place,.431);
   const light=new T.Mesh(bGeom,idleMat);place.add(light);light.position.y=H;light.scale.y=1.4;
   const f=sea.glow(place,0,H,0,2.13,'#46fffc',.82);
   lanterns.push({f,light});
  });
  // Each coordinate is independent of the camera. Shore details never occupy a beam node.
  const cluster=root(world,0,0,0,'Dockyard');
  A.crag(cluster,-8.2,4.86,1.056,.25);A.stone(cluster,-7.44,5.33,.948,.29);
  A.pine(cluster,-8.755,.35,4.67,1.575);A.pine(cluster,-8.19,.36,4.27,1.085);A.pine(cluster,-7.13,.35,5.27,.617);
  A.box(cluster,-7.215,.368,5.645,1.07,.087,.46,'#be8756');A.cottage(cluster,-8.001,.424,5.216,.819,-.413,'#dfae6c');A.quay(cluster,-8.05,5.77,8);
  for(let x=0;x<3;x++)A.box(cluster,-7.51+x*.291,.479,5.66,.257,.29,.272,'#8d522c');
  A.bake(cluster);sea.glow(world,-8,.89,5.39,1.843,'#ff9b31',.75);
  const dock=root(world,-8.19,0,4.84);sea.wash(dock,1.49);
  reset()
 }
 const cyl=(from,to,r,m)=>{
  const u=new T.Mesh(tube,m),d=to.clone().sub(from);
  u.position.copy(from).add(to).multiplyScalar(.5);u.scale.set(r,d.length(),r);
  u.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());beam.add(u)
 };
 function light(route,dials){
  for(let i=0;i<towers.length;i++){
   const a=towers[i],s=dials[i];
   a.m.rotation.y=s===0?P/4:s===1?-P/4:P/4;
   a.panel.rotation.x=s===2?P/2:0;a.panel.position.y=s===2?.414:0;
   a.glow.visible=route.order.includes(i)
  }
  lanterns[0].visible=route.reason==='safe'||route.reason==='short';
  lanterns.slice(1).forEach((a,i)=>{
   const on=route.lit.includes(i);a.light.material=on?doneMat:idleMat;
   a.f.material.color.set(on?'#ffb226':'#24efff');a.f.material.opacity=on?1:.72;
  });
  pieces.length=0;beam.clear();dots.clear();banks.length=0;beamLen=0;
  for(let i=0;i<route.points.length-1;i++){
   const from=route.points[i],to=route.points[i+1],a=new T.Vector3(X(from[0]),H,Z(from[1])),b=new T.Vector3(X(to[0]),H,Z(to[1]));
   const len=a.distanceTo(b);if(len===0)continue;
   pieces.push({a,b,min:beamLen,len});beamLen+=len;
   cyl(a,b,.033,white);cyl(a,b,.072,yellow);cyl(a,b,.142,yellow);
  }
  for(let i=0;i<Math.ceil(beamLen/4);i++){let q=new T.Mesh(dot,dropMat);banks.push(q);dots.add(q)}
  dirty=true
 }
 const ray=new T.Raycaster();
 function ndc(x,y){return new T.Vector2(2*x/w-1,1-2*y/h)}
 function hit(x,y){
  ray.setFromCamera(ndc(x,y),eye);let best=-1,min=Infinity;
  for(let j=0;j<nodes.length;j++){
    const a=nodes[j],s=ray.ray.distanceSqToPoint(a);
    if(s<Math.max(.59,(19*view/w)**2)&&s<min){best=j;min=s}
  }
  return best
 }
 function px(v){const a=vec.copy(v).project(eye);return [(a.x+1)*w/2,(1-a.y)*h/2]}
 function place(){
   const phone=w/h<.88,short=h<520;
   sea.narrow(phone);const tilt=(pitch+(phone?53:41.5))*P/180,yaw=(a0+(phone?-84:9))*P/180;
   const dir=new T.Vector3(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt));
   const right=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),up=new T.Vector3().crossVectors(dir,right);
   // Fit real play points, with space for screen labels, safe header and bottom commands.
   let l=1e4,r=-1e4,b=1e4,t=-1e4;
   for(const [x,z] of [map.source,map.boat,...map.buoys,...map.towers]){
    for(let y of [0,H+.45]){
     let a=new T.Vector3(X(x),y,Z(z)),u=right.dot(a),v=up.dot(a);
     l=Math.min(l,u);r=Math.max(r,u);b=Math.min(b,v);t=Math.max(t,v)
    }
   }
   const top=short?67:phone?135:104,bot=short?69:phone?121:115;
   const margin=short?60:phone?35:98;
   const unit=Math.max((r-l+1.37)/Math.max(138,w-margin*2),(t-b+.78)/Math.max(137,h-top-bot-25))/scale;
   const o=right.clone().multiplyScalar((l+r)/2).add(up.clone().multiplyScalar((b+t)/2-(top-bot+14)*unit/2));
   view=unit*w;
   eye.left=-view/2;eye.right=view/2;eye.bottom=-unit*h/2;eye.top=unit*h/2;
   eye.position.copy(o).addScaledVector(dir,39);eye.lookAt(o);eye.updateProjectionMatrix();eye.updateMatrixWorld(true);
   layout(nodes.map(px),px(new T.Vector3(X(map.boat[0]),H,Z(map.boat[1]))),view,map.buoys.map(([x,z])=>px(new T.Vector3(X(x),H,Z(z)))));dirty=true
 }
 function size(){
  w=Math.max(1,canvas.clientWidth);h=Math.max(1,canvas.clientHeight);
  renderer.setPixelRatio(Math.min(1.85,window.devicePixelRatio||1,Math.sqrt(2200000/(w*h))));
  renderer.setSize(w,h,false);if(map)place()
 }
 function reset(){scale=1;pitch=0;a0=0;place()}
 let down=null,span=null;const fingers=new Map();
 const clamp=(q,x,y)=>Math.max(x,Math.min(y,q));
 const gap=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 canvas.onpointerdown=e=>{
   if(e.button!==0)return;
   canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(fingers.size===1)down={x:e.clientX,y:e.clientY,yaw:a0,alt:pitch,moved:false};
   else {down=null;span={d:gap(),s:scale}}
 };
 canvas.onpointermove=e=>{
   if(!fingers.has(e.pointerId))return;
   fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(span&&fingers.size===2){scale=clamp(span.s*gap()/Math.max(span.d,2),.8,1.38);place()}
   else if(down){
    const dx=e.clientX-down.x,dy=e.clientY-down.y;
    if(Math.hypot(dx,dy)>5)down.moved=true;
    if(down.moved){a0=down.yaw-dx*124/w;pitch=clamp(down.alt+dy*85/h,-9,17);place()}
   }
 };
 const end=(e,click)=>{
  if(!fingers.has(e.pointerId))return;
  fingers.delete(e.pointerId);
  const a=down;down=null;span=null;
  if(a&&!a.moved&&click){const i=hit(e.clientX,e.clientY);if(i!==-1)onTap(i)}
 };
 canvas.onpointerup=e=>end(e,true);canvas.onpointercancel=e=>end(e,false);
 canvas.onlostpointercapture=e=>end(e,false);
 canvas.addEventListener('wheel',e=>{e.preventDefault();scale=clamp(scale*Math.exp(-.001*e.deltaY),.8,1.38);place()},{passive:false});
 function orbit(x,y){a0+=x;pitch=clamp(pitch+y,-9,17);place()}
 function frame(t){
   sea.advance(t);
   if(boat){boat.rotation.x=Math.sin(t*1.3)*.016;boat.position.y=.035*Math.cos(t*1.23)}
   for(let i=0;i<banks.length;i++){
     const s=(i*beamLen/banks.length+t*2.91)%beamLen;
     const q=pieces.find(p=>s<p.min+p.len)||pieces.at(-1);
     banks[i].position.lerpVectors(q.a,q.b,(s-q.min)/q.len)
   }
   renderer.render(scene,eye);dirty=false
 }
 function assess(){
   return {yaw:a0,pitch,scale,towers:nodes.map(px),faces:towers.map(o=>[o.m.rotation.y,o.panel.rotation.x]),
   lit:lanterns.slice(1).map(o=>o.light.material===doneMat),length:beamLen,
   geo:renderer.info.memory.geometries,tri:renderer.info.render.triangles,calls:renderer.info.render.calls,
   lines:pieces.map(q=>[q.a.toArray(),q.b.toArray()])}
 }
 size();return {setup,light,frame,size,reset,orbit,assess,dirty:()=>dirty}
}
