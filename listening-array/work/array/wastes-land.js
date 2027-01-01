import {smooth} from './plains-cliff.js'
import {offsetX,offsetZ} from './plains-bend.js'
import {lookoutBed} from './lookout-plan.js'
import {mineFloor,mineClear} from './mine-plan.js'

const {sin,cos,abs,min,max,hypot,atan2}=Math
const mix=(a,b,t)=>a+(b-a)*t
export const crossings=[1348,1850]
// Clear width between the cable house jambs and the span's tower feet.
export const cableLane=8.1
const faultS=crossings[1]
export const plainY=7,plainStart=faultS+30,apronStart=plainStart+345
export const plainCentre=-31,plainHalfWidth=139
export const homesteadS=apronStart-35,homesteadT=-116,farmYaw=-Math.PI/4
// Survey the buildings, pads and access track in one frame about the pump.
const farmC=cos(farmYaw),farmS=sin(farmYaw)
export function farmPoint(x,z){
 return [offsetX+homesteadT+x*farmC+z*farmS,offsetZ+homesteadS+z*farmC-x*farmS]
}
export function farmLocal(s,t){
 const x=t-homesteadT,z=s-homesteadS
 return [x*farmC-z*farmS,z*farmC+x*farmS]
}
export const cottages=[[-24,14],[23,-9]]
export const craterS=apronStart+300,craterT=-94,craterFloor=-66
// This dry depression lies below the ocean outside the cape. Keep the
// water cut inside the thick shoulder, well clear of the actual coast.
export const basin={x:offsetX+craterT,z:offsetZ+craterS,radius:260}
export function inBasin(x,z){
 return z>basin.z-basin.radius&&(x-basin.x)**2+(z-basin.z)**2<basin.radius**2
}
// The end of the wash beyond the cable bridge. Include the crumbling
// shoulder in the dry area so the last safe footing is on level sand.
export const sinkhole={x:offsetX-99,z:offsetZ+1337,radius:10.5}
export function inSinkhole(x,z){
 return abs(x-sinkhole.x)<sinkhole.radius&&(x-sinkhole.x)**2+(z-sinkhole.z)**2<sinkhole.radius**2
}
export function collapsedBed(x,z,y){
 // A fluted opening, longer along the wash. The sandy lip gives
 // way to broken rock and a nearly vertical drop below sea level.
 const a=atan2(z,x)
 const rim=hypot(.8*x,z+.14*x)-6.1+.44*sin(3*a)+.39*cos(5*a)+.29*sin(9*a)
 return y-.38*smooth(2.2,0,rim)-2.1*smooth(.48,-.8,rim)
   -32*smooth(-.54,-2.35,rim)-3.5*smooth(-2,-4,rim)
}
// Survey stations in metres. The gravel track stays low, while a
// separate shelf on the west carries a suspension span to the mine.
const knots=[[1100,11],[1140,3],[1190,46],[1245,33],[1300,15],[1355,34],
 [1430,-4],[1490,18],[1553,13],[1605,33],[1645,33],[1690,34],[1750,5],
 [faultS-60,24],[plainStart,24],[apronStart-180,10],[apronStart-111,-13],
 [apronStart-61,-48],[apronStart-31,-64],[apronStart-1,craterT]]
const ledge=[[1130,4],[1175,-32],[1211,-42],[1255,-52],[1290,-73],[1320,-64],
 [1374,-64],[1414,-78],[1448,-63],[1480,-60]]
