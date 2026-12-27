/* Integer grid walk. Each directed arrival is expanded at most once. */
const BeamRoute=(()=>{
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
 function walk(c,dials){
  if(dials.length!==c.towers.length||dials.some(x=>![0,1,2].includes(x)))throw RangeError('dial');
  let [x,z]=c.source,d=0,reason='escape',ticks=0;
  const visited=new Set(),lit=[],order=[],points=[c.source],hits=[];
  while(true){
   x+=dirs[d][0];z+=dirs[d][1];ticks++;
   if(x<0||x>6||z<0||z>4){points.push([x,z]);break}
   const key=(z*7+x)*4+d;
   if(visited.has(key)){points.push([x,z]);reason='repeat';break}
   visited.add(key);
   if(x===c.boat[0]&&z===c.boat[1]){
    points.push([x,z]);reason=lit.length===c.buoys.length?'safe':'short';break
   }
   if(x===c.source[0]&&z===c.source[1]){points.push([x,z]);reason='return';break}
   const j=c.buoys.findIndex(t=>t[0]===x&&t[1]===z);
   if(j>=0&&!lit.includes(j))lit.push(j);
   const i=c.towers.findIndex(t=>t[0]===x&&t[1]===z);
   if(i<0)continue;
   const v=dials[i],next=v===2?d:v===0?3-d:d^1;
   order.push(i);points.push([x,z]);hits.push({i,d,next});d=next
  }
  return {points,lit,order,hits,ticks,reason,ok:reason==='safe'}
 }
 const solutions=new WeakMap();
 function good(c){
   if(!solutions.has(c)){
    const out=[],v=Array(c.towers.length).fill(0);
    for(let a=0;a<3**v.length;a++){
     let k=a;for(let i=0;i<v.length;i++){v[i]=k%3;k=Math.floor(k/3)}
     if(walk(c,v).ok)out.push(v.slice());
    }
    solutions.set(c,out)
   }
   return solutions.get(c)
 }
 function plan(c,state){
  let route=null;
  for(const goal of good(c)){
   const a=[];for(let i=0;i<goal.length;i++)for(let k=(3+goal[i]-state[i])%3;k>0;k--)a.push(i);
   if(!route||a.length<route.length)route=a
  }
  return route
 }
 return {walk,plan,good}
})();
if(typeof module!=='undefined')module.exports=BeamRoute;
