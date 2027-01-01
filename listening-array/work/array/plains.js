import {seedHouse,seedHousePlot} from './seed-house.js'
import {railClear,railRoute,railSection,boreStart,boreEnd,spanStart,spanEnd,
  sleeperOffset,sleeperPitch} from './market-rail-plan.js'
import {outcrop,face} from './shore-ridge.js'
import {weight,rim} from './common-bend.js'
import {townX,townZ} from './plains-bend.js'
import {downstream,onPlains,turn,survey,offsetX,offsetZ} from './plains-bend.js'
import {dryGarden} from './badlands.js'
import {freightBridges} from './badlands-bridges.js'
import {badlandsSites} from './badlands-sites.js'
import {fortTier} from './fort-tier.js'
import {washPosts} from './badlands-posts.js'
import {waymarks} from './wastes-traces.js'
import {rockArch} from './badlands-arch.js'
import * as T from 'three'
import {oreMine,mineMotion} from './badlands-ropeway.js'
import {arid,stubbleStart,stubble,wash} from './badlands-plan.js'
import {random} from './highland-stone.js'
import {ground} from './heights.js'
import {exposure,escarpment} from './plains-cliff.js'
import {passN,farX,south,smooth,lipX,vanes,inland,tread,track,plainRoad,seedTrail} from './plains-plan.js'
import {farmTurf,yard,plot} from './common-plan.js'
import {patch} from './botany.js'
import {cloudPine} from './cloud-pine.js'
import {maple} from './maple.js'
import {windVanes} from './plains-vane.js'
import {oldDials} from './dial-wreckage.js'

