import {incline} from './incline.js'

// The gate cable ends at the old mine relay. A lighter repair roof has
// been hung off the return wall, using the cable chase as a door between
// the rooms. Both entrances look west into the loading yard.
const cast=0xad9e86,stone=0x877867,ink=0x1e2528,iron=0x384349,steel=0x78857f,
  red=0xab3826,rust=0x905036,ochre=0xd29942,teal=0x406c68,bone=0xd6c19b
const floor=.145

function relay({block,box,rod,sheet,wire,k}){
 // Thick concrete gable at the gate. The remaining slit looks back
 // along the approach, with the radio operator sheltered below it.
 block(10.3,21.76,-.66,floor,-19.1,-11.6,stone,'floor',{step:true})
 block(21.17,21.76,floor,3.76,-19.1,-11.6,stone)
 block(10.3,14.08,floor,3.76,-19.1,-18.5,cast)
 block(18.82,21.17,floor,3.76,-19.1,-18.5,cast)
 block(14.08,18.82,floor,1.57,-19.1,-18.5,stone)
 block(14.08,18.82,2.47,3.76,-19.1,-18.5,cast)
 block(10.3,10.93,floor,3.76,-18.5,-17.36,cast)
 block(10.3,10.93,floor,3.76,-13.21,-11.6,cast)
 block(10.93,11.36,floor,3.76,-12.14,-11.6,stone)
 block(13.85,21.17,floor,3.76,-12.14,-11.6,stone)
 block(11.36,13.85,2.98,3.76,-12.14,-11.6,stone)
 block(10.3,10.93,3.08,3.76,-17.36,-13.21,stone)
 block(10.07,21.82,3.76,4.26,-19.29,-11.33,cast,'floor')
 // The relay tower sits over the thicker end of the wall.
 block(10.32,14.08,4.26,7.49,-19.13,-16.17,stone)
 block(10.54,13.86,7.49,8.41,-19.03,-16.19,cast)
 block(10.35,14.06,8.41,8.64,-19.18,-16.03,iron,'iron')
 block(11.36,12.97,8.64,9.19,-18.34,-16.85,iron,'iron')
 block(12.05,12.28,9.19,12.74,-17.72,-17.49,rust,'iron',{cameraPass:true})
 if(!k)return
 // A belt at the same datum as the stripes on the gate piers.
 box(10.28,14.12,5.3,5.93,-19.17,-16.13,red,'wall')
 for(const [n,s] of [[-19.16,-17.36],[-13.21,-11.55]]){
   box(10.27,10.965,2.6,3.02,n,s,red,'wall')
 }
 box(10.965,11.35,2.6,3.02,-12.17,-11.57,red,'wall')
 // A salvaged call box outside the relay. Line tags still hang from it.
 box(10.06,10.31,1.39,2.23,-18.86,-18.16,teal)
 box(10.01,10.07,1.78,2.1,-18.74,-18.28,ink)
 for(let j=0;j<4;j++)box(9.99,10.02,1.84+.06*j,1.86+.06*j,-18.7,-18.32,steel)
 rod([10.09,1.61,-18.5],[9.95,1.61,-18.5],.077,ochre,7)
 wire([10.17,1.41,-18.38],[10.31,.91,-17.94],.48)
 for(const [z,h,t] of [[-18.41,.36,teal],[-18.62,.51,rust]]){
   sheet([[10.07,1.46,z],[10.07,1.46,z+.115],[10.01,1.45-h,z+.13],[10.03,1.39-h,z]],t)
 }
 box(13.85,21.18,2.6,3.02,-12.17,-11.57,red,'wall')
 box(10.03,21.85,3.89,4.03,-19.32,-11.3,rust,'wall')
 box(13.94,18.96,1.48,1.58,-19.37,-18.4,iron)
 for(const x of [15.61,17.36])rod([x,1.56,-18.8],[x,2.5,-18.8],.077,iron)
 box(14.01,18.9,2.45,2.57,-19.49,-18.53,iron)
 // Ribbed air intake and a pair of feeder lines dropping into the
 // concrete. A copper replacement bypasses the broken porcelain.
 box(10.19,10.34,5.91,7.44,-18.87,-16.45,ink)
 for(let i=0;i<6;i++){
   const y=6.02+i*.238
   sheet([[10.21,y+.17,-18.8],[10.21,y+.17,-16.5],[9.98,y,-16.5],[9.98,y,-18.8]],steel)
 }
 for(const z of [-18.91,-16.42])box(9.94,10.27,5.87,7.47,z-.048,z+.048,iron)
 for(const [x,y,c] of [[11.31,7.91,iron],[11.98,7.65,rust]]){
   rod([x,4.22,-15.79],[x,y,-15.79],.082,c,7)
   rod([x,y,-15.79],[x,y,-16.31],.082,c,7)
   for(const h of [4.49,7.26]){
     rod([x,h,-15.79],[x,h+.14,-15.79],.137,bone,7)
     rod([x,h,-15.79],[x,h,-16.18],.064,iron)
   }
 }
 box(10.79,13.51,5.12,5.38,-16.18,-15.67,iron)
 for(const z of [-17.33,-13.24]){
   box(10.16,10.48,.137,3.12,z-.079,z+.079,iron)
   rod([10.32,2.62,z],[9.48,3.37,z],.082,rust)
 }
 // Remnant of an adjustable sun screen. Two wider blades were made
 // from a turquoise shutter and the middle one has twisted down.
 for(let i=0;i<7;i++){
   const z=-17.67+i*.68,y=i===3?3.02:3.36
   sheet([[10.37,3.77,z],[10.37,3.77,z+.655],[9.41,y,z+.655],[9.41,3.36,z]],i<2?teal:i===3?rust:steel)
 }
 rod([9.46,3.35,-17.72],[9.46,3.35,-12.94],.062,iron)
 box(10.98,11.19,3.35,3.76,-16.63,-13.9,iron)
 box(10.99,11.16,3.316,3.35,-16.39,-14.17,0xf4c77e,'lamp')
 // Paired feed cables actually meet the high gate pier.
 for(const x of [11.32,11.91]){
   rod([x,8.56,-18.91],[x,9.27,-18.91],.078,iron)
   for(let j=0;j<4;j++)rod([x,8.77+j*.13,-18.91],[x,8.84+j*.13,-18.91],.134,bone,8)
   rod([x,8.03,-24.26],[x,8.37,-24.26],.091,iron,6)
   wire([x,9.19,-18.91],[x,8.34,-24.26],1.24,.045)
 }
 // Directional aerial aimed up the mine road.
 const mast=[12.17,12.57,-17.61]
 rod([12.17,12.57,-19.85],[12.17,12.57,-16.42],.075,iron)
 for(let i=0;i<5;i++){
   const z=-19.74+i*.794,d=.63+.176*i
   rod([12.17-d,12.57,z],[12.17+d,12.57,z],.046,i===3?rust:steel)
 }
 for(const p of [[10.56,8.63,-16.18],[13.85,8.63,-16.2],[12.2,8.63,-19.07]])rod(p,[12.17,11.56,-17.61],.022,ink)
 wire(mast,[11.91,9.22,-18.91],.24,.032)
}

