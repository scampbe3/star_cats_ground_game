import {ticketBooth,ticketBay} from './ticket-booth.js'
import {promenadeFace} from './hall-ridge.js'
import {cloudPine} from './cloud-pine.js'
import {patchwork} from './patchwork.js'
import {promenadeRuin,firstPine,courtFront,courtLeft,courtRight} from './promenade-ruin.js'

// An old service gallery, cut west through the spine of the peninsula.
// The promenade runs along its sheltered side to the pump court apron.
const bone=0xd9d0b8,cream=0xebe2c9,ash=0x857d73,ink=0x1d2c38,
      iron=0x414952,oxide=0xa0432a,ochre=0xc9823e,petrol=0x356173,
      glow=0xffc676,earth=0x615842
const step={step:true}
export function cliffCut(solid,k,ivy){
 k?.group('westCut')
 function block(x,X,y,Y,z,Z,c,m='shell',flags){
   solid?.(x,X,y,Y,z,Z,flags)
   k?.slab(x,X,y,Y,z,Z,c,m)
 }
 // Leave a clear, continuous deck under the overhead span. The first
 // panels overlap the last strip of grass by a few centimetres.
 block(-22,-15,-1,2.43,-104,-96,bone,'floor',step)
 for(let j=0;j<8;j++){
   const x=-22-.55*j,h=2.43+(j+1)*1.57/8
   block(x-.55,x,-2,h,-104,-96,cream,'floor',step)
   k?.slab(x-.04,x+.017,h-.05,h+.012,-103.94,-96.06,j%3?iron:ochre,'iron')
 }
 block(-46,-26.4,-14,4,-104,-96,bone,'floor',step)
 block(-59,-46,-16,4,-189,-94,cream,'floor',step)
 block(-46,-44,-16,4,-189,-180,cream,'floor',step)
 block(-65,-59,-16,4,-151,courtRight,bone,'floor',step)
 block(courtFront,-59,-16,4,courtRight,courtLeft,cream,'floor',step)
 for(const z of [-104.76,-96.24])block(-46,-19.74,-1,6.28,z,z+1,ash,'wall')
 // Keep the return against solid rock even high above the dado.
 for(const [a,b] of [[-104.76,-103.9],[-96.1,-95.24]])solid?.(-46,-21,6.28,29,a,b)
 // The service window replaces the last bay of the retaining wall.
 const {z:mid,half}=ticketBay
 const rock=promenadeFace
 for(const [z,Z] of [[-180,mid-half],[mid+half,-104],[-96,-94]])block(rock.x,-43,-16,rock.base,z,Z,ash,'wall')
 solid?.(rock.x,-43,rock.base,rock.top,rock.north,rock.south)
 ticketBooth(solid,k,ivy)
 // Retaining cheeks disappear into the two unequal rock shelves.
 for(const s of [-1,1]){
   const z=-100+s*5.94
   block(-23.6,-19.94,-1,8.47,z-1.64,z+1.64,bone,'wall')
   if(!k)continue
   k.slab(-20.1,-19.8,5.66,6.24,z-1.6,z+1.6,oxide,'wall')
   k.slab(-20.02,-19.76,2.67,5.24,z-1.39,z+1.39,ink,'iron')
   for(let j=0;j<8;j++)k.slab(-19.78,-19.63,2.8,5.13,z-1.25+j*.34,z-1.13+j*.34,iron,'iron')
   ivy.push([-19.64,8.48,z+.45*s,2.38,s===1?1.6:3.57,'z',0,1])
 }
 function guard(x,X,z,Z,joinEnd=false){
   const w=.32,end=joinEnd?X-w*.5:X+w*.5
   block(x-w*.5,end,4,4.57,z-w*.5,Z+w*.5,ash)
   solid?.(x-w*.5,end,4.57,5.17,z-w*.5,Z+w*.5,{cameraPass:true})
   solid?.(x-w*.5,end,5.17,22,z-w*.5,Z+w*.5,{safety:true})
   if(!k)return
   for(const y of [4.83,5.15])k.beam([x,y,z],[X,y,Z],y>5?.078:.047,y>5?ochre:iron)
   const count=Math.ceil((X-x+Z-z)/2.25)
   for(let j=0;j<=(joinEnd?count-1:count);j++){
     const a=x+(X-x)*j/count,b=z+(Z-z)*j/count
     k.beam([a,4.5,b],[a,5.18,b],.083,iron)
   }
 }
 // Wrap the seaward rail around the end of the courtyard. Keep a
 // level apron at the tunnel turn before the two steps down.
 const apronEdge=courtFront-8.97
 block(apronEdge,-59,-16,4,courtLeft,-94,cream,'floor',step)
 guard(apronEdge+.2,-46,-94.2,-94.2)
 guard(apronEdge+.2,apronEdge+.2,courtLeft-.14,-94.2)
 promenadeRuin(solid,k,ivy)
 guard(-64.78,-64.78,-150.83,courtRight+.38)
 guard(courtFront-8.65,-64.78,courtRight+.38,courtRight+.38,true)
 guard(-64.78,-58.78,-150.83,-150.83)
 guard(-58.78,-58.78,-188.78,-151.12)
 guard(-58.78,-44,-188.78,-188.78)
 // Each portal has a deep concrete collar and clipped upper corners.
 for(const [x,w] of [[-19.8,1.62],[-29,.85],[-37,.85],[-45,1.55]]){
   block(x-w,x,10.82,12.64,-105.4,-94.6,bone)
   for(const s of [-1,1]){
     const z=-100+3.82*s
     block(x-w,x,1.32,10.82,z-.62,z+.62,bone)
     if(!k)continue
     const pt=(d,h,o)=>[x+o,h,-100+s*d]
     k.beam(pt(3.66,8, -w*.5),pt(1.43,11.12,-w*.5),.81,bone,'shell')
     k.slab(x-w-.035,x+.04,5.66,6.24,z-.68,z+.68,oxide,'wall')
     for(const d of [-w-.035,.035]){
       k.line([pt(3.6,3.8,d),pt(3.6,7.52,d),pt(1.72,10.54,d),pt(.08,10.54,d)],.107,iron)
       k.line([pt(3.59,6.86,d),pt(3.59,7.51,d),pt(2.45,9.32,d)],.063,glow,'lamp')
     }
   }
   if(!k)continue
   k.slab(x-w-.1,x+.11,11.23,12.26,-104.9,-95.1,petrol,'wall')
   for(let i=0;i<3;i++)k.slab(x-w-.14,x+.15,11.25,12.24,-101+i*.74,-100.5+i*.74,cream,'iron')
   for(const s of [-1,1])ivy.push([x+(s>0?.18:-w-.18),12.66,-100+2.91*s,1.61,2.74,'z',0,s])
 }
 // A projecting relay building shades the middle of the route.
 block(-49.3,-44,3.99,15.4,-155,-124,bone,'wall')
 block(-52,-45,10.13,15.5,-154,-125,bone)
 patchwork(solid,k,ivy)
 for(const z of [-169,-162,-119,-112]){
   block(-48.64,-45.6,4,10.93,z,z+1.57,bone)
   block(-55,-45.7,10.91,11.77,z,z+1.57,cream)
   if(!k)continue
   k.beam([-48.14,7.21,z+.76],[-53.63,11.27,z+.76],.93,bone,'shell')
   k.beam([-48.63,7.06,z+.76],[-53.78,10.8,z+.76],.154,iron)
   k.slab(-55.08,-54.73,10.97,11.72,z-.01,z+1.58,oxide)
   ivy.push([-55.13,11.78,z+.73,1.5,2.71,'z',0,-1])
 }
 for(const [x,z,h,seed] of [firstPine,[-61.73,-147,4.55,13],[-48.3,-176,5.35,66],[-52.27,-96.48,4.54,17]]){
   block(x-1.64,x+1.64,4,4.69,z-1.43,z+1.43,bone,'shell',{noClimb:false})
   solid?.(x-.23,x+.23,4.69,4.69+.62*h,z-.23,z+.23,{tree:true})
   if(!k)continue
   k.slab(x-1.44,x+1.44,4.68,4.72,z-1.28,z+1.28,earth,'wall')
   cloudPine({...k,group:()=>{}},x,4.66,z,h,seed)
   // Let the ivy hang clear of the steps.
   const side=z===firstPine[1]?-1:1
   ivy.push([x,4.74,z+1.44*side,2.52,.58,'x',0,side])
 }
 const benches=[[-62,-141],[-56.9,-164]]
 for(const [x,z] of benches)solid?.(x-.5,x+.43,4,5.22,z-1.72,z+1.72,{noClimb:false})
 if(!k)return
 const {slab,beam,line}=k
 // Utility risers on both ends of the shuttered relay. Let its roof
 // pipes return into the stone instead of ending in midair.
 for(const s of [-1,1]){
   const z=s>0?-124:-155
   for(let j=0;j<3;j++){
     const x=-46.71-.9*j
     line([[x,4,z+s*.32],[x,13.2+j*.53,z+s*.32],[x,14+j*.53,z-s*.54],
       [x,16.8+j*.53,z-s*.54],[-40,16.8+j*.53,z-s*.54]],j===0?.37:.235,j===1?oxide:iron,'iron',8)
     for(let i=0;i<4;i++)beam([x,5+i*2.44,z+s*.32],[x,5.15+i*2.44,z+s*.32],j===0?.43:.29,ash,'wall',8)
   }
   slab(-49.27,-46.04,6.45,6.8,z-.62,z+.62,ink,'iron')
 }
 for(const s of [-1,1]){
   const z=-100+s*3.39
   for(const y of [6.83,7.41]){
     beam([-46.81,y,z],[-19.37,y,z],.249,y>7?petrol:oxide,'wall',9)
     for(let j=0;j<9;j++)beam([-46.9+j*3.21,y,z],[-46.7+j*3.21,y,z],.32,iron,'iron',9)
   }
   for(const x of [-29,-37,-45]){
     const lead=Array.from({length:13},(_,i)=>[x+i*.674,10.98-(s>0?1.66:.76)*Math.sin(i*Math.PI/12),z-s*1.17])
     line(lead,.076,ink)
   }
   for(let x=-46;x<-27;x+=3.2)slab(x,x+2.83,4.01,4.029,z-s*.6-.1,z-s*.6+.1,ochre,'iron')
 }
 for(let z=-185;z<=-104;z+=4){
   slab(-58.48,-50.1,4,4.014,z,z+.084,ash,'iron')
   slab(-56.3,-56.1,4.008,4.025,z+.11,z+3.55,z>=-125?0xd68a5c:ochre,'wall')
   if(z%12===-5&&(z<-154||z>-125))for(let n=0;n<5;n++)slab(-50.8,-50.14,4,4.019,z+n*.19,z+.105+n*.19,iron,'iron')
 }
 for(const [x,z] of benches){
   for(let i=0;i<4;i++){
     slab(x-.39+.21*i,x-.202+.21*i,4.52,4.64,z-1.72,z+1.72,i%2?0x765342:0x674435,'wall')
   }
   for(const q of [-1.26,1.26]){
     slab(x-.31,x+.32,4,4.53,z+q-.14,z+q+.14,ash)
     beam([x+.33,4.42,z+q],[x+.48,5.24,z+q],.097,iron)
   }
   for(let j=0;j<2;j++){
     const a=x+.279+j*.05
     slab(a-.043,a+.043,4.83+j*.19,4.985+j*.19,z-1.7,z+1.7,0x825d46,'wall')
   }
 }
}

