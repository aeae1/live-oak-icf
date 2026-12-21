// Feet. The first option uses approximate proportions measured against the
// graphic scale in the published Far Pond upper plan, rotated to this site.
// The garage, north bedroom wing, plan area and stair run belong to this house.
// id, east X, joint X, dining & lounge depths, south deck edges, west widths,
// stair heads, seats, roof, rail, kitchenette, drop, dining lift, eave depth.
const rows=[
 [97,-8,8,31,15,[[8,36],[38,23]],[[8,23]],[[42,23,8,'out']],[18,19,2],'elbow','cable','island',4,3.5,3],
 [98,-10,8,27.5,16,[[8,34],[38,26]],[[12,26]],[[44,26,10,'out']],[20,21,0],'elbow','glass','wall',5,4,3.5],
 [99,-12,6,27,15,[[6,32],[19,30],[38,25]],[[8,25]],[[46,17,8,'left']],[12,22,1],'lantern','cable','peninsula',4.5,3,4],
 [100,-8,10,24,17,[[10,31],[38,31]],[[10,31]],[[30,31,10,'out']],[19,24,1],'elbow','glass','island',4,3,2.5],
 [101,-9,7,31.5,15,[[7,39],[38,25]],[[9,25]],[[47,18,9,'turnOut']],[21,20,0],'inset','cable','wall',4.5,4,4],
 [102,-10,10,25,16,[[10,30],[24,31],[38,25]],[[12,25]],[[50,16,8,'turnOut']],[17,24,1],'elbow','glass','island',3.5,4.5,3.5],
 [103,-8,8,26,18,[[8,32],[38,27]],[[8,27]],[[22,27,8,'out']],[14,22.5,2],'wing','cable','peninsula',5.5,4,3],
 [104,-14,6,24,15,[[6,34],[38,26]],[[14,14],[10,26]],[[43,26,8,'out'],[-4,34,8,'out']],[20,20.5,0],'lantern','glass','island',4,3,4.5],
 [105,-8,9,29,15,[[9,34],[23,26],[38,32]],[[11,32]],[[43,32,9,'out']],[30,24,1],'elbow','cable','peninsula',3.5,3.5,4],
 [106,-10,6,30,15,[[6,36],[38,24]],[[14,24]],[[52,3,9,'left']],[23,19.5,2],'wing','glass','wall',4.5,3,3.5],
 [107,-8,12,25,17,[[12,33],[38,29]],[[9,29]],[[42.5,29,9,'turnR']],[23,23,1],'inset','cable','island',5,4,3],
 [108,-11,7,26,16,[[7,34],[38,27]],[[10,27]],[[22,27,9,'split']],[33,21,0],'elbow','glass','wall',5,3.5,4.5],
 [109,-12,6,27,15,[[6,33],[15,34],[38,23]],[[8,23]],[[42,23,8,'out']],[21,19,2],'wing','cable','island',4,4.5,2.5],
 [110,-8,8,27,17,[[8,32],[38,30]],[[8,11],[15,30]],[[53,20,8,'left']],[21,23,1],'lantern','glass','peninsula',5,3.5,3.5],
 [111,-9,9,27,16,[[9,36],[38,26]],[[12,26]],[[44,26,9,'out'],[-9,31.5,7,'right']],[25,21,0],'elbow','cable','island',4,4,3],
 [112,-8,8,30,15,[[8,35],[38,24]],[[10,24]],[[43,24,9,'out']],[19,19.5,2],'inset','glass','wall',5.5,3,4.5]
]
export const pondProfiles={elbow:'Crossing sheds',lantern:'Raised dining',inset:'Low dining',wing:'Opposing slopes'}
export const pondForms=Object.fromEntries(rows.map(([num,east,joint,dining,lounge,edges,returns,heads,seats,profile,rail,kitchenette,drop,lift,eave],i)=>{
 const id=String(num)
 let from=-12
 const sides=returns.map(([w,end])=>{const r=[38,38+w,from,end];from=end;return r})
 const [x,,width,kind]=heads[0]
 const stair=heads.length>1?'Twin':kind==='split'?'Split':kind.startsWith('turn')?'Turn':x>=37?'Left':x<joint?'Right':'Center'
 return [id,{id,sw:true,pond:true,east,drop,lift,eave,profile,rail,kitchenette,side:'right',runs:[[joint,dining],[38,lounge]],edges,sides,heads,seats,stair,
  garageZ:[4,0,8,12][i%4],garageRoof:['shed','flat','gable','hip','saw'][i%5],shade:'open'}]
}))
