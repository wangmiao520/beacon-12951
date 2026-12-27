function Dusk(T,scene,tools){
 const {P,U,X,Z,root,box,drum,rock,ring,rod,bake,crag,cottage,quay,stone,pine,rand}=tools;
 const vtx='varying vec3 port; varying vec2 uvP;void main(){uvP=uv;port=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(port,1.);}';
 const frag=[ 
 'varying vec3 port;varying vec2 uvP;uniform float t;uniform float facing;uniform vec2 source;uniform vec2 hull;',
 'float hash(vec2 p){return fract(sin(dot(p,vec2(112.75,213.51)))*43758.5453);}',
 'float noise(vec2 p){vec2 id=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(hash(id),hash(id+vec2(1.,0.)),q.x),mix(hash(id+vec2(0.,1.)),hash(id+vec2(1.)),q.x),q.y);}',
 'float spot(vec2 p,vec2 a){vec2 d=(p-a)*vec2(1.,.51);return exp(-dot(d,d)*.82);}',
 'void main(){vec2 p=port.xz;float h=clamp((p.y+14.)/29.,0.,1.);',
 'vec2 wind=mix(p,vec2(-p.y,p.x),facing);',
 'float a=noise(wind*vec2(.63,3.6)-vec2(t*.28,t*.52));float a2=noise(wind*vec2(1.24,10.)+vec2(.22*t,t*.33));',
 'float m=noise(p*.256-.055*t)+a*.26+a2*.12;',
 'vec3 dark=vec3(.032,.163,.235),light=vec3(.097,.373,.422);',
 'vec3 col=mix(dark,light,smoothstep(.04,1.36,m));',
 'col*=.68+.39*sin(h*3.14);',
 'vec2 k=(p-vec2(-6.6,-14.5))*vec2(.115,.106);float sun=exp(-dot(k,k)*1.74);',
 'col=mix(col,vec3(.976,.503,.329),clamp(sun*(.41+a*.47+a2*.27),0.,.84));',
 'col+=vec3(.011,.046,.056)*smoothstep(.59,.66,a*.71+a2*.47);',
 'float r=smoothstep(.956,.999,a*.69+a2*.49);',
 'col+=mix(vec3(.18,.39,.45),vec3(1.,.8,.42),sun)*r;',
 'float hot=spot(p,source+vec2(0.,1.6))+spot(p,hull);',
 'col+=hot*(.45+.62*a)*vec3(.39,.16,.024);',
 'vec2 s=port.xz-source;float ribbon=exp(-abs(s.x-.33*(a-.5))*3.2)*smoothstep(.45,1.4,s.y)*(1.-smoothstep(1.7,5.7,s.y));',
 'col+=vec3(.8,.47,.1)*ribbon*smoothstep(.73,1.,a2*.73+a*.71);',
 'col=mix(col,vec3(.37,.55,.63),smoothstep(15.,34.,length(p))*.57);',
 'gl_FragColor=vec4(col,1.);}'
 ].join('\n');
 const sea=new T.Mesh(new T.PlaneGeometry(150,150),new T.ShaderMaterial({vertexShader:vtx,fragmentShader:frag,uniforms:{t:{value:0},facing:{value:0},source:{value:new T.Vector2()},hull:{value:new T.Vector2()}}}));
 sea.rotation.x=-P/2;sea.name='Strait';scene.add(sea);
 // Low, broken basalt coast framing the playable water.
 const back=root(scene,0,0,0,'Outer sounds');
 const shore=['#203949','#374255','#354453','#2f485a','#405161','#48586a'];
 for(let i=0;i<68;i++){
  const a=U*(i+rand()*.46)/68,r=21+rand()*12;
  const x=r*Math.cos(a),z=r*Math.sin(a),h=(.94+rand()*4.5);
  rock(back,x,-.95,z,3.1+rand()*3,h,4+rand()*3,shore[~~(rand()*6)],i%2===1);
  if(i%2===0)for(let j=0;j<4;j++)pine(back,x-2+rand()*4,h*.46,z,1.32+rand()*2.31)
 }
 for(let [x,z,r]of [[-10,-11,2.2],[6.7,-12.4,3.41],[9.45,-10.35,2.31],[-15,-4,3],[-13.2,5,2.41],[15,6,2.1],[4,13.1,2.79],[-5.5,12,2.64],[12.58,-3,1.57],[-17,9,2.6]]){
   crag(back,x,z,r,.46);
   for(let j=0;j<13;j++){
     const a=rand()*U,d=rand()*.784*r;
     pine(back,x+Math.cos(a)*d,.42,z+Math.sin(a)*d,.48+(r-d)*rand()*.846)
   }
 }
 cottage(back,7.2,.64,-10.5,1,-.24,'#c09259');quay(back,7.22,-10.08,11);
 cottage(back,-13.11,.53,3.61,.91,.49,'#d5a663');
 for(let j=0;j<59;j++){
   const a=rand()*U,d=12.45+rand()*6.5,s=.143+rand()*.529;
   if(Math.sin(a)<-.7&&Math.cos(a)<0)continue;
   rock(back,Math.cos(a)*d,.009,Math.sin(a)*d,s*1.23,s*.743,s,shore[j%6]);
 }
 for(let i=0;i<95;i++){
   const x=(rand()-.5)*57,z=(rand()-.5)*43;
   if(Math.abs(x)<10&&Math.abs(z)<7)continue;
   box(back,x,.014,z,.124+rand()*.966,.016,.047,i%5===0?'!#95c6ae':'!#469799',.016)
 }
 bake(back);
 const c=document.createElement('canvas');c.width=c.height=128;
 const ctx=c.getContext('2d'),rad=ctx.createRadialGradient(64,64,0,64,64,64);
 [[0,1],[.13,.66],[.38,.235],[.69,.056],[1,0]].forEach(([r,v])=>rad.addColorStop(r,'rgba(255,255,255,'+v+')'));ctx.fillStyle=rad;ctx.fillRect(0,0,128,128);
 const tex=new T.CanvasTexture(c);
 function glow(p,x,y,z,s,col,op=.8){
  let m=new T.SpriteMaterial({map:tex,color:col,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:op,fog:false});
  let a=new T.Sprite(m);p.add(a);a.position.set(x,y,z);a.scale.set(s,s,1);return a
 }
 const shade=new T.MeshBasicMaterial({map:tex,color:'#031c27',transparent:true,depthWrite:false,opacity:.95});
 const foam=new T.MeshBasicMaterial({color:'#6cc5bf',depthWrite:false,transparent:true,opacity:.66,side:T.DoubleSide});
 function wash(p,r,k=1){
  const patch=new T.Mesh(new T.PlaneGeometry(r*4.2,r*4.2*k),shade);p.add(patch);patch.position.set(.382*r,.012,.187*r);patch.rotation.x=-P/2;
  for(let i=0;i<6;i++){
   const rr=r*(1.03+rand()*.289);
   const curve=new T.Mesh(new T.RingGeometry(rr-.019-rand()*.033,rr,24,1,(i+rand()*.58)*U/6,.31+rand()*.64),foam);
   p.add(curve);curve.position.y=.028;curve.rotation.x=-P/2;curve.scale.y=k
  }
 }
 for(let [x,z]of [[7.27,-10.3],[-12.93,3.7]])glow(scene,x,.96,z,1.9,'#ff952c',.62);
 const gulls=[];
 for(let i=0;i<6;i++){
  const a=root(scene),s=.26+rand()*.24;
  for(let j of [1,-1]){
    rod(a,[0,0,0],[j*s*.5,s*.22,.04],.029,'#d4d4c7',4);
    rod(a,[j*s*.5,s*.22,.04],[j*s,s*.23,.19],.018,'#254257',4);
  }
  bake(a);gulls.push(a)
 }
 return {glow,wash,narrow:on=>{sea.material.uniforms.facing.value=on?1:0},config:(a,b)=>{sea.material.uniforms.source.value.set(X(a[0]),Z(a[1]));sea.material.uniforms.hull.value.set(X(b[0]),Z(b[1]))},
  advance(t){sea.material.uniforms.t.value=t;
   for(let i=0;i<gulls.length;i++){
    const a=gulls[i],k=t*.112+i*.237+4.197,r=9.95+(i%3)*.69;
    a.position.set(Math.cos(k)*r*1.16,2.61+.32*Math.sin(i+t*.66),Math.sin(k)*r);a.rotation.y=-k;
    a.rotation.z=Math.sin(t*1.91+i)*.172;
   }
  }}
}
