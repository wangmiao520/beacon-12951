/* Two independent calculations. The verifier jumps between successive objects,
   uses a geometric reflection and finds distance to a win by reverse BFS. */
const assert=require('node:assert/strict'),C=require('../charts/bay'),B=require('../game/route');
function witness(c,v){
 const items=[{p:c.source,t:'start'},{p:c.boat,t:'boat'},...c.buoys.map((p,i)=>({p,i,t:'lamp'})),...c.towers.map((p,i)=>({p,i,t:'tower'}))];
 let [x,z]=c.source,u=1,w=0,total=0;const lit=[],order=[],seen=new Set(),points=[c.source];
 for(;;){
   const end=u===1?7-x:u===-1?x+1:w===1?5-z:z+1;
   let near=end,b=null;
   for(const q of items){
    let dx=q.p[0]-x,dz=q.p[1]-z,r=u*dx+w*dz;
    if(dx*w===dz*u&&r>0&&r<near){near=r;b=q}
   }
   total+=near;x+=near*u;z+=near*w;
   if(!b||b.t==='boat'||b.t==='start'){
     points.push([x,z]);return {ticks:total,lit,order,points,reason:!b?'escape':b.t==='start'?'return':lit.length===c.buoys.length?'safe':'short'}
   }
   let tag=[x,z,u,w].join(',');assert(!seen.has(tag));seen.add(tag);
   if(b.t==='lamp'){if(!lit.includes(b.i))lit.push(b.i);continue}
   order.push(b.i);points.push([x,z]);
   // v' = v - 2 dot(v,n) n / dot(n,n). Normals are (1,1) or (1,-1).
   if(v[b.i]!==2){let a=v[b.i]===0?1:-1,k=u+a*w;u-=k;w-=a*k}
 }
}
function reverse(wins,n){
 const q=wins.slice(),dist=new Map(q.map(v=>[v.join(''),0]));
 for(let at=0;at<q.length;at++){
  const v=q[at],d=dist.get(v.join(''));
  for(let j=0;j<n;j++){
    let b=v.slice();b[j]=(b[j]+2)%3;const k=b.join('');
    if(!dist.has(k)){q.push(b);dist.set(k,d+1)}
  }
 }
 return dist
}
function check(c,n){
 const L=c.towers.length,end=3**L,keys=[],wins=[];let loops=0,unsafe=0;
 const ids=[c.source,c.boat,...c.buoys,...c.towers].map(a=>a.join(','));
 assert.equal(ids.length,new Set(ids).size);
 for(let i=0;i<end;i++){
   const v=i.toString(3).padStart(L,'0').split('').map(Number);keys.push(v);
   const a=witness(c,v),b=B.walk(c,v);
   for(let k of Object.keys(a))assert.deepEqual(b[k],a[k],k+' '+v.join(''));
   assert.equal(b.ok,a.reason==='safe');if(b.ok)wins.push(v);
   if(a.reason==='short')unsafe++;
   if(b.ok&&new Set(a.order).size<a.order.length)loops++
 }
 const dist=reverse(wins,L);
 assert.equal(dist.size,end);
 for(const v of keys){
   const a=B.plan(c,v);assert.equal(a.length,dist.get(v.join('')));
   let h=v.slice();for(let j of a)h[j]=(h[j]+1)%3;
   assert.equal(witness(c,h).reason,'safe')
 }
 const s=c.start.slice(),trace=B.plan(c,s);
 assert.equal(trace.length,c.par);
 for(let j of trace)s[j]=(s[j]+1)%3;
 let r=witness(c,s);
 console.log(n,'states',end,'wins',wins.length,'revisits among wins',loops,'premature arrivals',unsafe);
 console.log('par',c.par,'keys',trace.map(x=>x+1).join(''),'state',s.join(''),'mirrors',r.order.map(x=>x+1).join(''),'grid units',r.ticks);
 assert.deepEqual([wins.length,c.par,r.ticks],[[1,3,11],[1,7,14],[6,6,18]][n-1]);
 if(n===3)assert.equal(loops,wins.length)
}
C.forEach((c,i)=>check(c,i+1));
const trap=B.walk(C[1],C[1].start);assert.equal(trap.reason,'short');assert(!trap.ok&&trap.lit.length===0);
const legal=B.walk(C[2],[2,0,0,1,0,1,0]);assert(legal.ok&&legal.order.join('')==='012341564');
assert.throws(()=>B.walk(C[1],[0,1,1]),RangeError);assert.throws(()=>B.walk(C[0],[0,2,1,3]),RangeError);
console.log('PASS 4455 paths, optical reflections, shortest hints, two counterexamples, input guards');