function path(s,list){
 let i=1
 while(i<list.length-1&&s>list[i][0])i++
 const [a,b]=list[i-1],[c,d]=list[i]
 return mix(b,d,smooth(a,c,s))
}
export function highRoad(s){return path(s,knots)}
export function westFork(s){return s<=1130?highRoad(s):path(s,ledge)}
export function eastFork(s){return highRoad(s)}
// A fin of bedrock separates the lower yard from the return stair.
// The stair begins beyond the last bunkhouse bay.
export const terraceY=24,gateS=1557
export const loading={s:1565,foot:-20,head:-33,rise:42-terraceY,turn:1619,lane:-14.5}
export function returnRise(s){
 const run=loading.turn-s
 return .3*(max(0,min(20,run))+max(0,min(20,run-24)))
}
const climb=[[1440,-24],[1470,-21],[1498,-41],[1522,-8],[1536,-25],[1552,-8]]
export function campLane(s){return path(s,climb)}
// Measure the climb along the track. Taking the cross section at a
// fixed station pinches the road to half its width on both traverses.
const ascent=[]
let mileage=0
for(let s=1440;s<gateS;s+=2){
 const t=campLane(s),v=campLane(s+2)-t,d=hypot(2,v)
 ascent.push({s,t,v,d,run:s<1494?0:mileage+d/2})
 if(s>=1494&&s<1552)mileage+=d
}
function climbCut(s,t,bed){
 if(s<1426||s>1586||t< -56||t>6)return bed??Infinity
 let dist=196,sum=0,weight=0
 const first=max(0,Math.floor((s-1454)/2)),end=min(ascent.length,Math.ceil((s-1426)/2))
 for(let i=first;i<end;i++){
   const a=ascent[i],u=s-a.s,v=t-a.t
   const f=max(0,min(1,(2*u+a.v*v)/(a.d*a.d)))
   dist=min(dist,(u-2*f)**2+(v-a.v*f)**2)
   if(bed===undefined)continue
   // Blend the grades through the insides of the hairpins, where the
   // closest stretch changes from one arm of the curve to the other.
   const w=a.d*Math.exp(-((u-1)**2+(v-a.v*.5)**2)/14)
   const p=min(1,a.run/mileage)
   sum+=w*(.72*p+.28*smooth(0,1,p))
   weight+=w
 }
 if(bed===undefined)return Math.sqrt(dist)
 if(dist>=121)return bed
 const level=9+(terraceY-9)*sum/weight
 return mix(level,bed,smooth(4.1,11,Math.sqrt(dist)))
}
// A cut along the eastern scarp turns back behind the pump house.
function lowerPad(s,t){
 const lip=min(14.1,max(-1,-1+.4*(s-1561)),13.5-(s-1638))
 return max(gateS-3-s,s-1658,t-lip,-32-t,min(-12-t,1641-s))
}
const cut=s=>1348+6*sin((s+64)*.053)+3*cos((s+64)*.081)-3
const spur=t=>1444+8*sin(t*.08)
function lanes(s,t){
 const road=abs(t-highRoad(s)),west=max(1130-s,s-1450,abs(t-westFork(s)))
 const grade=climbCut(s,t)
 const lower=max(gateS-s,s-1646,abs(t+8-10*smooth(1562,1590,s)+11*smooth(1631,1646,s)))
 const hairpin=max(abs(s-1624),t-2,loading.lane-t)
 const climbBack=max(loading.s-s,s-1624,abs(t-loading.lane))
 const steps=max(abs(s-loading.s),-40-t,t-loading.lane)
 const landing=max(loading.s-s,s-1574,abs(t+40))
 const rear=max(abs(s-1646),t+9,-28-t)
 const through=max(abs(s-cut(t)),t-highRoad(s),-100-t)
 const yard=max(abs(s-spur(t)),t-highRoad(s),-65-t)
 return min(road,west,through,grade,yard,lower,hairpin,climbBack,steps,landing,rear)
}
// A worn traverse around the near slump. Two long sweeps follow the
// ends of the broken beds, with a straighter run across loose scree.
function bearing(r){
 return -.53*smooth(228,155,r)-.77*smooth(167,83,r)+.037*sin(.106*(r-201))*smooth(230,208,r)*smooth(80,110,r)
}
function shoulder(r){
 return hypot(1,r*.5*(bearing(r+1)-bearing(r-1)))
}
export function craterLane(r,offset=0){
 const a=bearing(r)+(offset?offset*shoulder(r)/r:0)
 return [craterS-r*cos(a),craterT+r*sin(a)]
}
function crossSlope(r,a){
 return 2*r*sin(.5*(a-bearing(r)))/shoulder(r)
}
const farmTrack=[[-24,6],[-7,2],[1,-7],[18,-18],[42,-21]]
function lotDistance(s,t){
 const [x,z]=farmLocal(s,t)
 let d=max(abs(x)-13,abs(z)-8)
 for(const [u,v] of cottages)d=min(d,max(abs(x-u)-8,abs(z-v)-8))
 return d
}
export function trailDistance(s,t){
 if(s<plainStart)return lanes(s,t)
 let route=abs(t-highRoad(s))
 if(s>=apronStart){
   const u=craterS-s,v=t-craterT,r=hypot(u,v)
   route=max(abs(crossSlope(r,atan2(v,u))),83-r,r-300)
 }
 if(abs(s-homesteadS)>60||abs(t-homesteadT)>64)return route
 const [x,z]=farmLocal(s,t)
 const spur=max(abs(z-path(x,farmTrack)),x-42,-24-x)
 return min(route,1.5*spur+.9)
}
export function clearance(s,t){
 if(s>apronStart){
   const r=hypot(craterS-s,t-craterT)
   return min(r-95,trailDistance(s,t)-7,lotDistance(s,t)-4)
 }
 if(s>=plainStart)return min(abs(t-highRoad(s))-7,trailDistance(s,t)-4,lotDistance(s,t)-4)
 if(abs(s-1777)<13&&abs(t-14.5)<35.5)return -10
 if(mineClear(s,t))return -10
 return min(lanes(s,t)-6,lowerPad(s,t)-5,
   max(abs(s-1475)-32,abs(t+73)-42),max(abs(s-1602)-36,abs(t+49)-37),
   max(abs(s-faultS)-38,abs(t-24)-17),max(abs(s-1348)-27,abs(t+64)-9))
}
// Leave space on both sides of the wind pump and wrap the coast around
// the ejecta blanket. The water cut crosses the full width of the cape.
export function margin(s,t,old){
 const fan=smooth(faultS+15,apronStart-110,s),apron=smooth(apronStart-65,apronStart+110,s)
 const half=153+73*fan+76*apron
 const mid=-17-14*fan+(craterT+31)*apron
 const wave=4.5*sin(.048*s)+6*sin(.065*s+.034*t)+2.4*sin(.187*s+.14*t)+.78*sin(.47*t-.38*s)
 let wide=half-hypot(max(0,s-craterS),t-mid)+wave
 if(s>faultS&&s<faultS+180){
   // Ease back both tips of the far bank where the fault opens to sea.
   // The shoulders meet the width of the canyon before fanning outward.
   const tip=max(0,(faultS+54-s)/40)
   wide-=19*tip*tip+.55*wave*smooth(faultS+180,faultS+33,s)
 }
 return mix(old,wide,smooth(1068,1158,s))
}
function bench(r){
 return .21*smooth(1.36,.71,r)+.38*smooth(.92,.78,r)
   +.28*smooth(.68,.50,r)+.13*smooth(.48,.39,r)
}
// Overlapping, oblique beds. Long breaks between ridges keep a line
// of sight across the lower valley, especially from the western branch.
const mesas=[
 [1115,-71,32,21,12,.54],[1134,59,36,22,14,.28],[1148,-44,33,19,12,-.25],
 [1158,-91,54,24,27,-.5],[1180,-6,29,20,13,-.37],[1165,69,35,26,17,.06],
 [1212,79,60,31,22,.34],[1208,-79,43,23,17,.26],[1215,-10,40,24,27,-.21],
 [1255,-120,62,31,25,.72],[1282,-23,57,32,28,-.37],[1285,91,63,39,32,-.46],
 [1310,50,39,18,16,.13],[1337,-132,46,22,26,-.35],[1378,-18,46,28,28,.23],
 [1415,79,89,58,24,-.32],[1405,-120,68,27,35,-.7],[1410,-50,34,17,17,.47],
 [1463,55,42,22,25,.09],[1470,-137,68,24,31,-.44],[1500,102,61,29,28,.39],
 [1514,57,30,23,13,.62],[1524,-10,56,22,19,.38],[1544,-127,80,42,46,.27],
 [1582,84,79,44,32,-.26],[1585,-115,58,37,57,-.53],[1614,-12,42,17,27,.52],
 [1640,-100,45,35,44,-.66],[1628,119,38,24,29,.28],[1698,-86,61,49,12,-.63],
 // The old ridge ends in two eroded spurs. A low bend between them
 // preserves the view of the drawbridge from the captain's window.
 [1658,77,42,25,19,.27],[1679,-32,45,20,18,-.51],[1713,104,63,32,27,-.44],
 [1728,-70,49,33,32,.48],[1754,58,44,21,21,.27],[1778,-124,62,28,28,-.31],
 [1799,-46,46,32,19,-.25],[1816,89,52,34,25,.43]
].map(([a,b,w,h,lift,angle])=>({a,b,w,h,lift,c:cos(angle),d:sin(angle)}))
function outcrop(s,t,grain){
 let relief=0
 for(const {a,b,w,h,lift,c,d} of mesas){
   if(abs(a-s)>1.6*w||abs(b-t)>1.6*w)continue
   const u=((s-a)*c+(t-b)*d)/w,v=((t-b)*c-(s-a)*d)/h
   const ledge=.055*grain+.066*sin(8*u-3*v)+.047*cos(13*v+2*u)
   const split=abs(v+.26*u+.14*sin(5*u+.81)+.03*grain)
   // Clip the corners of the tilted beds and gouge one curving ravine
   // through each crest. Leave the long lower skirt in one piece.
   const r=max(abs(v+.11*u),abs(u),.71*abs(v)+.6*abs(u))+ledge
   if(r>1.43)continue
   const foot=.24*smooth(1.42,.73,r)
   if(b<0){
     const ridge=r+.12*u+.06*v+.21*smooth(.25,.02,split)
     const layers=.29*smooth(.98,.82,ridge)+.22*smooth(.72,.62,ridge)+.25*smooth(.57,.48,ridge)
     relief=max(relief,lift*(foot+layers*(1-.27*u-.11*v-.39*smooth(.19,.045,split))))
   }else{
     const inlet=smooth(.26,.01,abs(u-.19*sin(4*v+a)))*smooth(.61,-.33,v)
     const cap=r+.11*v+.12*inlet
     const layers=.24*smooth(1.02,.91,r)+.17*smooth(.87,.77,cap)+.35*smooth(.68,.61,cap)
     relief=max(relief,lift*(foot+layers*(1-.27*inlet-.04*v)))
   }
 }
 return relief
}

