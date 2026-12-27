/* Geometry workshop. Vertices are baked only inside static assemblies.
   Moving glass, rotating lanterns, animated sea and ship stay independent. */
function HarborCraft(T){
 const P=Math.PI,U=2*P,H=2.42,step=2.88,X=x=>(x-3)*step,Z=z=>(z-2)*step;
 let seed=4;
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 function root(p,x=0,y=0,z=0,k=''){const a=new T.Group();a.position.set(x,y,z);a.name=k;p.add(a);return a}
 const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,metalness:.09,flatShading:true,side:T.DoubleSide});
 const bright=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const geom=new Map();
 const boxGeom=new T.BoxGeometry(),rockGeom=new T.DodecahedronGeometry(1,0),small=new T.IcosahedronGeometry(1,0);
 const paint=new Map();
 function mat(c){const key=String(c);if(!paint.has(key))paint.set(key,new T.Color(key.replace('!','')));return paint.get(key)}
 function add(p,g,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
   const a=new T.Object3D();a.position.set(x,y,z);a.rotation.set(rx,ry,rz);a.scale.set(w,h,d);a.userData.part=[g,mat(c),c[0]==='!'?1:0];p.add(a);return a
 }
 function box(p,x,y,z,w,h,d,c,ry=0,rx=0,rz=0){return add(p,boxGeom,x,y,z,w,h,d,c,rx,ry,rz)}
 function drum(p,x,y,z,r,r2,h,c,n=12,ry=0){
   const key=r+','+r2+','+n;
   if(!geom.has(key))geom.set(key,new T.CylinderGeometry(r,r2,1,n));
   return add(p,geom.get(key),x,y,z,1,h,1,c,0,ry)
 }
 function rock(p,x,y,z,w,h,d,c,soft=false){return add(p,soft?rockGeom:small,x,y,z,w,h,d,c,rand()*.76,rand()*U,rand()*.52)}
 function rod(p,a,b,r,c,n=7){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a)),u=drum(p,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,r,v.length(),c,n);
  u.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return u
 }
 function ring(p,x,y,z,r,th,c,n=28,vertical=false){
  const k='t'+r+','+th+','+n;
  if(!geom.has(k))geom.set(k,new T.TorusGeometry(r,th,5,n));
  return add(p,geom.get(k),x,y,z,1,1,1,c,vertical?0:P/2)
 }
 function bake(p){
   const bins=[{pos:[],color:[]},{pos:[],color:[]}],m=new T.Matrix4(),v=new T.Vector3();
   p.updateWorldMatrix(true,true);const inv=p.matrixWorld.clone().invert();
   p.traverse(o=>{
    if(!o.userData.part)return;
    const [g,c,i]=o.userData.part,b=bins[i],a=g.attributes.position;m.multiplyMatrices(inv,o.matrixWorld);
    for(let k=0;k<(g.index?g.index.count:a.count);k++){
      v.fromBufferAttribute(a,g.index?g.index.getX(k):k).applyMatrix4(m);
      b.pos.push(v.x,v.y,v.z);b.color.push(c.r,c.g,c.b)
    }
   });
   p.clear();
   bins.forEach((b,i)=>{
    if(!b.pos.length)return;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(b.color,3));
    g.computeVertexNormals();g.computeBoundingSphere();
    const a=new T.Mesh(g,i?bright:solid);a.name=p.name+(i?' / bulbs':' / solid');p.add(a)
   });return p
 }
 const cream='#ffdfab',red='#dc4725',blue='#274052',iron='#243541',brass='#c68236',gold='#ffd378',teal='#35746e',plank='#b0774a',warm='!#ffb759',glass='!#fff2a7',white='!#fff7cf';
 const cliffs=['#374959','#566372','#46566a','#3a4d5c','#565769','#6e6b71'];
 function stone(p,x,z,s,extra=.1){
   const k=rand()*U;
   const b=drum(p,x,-.08,z,s*.75,s*1.13,.64+extra,cliffs[Math.floor(rand()*cliffs.length)],6,k);
   b.rotation.z=.13*(rand()-.5);
   drum(p,x,.235+extra/2,z,s*.7,s*.76,.06,'#6b7964',6,k)
 }
 function crag(p,x,z,r,tall=0){
   stone(p,x,z,r,tall+.17);
   for(let i=0;i<13;i++){
    const a=U*i/13,s=r*(.17+rand()*.22),dx=x+Math.cos(a)*r*.83,dz=z+Math.sin(a)*r*.77;
    rock(p,dx,.05+rand()*.07,dz,s,s*(.5+rand())+.06,s*.76,cliffs[i%6],i%4===0)
   }
 }
 function pine(p,x,y,z,h){
   const v=rand()>.5?['#143939','#175151','#207166']:['#213e44','#265759','#487365'];
   drum(p,x,y+h*.23,z,h*.034,h*.047,.46*h,'#735039',5);
   for(let i=0;i<3;i++)drum(p,x,y+h*(.43+i*.205),z,.001,h*(.23-i*.043),h*(.46-i*.035),v[i],6,.37*i)
 }
 function cottage(p,x,y,z,s,a,c){
   const g=root(p,x,y,z);g.rotation.y=a;g.scale.setScalar(s);
   box(g,0,.36,0,1.27,.72,.83,c);
   for(let i of [-1,1]){
    box(g,0,.91,.253*i,1.47,.105,.7,red,0,i*.74);
    box(g,0,.70,.519*i,1.51,.093,.063,cream);
    box(g,.641*i,.72,0,.02,.583,.583,c,0,P/4);
    box(g,.660*i,.81,0,.016,.16,.17,warm);
    for(let k of [-1,0,1]){
     box(g,k*.39,.36,i*.428,.255,.32,.025,iron);
     for(let j of [-1,1])box(g,k*.39+j*.051,.39,i*.45,.081,.212,.025,k===1?glass:warm)
    }
   }
   box(g,-.35,1.12,-.11,.159,.44,.19,blue);
   box(g,-.35,1.34,-.11,.192,.062,.216,cream)
 }
 function quay(p,x,z,count,y=.37){
   for(let i=0;i<count;i++){
    box(p,x,y,z+i*.167,.83,.082,.152,i%2?plank:'#ce9060');
    if(i%4===0)for(const q of [-1,1]){
      drum(p,x+q*.388,y*.56,z+i*.167,.064,.07,y*1.65,iron,7);
      drum(p,x+q*.388,y*1.43,z+i*.167,.068,.068,.054,gold,7)
    }
   }
 }
 function tower(p){
   const q=root(p,0,0,0,'West light');
   crag(q,0,0,1.35,.36);stone(q,-1.2,.14,.94,.31);stone(q,.23,1.03,.76,.13);
   cottage(q,-1.12,.45,.24,.84,.34,'#eeae6d');
   for(const [x,z,h] of [[-.72,-.79,1.23],[-1.2,-.6,.85],[-1.81,-.19,.79],[.71,-.58,.68],[.81,.48,.57]])pine(q,x,.36,z,h);
   quay(q,-.34,.87,8);
   drum(q,0,.56,0,.6,.71,.19,iron,14);
   drum(q,0,.765,0,.492,.555,.25,'#aaa7a3',14);
   for(let k=0;k<5;k++){
     const r=.46-.024*k;
     drum(q,0,1.00+.219*k,0,r-.024,r,.22,k%2?red:cream,16);
     if(k%2===0)box(q,0,1.01+.219*k,r-.01,.127,.175,.027,blue)
   }
   drum(q,0,2.015,0,.586,.388,.17,iron,16);
   drum(q,0,2.124,0,.605,.605,.07,brass,16);
   for(let j=0;j<14;j++){
    const a=U*j/14,x=Math.cos(a),z=Math.sin(a);
    drum(q,.56*x,2.26,.56*z,.017,.017,.256,iron,5);
    if(j%2===0)drum(q,.322*x,H,.322*z,.028,.028,.61,blue,6)
   }
   ring(q,0,2.39,0,.557,.021,iron);
   drum(q,0,H,0,.33,.33,.49,glass,14);
   for(let i=-2;i<=2;i++)drum(q,0,H+i*.082,0,.35,.35,.029,i===0?white:warm,14);
   drum(q,0,2.69,0,.44,.46,.09,iron);
   drum(q,0,2.878,0,.09,.505,.326,red,14);
   drum(q,0,3.126,0,.027,.071,.29,brass,9);
   drum(q,0,3.346,0,.019,.019,.28,iron,7);
   rod(q,[-1.83,.42,1.1],[-1.83,1.22,1.1],.025,iron);
   box(q,-2.02,1.16,1.1,.41,.14,.036,red);
   for(let i=0;i<6;i++)box(q,.004,.64-i*.037,.54+i*.096,.33,.042,.099,'#e1b589');
   bake(q)
 }
 function cutter(p){
   const q=root(p,0,0,0,'Mail cutter');
   // Long axis follows the channel. Success never translates the optical target.
   for(let i=0;i<24;i++){
    const z=(i-11.5)*.101,r=.475-.439*Math.pow(Math.max(0,(i-10)/14),2.35)-.077*Math.max(0,(4-i)/4);
    box(q,0,.195,z,r*2,.325,.105,red);
    box(q,0,.10,z,r*2+.03,.084,.105,iron);
    box(q,0,.352,z,r*2+.025,.07,.105,cream);
    box(q,0,.402,z,r*1.95,.06,.104,plank)
   }
   for(let j of [-1,1]){
     for(let i=0;i<5;i++){
        const z=.55+.135*i,dx=j*(.42-.283*i/5);
        rod(q,[dx,.42,z],[dx,.575,z],.014,cream,5);
        rod(q,[dx,.575,z],[dx-.065*j,.575,z+.135],.018,cream,6)
     }
   }
   box(q,0,.686,.102,.692,.494,.86,'#fed789');
   for(let k of [-1,1]){
    for(let i of [-1,0,1])box(q,.348*k,.788,.108+i*.218,.026,.193,.148,i?blue:warm);
    for(let i of [-1,1])box(q,.166*i,.779,.103+k*.445,.281,.205,.028,warm);
    for(let i of [-1,0,1]){const f=ring(q,k*.488,.298,.57*i,.111,.044,iron,14,true);f.rotation.y=P/2}
   }
   box(q,0,.974,.095,.802,.09,1.02,'#2a6372');box(q,0,1.024,.094,.782,.03,.98,'#e1b979');
   drum(q,0,1.198,-.529,.138,.15,.807,blue,11);
   drum(q,0,1.49,-.529,.151,.151,.121,red,11);
   drum(q,0,1.715,0,.036,.052,1.49,cream,8);
   box(q,0,1.88,0,.93,.039,.048,iron);
   for(let j of [-1,1]){
    rod(q,[j*.417,1.88,0],[0,2.219,0],.014,blue);
    rod(q,[0,1.81,0],[0,.572,j*1.089],.012,blue);
    box(q,.43*j,1.921,0,.06,.064,.079,j===1?warm:'!#7afce5')
   }
   ring(q,0,H,0,.238,.047,brass,20,true).rotation.y=P/2;
   drum(q,0,H,0,.088,.09,.14,cream,12);
   box(q,0,2.245,-.253,.038,.176,.45,red);
   box(q,0,.53,-.921,.522,.2,.223,brass);ring(q,0,.625,-.914,.136,.035,red,16);bake(q);return q
 }
 function foundation(p){
  const q=root(p,0,0,0,'Reef');
  crag(q,0,0,.977);
  for(const t of [[.575,.4,.51],[-.63,-.36,.6],[-.534,.264,.421]])pine(q,t[0],.31,t[1],t[2]);
  for(let j=0;j<4;j++)box(q,.18,.366-j*.054,.54+.104*j,.304,.067,.109,'#aaa29b');
  drum(q,0,.461,0,.511,.561,.28,blue,10);
  drum(q,0,.654,0,.438,.49,.11,brass,10);
  drum(q,0,1.143,0,.232,.369,1,teal,10);
  for(let i=0;i<3;i++)drum(q,0,.831+.272*i,0,.39-.037*i,.39-.037*i,.066,cream,10);
  drum(q,0,1.705,0,.585,.281,.23,blue,16);
  drum(q,0,1.814,0,.641,.641,.102,brass,20);
  drum(q,0,1.881,0,.567,.578,.073,iron,20);
  for(let j=0;j<16;j++){
   const a=j*U/16;box(q,Math.cos(a)*.541,1.923,Math.sin(a)*.541,.082,.014,.032,cream,-a)
  }
  bake(q)
 }
 function relay(p){
   const m=root(p,0,H,0,'Pivot');
   const holder=root(m);
   for(let j of [-1,1]){
    box(holder,j*.597,-.109,0,.072,.89,.105,brass);
    drum(holder,j*.597,.372,0,.047,.079,.152,gold,8);
    box(holder,j*.597,0,0,.131,.235,.213,blue)
   }
   box(holder,0,-.494,0,1.21,.078,.139,brass);bake(holder);
   const panel=root(m,0,0,0,'Mirror');
   box(panel,0,0,0,1.136,.763,.094,iron);
   for(let j of [-1,1]){
    box(panel,0,0,j*.054,1.047,.669,.019,'!#72dcd8');
    for(let x of [-.245,-.167,.209])box(panel,x,0,j*.066,x===-.245?.119:.043,.62,.012,'!#d5fff3',0,0,-.41);
    box(panel,0,.36*j,0,1.201,.074,.17,gold);
    box(panel,.542*j,0,0,.057,.766,.17,brass)
   }
   bake(panel);
   return {m,panel}
 }
 function buoy(p){
   const q=root(p,0,0,0,'Pilot buoy');
   drum(q,0,.23,0,.391,.21,.353,red);
   drum(q,0,.438,0,.194,.39,.104,cream);
   drum(q,0,.598,0,.208,.245,.219,red);
   for(let i=0;i<3;i++){
    const a=U*i/3;rod(q,[Math.cos(a)*.206,.671,Math.sin(a)*.206],[Math.cos(a)*.095,2.064,Math.sin(a)*.095],.029,cream);
   }
   for(let i=0;i<4;i++)ring(q,0,.88+.341*i,0,.194-.024*i,.021,red,10);
   drum(q,0,2.088,0,.228,.191,.125,blue);
   drum(q,0,2.65,0,.015,.242,.165,red);
   for(let i of [-1,1])drum(q,0,H+.19*i,0,.216,.216,.039,brass);
   bake(q)
 }
 return {P,U,H,X,Z,root,box,drum,rock,ring,rod,bake,crag,cottage,quay,stone,pine,tower,cutter,foundation,relay,buoy,rand,reset:n=>{seed=n}}
}
