import {deckY,stairBay,soffitY as roof,clockEndZ as north} from './levels.js'
import {stencil} from './signs.js'
import {benches} from './benches.js'
import {ends} from './ends.js'
import {gallery} from './gallery.js'
import {railway} from './rail.js'
import {marketRail} from '../market-rail.js'
import {court} from './court.js'
import {canopy} from './canopy.js'
import {fixture} from './fixtures.js'
import {shaftBreach} from './shaft-breach.js'
import {impactGround} from './impact-ground.js'

// The hall widens to the east at the landing. +X faces the sea.
const sill=2.38,cap=roof-.9,heights=[sill,5.13,7.88,10.63,13.38,cap]
const cast=0xd6cabb,red=0xb53321,teal=0x163d43,iron=0x26282e
const bays=[[-1,-7.8,-14.6,-21.4,-28.2,-35,-42],[-42,-48.2,-54,-60,-66.2,-72.4,-78.52]]
export function station(solid,k,ivy=[]){
 const box=(a,b,y,Y,z,Z,c,m,flags)=>{
   if(solid)solid(a,b,y,Y,z,Z,flags)
   else k.slab(a,b,y,Y,z,Z,c,m)
 }
 k?.group('clockShell')
 box(-16,5,-4,1.4,-42,0,0xe2d6c4,'floor',{step:true})
 impactGround(solid,k)
 // The stair has its own bay behind the original column line.
 const {front,back,west}=stairBay
 box(west,-16,-4,1.4,back,front,0xe2d6c4,'floor',{step:true})
 box(west-1,west,1.4,roof,back,front,cast)
 box(west-1,-15,1.4,roof,front,front+1,cast)
 shaftBreach(solid,k,ivy)
 for(const [n,s] of [[front+1,0],[north,-77.7]])box(-16,-15,1.4,roof,n,s,cast)

 // Floor-to-ceiling frames on the water side. The failed two spans
 // open onto a patch of turf at the same height as the station floor.
 for(const [j,list] of bays.entries()){
   const x=j?11:5
   for(let i=0;i<list.length-1;i++){
     const n=list[i+1],s=list[i],exit=j===1&&i===2
     if(!j&&(i===3||i===4))continue
     if(exit){
       box(x-.54,x,1.4,deckY,n,s,cast)
       box(x-.54,x,deckY+4.25,roof,n,s,cast)
       for(const a of [n,s-1])box(x-.54,x,deckY,deckY+4.25,a,a+1,cast)
       box(10.52,11.06,deckY-.6,deckY,-59,-55,0xa69576,'iron',{step:true})
       if(k)portal(k)
     }else{
       box(x-.5,x,1.4,2.38,n,s,cast)
       box(x-.5,x,cap,roof,n,s,cast)
       // Mullions narrow each broken light. Keep real holes for shots.
       if(solid){
         for(let a=0;a<=3;a++){
           const z=n+(s-n)*a/3
           solid(x-.28,x,2.38,cap,z-.085,z+.085,{cameraPass:true})
         }
         for(let a=0;a<5;a++){
           const y=heights[a]
           solid(x-.28,x,y,y+.12,n,s,{cameraPass:'open'})
         }
       }else windows(k,x,n,s,i+j*6)
     }
   }
   for(const z of list){
     if(z===-28.2)continue
     box(x-.84,x+.2,1.4,roof,z-.39,z+.39,cast)
     if(k){
       k.slab(x-.87,x+.23,1.77,2.23,z-.4,z+.4,red)
       // Spine between the dark rubber glazing beads.
       k.slab(x+.195,x+.24,2.5,10.35,z-.18,z+.18,0xb9afa2)
       if(z!==-1&&z!==-78.52&&(z!==-42||!j))ribs(k,x,z,z===-21.4||z===-35)
     }
   }
 }
 box(4.76,10.9,1.4,roof,-42.5,-42,cast)
 if(k){
   k.slab(4.94,10.95,2.11,2.49,-42.04,-41.96,red)
   k.slab(5.5,10.37,4.9,12.43,-42.04,-41.89,iron,'iron')
   for(let i=0;i<7;i++)k.slab(5.55+.69*i,5.87+.69*i,4.83,12.48,-41.93,-41.66,0xb6ac9b)
   k.slab(4.85,11.1,12.83,13.23,-42.04,-41.96,red)
   westWall(k,ivy)
 }
 canopy(solid,k,ivy)
 court(solid,k,ivy)
 benches(solid,k)
 ends(solid,k,ivy)
 gallery(solid,k,ivy)
 railway(solid,k,ivy)
 marketRail(solid,k,ivy)
}