// A pair of resistant rock spurs pinches the wash at the watch post.
// Cut the descending shoulder back from the wall first, so a bike
// coming off the high ground lands on the approach below the coping.
function watchCut(s,t,y,g){
 const x=t+4,d=abs(x),z=s-1426
 if(d<10||d>61||z< -39||z>18)return y
 const cut=smooth(-39,-15,z)*smooth(12,2,z)*smooth(10,15,d)*smooth(x>0?56:48,x>0?30:25,d)
 const apron=8.6+.26*(d-10)+.009*(d-10)**2+.24*g
 y=mix(y,min(y,apron),cut)
 // Start the sheer face inside the last two wall panels. The western
 // spur ends above the mine road. The other breaks across the mesa.
 const spread=smooth(22,46,d)
 const bend=spread*(2.3*sin(.13*x)+1.5*cos(.31*x))
 const depth=abs(z-bend)-3-2.3*spread-.44*g
 const lip=max(depth,20.5-d+.57*g,-61-t)
 // The broken cap of the western mesa drops away sharply. Leave a
 // bench in front of the spur so both hover fans stay on the rock.
 if(x< -29){
   const bench=smooth(29,44,d)*smooth(61,54,d)*smooth(-26,-11,z)*smooth(4,-4,z)
   y=mix(y,31+.31*g+1.8*sin(.31*x),bench)
 }
 if(lip>=4)return y
 const cap=10.8+1.5*sin(.42*x)+.74*g+1.9*cos(.17*x)
 const ledge=.14*smooth(4,.4,lip)+.69*smooth(.49,-.81,lip)+.17*smooth(-1,-3.7,lip)
 const crown=mix(30,42,smooth(21,28,d))+1.7*g+2*sin(.36*x)
 return y+max(cap,crown-y)*ledge*smooth(61,48,d)
}

// The front of the coastal mesa runs into the arch's western foot.
// The bank and the broken capstones vary with erosion along the road.
// One steep, continuous bed runs between them through both flanks.
const coastalBed=[[1108,142],[1149,89],[1185,68],[1210,61],[1226,65],
 [1245,69],[1258,69],[1286,97],[1304,117],[1321,149]]