const {max,cos,sin,abs,hypot,floor}=Math
// The small pine on the right of the cut is on its own roots now.
// Keep the rest in little families on hilltops, with long open runs.
const trees=[
 [-26.53,24.2,3.34,117],[-37,53.4,6.62,225],
 [-70,21.75,6.28,872,true],[-82,44,5.15,53],[-87,45.3,3.68,38],
 [-92,7,5.6,89],[-97,3,4.1,71],
 [-112,30,4.44,35],[-118,27,3.8,17],[-117,32.4,3.23,127],
 [-130,-17,5.1,105],[-137,-20,4,68],[-150,56.9,4.9,202],
 [-171,6,4.1,91],[-191,50.4,5.17,222],[-195,51.9,3.7,53],
 [-201,-6,5.3,21],[-204,-15,4.7,116,true],
 [-221,-23,5,65],[-223,25,3.9,75],[-242,48,5.9,183],
 [-245,50.9,4.3,66],[-274,29,5.6,65],[-278,24,4.2,79],[-281,26,3.74,38],
 [-292,-27,4.51,11],[-300,52.9,4.9,237],[-314,7,4.42,91],
 [-327,-26,5.6,101],[-331,-29,4.48,179],[-343,43.9,4.8,341],[-359,13,6.6,222],
 [-371,-12,4.6,512],[-374,-13,3.6,654],[-397,46,5.9,221],[-403,44,4.7,386],
 [-401,-23,6.2,232],[-420,53,5.1,221],[-422,51,4.1,847],[-432,-23,5.2,518],
 [-456,38,5.9,923],[-462,39,3.8,172],[-473,-25,5.8,219],[-482,-29,4.2,242],
 [-489,47,4.9,141],[-493,46,4,314],[-515,-22,5.2,276],[-517,-9,4.9,41],
 [-544,25,5,27],[-558,56.4,4.5,732],[-554,49.9,3.6,341],[-565,-22,6.5,652],
 [-590,40,6.2,545],[-587,45,4.5,923],[-594,39,3.2,24],
 [-607,-15,5.5,926],[-617,-58,5.3,428],[-632,28,4.8,126],[-637,31,3.7,17],
 [-667,-30,4.9,122],[-687,47.9,3.3,54],[-702,-4,3.7,821],
 [-729,34,4.4,172],[-737,37,2.9,421],[-761,-38,3.6,537],[-789,-9,3.2,101],
 // Small clusters on turf between the channel-side limestone seams.
 [-55,78.2,4.2,841],[-61,80.1,3.2,162],[-93,71.1,4.3,577],
 [-122,74.7,3.7,433],[-129,72.5,4.3,97],[-168,77.4,4.4,212],
 [-199,73.1,3.5,781],[-251,69.1,3.6,961],[-267,72.7,4.1,342],
 [-275,72.9,3.3,657],[-324,65.7,4.2,491],[-358,76.2,3.8,855],
 [-395,76.1,4.4,33],[-450,77.9,3.8,211],[-461,79.3,3.2,354],
 [-501,78.2,4.1,442],[-539,78.2,3.8,258],[-544,75.9,3.4,926],
 [-605,74.4,4.1,378],[-632,69.3,3.6,914],[-689,74.8,3.2,626],
 // Isolated groups mark the low folds in the new north pasture.
 [-97,-30,4.6,914],[-105,-35,3.3,35],[-127,-54,5.3,471],
 [-151,-45,5.6,122],[-156,-47,3.6,566],[-160,-44,4.4,31],
 [-198,-62,5.2,731],[-221,-47,5.7,842],[-225,-49,3.8,107],
 [-258,-68,3.4,111],[-268,-56,5.6,536,true],[-307,-61,4.8,119],
 [-342,-48,5.3,876],[-346,-52,3.5,57],[-364,-64,4.5,276],
 [-395,-47,5.7,144],[-426,-69,4.4,214],[-431,-70,3.4,423],
 [-466,-54,6.2,347],[-471,-52,3.4,947],[-507,-66,5.3,24],[-551,-59,5.6,728],
 // Sparse skyline pines on the grassy ground beyond the second shelf.
 ...[-71,-74,-116,-144,-149,-173,-205,-247,-251,-288,-349,-379,
    -391,-417,-421,-450,-472,-510,-549].map((x,i)=>[x,escarpment(x)-17.5,3.1+1.3*sin(i*3.72),518+i])
]
// Sparse oats give way to low, bleached blades. Only the shoulders of
// the wash hold grass. The sandy travelling line stays open.
function dryTufts(pack,r,x1,z0,size){
 for(let a=x1;a>x1-size;a-=.94)for(let b=z0;b<z0+size;b+=.94){
   const X=a-r(0,.94),Z=b+r(0,.94),[x,z]=survey(X,Z)
   const density=stubble(-x,z)
   if(r()>=density||inland(x,z)<9||abs(z-wash(-x))<3.5)continue
   const y=ground(X,Z)
   if(y<3||y>14||hypot(ground(X+.5,Z)-ground(X-.5,Z),ground(X,Z+.5)-ground(X,Z-.5))>.59)continue
   const ear=r()<.26*smooth(974,789,-x)
   const h=r(.35,.56)*(ear?1.28:1)*(.84+.36*density)
   pack.tuft(X,0,Z,r(.7,1.35),h,r(-2,2),floor(r(0,3))+(ear?0:3),r(.89,1.21),ground)
 }
}
// Keep the original planting pattern. Interleave long-lived tufts across
// each field so the view thins gradually without a moving edge. Sort just
// the indices, so each tile still costs one draw even with the poppies.
function fieldRanges(g,meadow,flowers,pick){
 const ends=new Uint8Array(g.attributes.position.count)
 const ix=g.index.array
 const bands=[94,148,196,252].map(end=>({end,indices:[]}))
 for(let i=0;i<flowers;i+=6){
   const r=pick()
   const band=bands[i>=meadow?0:r<.5?1:r<.75?2:3]
   // Each tuft is one independent quad. The dry wash keeps its old fade.
   if(i<meadow)ends.fill(band.end,ix[i],ix[i]+4)
   for(let j=i;j<i+6;j++)band.indices.push(ix[j])
 }
 g.setAttribute('fieldEnd',new T.BufferAttribute(ends,1))
 let start=0
 const ranges=[]
 for(const {end,indices} of bands){
   if(!indices.length)continue
   ix.set(indices,start)
   ranges.push({end,start})
   start+=indices.length
 }
 return ranges
}
// Windblown seed takes in pockets between the old ties. Use the rail
// surface for roots here, even above water or the sunken walking path.
// Batch the blades with their field tile so they share its wind and fade.
function trackGrass(size){
 const pick=random(27314),tiles=new Map()
 const key=(x,z)=>[x,z].join(',')
 function tuft(s,u,h){
   const [x,y,z]=railSection(s).at(u)
   const id=key(-24-size*floor((-24-x)/size),size*floor(z/size))
   if(!tiles.has(id))tiles.set(id,[])
   const root=y-.025-Math.min(.095,.31*max(0,abs(u)-1.34))
   const oat=h>.45&&pick()<.32
   tiles.get(id).push([x,0,z,h*pick(1.03,1.72),h,pick(-2,2),
     oat?floor(pick(0,3)):floor(pick(3,7)),pick(.86,1.23),()=>root+.07])
 }
 let patchEnd=0,next=0,across=0
 const firstGap=boreStart+sleeperOffset+sleeperPitch/2
 for(let s=firstGap;s<railRoute.at(-1).s;s+=sleeperPitch){
   if(s<boreEnd+1)continue
   const {z}=railSection(s)
   if(abs(z-379)<2||abs(z-405.5)<2||z>436.7)continue
   const bridge=s>=spanStart&&s<=spanEnd,town=z>368
   const scale=bridge ? .54 : town ? .63 : 1
   // Keep the two verges independent. Some patches crowd the running
   // rail, others thin out to a few short blades around the sleeper ends.
   for(const d of [-1,1]){
     const drift=.5+.28*sin(.39*s+d*2)+.22*cos(.87*s+d)
     if(pick()<(town||bridge ? .32 : .68)*(.5+drift)){
       const u=d*pick(.98,1.38)
       for(let j=0;j<3;j++)tuft(s+pick(-.37,.37),u+pick(-.1,.1),scale*pick(.25,.53)*(.67+.7*drift))
     }
   }
   if(s>=next){
     patchEnd=s+pick(1.1,4.6)*scale
     next=patchEnd+pick(2.5,9.4)/scale
     across=pick(-.49,.49)
   }
   if(s<patchEnd){
     across=Math.max(-.47,Math.min(.47,across+pick(-.23,.23)))
     const height=scale*pick(.23,.54)
     for(let j=0;j<4;j++)tuft(s+pick(-.24,.24),across+pick(-.13,.13),height*pick(.65,1.15))
   }
 }
 return (pack,x,z)=>{
   for(const tuft of tiles.get(key(x,z))||[])pack.tuft(...tuft)
 }
}
function sweep(scene){
 const cells=[],discard=patch(true)
 let seed=14692
 const r=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const meadowEnd=930
 const growth=(x,z,X,Z)=>{
   const w=weight(X,Z)
   const seam=outcrop(X,Z)
   if(seam>.54||face(X,Z)>.06||w>0&&hypot(ground(X+.5,Z)-ground(X-.5,Z),ground(X,Z+.5)-ground(X,Z-.5))>.84)return 0
   if(w>.5){
     const a=townZ-Z,b=X-townX
     if(rim(X,Z)<11||ground(X,Z)<3||yard(a,b)>.78||plot(a,b)>.21)return 0
     if(abs(X)<6&&Z<400&&Z>325)return 0
     return smooth(1.64,2.8,plainRoad(X,Z))*(1-yard(a,b))*(1-seam)
   }
   if(X>=-25&&!downstream(X,Z)||Z>=680&&X<32||ground(X,Z)<-1)return 0
   if(Z<332&&X> -25||z>93||x< -meadowEnd||z< -136)return 0
   if(x> -24||x> -45&&z<passN||inland(x,z)<7.65)return 0
   if(x< -392&&(yard(x,z)>.92||plot(x,z)>.28))return 0
   for(const [a,b,,s] of vanes)if(abs(a-x)<2&&hypot(a-x,b-z)<s*1.19)return 0
   const rock=exposure(x,z),dry=arid(-x,z)
   // Let the remaining tufts form little islands in the hollows
   // instead of clipping each blade to a flat dash against the sand.
   if(dry>0){
     const shelter=.26*sin(.45*x+.31*z)+.23*cos(.21*x-.38*z)
     if(dry*(1.42-.42*dry)>r()+shelter*4*dry*(1-dry))return 0
   }
   if(rock>.56||(z<escarpment(x)+6||z>45&&x< -35&&x> -905||dry>0)&&Math.hypot(ground(X+.5,Z)-ground(X-.5,Z),ground(X,Z+.5)-ground(X,Z-.5))>.86)return 0
   return (1-.24*dry)*(1-rock)*(1-.9*tread(x,z))*(1-yard(x,z))*(x> -45?smooth(80,71,z):1)
 }
 // A separate seed keeps the distant grass selection independent of
 // the placement of every flower and blade.
 const size=32,drySeed=random(62573),pickRange=random(39191)
 const plantTrack=trackGrass(size)
 for(const x1 of [...Array.from({length:15},(_,i)=>-24-i*32),...Array.from({length:15},(_,i)=>8+i*32)])for(let z0=-128;z0<Math.min(south,offsetZ+1100);z0+=size){
   // Resume the original planting sequence after the entrance tile.
   // Fewer tufts fit on its stone shoulder than on the old bank.
   if(x1===-24&&z0===size)seed=2158115595
   if(x1> -24&&z0<320||x1< -408&&(z0<128||z0>704))continue
   const pack=patch(true)
   if(z0<Math.max(688,offsetZ+meadowEnd))for(let a=x1;a>x1-size;a-=.68)for(let b=z0;b<z0+size;b+=.68){
     const X=a-r(0,.68),Z=b+r(0,.68),[x,z]=survey(X,Z)
     const fit=growth(x,z,X,Z)
     if(!fit)continue
     const wave=sin(.32*x-.46*z+sin(.21*z))+cos(.66*z+.29*x)+.66*sin(x*.93+z*.16)
     const newField=weight(X,Z)>.5
     const dry=x< -620&&!newField?arid(-x,z):0
     const pasture=smooth(306,372,-x)*(1-(newField?farmTurf(townZ-Z,X-townX):farmTurf(x,z)))*(1-dry)
     const ear=r(-1.6,1.6)+wave>.42+pasture*2.2
     const tile=ear?floor(r(0,3)):pasture>.47&&r()<pasture||wave<-.84&&r()<.7||ground(X,Z)<3&&r()<.31?6:floor(r(3,6))
     const h=fit*(ear?.93:.68)*r(.78,1.26)*(1+.097*wave)*(1-.36*pasture)
     const w=r(1.26,1.85)*(.68+.32*fit)*(1-.56*dry)
     const yaw=r(-2,2),shade=r(1.01,1.36)+.076*wave
     const trail=seedTrail(X,Z)
     if(seedHousePlot(X,Z)||trail>.13||railClear(X,Z))continue
     if(abs(X-oldDials[0][0])<.94&&abs(Z-oldDials[0][1])<.94)continue
     pack.tuft(X,0,Z,w,h*(1-5.7*trail),yaw,tile,shade,ground)
   }
   // The stair beach now runs across the former shoreline. Plant its
   // grass pockets by grade, independent of the old inland distance.
   if(x1===-24&&z0===64){
     const pick=random(17303)
     for(let i=0;i<410;i++){
       const X=pick(-41,-26),Z=pick(67,78)
       const grade=hypot(ground(X+.5,Z)-ground(X-.5,Z),ground(X,Z+.5)-ground(X,Z-.5))
       if(grade>1.15||ground(X,Z)<.2||face(X,Z)>.32||inland(X,Z)>7.65)continue
       const h=pick(.45,.8)*smooth(1.35,.72,grade)
       pack.tuft(X,0,Z,1.3,h,pick(-2,2),floor(pick(0,6)),pick(.93,1.16),ground)
     }
   }
   plantTrack(pack,x1,z0)
   const meadow=pack.count
   if(z0+size>360&&x1>=48&&x1-size<offsetX+93)dryTufts(pack,drySeed,x1,z0,size)
   const farStart=pack.count
   if(!farStart)continue
   for(let i=0;meadow&&i<203;i++){
     const X=x1-r(0,size),Z=z0+r(0,size),[x,z]=survey(X,Z)
     if(growth(x,z,X,Z)<.82||(weight(X,Z)>.5?rim(X,Z):inland(x,z))<9)continue
     const line=sin(.154*z-.086*x+.89*sin(.164*x+.075*z))
     const drift=weight(X,Z)>.5?plainRoad(X,Z):abs(track(x)-z+1.26*sin(.22*x))
     if(r()<.043||line>.89&&sin(x*.153+z*.19)>-.38||drift>1.7&&drift<4.5&&r()<.83)
       (seedHousePlot(X,Z)||seedTrail(X,Z)||railClear(X,Z,1.62)?discard:pack).poppies(X,0,Z,r(1.12,1.59),r,ground)
   }
   const mesh=pack.finish(scene,'Rolling Plains · Oats and poppies')
   mesh.castShadow=false
   const ranges=fieldRanges(mesh.geometry,meadow,farStart,pickRange)
   cells.push({a:x1-size*.5,b:z0+size*.5,mesh,flowers:farStart,ranges})
 }
 return camera=>{
   for(const {a,b,mesh,flowers,ranges} of cells){
     const g=mesh.geometry
     // Drop a band only after its last tuft has faded. The original
     // poppy cutoff keeps distant fields free of costly flower geometry.
     const distance=g.boundingBox.distanceToPoint(camera)
     const stop=max(abs(camera.x-a),abs(camera.z-b))-size*.5<144?g.index.count:flowers
     let first=flowers
     for(const {end,start} of ranges)if(distance<end+2){first=start;break}
     mesh.visible=first<stop
     if(mesh.visible)g.setDrawRange(first,stop-first)
   }
 }
}