function shop(a,join){
 const {solid,k,X,Y,block,bounds,box,rod,profile,wire,sheet}=a
 block(11.04,21.76,-.61,floor,join,-2.11,stone,'floor',{step:true})
 block(21.17,21.76,floor,5.44,join,-2.11,stone)
 block(13.7,21.17,floor,3.46,-2.65,-2.11,cast)
 block(13.7,14.27,floor,3.46,-3.68,-2.65,cast)
 block(13.81,14.13,floor,3.46,-10.28,-9.95,iron,'iron')
 // The roof slopes up toward the stockade. Thin strips track its
 // underside from below as well as the walkable surface above.
 const rise=x=>3.48+.27*(x-13.7)
 const panels=[13.11,13.53,13.24,13.59,14.58,14.91,13.32,13.47,13.27,13.14]
 const end=21.75
 const surface=incline('x',X+13,X+end,Y+rise(13),Y+rise(end))
 for(const [i,l] of panels.entries()){
   const n=-11.6+i*.972,s=n+.972,c=i===6?rust:i===9||i===3?0x67615a:0x526261
   profile([[l,rise(l)-.115],[end,rise(end)-.115],[end,rise(end)],[l,rise(l)]],n,s,c,'shell')
   if(solid)for(let x=l;x<end;x+=1.45){
     const r=Math.min(end,x+1.45)
     solid(...bounds(x,r,rise(x)-.115,rise(r),n,s),surface)
   }
   rod([l,rise(l),n],[end,rise(end),n],.044,iron)
 }
 if(solid)for(let x=13.7;x<21.17;x+=.8){
   const r=Math.min(21.17,x+.8)
   solid(...bounds(x,r,3.46,rise(r),-2.65,-2.11),surface)
 }
 profile([[14.16,3.46],[21.17,3.46],[21.17,rise(21.17)-.1]],-2.65,-2.11,cast,'wall')
 // A louvered clerestory fills the wedge where the two roofs meet.
 for(let j=0;j<4;j++){
   const y=4.27+j*.26,x=13.7+(y+.1-3.48)/.27
   rod([x,y,-11.57],[21.21,y,-11.57],.056,iron)
   sheet([[x,y,-11.58],[21.21,y,-11.58],[21.21,y-.22,-11.8],[x-.17,y-.22,-11.8]],steel)
 }
 rod([20.77,4.23,-11.59],[20.77,5.29,-11.59],.071,rust)
 // Head beam and hoist with a salvaged dust separator in a sling.
 block(13.78,14.16,3.02,3.39,join,-3.49,rust,'iron')
 block(18.94,20.32,.87,2.6,-8.96,-7.63,teal,'iron')
 block(21.05,21.18,.71,3.99,-6.99,-4.2,iron,'iron')
 solid?.(...bounds(20.82,21.05,.145,1.35,-5.81,-5.44))
 if(!k)return
 box(13.66,21.23,2.6,3.02,-2.69,-2.07,red,'wall')
 box(13.66,14.29,2.6,3.02,-3.69,-2.64,red,'wall')
 for(const z of [-10.13,-3.6]){
   rod([13.95,2.31,z],[13.95,3.16,z+(z< -7?1.07:-1.07)],.108,iron)
   rod([13.92,3.18,z],[21.21,rise(21.21)-.29,z],.16,iron)
 }
 rod([13.9,3.04,-8.3],[21.18,3.04,-8.3],.118,iron)
 for(const y of [2.96,3.16])box(13.9,21.2,y-.05,y+.05,-8.46,-8.14,ochre)
 box(19.45,19.81,2.71,3.27,-8.53,-8.08,iron)
 wire([19.63,2.84,-8.3],[20.4,2.85,join-.02],.69)
 for(const y of [1.01,2.29])box(18.88,20.35,y,y+.115,-9.02,-7.57,iron)
 for(let j=0;j<9;j++){
   const z=-8.88+j*.148
   box(18.88,18.95,1.17,2.27,z,z+.083,j===3?rust:steel)
 }
 for(const z of [-8.97,-7.68]){
   rod([18.95,2.32,z],[19.63,2.83,-8.3],.052,ochre,6)
   rod([20.3,2.32,z],[19.63,2.83,-8.3],.052,ochre,6)
 }
 rod([19.63,.88,-8.3],[19.63,.47,-8.3],.29,iron,9)
 rod([19.63,.48,-8.3],[19.63,.39,-8.3],.34,rust,9)
 // The painted coupling on the empty duct matches the loose element.
 const z=-5.64
 rod([21.08,2.52,z],[20.905,2.52,z],1.18,teal,12)
 rod([20.91,2.52,z],[20.88,2.52,z],1.01,ink,12)
 for(let j=0;j<12;j++){
   const t=j*Math.PI/6,h=2.52+1.094*Math.cos(t),v=z+1.094*Math.sin(t)
   if(j!==4&&j!==5)rod([20.97,h,v],[20.85,h,v],.071,j%2?rust:steel,6)
 }
 for(let j=-2;j<=2;j++){
   const h=2.52+.35*j,r=Math.sqrt(1-(.35*j)**2)
   rod([20.86,h,z-r],[20.86,h,z+r],.036,iron)
 }
 for(const x of [15.54,19.73]){
   rod([x,3.2,-8.3],[x,rise(x)-.09,-8.3],.085,iron)
   rod([x,3.23,-8.3],[x,rise(x)-.13,-9.81],.052,rust)
 }
 // The matching collar bolts have been pulled. Keep the jack and
 // its bent crank against the wall, clear of the walk-through.
 box(20.82,21.13,.145,.29,-6.07,-5.25,rust)
 rod([20.99,.26,z],[20.99,1.13,z],.116,iron,6)
 rod([20.99,1.09,z],[20.99,1.35,z],.072,steel,6)
 rod([20.94,.54,z],[20.75,.95,z+.42],.044,rust)
 rod([20.75,.95,z+.42],[20.71,1.11,z+.43],.053,ink)
 // Three worn slashes on the old maintenance pier.
 for(const i of [0,1,2]){
   const p=(u,v)=>[13.68,1.29+v,-3.57+.205*i+u+.24*v]
   sheet([p(0,0),p(.111,.04),p(.11,.75),p(0,.72)],i===1?ochre:bone,'wall')
 }
 // A torn sheet at the eave curls back under the lower purlin.
 const lip=[14.58,rise(14.58)-.06,-7.71]
 sheet([lip,[14.58,lip[1],-6.77],[14.23,3.18,-6.96],[14.05,3.02,-7.65]],rust)
 sheet([[14.05,3.02,-7.65],[14.23,3.18,-6.96],[14.34,2.78,-7.23]],steel)
}

export function signalWing(a,shopBay){
 relay(a)
 // Keep the shared floor, back wall, header and cable tied to the relay.
 shop(shopBay,a.Z-shopBay.Z-11.6)
}