function coastalMesa(s,t,y,g){
 const edge=path(s,coastalBed)+2.21*sin(.22*s)+.7*sin(.4*s+.19*t)
 const d=-t-edge-.46*g
 if(d<=-9)return y
 const bank=mix(y,min(19+.63*g+1.46*cos(.27*s),y+4+.7*g),smooth(-9,-1,d))
 const fold=s+.35*t+2*sin(.16*t)+.49*g
 const cut=smooth(.3,1,sin(.18*fold)+.33*cos(.41*s))
 const bed=35+3*sin(.126*s)+1.45*cos(.34*s)+.73*g+10*smooth(1249,1287,s)-6*cut
 // Above the high road the mesa cuts diagonally across the metre grid.
 // Stagger the foot, steep face and weathered lip so a single row of
 // triangles doesn't carry the entire rise beside Volt's cave.
 const worn=smooth(1236,1257,s)*smooth(1289,1280,s)
 let rise=smooth(-.41,.63,d)
 if(worn&&d<11){
   const along=.72*(s-1271)-.46*(t+82)
   const rib=1.35*sin(.34*along)+.64*cos(.67*along+.3)
   const spur=smooth(-.72,.87,cos(.23*along+.92)+.34*sin(.53*along))
   const toe=smooth(-5.8,-1.4,d+1.63*spur+.71*rib)
   const depth=1.27+1.21*smooth(15,24,bed-bank)
   const seam=d+.53*rib+.38*spur+.44*g+.51*sin(.4*s+.19*t)
   const cliff=smooth(-depth,depth,seam)
   const crown=smooth(-1.5,5.6,seam-1.26*spur)
   rise=mix(rise,(.14+.09*spur)*toe+(.5-.09*spur)*cliff+.36*crown,worn)
 }
 const lower=mix(bank,max(bed,32),rise)
 const upper=d-6*sin(.091*s)+3*cos(.28*s+.1*t)-7*cut
 const peak=8*smooth(1171,1140,s)+6*smooth(1260,1225,s)
 const cap=6.1*smooth(3,8,upper)+(9+peak-4*cut)*smooth(14,21,upper+2*g)
 return mix(y,lower+cap*smooth(0,5,d),smooth(1108,1121,s)*smooth(1321,1308,s)*smooth(-164,-145,t))
}

// The drawbridge gate cuts through a hard bed running across the cape.
// Grade the forecourt and the stair landing to the same level as all
// four shutters. Then cut back both banks below the coping so a rider
// coming off a mesa lands in front of the wall.
function bridgeCut(s,t,y,g){
 const z=s-1774,d=max(-11-t,t-41)
 y=mix(y,plainY,smooth(8,0,max(-8-z,z-17,d)))
 const cut=smooth(-34,-14,z)*smooth(14,5,z)*smooth(-14,0,d)*smooth(27,9,d)
 const toe=max(0,d)
 y=mix(y,min(y,plainY+.19*toe+.018*toe*toe),cut)
 if(d<=0)return y
 // Start the exposed seam inside the last two panels on each side.
 // Past the wall, the scarps widen and follow the folds in the mesas.
 const spread=smooth(3,32,d)
 const bend=3.8+spread*(4.7*sin(.064*t)+1.5*cos(.21*t))
 const width=7.5+spread*(4.1+2.2*cos(.14*t))
 const lip=max(4-d+.41*g,abs(z-bend)-width-.34*g)
 if(lip>=3)return y
 const cap=2.2*sin(.19*t)+1.9*cos(.32*t)+.93*g
 const crest=24+cap+21*smooth(4,28,d)+6*smooth(42,91,d)
 const rock=.08*smooth(3,.39,lip)+.76*smooth(.31,-.66,lip)+.16*smooth(-.8,-5,lip)
 return y+max(16+.55*cap,crest-y)*rock
}

// An exposure of the same rock as the mesa forms both sides of
// the stair cut. Keep the treads level across their full five metres.
function stairCut(s,t,y,g){
 const {turn,lane,rise}=loading
 const floor=terraceY+returnRise(s)
 if(t<=lane+2.5){
   // The cliff turns into the inner gate pier, sealing the old
   // recess. Keep the road in front of it clear back to the bend.
   if(s<1562){
     // Continue the exposed bed under the entire upper landing.
     // Hold the same step in the rock as it curves around the jamb.
     const shoulder=smooth(-12,-24,t)
     const nose=1558.6+.5*shoulder+.52*sin(.68*t)+.26*g
     const skirt=terraceY-.3+.33*g
     const toe=mix(skirt,floor-.55+.41*g,
       .14*smooth(nose-4.2,nose,s)+.76*smooth(nose-.69,nose+.57,s)+.1*smooth(nose,1562,s))
     return mix(y,toe,smooth(-28,-24,t))
   }
   if(t< -18||s<=1568&&t<lane)return y
   // A few hard beds project into the turn past the foot of the
   // stairs. Leave the five metre stair bed and landing untouched.
   const apron=smooth(turn,turn+6,s)
   const toe=lane-2.5+apron*(1.19+.56*sin(.85*s)+.32*g)
   const face=smooth(toe,-18,t)*smooth(1568,1571,s)
   return mix(y,mix(floor,terraceY+rise,face),smooth(1641,1632,s))
 }
 // The lower gate pier sits in the toe of the cliff. Past the kitchen,
 // a broken spine runs along the stair, then ends at the turning space.
 if(s<1552||s>turn||t> -5)return y
 const neck=smooth(1559,1576,s)
 const scallop=.69*sin(.31*s)+.32*sin(.72*s)+.23*g
 // Recess the cooking bay between two natural shoulders. The outer
 // ends of the canopy meet the returns, leaving the lane open.
 const bay=smooth(1578,1581,s)*smooth(1595,1592,s)
 const cheeks=smooth(1573,1578,s)*smooth(1599,1595,s)
 const bunk=smooth(1597,1601,s)*smooth(1619,1617,s)
 let foot=mix(-11.8+neck*(4.37+scallop),-5.15+.41*scallop,cheeks)
 foot=mix(foot,-10.1+.19*scallop,bay)
 foot=mix(foot,-6.11+.12*scallop,bunk)
 const top=foot-mix(1.9+.17*g,.73,max(bay,bunk))
 const back=smooth(-12,-10.57,t)
 const distance=foot-t
 const shoulder=.16*smooth(0,1.48,distance)+.69*smooth(.79,-.55,t-top)+.15*smooth(2,4,distance)
 const face=mix(shoulder,smooth(0,1.13,distance),max(bay,bunk))
 const cap=max(floor+.54,terraceY+10.2+1.05*cos(s*.18)+.59*g+.32*sin(.66*s))
 const base=mix(floor,cap,back)
 const lip=mix(terraceY,base,face)
 const start=smooth(1552,1555.5,s)
 const tip=turn-s+.28*g
 const end=.22*smooth(.2,4.1,tip)+.78*smooth(.64,2.22,tip)
 return mix(y,lip,start*end)
}

