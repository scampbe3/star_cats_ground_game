import {hallY,deckY,soffitY,shaftEnd} from './levels.js'
import {fixture} from './fixtures.js'
import {cabDoor} from './fallen-cab.js'

const sand=0xd8ccba,ivory=0xe6d7b8,red=0xb23a29,steel=0x657878,teal=0x22515a
const iron=0x242d31,black=0x12191d,brass=0xc78b46,edge=0xe8c07e
const middle=shaftEnd
// Facing west, the near car rests at the bottom of the breached well.
// The far one is still caught above the gallery sill.
export function lifts(solid,k,ivy){
 const levels=[hallY,deckY]
 if(solid){
   const far=middle-2.8,near=cabDoor.z
   solid(-16,-15,hallY,soffitY,-77.7,far-1.48)
   solid(-16,-15,hallY,soffitY,far+1.48,near-1.48)
   solid(-16,-15,hallY,soffitY,near+1.48,-65.1)
   // The far opening is blocked by its fallen counterweight.
   solid(-16,-15.33,hallY,hallY+3.47,far-1.48,far+1.48)
   for(const z of [far,near])solid(-16,-15,hallY+3.47,soffitY,z-1.48,z+1.48)
   for(const y of levels){
     for(const z of [far,near]){
       if(y===hallY){
         const through=z===near
         solid(-15,-14.45,y,y+3.47,z-1.48,z-(through?cabDoor.half:1.04))
         solid(-15,-14.45,y,y+3.47,z+(through?cabDoor.half:1.22),z+1.48)
         if(through)solid(-16,-14.16,y,y+.07,z-1.48,z+1.48,{step:true})
       }else solid(-15,-14.48,y,y+3.56,z-2.27,z+2.27)
       solid(-15,-14.2,y+3.47,y+4.7,z-2.27,z+2.27)
       solid(-15,-14.19,y,y+3.82,z-2.27,z-1.48)
       solid(-15,-14.19,y,y+3.82,z+1.48,z+2.27)
     }
     solid(-15,-14.18,y,y+4.8,middle-.46,middle+.46)
   }
   return
 }
 const {slab,beam,line,face}=k
 // Only the far car has a closed back. Through the split doors of the
 // near lift, the guides and ropes belong to the well beside the stair.
 slab(-16,-15.96,hallY,soffitY,-77.7,middle,black,'iron')
 for(const z of [middle+1.04,middle+4.56]){
   slab(-16.08,-15.92,hallY+3.47,soffitY,z-.11,z+.11,iron,'iron')
   slab(-16.09,-16.075,hallY+3.47,soffitY,z-.042,z+.042,steel,'iron')
 }
 for(const [n,s] of [[-77.7,-75.96],[-72.44,-70.36],[-66.84,-65.1]])
   slab(-15.96,-15,hallY,soffitY,n,s,sand)
 for(const [i,y] of levels.entries()){
   const top=i?soffitY:deckY
   slab(-15.93,-15,y+3.56,top,-77.7,-65.1,sand)
   if(i)slab(-15.9,-15,y-.6,y,-77.7,-65.1,black)
   if(!i){
     // A deep intake sits under the deck beside the last arcade beam.
     slab(-15,-14.89,y+5.17,y+6.88,-76.46,-66.34,black,'iron')
     for(let j=0;j<8;j++)slab(-14.9,-14.68,y+5.24+j*.201,y+5.326+j*.201,-76.35,-66.45,0x50483f,'iron')
     for(const z of [-76.4,-73.9,-71.4,-68.9,-66.4])slab(-14.83,-14.63,y+5.1,y+6.96,z-.065,z+.065,steel,'iron')
   }
   // Both landings share one cast lintel and a single call column.
   slab(-15.03,-14.38,y+3.79,y+4.61,-76.56,-66.24,sand)
   slab(-14.41,-14.36,y+4.34,y+4.57,-76.56,-66.24,red)
   slab(-14.39,-14.19,y+4.57,y+4.7,-76.66,-66.14,ivory)
   slab(-15,-14.3,y,y+4.32,middle-.48,middle+.48,sand)
   slab(-14.32,-14.21,y+.61,y+2.36,middle-.239,middle+.239,iron,'iron')
   slab(-14.22,-14.19,y+.68,y+2.28,middle-.184,middle+.184,steel,'iron')
   for(const d of [.95,1.29]){
     beam([-14.2,y+d,middle],[-14.16,y+d,middle],.115,brass,'iron',10,true)
     beam([-14.16,y+d,middle],[-14.13,y+d,middle],.074,iron,'iron',10,true)
   }
   for(let j=0;j<5;j++)slab(-14.2,-14.18,y+1.81+.073*j,y+1.847+.073*j,middle-.123,middle+.123,black,'iron')
   for(const z of [-76.98,-65.82]){
     const damage=i?(z< -70?'cracked':'stripped'):(z< -70?'clouded':'shattered')
     fixture(k,[-15,y+2.505,z],'east',1.89,damage)
   }
   for(const sign of [-1,1])landing(y,middle+sign*2.8,!!i,sign>0)
 }
 ivy.push([-14.15,hallY+4.72,-75.93,1.25,2.16,'z',0,1,{seed:5107}])
 ivy.push([-14.15,deckY+4.72,-66.87,1.06,1.45,'z',0,1,{seed:5160}])

 function landing(base,z,upper,dropped){
   const at=(u,h,d)=>[-15+d,base+h,z-u]
   const box=(u,v,h,H,d,D,c,m='iron')=>slab(-15+d,-15+D,base+h,base+H,z-v,z-u,c,m)
   const rod=(p,q,r,c,n=4)=>beam(at(...p),at(...q),r,c,'iron',n,true)
   const cable=(points,r,c)=>line(points.map(p=>at(...p)),r,c,'iron',6)
   // Chamfered inside corners echo the paired station entrances.
   box(-1.76,1.76,0,.056,-.89,.84,steel)
   box(-1.75,1.75,.053,.07,.59,.686,edge)
   box(-1.76,1.76,3.47,3.86,-.89,.73,iron)
   for(const d of [-1,1]){
     const a=1.625*d
     box(a-.15,a+.15,0,3.56,-.87,.64,iron)
     box(a-.056,a+.056,.06,3.57,.635,.685,brass)
     box(1.98*d-.3,1.98*d+.3,0,3.87,-.155,.77,sand,'shell')
     box(1.98*d-.31,1.98*d+.31,.87,1.16,.758,.782,red)
     box(2.15*d-.023,2.15*d+.023,1.19,3.9,.77,.787,0x8c8070)
     rod([1.76*d,3.12,.69],[1.29*d,3.67,.69],.23,ivory)
   }
   box(-1.7,1.7,3.6,3.89,.62,.78,ivory,'shell')
   box(-.95,.95,3.81,4.49,.62,.79,iron)
   box(-.9,.9,3.855,4.444,.789,.803,brass)
   box(-.86,.86,3.903,4.395,.8,.82,black)
   // Dead direction indicators. One cracked amber diffuser still has power.
   for(const d of [-1,1]){
     const x=d*.392,h=d*.126
     const pts=[[x-.2,4.14+h,.826],[x,4.14-h,.826],[x+.2,4.14+h,.826]]
     line(pts.map(p=>at(...p)),.074,upper&&!dropped&&d===1?0xffd581:0x95704c,upper&&!dropped&&d===1?'lit':'iron')
   }
   if(dropped&&upper){
     // Exposed guides and trailing cable ends at the empty upper landing.
     for(const x of [-1.14,1.14]){
       box(x-.091,x+.091,.06,3.52,-.82,-.48,0x425155)
       box(x-.025,x+.025,.06,3.52,-.49,-.46,0xa49f84)
     }
     for(const x of [-.58,-.43,.43,.58])rod([x,.09,-.42],[x,3.49,-.42],.041,0x89705c)
     cable([[.08,3.5,.1],[.14,2.76,.05],[-.07,2.07,.22],[.07,1.9,.31],[.11,1.76,.31]],.043,0xac6637)
   }else if(upper){
     // A raised sill and a tilted brass grab rail in the stranded second cab.
     box(-1.47,1.47,.08,.63,-.86,.123,iron)
     box(-1.47,1.47,.63,.74,-.86,.223,brass)
     box(-1.47,1.47,.74,3.47,-.86,-.65,0x947453)
     for(let j=-2;j<=2;j++)box(j*.57-.27,j*.57+.27,.78,2.88,-.66,-.56,j%2?0x568085:0x46666b)
     box(-1.46,1.46,2.92,3.43,-.74,-.54,iron)
     for(let j=0;j<3;j++)box(-1.42,1.42,3+.113*j,3.034+.113*j,-.56,-.51,steel)
     rod([-1.27,1.81,-.23],[1.26,1.62,-.26],.064,edge,8)
     for(const d of [-1,1])rod([d*.7,1.716-d*.052,-.62],[d*.7,1.716-d*.052,-.238],.052,brass)
     box(-.64,.64,3.26,3.405,-.31,-.17,0xffc674,'lit')
   }

   // Sliding leaves have different jams on either side of the same shaft.
   // The offset between their bottom and top edges shows the bent tracks.
   function door(d,bottom,top,depth){
     const lip=h=>d*(bottom+(top-bottom)*h/3.5)
     const leaf=(u,h,t=0)=>at(lip(h)+d*u,h,depth+t)
     const panel=(a,b,h,H,t,c)=>{
       const q=[leaf(a,h,t),leaf(b,h,t),leaf(b,H,t),leaf(a,H,t)]
       if(d<0)q.reverse()
       face(q,c,'iron')
     }
     const w=1.52-Math.max(bottom,top)
     const edgeAt=h=>at(d*1.53,h,depth)
     const q=[leaf(0,.064),edgeAt(.064),edgeAt(3.5),leaf(0,3.5)]
     if(d<0)q.reverse()
     face(q,d===1?0x386467:0x31565a,'iron')
     if(dropped&&!upper)face(q.slice().reverse(),teal,'iron')
     beam(leaf(0,.063),leaf(0,3.506),.061,steel,'iron',4,true)
     if(w<.22)return
     panel(.07,w-.065,.115,.385,.015,0x946647)
     panel(.07,w-.065,.85,1.13,.015,red)
     panel(.073,w-.073,1.138,1.185,.015,ivory)
     if(w<.49)return
     panel(.13,.437,1.61,3.04,.014,iron)
     panel(.168,.399,1.66,2.995,.023,0x14262c)
     for(let j=0;j<4;j++)panel(.17,.398,1.8+j*.329,1.842+j*.329,.031,0x869392)
   }
   if(dropped&&!upper){
     // Jammed off square in torn guide shoes. Keep the middle clear
     // through the matching opening in the car.
     door(-1,1.4,cabDoor.half,.36)
     door(1,cabDoor.half,1.43,.4)
     for(const u of [-1.23,1.23])box(u-.067,u+.067,.07,.116,-.95,.48,iron)
     cable([[-1.41,3.44,.52],[-1.23,2.73,.63],[-1.34,2.05,.91],[-1.08,1.48,.78],[-1.21,.53,.83]],.065,steel)
     cable([[1.18,3.46,.56],[.83,3.09,.75],[.29,2.97,.58],[-.05,3.16,.48],[-.31,3.46,.35]],.045,black)
     cable([[1.48,3.36,.65],[1.23,2.91,.67],[1.04,2.63,.78],[1.17,2.19,.85]],.037,brass)
     rod([1.42,.12,.55],[1.18,.59,.89],.086,teal)
     for(let i=0;i<8;i++)box(-1.11,1.11,.057,.065,-.88+i*.172,-.84+i*.172,iron)
   }else if(dropped){
     door(-1,.04,.25,.36)
     door(1,.75,.26,.4)
   }else if(upper){
     door(-1,.81,.65,.33)
     door(1,.94,1.16,.36)
     cable([[1.25,3.51,.4],[.95,2.84,.79],[1.11,2.14,.88],[.88,1.38,.69],[1.18,.16,.45]],.078,steel)
   }else{
     door(-1,1.32,1.19,.35)
     door(1,.96,1.32,.33)
     // The car stuck upstairs. Inside the open lower landing, the
     // counterweight has torn one guide loose and slumped sideways.
     for(const x of [-1.21,1.21]){
       box(x-.093,x+.093,.06,3.5,-.87,-.63,iron)
       box(x-.026,x+.026,.07,3.5,-.64,-.6,steel)
     }
     for(const x of [-.64,-.52,.44]){
       rod([x,1.42,-.7],[x+.02,3.49,-.7],.034,0x98745a,6)
     }
     for(let i=0;i<6;i++){
       const h=.25+.18*i
       rod([-.98,h+.22,-.57],[.7,h,-.57],.112,i%2?0x586363:0x485153)
     }
     for(const h of [.112,1.32])rod([-1.05,h+.235,-.56],[.76,h,-.56],.099,teal)
     for(const u of [-.92,.63]){
       const h=.22-.14*u
       rod([u,h,-.455],[u+.16,h+1.2,-.455],.088,brass)
     }
     cable([[.88,3.49,-.58],[.9,2.29,-.61],[.58,1.85,-.46],[.82,1.37,-.44]],.081,steel)
     cable([[.46,3.47,.03],[.27,2.64,0],[.11,2.26,-.11],[-.22,2.19,-.17],[-.48,2.39,-.25],[-.73,3.49,-.25]],.046,0x906347)
     cable([[.91,3.46,.17],[.8,2.72,.24],[.95,2.43,.24],[.91,1.91,.28]],.041,black)
     for(const d of [-1,1])rod([.91,1.93,.28],[.91+d*.065,1.8+.041*d,.28],.017,brass)
     // Perforated inspection sill and one surviving safety lamp.
     for(let j=0;j<8;j++)box(-1.46,1.46,.056,.078,-.64+j*.142,-.57+j*.142,iron)
     box(-1.46,1.46,.056,.076,.57,.735,black)
     for(let j=-5;j<=5;j++){
       const u=j*.25
       face([[u-.085,.079,.57],[u+.04,.079,.57],[u+.13,.079,.735],[u+.005,.079,.735]].reverse().map(p=>at(...p)),edge,'iron')
     }
     box(-1.39,-1.04,.09,1.92,-.74,-.44,teal)
     box(-1.35,-1.08,1.48,1.71,-.45,-.41,iron)
     box(-1.31,-1.12,1.53,1.66,-.42,-.395,0xffb556,'lit')
   }
 }
}