export function rollingPlains(solid,k,scene){
 if(solid){
   // Guard the remaining north ridge and carry the cape's beach
   // boundary around the exposed corner at the foot of the stairs.
   solid(-44.4,lipX+.05,-18,29,-76,passN+.33)
   solid(-32,-24,-16,12,92,93,{safety:true})
 }
 const grove=k&&{...k,group(){},rootGround:ground}
 if(k)k.group('plainTrees')
 // Keep the new pasture open. Small groups sit on the far edges of the fields.
 const stands=trees.map(([u,v,...rest])=>[...onPlains(u,v),...rest]).filter(([X,Z])=>Z<180||downstream(X,Z)&&X>194)
 stands.push([-340,226,4.6,445],[-344,228,3.4,451],[-234,246,4.4,306],[-201,295,4.7,411],
  [-393,376,5.2,511],[-389,373,4.3,417],[-317,359,3.9,336],[-351,479,4.6,808],
  [-142,389,5.2,453],[-137,386,4.1,702],[-401,473,3.4,254],[-196,552,4.7,708],
  [-325,532,4.1,527],[-56,462,4.8,707],[-58,465,3.2,221],[11,397,4.4,201],
  [62,536,4.7,140],[-25,554,4.1,387],[-78,566,4.5,542],[-312,613,4.9,732],
  [-269,646,3.9,512],[-179,628,4.5,350],[-29,373,4.1,612])
 for(const [x,z,h,seed,red] of stands){
   if(railClear(x,z,4.4))continue
   if(ground(x,z)<1||face(x,z)>.03||outcrop(x,z)>.42||weight(x,z)>.35&&(rim(x,z)<11||plainRoad(x,z)<4||ground(x,z)<4))continue
   const y=ground(x,z),rad=h*(red?.076:.053)
   if(solid)solid(x-rad,x+rad,y-.38,y+.63*h,z-rad,z+rad,{tree:true})
   if(k)(red?maple:cloudPine)(grove,x,y-.06,z,h,seed)
 }
 const sites=vanes.map(([u,v,a,s])=>{
   const [x,z]=onPlains(u,v)
   return [x,ground(x,z),z,a-turn(u),s]
 })
 for(const [i,[x,z,angle,scale]] of oldDials.entries())
   sites.push([x,ground(x,z),z,angle,scale,i+1])
 seedHouse(solid,k,scene,ground)
 dryGarden(solid,k)
 rockArch(solid,k)
 oreMine(solid,k)
 freightBridges(solid,k)
 badlandsSites(solid,k)
 waymarks(solid,k)
 washPosts(solid,k)
 fortTier(solid,k)
 const animate=windVanes(solid,k,scene,sites)
 if(!k)return
 const grass=sweep(scene),plant=mineMotion(T,scene)
 return (t,cam)=>{grass(cam.position);animate(t,cam);plant(t)}
}