// A broken ledge rounds the back of the tower. Its outer face drops
// straight down to the pump yard and meets the last bay of the fence.
function towerFoot(s,t,y,g){
 if(s<1629||s>1644||t< -35||t> -10)return y
 const seam=.62*sin(.35*t+.41*s)+.38*g
 const side=t+17-1.18*sin(.47*s)-.59*seam
 const run=s-1637+1.28*sin(.43*t)+seam
 const d=max(side,run,.73*(side+run+1.85))
 const face=.19*smooth(3.45,.53,d)+.62*smooth(1.11,-.65,d)+.19*smooth(-.22,-3,d)
 const bed=terraceY+(18-.84*g*smooth(-3,1,d))*face
 return mix(y,bed,smooth(1629,1633,s)*smooth(-35,-31,t)*smooth(1644,1641,s))
}

function mineShoulder(t,g){
 return 1500+smooth(-88,-113,t)*(4+5.2*cos(.12*t)+2.1*g)
}

// A continuous bed of harder stone turns around the pump yard and
// returns along the coast to the western shoulder of the mine.
function rearScarp(s,t,y,g){
 if(s<1490||s>1705||t< -155||t>18)return y
 // The missing section of the curtain opens onto the broken rim.
 // The rock drops onto the lower road just beyond the footings.
 if(s>1631&&s<1675&&t> -14){
   // The rock has sheared back beside the torn end of the wall.
   // Leave no narrow shelf around the outside of the lower yard.
   const notch=smooth(-3,0,t)*smooth(11,9,t)
   const d=.707*(s+t-1650.64)+.42*sin(.57*s)+.21*g
   const shoulder=.16*smooth(0,1.87,d)+.66*smooth(.51,2.43,d)+.18*smooth(1.78,4.44,d)
   const face=mix(shoulder,smooth(.6,1.55,d),notch)
   const lip=mix(terraceY,min(y,16.3+.77*g+.49*sin(.27*t)),face)
   y=mix(y,lip,smooth(1631,1640,s)*smooth(1675,1661,s)*smooth(-14,-6,t)*smooth(18,12,t))
 }
 // The pump yard ends in a second, lower step. Carry it up to the
 // upper cliff so there is no ramp along the outside of the fence.
 const fall=smooth(1658.18,1659.78,s+.19*g)*smooth(1673,1663,s)
 const drop=15.5+.73*g+.84*sin(.21*t)
 if(fall&&t> -31&&t< -3){
   y=mix(y,min(y,drop),fall*smooth(-31,-26,t)*smooth(-3,-9,t))
 }
 if(t> -14||s<1632&&t> -100)return y
 const turn=smooth(1660,1671,s)
 const key=t+33.26+turn*(.46*g+1.4*sin(.24*s)+.12*(s-1653))
 const east=min(key,s-1638.1+.32*sin(.77*t)+.19*g)
 const rear=s-1670+4.81*sin(.074*t)+1.7*cos(.22*t)+.67*g
 const coast=-125-t+4*sin(.087*s)+1.63*cos(.31*s)+.71*g
 // Carry the mine's western shoulder into this lip without a ramp
 // where the two faces meet.
 const front=mineShoulder(t,g)-s
 const d=max(east,rear,coast,front,.71*(rear+max(east,coast)+7),.71*(front+coast+6))
 if(d>17||d< -11)return y
 const face=.13*smooth(4,0,d)+.76*smooth(.77,-.82,d)+.11*smooth(0,-5,d)
 const toe=mix(terraceY,drop,fall)
 const crown=38.6+2.2*g+2.63*cos(.22*s-.11*t)
 const step=mix(min(y,toe),max(y,crown),face)
 const join=max(smooth(1632,1636,s)*smooth(-14,-26,t),smooth(-100,-111,t)*smooth(1490,1496,s))
 return mix(y,step,join*smooth(-11,-5,d)*smooth(17,8,d))
}

// The two fins above the switchback have eroded along a softer seam.
// Only wear down their crowns, keeping the toe and the mine spur intact.
function weatherFins(s,t,y,g){
 if(s<=1473||s>=1517||t<=-34||t>=1||y<=14)return y
 const exposed=smooth(1473,1482,s)*smooth(1517,1508,s)*smooth(-34,-26,t)*smooth(1,-4,t)
 const seam=18.3+.13*(s-1495)+.61*sin(.52*s-.29*t)+.39*g
 const rise=max(0,y-seam)
 return y-.48*exposed*rise*smooth(0,3,rise)
}