function portal(k){
 const {slab}=k
 for(const z of [-59.28,-54.72]){
   slab(10.12,11.25,deckY,deckY+4.26,z-.265,z+.265,0xece1cc)
   fixture(k,[10.12,deckY+2.295,z],'west',2.31,z< -57?'cracked':'shattered')
 }
 slab(10.12,11.25,deckY+4.24,deckY+4.7,-59.55,-54.45,0xece1cc)
 slab(10.05,10.13,deckY+4.46,deckY+4.56,-59.55,-54.45,red)
}

function windows({slab,face,line},x,n,s,id){
 const w=(s-n)/3,p=x-.165
 for(let i=0;i<4;i++){
   const z=n+w*i
   slab(x-.29,x-.03,2.31,cap+.11,z-.075,z+.075,teal,'iron')
   slab(x-.304,x-.286,2.31,cap+.11,z+.03,z+.062,0x8b7860,'iron')
 }
 for(const y of heights)slab(x-.33,x, y-.088,y+.088,n,s,teal,'iron')
 slab(x-.4,x+.015,13.18,13.34,n,s,iron,'iron')
 slab(x-.53,x+.035,2.33,2.46,n,s,teal,'iron')
 function pane(q,col,mat){
   const a=q.map(([z,y])=>[p,y,z])
   face(a,col,mat);face(a.reverse(),col,mat)
 }
 for(let i=0;i<3;i++)for(let j=0;j<5;j++){
   const z=n+w*i,y=heights[j],h=heights[j+1]-y,t=(i*13+j*21+id*23)%17
   if(j===4&&t>2){
     const a=w*(.31+.021*t),b=h*(.27+.018*t)
     // Sun-faded amber glass follows the daylight, like the blue shards.
     pane([[z,y],[z+w,y],[z+w,y+h],[z,y+h]],t%2?0xbc8645:0xd4a05c,'iron')
     face([[p-.006,y,z],[p-.006,y+b,z+a],[p-.006,y+h,z+w],[p-.006,y+h,z]],0xc7904e,'iron')
     for(const q of [p-.022,p+.022]){
       line([[q,y,z+.11],[q,y+b,z+a],[q,y+b+.21,z+a-.116],[q,y+h,z+w-.18]],.018,0x865031)
       line([[q,y+b,z+a],[q,y+b+.37,z+a+.21],[q,y+b+.51,z+w]],.013,0xb26c26)
     }
     continue
   }
   // Cold blue scraps with sharp, pale fracture edges. Most of the
   // volume is air so the route and stranded car remain visible.
   if(t<4)continue
   const right=t%2,top=t%3!==0
   const point=(a,b)=>[z+(right?1-a:a)*w,y+(top?1-b:b)*h]
   const drop=(j===4?.88:.22+.43*(t%5)/4)
   const u=.09+.037*(t%7),v=.54+.071*(t%4)
   const q=[point(0,drop),point(u,drop*.56),point(u+.05,drop*.68),point(v-.08,.084),point(v,.04+.042*(t%5)),point(v+.22,0)]
   for(let a=1;a<q.length;a++)pane([point(0,0),q[a-1],q[a]],a===2?0x608e99:0x355568,'iron')
   line(q.map(([z,y])=>[p,y,z]),.023,0xc3ede2)
 }
}

