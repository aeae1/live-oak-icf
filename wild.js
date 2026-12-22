// Studies share a glazed southwest upper floor but have independent lower plans.
// Each row locates the sleeping wing, link, arrival, social rooms and secondary roofs.
// [upper study, suite depth, variable span, wing roof, second roof, finish,
//  garage roof, social layout, description, main design tradeoff]
import {pondForms} from './farpond.js?v=6'
export const cabinProfiles={peak:'Dining gable',ridge:'Lounge gable',duo:'Twin gables'}
const upperRoofs=[null,'ridge','peak',null,'duo','ridge',null,'peak',
 'peak','duo','ridge',null,'ridge','peak','duo',null,
 null,'ridge','peak','duo',null,'ridge','peak','duo']
export const families=['Open court','Long hall','North retreat','Cross plan','Compact L','Garden bridge','Enclosed court','Deep plan']
const rows=[
 [97,34,19,'gableZ','shedN','char','flat',0,'The glass entry faces an open garden between the main room and a dark gabled bedroom wing.','The bedroom gets south light and garden privacy, but the hall takes up more floor area.'],
 [99,32,21,'gableX','lantern','wood','shed',1,'A roof monitor lights the dining hall between a low sleeping wing and the two-story house.','Groceries arrive beside the table. The long footprint needs ample frontage.'],
 [112,32,19,'saltbox','gableZ','stone','flat',2,'The primary suite faces north. An east library and the west bedroom wing frame the walk in.','The suite is far from the outdoor stair, with a closer relationship to the street.'],
 [103,32,18,'shedS','gableZ','char','gable',1,'A transverse bedroom wing and a projecting reading room make two quieter ends to the house.','The two arms create sheltered corners. The front study needs privacy from arriving cars.'],
 [98,34,12,'gableZ','shedE','wood','shed',0,'The bedroom pushes south of the main wall beneath a tall timber gable. The front door stays beside the stair.','Short circulation leaves more area for rooms. The primary suite faces the outdoor living area.'],
 [101,33,26,'shedW','lantern','stone','flat',2,'A low glass bridge leads to a separate sleeping pavilion. A lantern over a small studio looks into the garden.','You can see the garden on the way to bed, at the cost of a longer trip from the kitchen.'],
 [97,32,16,'gableX','shedS','char','flat',1,'Two routes around an outdoor room connect a private cabin and the main volume.','Light reaches deep inside. The enclosed garden adds wall perimeter and needs a drainage plan.'],
 [102,32,28,'butterfly','gableZ','wood','gable',0,'Kitchen, sitting room and primary suite line up along a deep perpendicular wing.','A long interior view suits a narrow clearing, though the bedroom is near the street.'],
 [104,31,14,'shedS','flat','stone','gable',2,'A thin entry roof spans a compact planted court. The high bedroom glass faces the garden.','The short link saves space. The smaller court makes sightlines between rooms more direct.'],
 [97,30,18,'flat','gableZ','char','flat',0,'A gable marks the common table between the bedroom and the family room. Glazing opens at both ends.','The dining hall doubles as the route to the bedroom. Furniture placement matters.'],
 [106,34,16,'gableZ','shedW','wood','shed',1,'A timber bedroom pavilion reaches toward the street while a narrow workroom opens to the side garden.','The view from the bed is separate from the social terrace. Allow room for planting out front.'],
 [110,36,24,'saltbox','butterfly','stone','flat',0,'An offset northern studio and a long stone bedroom wing reach in opposite directions from the shared room.','Good separation for work and sleep. The studio projects beyond the entrance.'],
 [100,30,8,'shedE','lantern','char','flat',2,'A short entry hall and a single shed over the bedroom keep the footprint tight beside a generous deck.','This is a compact route from the garage to the kitchen, with less separation around the entry.'],
 [98,32,31,'gableZ','shedW','wood','shed',1,'The entry runs along a planted slot to a steep gable. A second small room nestles under a low shed.','The gallery makes room for art. It also lengthens the daily garage walk.'],
 [102,31,12,'shedE','flat','stone','hip',0,'A narrow open-air light court separates the reading hall from the kitchen and stair.','Two routes serve the same rooms, though less wall is available for tall kitchen storage.'],
 [97,35,23,'gableZ','shedE','char','shed',2,'A long black gable holds the street-side retreat behind a side hall with light from the east.','The compact east-west span buys yard space but pushes sleeping toward the drive.'],
 [108,35,23,'saltbox','gableX','wood','shed',1,'An oversized planted court separates a south-facing cabin from the house. A sheltered door sits at its north edge.','The court gives the bedroom breathing room. A longer glass wall adds afternoon exposure.'],
 [103,34,23,'shedS','butterfly','stone','flat',2,'The dining wing steps up between a low stone suite and the kitchen, with a valley above the long table.','A generous table and a reading area fit together. The roof valley needs careful detailing.'],
 [100,30,23,'shedN','lantern','char','gable',0,'A light monitor crowns a broad east room opposite the long north-facing suite.','The front walk feels enclosed. Views between the two wings need screening.'],
 [99,31,16,'butterfly','shedW','wood','flat',2,'A low studio beside the front walk balances a broad bedroom roof rising at both edges.','The compact studio suits a desk and a reading chair more than a full guest room.'],
 [112,36,15,'saltbox','gableX','stone','hip',1,'An extended bedroom gable reaches beyond the dining glass. The entry hall turns across its north end.','More privacy at the bedroom end means a longer wall beside the lower terrace.'],
 [97,31,35,'flat','gableZ','char','flat',0,'A very long windowed walk crosses the garden to a low dark suite. A small gabled reading room frames one side.','Most separation between the two wings, and a longer walk between them.'],
 [105,33,19,'gableX','gableZ','wood','shed',2,'Two offset ridges frame an enclosed court. Walk around it by the garden side or the entry side.','The larger central garden opens the plan but increases the amount of glass and roof junctions.'],
 [101,32,30,'shedE','saltbox','stone','flat',1,'Two low roofs turn the house ninety degrees beside the balcony. The entry looks down the side of the bedroom wing.','The deeper form leaves more trees at the sides. The roof change comes close to the garage.']
]
export const wildForms=Object.fromEntries(rows.map(([base,depth,span,cap,second,skin,garageRoof,arrange,idea,cost],i)=>{
 const id=String(113+i),family=i%8,round=Math.floor(i/8)
 const s={...pondForms[base],id,wild:true,base,family,round,depth,span,cap,second,skin,garageRoof,arrange,idea,cost,garageZ:0}
 if(upperRoofs[i]){
  s.profile=upperRoofs[i]
  if(s.profile!=='ridge')s.lift=5.5
  if(s.profile!=='peak')s.drop=6
 }
 return [id,s]
}))