// The main valley is broad, with the scoured channel to one side.
// A tilted layer of harder stone carries the high crossing. Cut the
// other drainage through it only after forming the continuous bed.
function canyons(s,t,g){
 const east=abs(t-highRoad(s)),west=abs(t-westFork(s))
 const crest=smooth(1208,1315,s)*smooth(1463,1372,s)
 const local=.68*sin(.061*s+.035*t)+.41*cos(.138*t-.032*s)+.086*g
 const floor=5.15+local+3.85*smooth(1240,1450,s)
 const wall=outcrop(s,t,g)
 const edge=smooth(91,138,abs(t+17))
 const shelf=smooth(-3,-51,t+.9*g)*crest
 const foot=2.8+.84*sin(.055*s+.089*t)+.28*g
 const relief=max(wall,edge*(9+1.4*g+4*sin(.072*s)))
 let y=floor+foot+relief+shelf*(11.9+local)
 const slot=(d,a,b)=>smooth(a,b,d+(1.4*g+2*sin(.15*s+.07*t))*smooth(a-1,b,d))
 // The west fork curls through a low arch, climbs a long shelf, then
 // drops through the crumbling edge of the ore yard.
 const high=mix(5.3+local,22,smooth(1218,1310,s))
 const bank=mix(high,9,smooth(1384,1446,s))
 if(s<1460){
   y=mix(y,bank,(1-slot(west,5.5,20))*smooth(1125,1150,s)*smooth(1460,1446,s))
   const d=abs(s-cut(t))
   const low=6+local*.51
   const shape=.16*smooth(5,10,d)+.52*smooth(9+g*.43,12,d)+.32*smooth(12,17,d)
   y=mix(y,low,(1-shape)*smooth(43,18,t)*smooth(-133,-101,t))
   // The span is anchored in the natural abutments on either bank.
   const lip=abs(s-crossings[0])
   const flat=smooth(12,cableLane/2+1,abs(t+64))*smooth(32,20,lip)
   y=mix(y,mix(low,22,smooth(11,18,lip)),flat)
 }
 // A continuous upthrown ridge, higher and wider than the surviving
 // station footprint. Its strata run on into the ravine on both sides.
 if(s>1422){
   const pad=max(1571-s,s-1634,-81-t,t+17)
   const stair=smooth(1492,1570,s)
   const slope=9+33*stair
   const ridge=smooth(-5,-45,t+g*1.7)*smooth(-157,-100,t)*smooth(1460,1540,s)*smooth(1730,1641,s)
   y=mix(y,max(y,slope+3.3*sin(.053*t+.064*s)+1.1*g),ridge)
   // The inner spur forces both changes of direction. Its two
   // shoulders are cut back by the road after the valley is formed.
   const nose=hypot((s-1521)/14,(t+37)/19)+.045*g
   if(nose<1.36)y=max(y,9+27*bench(nose))
   // The loading apron runs right up to the first bend. Feather it
   // into the lower track without flattening the nose above the turn.
   const apron=smooth(1438,1451,s)*smooth(1491,1479,s)
   const toe=max(1450-s,s-1500,t+39-16*apron,-108-t)
   y=mix(y,9,smooth(14,0,toe+.73*g*smooth(0,8,toe)))
   y=mix(y,42,smooth(15,0,pad+1.42*g*smooth(0,9,pad)))
   const outlet=abs(s-spur(t))
   y=mix(y,9+.22*local,(1-slot(outlet,4,16))*smooth(-61,-39,t)*smooth(8,-7,t))
 }
 // The old haul road crests under the fort, then follows the wash
 // downhill. The last gate and both bridge seats share the plain's datum.
 const approach=smooth(1465,1602,s),descent=smooth(1642,1765,s)
 const road=mix(mix(floor,18,approach),plainY,descent)+local*3*descent*(1-descent)
 y=mix(y,max(y,floor+9*approach+local*.45),smooth(1460,1570,s)*smooth(67,19,east))
 y=mix(y,plainY+relief+.4*foot+.67*local,descent*smooth(65,26,east))
 y=mix(road,y,slot(east,7,25+.4*g))
 if(s>1740&&s<1808)y=bridgeCut(s,t,y,g)
 if(s>1108&&s<1321&&t< -49&&t> -164)y=coastalMesa(s,t,y,g)
 if(s>1270&&s<1327&&t> -123&&t< -60)y=lookoutBed(t+offsetX,s+offsetZ,y)
 if(s>1426&&s<1664){
   // A wash cuts across the old high approach. Leave the rock over
   // the mine intact, but break away the spur in front of the stair.
   if(s>1524&&s<1562&&t> -53&&t< -5){
     const hollow=24+.15*(s-1540)+.91*g+1.17*cos(.31*t+.09*s)
     const lip=1559+.86*sin(.34*t)+.35*g
     const fade=smooth(1524,1549,s)*smooth(lip+2.25,lip,s)*smooth(-53,-45,t)*smooth(-5,-15,t)
     y=mix(y,hollow,fade)
   }
   y=weatherFins(s,t,climbCut(s,t,y),g)
   const ledge=lowerPad(s,t)
   y=mix(y,terraceY,smooth(4.1,0,ledge+.42*g*smooth(0,3,ledge)))
   const {s:station,foot,head,lane,rise}=loading
   // Drop the old approach into a wash right across to the mine
   // shoulder. Only the returning stair meets the new high landing.
   if(s>1540&&s<1574&&t< -11&&t> -52){
     const ditch=smooth(1540,1554,s)*smooth(1562,1559,s)*smooth(-52,-49,t)*smooth(-11,-13,t)
     y=mix(y,min(y,terraceY-.6+.39*g),ditch)
     const high=returnRise(station)
     const ramp=terraceY+high+(rise-high)*max(0,min(1,(foot-t)/(foot-head)))
     const face=max(abs(s-station)-3,-45-t,t-lane)
     y=mix(y,ramp,smooth(2,0,face))
     const landing=max(station-3-s,s-1572,abs(t+40)-6)
     y=mix(y,42,smooth(2,0,landing))
   }
   if(s>=1552&&s<1642&&t>=-28&&t<=-5)y=stairCut(s,t,y,g)
   y=towerFoot(s,t,y,g)
 }
 // Continue the rock above the left portal into the western mesa.
 // The natural ledge ends above the ore yard, clear of the machinery.
 if(t< -88&&s>1490&&s<1531){
   const q=smooth(-88,-113,t)
   const line=mineShoulder(t,g)
   const rise=smooth(line-1.32,line+.39,s)
   const crown=22+q*(12+3.31*sin(.29*t)+g)
   y=mix(y,max(y,crown),rise*smooth(1531,1510,s))
   y=mix(y,min(y,10+1.24*g),smooth(1490,1498,s)*smooth(line+.1,line-1.7,s))
 }
 y=rearScarp(s,t,y,g)
 const surface=mineFloor(s,t,watchCut(s,t,y,g))
 if(s<=1500||s>=1562||t<=-52||t>=-29)return surface
 // Cut a continuous wash from the portal apron all the way to the
 // gate apron. Its eastern bank stays below the upper mine seam even
 // where the two spurs used to meet above the first switchback.
 const lip=-49+.88*sin(.24*s)+.29*g
 const bed=9+13.6*smooth(1500,1553,s)+.46*g+.52*sin(.23*s+.27*t)
 const toe=.91*smooth(lip-.62,lip+.21,t)+.09*smooth(lip-.34,lip+3,t)
 const slope=smooth(-29,lip+5,t+g*.57)
 return mix(surface,min(surface,bed),toe*slope*smooth(1561,1558,s))
}
function dustPlain(s,t,g){
 const bank=smooth(plainHalfWidth,218,abs(t-plainCentre))*smooth(apronStart+80,apronStart-60,s)
 const dune=sin(.039*s+.063*t+.8*sin(.034*t))+.54*sin(.077*s+.036*t)
 const distance=abs(t-highRoad(s))
 const lee=smooth(9,25,distance)
 const ripple=.036*s+.117*t+.76*sin(.063*s)+.55*cos(.047*t)
 const drift=smooth(.28,.97,sin(ripple))*(.41+.38*cos(.065*s-.024*t))
 const rocks=bank*(10+3*dune+1.1*g+5*smooth(-.3,.74,sin(.1*s+.043*t)))
 const sand=plainY+.37*dune+.23*cos(.09*t-.019*s)+.041*g+lee*drift+rocks
 // The worn bed follows the painted track. Round the shoulders into
 // the dunes and ease back to grade at the bridge and crater rim.
 const wear=smooth(plainStart+8,plainStart+30,s)*smooth(apronStart,apronStart-21,s)
 const depth=.32+.034*sin(.083*s)+.018*cos(.19*s)
 const bed=depth*wear*smooth(6.2+.36*sin(.14*s+.23*t),1.15,distance)
 return mix(plainY,sand-bed,smooth(0,13,lotDistance(s,t)))
}
// A drowned fault, open to the sea at both ends. Keep a sheer final
// drop at every station, so there is no second way around the bridge.
function fault(s,t,g){
 const d=abs(s-faultS),run=abs(t-24)
 const coast=s>=faultS?dustPlain(s,t,g):canyons(s,t,g)
 const fray=smooth(10,33,run)
 const crack=d+fray*(4.7*sin(.066*t)+1.7*cos(.206*t)+.87*g)
 const stop=mix(coast,plainY,smooth(25,10,run)*smooth(49,38,d))
 const skirt=.19*smooth(18,24,crack)+.69*smooth(24,27,crack)+.12*smooth(26,28,crack)
 return mix(-18,stop,skirt)
}

