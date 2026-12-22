// Distances are in feet. Viewed from the garden, larger X is to the left.
// A volume [endX, depth] extends from the previous end to endX, with its
// glazed edge at z=-depth. The deck follows each exposed face out to an
// independently drawn perimeter. Side wings can run back along the house.
// An axis for each outdoor stair is [x, depth, width, direction].
const designs=[
 //    roof       kitchen  room ends/depths   deck ends/depths        side platforms [x1,x2,near,far]    stair heads         sun seats [x,depth,layout]
 ['valley','R',[[18,32],[38,16]],[[18,39],[38,35]],[[38,46,15,24]],[[42,24,8,'out']],[29,29,0],'wall','cable','Left'],
 ['twin','L',[[22,16],[38,30]],[[22,39],[38,37]], [[-10,2,23,39]], [[-10,31,7,'right']],[7,32,1],'island','glass','Right'],
 ['boxes','R',[[20,28],[29,16],[38,23]],[[14,36],[28,46],[38,32]],[],[[21,46,10,'split']],[8,32,2],'peninsula','picket','Split'],
 ['mono','L',[[38,23]],[[38,34]],[[38,53,9,34]], [[2,28,7,'right']],[46,26,1],'wall','glass','Right'],
 ['clerestory','R',[[18,35],[38,15]],[[18,42],[29,34],[38,29]],[[38,45,15,29]],[[45,23,7,'turnOut']],[23,28,0],'island','cable','Turn'],
 ['spine','L',[[14,21],[22,16],[38,28]],[[13,33],[30,41],[38,36]],[],[[7,33,8,'out'],[34,36,8,'out']],[21,35,1],'peninsula','glass','Twin'],
 ['barn','R',[[18,22],[38,27]],[[9,32],[29,39],[38,43]],[],[[5.5,32,7,'out']],[32,34,2],'wall','picket','Right'],
 ['offset','L',[[21,15],[38,33]],[[21,31],[38,42]],[[38,49,11,42]],[[12,31,10,'out']],[43,34,0],'island','cable','Center'],
 ['saw','R',[[38,22]],[[10,42],[30,31],[38,42]],[[38,44,22,42]],[[20,31,9,'out']],[36,36,1],'peninsula','picket','Center'],
 ['hip','L',[[22,19],[38,32]],[[10,31],[22,38],[38,40]],[[-6,2,24,31]],[[16,38,6,'turnR']],[5,27,2],'wall','glass','Turn'],
 ['fold','R',[[19,30],[38,19]],[[8,39],[28,43],[38,36]],[[38,50,19,36]],[[50,28,7,'left']],[38,29,1],'island','glass','Left'],
 ['plate','L',[[12,25],[22,15],[38,25]],[[11,34],[28,43],[38,34]],[],[[19,43,8,'out']],[32,30,2],'peninsula','cable','Center'],
 ['valley','L',[[22,16],[38,34]],[[18,36],[38,42]],[[-9,2,24,36]],[[38,38,7,'left']],[6,30,0],'wall','glass','Left'],
 ['clerestory','R',[[18,25],[30,16],[38,28]],[[18,34],[29,32],[38,43]],[[38,46,16,43]],[[2,29,7,'turnOut']],[38,36,1],'peninsula','cable','Turn'],
 ['twin','R',[[18,31],[38,18]],[[21,41],[38,34]], [[-9,2,23,41]],[[30,34,9,'split']],[-3,29,0],'island','glass','Split'],
 ['plate','R',[[38,24]],[[38,36]],[[-7,2,23,36],[38,47,10,36]], [[-2.5,36,8,'out'],[42.5,36,8,'out']],[21,31,2],'island','picket','Twin'],
 ['offset','R',[[21,28],[38,16]],[[21,35],[31,40],[38,45]],[[38,46,12,45]],[[42,45,8,'turnR']],[31,34,0],'wall','cable','Turn'],
 ['barn','L',[[22,19],[38,31]],[[13,38],[22,31],[38,39]], [[-7,2,23,38]],[[2,38,11,'out']],[29,35,2],'peninsula','glass','Right'],
 ['spine','R',[[18,27],[26,23],[38,15]],[[26,39],[38,30]], [[38,48,13,30]],[[22,39,7,'turnL']],[10,33,1],'island','picket','Turn'],
 ['boxes','L',[[22,15],[38,36]],[[14,30],[22,36],[38,44]], [[38,48,9,44]], [[48,21,7,'left']],[43,36,0],'wall','glass','Left'],
 ['hip','R',[[20,30],[38,19]],[[20,38],[38,33]],[[38,47,14,33]],[[2,34,7,'right'],[47,26,7,'left']],[36,27,1],'peninsula','cable','Twin'],
 ['saw','L',[[11,20],[22,15],[38,29]],[[14,33],[27,42],[38,37]],[[-10,2,23,33]], [[20,42,9,'split']],[2,28,2],'island','glass','Split'],
 ['mono','R',[[18,36],[38,15]],[[18,45],[38,30]],[],[[30,30,11,'out']],[10,41,2],'wall','picket','Left'],
 ['fold','L',[[22,17],[38,34]],[[22,38],[38,42]],[[38,45,16,26],[-6,2,23,38]], [[41.5,26,7,'out'],[-2,38,7,'out']],[12,32,1],'island','cable','Twin']
]
export const profiles={valley:'Inward slopes',twin:'Twin gables',boxes:'Stepped flat',mono:'Single slope',clerestory:'Clerestory',spine:'Central ridge',offset:'Offset ridges',barn:'Steep gable',saw:'Sawtooth',hip:'Hip',fold:'Folded',plate:'Flat'}
export const forms=Object.fromEntries(designs.map(([profile,side,runs,edges,sides,heads,seats,kitchenette,rail,stair],i)=>{
 const id=String(49+i)
 return [id,{id,profile,side:side==='L'?'left':'right',runs,edges,sides,heads,seats,kitchenette,rail,stair}]
}))

// A second reading of 49. Turn the deck east past the dining glass and put
// the seating south of both wings for uninterrupted light across the table.
forms['49B']={...forms['49'],id:'49B',runs:[[18,30],[38,17]],
 edges:[[21,42],[38,34]],sides:[[-8,2,24,42],[38,46,16,25]],
 heads:[[42,25,8,'out']],seats:[11,36.85,1],rail:'glass',kitchenette:'island'}

import {southwest} from './southwest.js?v=6'
Object.assign(forms,southwest)
Object.assign(profiles,{southSlope:'South slope',cross:'East–west ridge',westlight:'West clerestory'})

import {pondForms,pondProfiles} from './farpond.js?v=6'
Object.assign(forms,pondForms)
Object.assign(profiles,pondProfiles)

import {wildForms,cabinProfiles} from './wild.js?v=6'
Object.assign(forms,wildForms)
Object.assign(profiles,cabinProfiles)
