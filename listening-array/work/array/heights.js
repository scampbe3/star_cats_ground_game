import {arenaDoorX,clockDoorX,clockEndZ,stairBay,shaftEnd,pierX} from './clock-hall/levels.js'
import {bedsGround} from './sheer-beds.js'
import {boreFloor} from './market-rail-plan.js'
import {insideGuardCut} from './guard-cut.js'
import {terraceY} from './wastes-land.js'
import {turnedCell} from './plains-bend.js'
import {makeCove} from './plains-cove.js'
import {inCut,cutHeight} from './field-camp/plan.js'
import {makePlains} from './plains-plan.js'
// The last twelve columns follow the curved cliff lip. The same triangulation is
// used for the land, Rose's contact point and the bases of the grass clumps.
const {sin,cos,abs,min,max,floor}=Math
function ease(a,b,x){
 const t=min(1,max(0,(x-a)/(b-a)))
 return t*t*(3-2*t)
}
export function trailX(z){
 if(z<0)return clockDoorX
 const old=(-1.5+6.8*sin((z-4)*.0605)*ease(4,25,z)+1.5*sin((z-4)*.27)*ease(4,13,z))*(1-ease(42,54,z))
 if(z>=27)return old
 // Square up to the threshold before the first bend. The fork still
 // joins the same paving even where the two trails share a shoulder.
 const approach=arenaDoorX+(5.66-arenaDoorX)*ease(3,29,z)
 return old+(approach-old)*ease(27,18,z)
}
// Seaward route, including the fork between the stair and the undercroft.
export function cloudPath(z){
 const fork=z>1?(trailX(min(10,z))-9.2)*ease(1,10,z):0
 const x=9.2+fork+1.2*sin(.13*z)*ease(2,10,-z)*ease(117,95,-z)
    +7.3*ease(29,49,-z)-6.8*ease(67,87,-z)-13.7*ease(94,118,-z)
 // Keep the paving and its grassy verge seaward of the broken bay's
 // raised apron (ending at x=11), then rejoin the bend by the platform.
 const shoulder=12.76+.64*ease(16,38,-z)
 return x+(shoulder-x)*ease(4,16,-z)*ease(46,32,-z)
}
export function archPath(z){return 2.1+3.4*ease(121,104,-z)}
export function pathClearance(x,z){
 return min(max(abs(x-cloudPath(z)),z-9.6,-118-z),max(abs(x-archPath(z)),z+100,-172-z),courtPath(x,z),
   max(abs(z+100),x+3))
}
// A circular turn off the coastal trail aims straight up the six risers.
export const courtTurnX=clockDoorX+6.5
export function courtPath(x,z){
 if(z>-86.6||z<-96||x>10.4)return 20
 return x<courtTurnX?abs(Math.hypot(x-courtTurnX,Math.min(0,z+87.4))-6.5):abs(z+93.9)
}
// The cast walk has a level cross section even where the meadow falls
// away to sea. Ease the adjoining grid back to the hills beyond each verge.
// Heights at the bridge, undercroft, two stair feet and ridge stay fixed.
function gradedWalk(x,z,land){
 if(z<=-171||z>=55)return land
 const d=min(pathClearance(x,z),max(abs(x-trailX(z)),4-z,z-55))
 if(d>=6.5)return land
 const s=-z
 let y=.65*ease(9,31,z)+5.95*ease(26,54,z)
       -1.8*ease(7,53,s)+4.2*ease(66,100,s)+1.6*ease(100,117,s)
       -.54*ease(136,155,s)*ease(168,155,s)
 // The two short approaches meet the low court and the west notch.
 y+=(.2-y)*ease(9,0,x)*ease(81,86,s)*ease(100,94,s)
 y+=(2.4-y)*ease(-3,-6,x)*ease(6,2,abs(s-100))
 return land+(y-land)*ease(6.5,2.7,d)
}
export const x0=-25,x1=24,z0=-177,z1=93
// One shoreline for the meadow mesh, the collision surface and the
// limestone skirt. A change of one row cuts a grid cell diagonally.
// The last six columns tuck the cliff back beneath the low crossing.
const bank=[-170,-170,-169,-169,-169,-168,-168,-167,-167,-167,
            -168,-168,-169,-169,-169,-168,-168,-168,-169,-169,
            -170,-170,-171,-171,-171,-172,-173,-174,-175,-176,-177]