// Carry the cornice into the hall as a continuous family of ribs.
// The stair vault spans all the way into the cliff. No post crosses a tread.
function ribs(k,x,z,broken){
 const {profile,slab}=k
 const a=z-.43,b=z+.43
 const recess=z<stairBay.front&&z>stairBay.back
 const lift=z<=-65.1
 const left=recess?-20.26:-14.28
 const radius=recess?3.5:4.6
 const shoulder=(edge,sign,r)=>{
   const curve=[]
   for(let i=0;i<=14;i++){
     const t=Math.PI*.5*i/14
     curve.push([edge+sign*r*(1-Math.cos(t)),roof-.78-r*(1-Math.sin(t))])
   }
   profile([...curve,[edge+sign*r,roof],[edge-sign*.73,roof],[edge-sign*.73,curve[0][1]]],a,b,0xe2d4bd)
   const arc=curve.map(([u,v],i)=>[u-sign*(.08+.21*(1-i/14)),v+.13])
   profile([...arc,...arc.map(([u,v],i)=>[u-sign*.32*(1-i/14),v+.35]).reverse()],a-.018,b+.018,red)
 }
 const hit=z===-60
 if(!lift&&!hit)shoulder(left,1,radius)
 let end=x-5.45
 const eastHit=z===-72.4
 if(eastHit){
   // The gallery pier and the adjacent roof rib failed together.
   profile([[left,15.62],[2.39,15.62],[2.17,15.85],[2.66,16.08],[2.47,roof],[left,roof]],a,b,0xc3b49e)
   profile([[x-.12,11.02],[x-.85,11.02],[9.98,12.18],[9.67,12.94],[9.78,13.48],[9.29,13.57],[9.78,14.21],[9.7,roof],[x-.12,roof]],a,b,0xcbbda7)
   profile([[10.17,11.37],[10.06,12.15],[9.82,13.09],[10.03,13.16],[10.29,12.21],[10.36,11.41]],a-.018,b+.018,red)
   for(const d of [-.23,.03,.29]){
     k.line([[2.14,15.84,z+d],[2.93,15.79+d,z+d],[3.65+d,15.2+2*d,z+d+.09]],.052,0x874027)
     k.line([[9.98,13.5,z+d],[9.28,13.28+d,z+d],[9.09+d,12.99+d,z+d-.1]],.043,0x733b26)
   }
 }else if(!broken)shoulder(x-.85,-1,4.6)
 else end=x-8.8
 const start=hit?-12.72:lift?left:left+radius
 if(!broken&&!eastHit)slab(start,end,roof-.78,roof+.01,a,b,0xd7c7b1)
 else if(broken){
   profile([[start,15.62],[end,15.62],[end+.53,15.82],[end+.25,16.02],[end+1.15,roof],[start,roof]],a,b,0xd1c2af)
   for(const d of [-.21,0,.24])k.line([[end,15.81,z+d],[end+1.1,15.85+d,z+d],[end+1.8,15.5+2*d,z+.1+d]],.065,0x8a422b)
 }
 // A deeply scooped silhouette, with a tapering red inlay on both faces.
 const curve=[],stripe=[],returnLine=[]
 for(let i=0;i<=15;i++){
   const t=i/15,u=x+.09+4.03*(1-Math.cos(t*1.35)),v=5.38+10.81*Math.sin(t*1.35)/Math.sin(1.35)
   curve.push([u,v])
   stripe.push([u-.13-.08*t,v+.09])
   returnLine.unshift([u-.15-.61*t,v+.11])
 }
 profile([...curve,[x+3.74,roof],[x-.44,roof],[x-.44,5.38]],a,b,cast)
 profile([...stripe,...returnLine],a-.014,b+.014,red)
}
function westWall(k,ivy){
 const {slab}=k
 const damage=['cracked','clouded','stripped','shattered','clouded','cracked','shattered','clouded','cracked']
 let lamp=0
 for(const list of bays)for(const z of list.slice(0,-1)){
   if(z< -65)continue
   const stair=z<stairBay.front&&z>stairBay.back
   const x=stair?-20.26:-14.28
   const floor=stair?1.4+Math.min(9,Math.max(0,-z-21.4)*9/33.1):1.4
   const hit=z===-60
   slab(x-.76,x,1.4,hit?12.33:stair?Math.max(12.14,floor+3.63):11.03,z-.42,z+.42,0xddd0bd)
   const y=floor+1.79
   slab(x-.77,x+.036,floor+.6,floor+.98,z-.43,z+.43,red)
   if(!hit)fixture(k,[x,y+.885,z],'east',1.77,damage[lamp++])
   if(z< -49||z===-7.8||z===-14.6)continue
   const h=Math.max(y+2.28,8.14)
   slab(x-.77,x-.69,h,h+1.66,z-4.85,z-1.74,iron,'iron')
   for(let i=0;i<7;i++)slab(x-.69,x-.55,h+.08+.23*i,h+.17+.23*i,z-4.76,z-1.83,0x634e40,'iron')
 }
 // Worn route marks in the stair recess and by the platform opening.
 stencil(k,stairBay.west,2.92,-18.18,1.18,1,false)
 for(const [x,y,z,w,h,sign] of [[-14.2,12.7,-7.8,1.7,4,1],[-20.1,12,-35,1.1,2,1],[4.35,12.63,-10,2.3,4.1,-1],[4.1,15.3,-21,1.6,7,-1],[4.1,14.1,-35,2.7,4.5,-1],[10.4,12.75,-49.8,2.2,5.1,-1],[10.4,12.78,-68.5,2.2,3.1,-1]]){
   ivy.push([x,y,z,w,h,'z',0,sign,{seed:138-z*11,shade:1.17}])
 }
}