// The opposite wall has fractured along several faults. A broad slide
// deposited its apron well inside the rim and the two harder shoulders
// still stand almost sheer. Distances along the rim are measured on
// one continuous arc, even across the +/- pi seam of the near trail.
function brokenScarp(u,v,r,g,base,lip){
 const along=174*atan2(v,-u)
 const x=along+4*sin(.092*r+.024*along)+1.25*g
 const bed=r+4.5*sin(.049*x+.42)+2.7*cos(.096*x-.7)+1.5*g
 const cleft=(centre,width)=>smooth(1,0,abs(x-centre)/width)
 const collapse=cleft(-68+.24*(r-139),58)
 const chute=cleft(72-.18*(r-159),19)
 const wash=cleft(156+.11*(r-155),34)
 const slump=cleft(-184,32)
 // The scars widen into fans at the foot, with an isolated tilted
 // slab left between them. Recesses break through different beds.
 const inset=19*collapse+14*wash+8*slump
 const spur=cleft(18,34)+.7*cleft(124,28)
 const low=bed+14*spur-9*slump-11*chute+7*cos(.036*x)
 const mid=bed-inset+7*spur-15*chute+6*sin(.025*x-.1)
 const high=bed-1.32*g-.61*inset-3*chute+7*sin(.031*x+.6)
 const foot=.24*smooth(86,144,low)+.14*smooth(115,126,low)
 const face=.26*smooth(141,151,mid)+.12*smooth(154,186,mid)
 // The exposed upper seam cliffs out above the loose material,
 // including in the deepest slides. The only trail is on the near wall.
 const seam=.2*smooth(174.5,176.5,high)
 const crest=seam+.04*smooth(196,213,high)
 const solid=foot+face+crest
 const slide=.8*smooth(65,209,r-inset*.7+1.8*g)+seam
 const scree=max(collapse,.76*wash,slump*.64)
 const mass=mix(solid,slide,scree*smooth(214,138,r))
 const rake=6.1*sin(.026*x+.4)+2.5*sin(.064*x)-4.9*chute
 const broken=mix(base,lip,mass)+rake*smooth(0,.34,mass)*smooth(1,.73,mass)
 const block=hypot((u+137+.35*(v+44))/27,(v+44)/15)+.043*g
 const slab=(13+.23*(v+44))*smooth(1,.68,block)
 const skirt=8*cleft(89-.23*(r-90),42)*smooth(75,119,r)*smooth(145,108,r)
 return broken+slab+skirt
}

