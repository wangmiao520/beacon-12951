/* [east,south]. Incoming light travels east. 0 = /, 1 = backslash, 2 = raised. */
const BayCharts=[
 {name:'双岬湾',source:[0,2],boat:[6,3],buoys:[[2,1],[4,2]],
  towers:[[2,2],[2,0],[4,0],[4,3]],start:[0,2,0,0],par:3},
 {name:'旧航道',source:[0,1],boat:[6,1],buoys:[[2,4],[4,0]],
  towers:[[1,1],[1,4],[3,4],[3,1],[3,0],[5,0],[5,1]],start:[2,1,2,2,2,0,2],par:7},
 {name:'回声环礁',source:[0,2],boat:[6,2],buoys:[[4,0],[3,3],[4,4]],
  towers:[[1,2],[3,2],[3,0],[5,0],[5,2],[3,4],[5,4]],start:[2,0,0,2,1,0,1],par:6}
];
if(typeof module!=='undefined')module.exports=BayCharts;