export function bankZ(x){
 if(x>=5)return z0
 const u=max(0,x-x0),i=floor(u)
 return bank[i]+(bank[i+1]-bank[i])*(u-i)
}
export function flippedCell(i,j){
 return turnedCell(i,j)||j< -167&&j>=z0&&i>=x0&&i<5&&bankZ(i)===j&&bankZ(i+1)===j+1
}
const W=x1-x0+1,H=z1-z0+1
const rim=new Float32Array(H),height=new Float32Array(W*H)
// The west rock face follows the back of the station's outer
// wall, then turns away beyond each corner to meet the old ridge.
const bluff=new Float32Array(H)
for(let j=z0;j<=z1;j++){
 const d=max(0,j,-69-j)
 const turn=ease(3,22,d)
 const chip=.12*sin(1.83*j)+.11*cos(.57*j)
 const shoulder=9.1*ease(21,3,j)
 const crag=(7.45+chip*2+.9*sin(.23*j))*ease(87,120,-j)*ease(175,154,-j)
 const nose=ease(162,172,-j)*(4.04+.16*sin(j*1.22))
 const stairCut=ease(stairBay.front+7,stairBay.front+1,j)*ease(shaftEnd-6,shaftEnd,j)
 const natural=x0-5.9*stairCut+(1-turn)*(17.32-shoulder+chip*(1+3*turn))+max(nose,crag)
 // Bed the clock corner inside the west wall and run the same shoulder
 // out to the cheek of the west gate. The walk and cliff share this line.
 const shoulderX=-15.72-4.32*ease(82,92,-j)+chip*.32
 bluff[j-z0]=natural+(shoulderX-natural)*ease(77,79,-j)*ease(100,96,-j)
}
export function cliffX(z){
 const j=row(z),v=min(1,max(0,z-j))
 return bluff[j-z0]*(1-v)+bluff[j+1-z0]*v
}
export function gridX(i,j){
 return i<=12 ? i : 12+(i-12)*(rim[j-z0]-12)/12
}
export function gridY(i,j){return height[(j-z0)*W+(i-x0)]}
for(let z=z0;z<=z1;z++){
 rim[z-z0]=25.6+1.85*cos(z*.136)+1.3*sin(z*.335)+.51*cos(z*.92)+.27*sin(z*2.03)
              +6*ease(40,56,-z)-14*ease(69,91,-z)-6*ease(43,55,z)
              +8.9*ease(90,111,-z)-9.8*ease(123,151,-z)+3.1*ease(154,171,-z)
              +6*ease(54,72,z)-12*ease(76,93,z)
 for(let i=x0;i<=x1;i++){
  const x=gridX(i,z),east=max(0,x-6),west=max(0,-x-9),path=abs(x-trailX(z))
  const edge=ease(0,8,max(z-5,-z-47,east,west))
  const hills=(.38*sin(z*.16+x*.24)+.33*sin(x*.35-z*.086)+.42*cos(.084*z+.7)
            +.10*sin(x*.80+z*.57)+.075*cos(x*1.25-z*.52))
  const walk=ease(0,4,path)
  height[(z-z0)*W+i-x0]=
    hills*edge*(.52+.48*walk)+.017*west*west*(1+.24*sin(z*.18))-
    .165*east*ease(0,7,east)*(.66+.34*walk)+1.45*ease(6,42,z)
  if(z<-41&&z>-71&&x>=-18&&x<12)height[(z-z0)*W+i-x0]=min(height[(z-z0)*W+i-x0],.46)
  if(z>35){
   // The trail crests the last ridge. A second, steeper spur on the
   // right looks down on the stairs and the sheltered strand below.
   const k=(z-z0)*W+i-x0
   const cut=ease(49,53,z)
   const rise=6.6+ease(6,21,x)*1.56+hills*(walk*(1-cut)+cut*ease(4,8,abs(x)))-.05*ease(53,55,z)
   const bench=rise-(z-55)*.47
   const dune=bench+(3.3*sin(.21*x+.08*z)+1.26*cos(.48*x))*ease(4,10,abs(x))*ease(57,73,z)
   const beach=-12.44+.53*sin(x*.3)+.22*cos(z*.67)+.55*hills
   const land=z<=55?rise:dune+(beach-dune)*ease(69,91,z)
   height[k]+=(land-height[k])*ease(35,53,z)
  }
  if(z<-74){
   const k=(z-z0)*W+i-x0
   const open=ease(0,7,max(z+116,-151-z,x-9,-13-x))
   const route=ease(1.4,6,pathClearance(x,z))
   const roll=1.46*hills+1.65*cos(z*.14+x*.07)*ease(2,14,-x)
   // Beyond the first lintel the land falls towards the water. Keep the
   // actual horizon visible through the building all the way down.
   const shelf=4*ease(78,115,-z)-6.3*ease(136,177,-z)
        +open*((.26+.74*route)*roll-.22*max(x-13,0)+.09*max(-x-10,0))
   height[k]+=(shelf-height[k])*ease(74,89,-z)
   const grade=ease(0,5,max(abs(x-clockDoorX)-5.8,-z-87.4))
   height[k]=.2+grade*(height[k]-.2)
   const neck=ease(151,168,-z)*(1-ease(5,13,abs(x-2.1)))
   height[k]+=(4-height[k])*neck
   // A shallow seat under the lower bridge keeps the turf below its
   // 4 m deck. Include both outer grid vertices of each edge triangle.
   if(z<=-171&&x>=-2&&x<=7)height[k]=min(height[k],z===-171?3.93:3.78)
   const notch=ease(3,14,-x)*ease(8,3.9,abs(z+100))
   height[k]+=(2.4-height[k])*notch
  }
  const k=(z-z0)*W+i-x0
  height[k]=gradedWalk(x,z,height[k])
  // Carry the gate apron out beyond its side edges. At the concrete
  // lip the turf is just below the 2.43 m deck, even on the court side.
  if(x< -10&&abs(z+100)<8){
    height[k]+=(2.414-height[k])*ease(10,14,-x)*ease(8,5,abs(z+100))
  }
  // The stone approaches grade up to the two open doors. Bring the
  // grass to the floor lip at the torn-out seaward bay as well.
  if(z>=-89&&z<10){
    const end=ease(8,3,abs(x-(z>-10?arenaDoorX:clockDoorX)))*ease(9,1,min(abs(z),abs(z-clockEndZ)))
    const side=ease(6,1,abs(x-5))*ease(12,6,abs(z+27))
    height[k]+=(1.394-height[k])*max(end,side)
    if(z<=0&&z>=-80&&x<=(z<-41?12:6)&&x>=stairBay.west-1)height[k]=min(1.394,height[k])
    // Lower every grid cell under the fractured pier, including its
    // outer vertices. The exposed rubble supplies the new walk surface.
    if(abs(x-pierX[1])<3.3&&abs(z-shaftEnd)<3.3)height[k]=min(height[k],-1.1)
  }
  if(x< -4&&z>14&&z<73){
    // Carry the stairhead's elevation out across the western shoulder.
    // Ease into the old meadow north of the tree and the beach below it.
    const f=ease(4,14,-x)*ease(14,27,z)*ease(73,57,z)
    const shelf=2.15+4.43*ease(16,54,z)-.47*max(0,z-55)+.31*hills+.28*sin(.157*x+.082*z)
    height[k]+=(shelf-height[k])*f
  }
 }
}
export const plains=makePlains(z=>gridY(x0,z),gridY)
export const cove=makeCove(plains)
function row(z){return min(z1-1,max(z0,floor(z)))}
export function coastEdge(z){
 const j=row(z),t=min(1,max(0,z-j))
 return rim[j-z0]*(1-t)+rim[j+1-z0]*t-.75
}
export function ground(x,z){
 if(inCut(x,z))return cutHeight(x,z)
 if(z>=332)return insideGuardCut(x,z)?terraceY:bedsGround(x,z,plains(x,z))
 if(x<x0)return boreFloor(x,z,bedsGround(x,z,cove.ground(x,z)))
 if(z<z0||z>z1||z< -167&&z<bankZ(x))return -14
 const j=row(z),v=min(1,max(0,z-j))
 const ax=gridX(x1,j)-12,bx=gridX(x1,j+1)-12
 const coord=x<=12?x:12+(x-12)*12/(ax*(1-v)+bx*v)
 const i=min(x1-1,max(x0,floor(coord)))
 const dx=x-gridX(i,j)*(1-v)-gridX(i,j+1)*v
 const a=gridY(i,j),b=gridY(i+1,j),c=gridY(i,j+1),d=gridY(i+1,j+1)
 // A rising shoreline retains the opposite half of the cell.
 if(flippedCell(i,j))return a+(c-a)*v+(d-c)*dx
 const w0=i<12?1:ax/12, w1=i<12?1:bx/12
 if(dx<=w0*(1-v))return a+(b-a)*max(0,dx/w0)+(c-a)*v
 return d+(c-d)*max(0,(w0*(1-v)+w1*v-dx)/w1)+(b-d)*(1-v)
}