// An eroded, asymmetric impact basin. The narrowest part of the rim
// broke down on the approach, exposing the playa below the overlook.
function impact(s,t,g,plain){
 const u=craterS-s,v=t-craterT,r=hypot(u,v)
 if(r>=300)return plain
 const a=atan2(v,u)
 const fold=sin(3*a+.38)+.51*cos(7*a+.74)+.26*sin(13*a)
 const slump=max(smooth(.76,.98,cos(a+.91)),.78*smooth(.84,.975,cos(a-1.78)),.58*smooth(.91,.98,cos(a+2.66)))
 const gorge=13*a+1.48*sin(4*a+.11)+.94*cos(7*a)+.77*sin(.04*r+4*a)
 const flutes=smooth(.56,.96,cos(gorge+.07*g))
 const flanks=smooth(.38,.96,sin(27*a+.57*fold+.019*r))
 const erosion=flutes*(.52+.48*sin(4*a-.7))+flanks*.29
 const radius=r+smooth(82,207,r)*(9.5*fold+2*sin(33*a)-13*erosion)+.81*g
 // Keep the wide impact scar and its deep inner strata, with only
 // low, disconnected shoulders standing proud of the dusty plain.
 const lift=.61+.22*fold+.09*sin(2*a)-.59*slump-.27*erosion+.046*g
 const lip=7.4+11.7*smooth(-.21,1.13,lift)
 const split=v-.42*u-3+.47*g
 const foot=hypot((u+5)/32,(v-4)/23)+.047*g
 const shard=max(abs(u+7)/19,abs(split-6)/9,abs(.028*u-.069*v))+.054*g
 const peak=5.9*bench(foot)+smooth(1,.75,shard)*(12+.18*u+.23*v+2*smooth(3,8,split))
   +9*bench(hypot((u-5)/24,(v+10)/12)+.074*g)*smooth(1,-2,split)
 const base=craterFloor-.1+.08*g+.2*cos(.135*t+.063*s)+peak
 const fan=slump*(1-.66*flutes)
 const inner=radius+21*fan+4*cos(6*a)
 const scarp=radius-9*slump+2*sin(9*a+.7)
 const wall=.14*smooth(83,141,inner)+.16*smooth(121,129,inner)
   +.12*smooth(143,150,inner)+.16*smooth(153,203,scarp)
   +.2*smooth(169,177,scarp)+.1*smooth(192,197,scarp)+.12*smooth(211,216,scarp)
 const apron=smooth(296,229,radius)*smooth(300,286,r)
 const talus=fan*17*smooth(78,133,r)*smooth(190,120,r)+7*flanks*smooth(108,169,r)*smooth(198,174,r)
 let relief=mix(base,lip,wall)+talus
 if(u<46&&r>60&&r<254){
   const far=smooth(-46,0,-u)*smooth(62,87,r)*smooth(254,226,r)
   relief=mix(relief,brokenScarp(u,v,r,g,base,lip),far)
 }
 const y=mix(plain,relief,apron)
 // A wide slipped sector of the rim carries the surviving trail. Keep
 // the rock above the trail on the outer side and open the inner side
 // toward the pan. The fluted beds continue across both shoulders.
 const cross=crossSlope(r,a),d=abs(cross)
 const depth=smooth(79,119,r)*smooth(242,204,r)
 const swath=83+12*fold+9*flutes+2*g
 if(d>=swath||r<65)return y
 const f=max(0,min(1,(r-85)/141))
 const grade=mix(craterFloor,10,.4*f+.6*smooth(0,1,f))-3*smooth(226,297,r)
 const w=4.6+.91*sin(.12*r)+.38*g
 const bank=smooth(w,17+2.7*fold,d),loose=smooth(2,8,d)
 const rib=1.9*fold+.51*g+1.75*flanks-2.4*flutes
 const slope=grade+loose*(.26+.12*g)+bank*(rib-.26*depth*cross)
 const bed=cross>0?min(y,slope+1.1):max(y,slope-1.1)
 const blend=smooth(6,42,d)*depth
 return mix(y,mix(slope,bed,blend),smooth(swath,18,d)*smooth(65,84,r)*smooth(300,289,r))
}
export function wasteHeight(s,t){
 const g=sin(.22*s+.173*t)+.54*sin(.31*t-.46*s)+.27*cos(.64*s+.73*t)
 if(s<=faultS-50)return canyons(s,t,g)
 if(s<faultS+76)return fault(s,t,g)
 const plain=dustPlain(s,t,g)
 return s<apronStart?plain:impact(s,t,g,plain)
}
