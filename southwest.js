// Feet. Depth is measured south. The west return extends from x=38 at
// the glass to a series of edges [width, southern limit], starting at z=12.
// In the garden view the viewer is facing north, so west is to the left.
// ID, roof, kitchenette side, south walls, south deck, west deck, stair heads,
// seating, kitchenette style, rail, garage offset / roof, west sun control.
const rows=[
 [73,'valley','E',[[18,30],[38,21]],[[18,39],[38,36]],[[12,36]],[[44,36,9,'out']],[29,29,1],'island','glass',4,'shed','open'],
 [74,'cross','W',[[22,17],[38,32]],[[22,33],[38,42]],[[9,15],[16,42]],[[54,19,8,'left']],[13,26,0],'wall','cable',8,'gable','fins'],
 [75,'boxes','E',[[18,28],[28,16],[38,23]],[[18,36],[30,43],[38,34]],[[14,34]],[[24,43,9,'split']],[10,32,2],'peninsula','glass',0,'flat','arbor'],
 [76,'mono','W',[[14,18],[22,23],[38,30]],[[15,34],[32,39],[38,46]],[[10,24],[15,46]],[[9,34,8,'out']],[40,39,1],'island','glass',12,'saw','open'],
 [77,'twin','E',[[18,32],[38,18]],[[21,40],[38,35]],[[10,35]],[[48,8,7,'turnOut']],[30,28,0],'wall','picket',4,'gable','brow'],
 [78,'westlight','W',[[22,20],[38,31]],[[10,34],[22,38],[38,39]],[[15,11],[9,39]],[[6,34,7,'out'],[43,39,7,'out']],[16,31,1],'peninsula','cable',8,'flat','open'],
 [79,'southSlope','E',[[38,24]],[[13,38],[28,32],[38,39]],[[11,39]],[[21,32,8,'out']],[39,33,0],'wall','glass',0,'hip','arbor'],
 [80,'fold','W',[[11,23],[22,16],[38,29]],[[11,32],[23,36],[38,40]],[[14,40]],[[52,28,8,'turnOut']],[17,28,1],'island','glass',12,'shed','open'],
 [81,'clerestory','E',[[20,26],[38,23]],[[20,42],[38,33]],[[8,16],[14,33]],[[10,42,9,'turnL']],[10,34,1],'island','cable',4,'saw','fins'],
 [82,'plate','W',[[22,19],[38,34]],[[22,33],[38,41]],[[13,41]],[[51,2,8,'left']],[12,26,1],'wall','glass',8,'flat','brow'],
 [83,'spine','E',[[18,27],[30,18],[38,29]],[[14,34],[29,42],[38,37]],[[11,37]],[[20,42,9,'out']],[22,34,0],'peninsula','glass',0,'gable','open'],
 [84,'saw','W',[[12,17],[23,21],[38,32]],[[12,40],[23,33],[38,44]],[[10,17],[16,44]],[[6,40,8,'out'],[54,28,8,'left']],[32,38,1],'island','cable',12,'saw','arbor'],
 [85,'offset','E',[[18,28],[38,20]],[[22,37],[38,42]],[[16,15],[10,42]],[[31,42,10,'split']],[31,31,1],'wall','glass',8,'shed','fins'],
 [86,'hip','W',[[22,22],[38,29]],[[10,34],[22,38],[38,39]],[[12,39]],[[2,29,7,'right']],[16,32,2],'peninsula','picket',4,'hip','brow'],
 [87,'barn','E',[[16,30],[26,16],[38,23]],[[16,39],[30,32],[38,41]],[[10,41]],[[43,41,8,'turnR']],[36,34,0],'island','cable',0,'gable','open'],
 [88,'valley','W',[[22,16],[38,35]],[[22,34],[38,44]],[[11,13],[14,44]],[[12,34,11,'out']],[10,25,1],'island','glass',12,'hip','open'],
 [89,'cross','E',[[19,26],[38,22]],[[16,36],[27,42],[38,33]],[[13,33]],[[51,17,9,'turnOut']],[10,31,0],'peninsula','picket',4,'shed','brow'],
 [90,'southSlope','W',[[22,18],[38,31]],[[9,33],[22,36],[38,40]],[[8,40]],[[15,36,8,'turnR']],[13,27,1],'wall','glass',8,'flat','open'],
 [91,'westlight','E',[[18,31],[29,17],[38,21]],[[18,39],[29,34],[38,40]],[[16,40]],[[54,4,7,'left'],[45,40,9,'out']],[34.5,32,1],'island','glass',12,'saw','arbor'],
 [92,'mono','W',[[22,21],[38,30]],[[11,36],[29,39],[38,42]],[[12,42]],[[20,39,8,'split']],[10,29,0],'wall','cable',0,'shed','brow'],
 [93,'twin','E',[[18,29],[38,21]],[[18,36],[38,40]],[[10,18],[15,40]],[[2,32.5,7,'right']],[30,31,1],'wall','glass',8,'gable','fins'],
 [94,'plate','W',[[14,24],[22,17],[38,28]],[[18,32],[28,38],[38,44]],[[12,44]],[[45,44,8,'out']],[34,36,1],'island','glass',4,'flat','arbor'],
 [95,'fold','E',[[18,30],[28,20],[38,24]],[[20,40],[38,34]],[[9,34]],[[10,40,10,'out'],[47,13,7,'left']],[29,29,2],'peninsula','cable',12,'shed','open'],
 [96,'clerestory','W',[[22,18],[38,33]],[[22,35],[38,43]],[[15,14],[10,43]],[[53,2,8,'turnOut']],[12,27,0],'island','glass',0,'hip','open']
]
export const southwest=Object.fromEntries(rows.map(([num,profile,side,runs,edges,returns,heads,seats,kitchenette,rail,garageZ,garageRoof,shade])=>{
 const id=String(num)
 let start=-12
 const sides=returns.map(([width,end])=>{const s=[38,38+width,start,end];start=end;return s})
 const [x,,w,kind]=heads[0]
 const stair=heads.length>1?'Twin':kind==='split'?'Split':kind.startsWith('turn')?'Turn':x>=37?'Left':x<13?'Right':'Center'
 return [id,{id,sw:true,profile,side:side==='E'?'right':'left',runs,edges,sides,heads,seats,kitchenette,rail,stair,garageZ,garageRoof,shade}]
}))
