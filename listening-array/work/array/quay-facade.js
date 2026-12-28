import {foreground} from './foreground.js'
import {handrail} from './incline.js'

const bone=0xbeb5aa,cement=0x928d90,ash=0x6a6872,slate=0x424251,shadow=0x292938,
      rust=0x97432d,red=0xb3482b,ochre=0xef9739,cream=0xd0b699,faded=0xbb6a4d
const {min,max,ceil,sin,cos,PI}=Math

// The trunk lines were sheared at the missing bays. Match the iron
// beam's twelve-sided section exactly so no cap shows behind the tear.
function galleryPipe({face,beam,slab},l,r,y,c){
 const z=-294.17,west=l===-189,sign=west?1:-1
 const theta=i=>(i+.5)*PI/6
 const ring=(x,Z,a=0)=>Array.from({length:12},(_,i)=>{
   const d=.57*cos(theta(i))
   return [x-d*sin(a),y+.57*sin(theta(i)),Z-d*cos(a)]
 })
 const join=(a,b,color)=>{
   for(let i=0;i<12;i++){
     const j=(i+1)%12
     face([a[i],a[j],b[j],b[i]],color,'iron')
   }
 }
 const end=west?r:l,start=end-sign*.82
 const root=ring(start,z),lip=[],inside=[]
 for(let i=0;i<12;i++){
   const t=theta(i),dent=sin(5*t+y)*.065,tear=.19*sin(3*t+y)+.13*cos(5*t-2*y)
   const at=d=>[end+sign*(tear-.06),y+sin(t)*d-.09,z-cos(t)*d]
   lip.push(at(.57+dent))
   inside.push(at(.489+dent))
 }
 // Dented jacket, bare metal at the tear and a recessed, dark bore.
 const skirt=(a,b,col)=>sign>0?join(a,b,col):join(b,a,col)
 skirt(root,lip,c)
 skirt(lip,inside,0xd39263)
 const bore=ring(start-sign*.64,z)
 skirt(inside,bore,0x492e2b)
 face(sign>0?bore:bore.reverse(),0x120f15,'iron')
 if(west){
   beam([l-.2,y,z],[start,y,z],.57,c,'iron',12,false)
   beam([l-.08,y,z],[l+.16,y,z],.65,slate,'iron',12)
 }else{
   // A continuous elbow returns the east ends into the rear wall.
   const bend=1.16
   beam([start,y,z],[r-bend,y,z],.57,c,'iron',12,false)
   let prev=ring(r-bend,z)
   for(let j=1;j<=6;j++){
     const a=j*PI/12,next=ring(r-bend+bend*sin(a),z-bend+bend*cos(a),a)
     join(prev,next,c)
     prev=next
   }
   join(prev,ring(r,-298.55,PI/2),c)
   beam([r,y,-298.33],[r,y,-297.92],.71,ash,'iron',12)
 }
 for(let x=west?l+.84:start+.8;x<(west?start:r-1.4);x+=3.88){
   beam([x,y,z],[x+.21,y,z],.67,ash,'iron',10)
   if(y!==6.52)slab(x,x+.21,y-1.35,y-.53,z-.28,z+.28,slate,'iron')
   // Rust has bled down the jacket from the collars.
   for(const w of [.024,.09]){
     const h=.13+.11*sin(7*x+49*w+y)
     face([[x+.21,y+.145,z+.554],[x+.21+w,y-h*.56,z+.554],
       [x+.21+w+.046,y+.145,z+.554]],0x894331,'iron')
   }
 }
}

// A full-height breach between the short western return and the four
// pipe bays. The lower switchback survived on the outside of the breach.
export function ruinFacade(solid,kit){
 const {beam,slab,line,face}=kit||{}
 function block(l,r,b,t,n,s,c=cement,m='wall',flags){
   solid?.(l,r,b,t,n,s,flags)
   slab?.(l,r,b,t,n,s,c,m)
 }
 const floor=(l,r,y,n,s)=>block(l,r,y-.49,y,n,s,0x9a9190,'floor',{step:true})
 function rail(x,z,X,Z,y,Y=y){
   handrail(solid,[x,y+1.14,z],[X,Y+1.14,Z],.082,1.14)
   if(!kit)return
   const count=ceil(Math.hypot(X-x,Z-z)/2.34)
   for(let i=0;i<=count;i++){
     const t=i/count,a=x+(X-x)*t,b=z+(Z-z)*t,h=y+(Y-y)*t
     beam([a,h-.14,b],[a,h+1.14,b],.077,rust)
   }
   for(const [dy,r,c] of [[.48,.041,rust],[1.14,.078,ochre]])beam([x,y+dy,z],[X,Y+dy,Z],r,c)
 }
 // Flights share a landing. Keep both inside corners open for turning.
 function stair(x,z,y,dx,count){
   const end=x+dx*count,h=y+.2*count
   for(let i=0;i<count;i++){
     const a=x+dx*i,b=x+dx*(i+1),t=y+.2*(i+1)
     block(min(a,b),max(a,b),t-.395,t,z-1.24,z+1.24,ash,'floor',{step:true})
     slab?.(a-.04,a+.04,t-.062,t+.006,z-1.25,z+1.25,i%4?bone:ochre,'iron')
   }
   for(const edge of [z-1.18,z+1.18]){
     rail(x,edge,end,edge,y,h)
   }
 }
 stair(-175.5,-282.52,4,-.46,12)
 stair(-181.02,-285.1,6.4,.46,12)
 floor(-184.09,-181.02,6.4,-286.5,-281.28)
 rail(-184,-286.43,-184,-281.39,6.4)
 for(const z of [-286.43,-281.39]){
   rail(-184,z,-181.02,z,6.4)
   block(-183.87,-183.52,4,6,z-.1,z+.1,slate,'iron')
 }
 floor(-175.5,-165,8.8,-291.1,-284.22)
 rail(-175.45,-291,-175.45,-286.38,8.8)
 rail(-175.44,-284.32,-165.04,-284.32,8.8)
 rail(-165.04,-284.32,-165.04,-286.97,8.8)
 rail(-175.45,-291,-165.03,-291,8.8)
 // The second stair has lost its middle, with only the first treads
 // and a sagging upper stringer left at opposite ends of the void.
 stair(-172.56,-289.42,8.8,.45,4)
 if(kit){
   for(const z of [-290.56,-288.28]){
     line([[-170.76,9.48,z],[-169.64,9.79,z],[-169.3,9.19,z+.23]],.105,slate)
     beam([-165.1,13.28,z],[-166.52,12.17,z],.148,rust)
     line([[-165.12,14.66,z],[-166.29,13.64,z],[-166.84,11.22,z+.14]],.065,ochre)
   }
 }
 // Salt-stained frame, with exposed reinforcing rods on the fracture.
 for(const [x,h] of [[-189,18.61],[-181,20.76],[-165,23.9],[-157,22.65],
                        [-149,24.32],[-141,23.51],[-133,22.91]]){
   block(x-.52,x+.52,4,h,-288,-286.83,cement,'shell')
   if(kit){
     slab(x-.64,x+.64,4,4.76,-288.12,-286.74,slate,'iron')
     slab(x-.6,x+.6,4.77,5.1,-288.07,-286.77,rust,'iron')
     for(const t of [5.3,10.09,14.9,19.7])if(t<h)
       slab(x-.23,x+.23,t,t+1.06,-286.84,-286.79,ash,'iron')
     for(const a of [-.33,.12,.27]){
       line([[x+a,h,-287.5],[x+a,h+.48,-287.5],[x+2*a,h+.65,-287.33]],.034,rust)
     }
   }
 }
 // Back of the cold galleries. Tall, unlit shutter pockets remain open
 // against the much lighter concrete structure and worn pipe jackets.
 const backs=[18.21,20.63,22.4,23.2,22.15,23.7,22.8]
 block(-189.9,-189,4,17,-299.8,-287.62,ash)
 block(-133,-132.2,4,22.2,-299.8,-287.62,ash)
 block(-133.16,-132.2,4,5.2,-287.62,-284.2,cement)
 solid?.(-132.53,-132.2,5.2,26,-287.62,-284.2,{safety:true})
 slab?.(-133.17,-132.19,4.74,4.95,-287.64,-284.21,red,'iron')
 for(let i=0;i<7;i++){
   const x=-189+i*8,h=backs[i]
   block(x,x+8,4,h,-299.81,-298.27,shadow)
   block(x-.37,x+.34,4,h+.23,-299.86,-297.53,ash)
   if(!kit)continue
   for(let j=0;j<4;j++){
     const y=4+4.8*j
     if(y+3.1>h)break
     slab(x+.73,x+7.2,y+.11,y+3.57,-298.3,-298.15,i===1||i===2?0x191d2a:0x343644,'iron')
     slab(x+.48,x+7.5,y+3.56,y+3.9,-298.3,-297.88,slate,'iron')
     for(let k=1;k<4;k++){
       const a=x+.73+k*1.61
       slab(a,a+.087,y+.12,y+3.54,-298.18,-298.08,shadow,'iron')
     }
     slab(x+.51,x+7.61,y+1.23,y+3.44,-299.89,-299.8,slate,'iron')
     slab(x+.41,x+7.68,y+1.06,y+1.23,-299.98,-299.73,cement)
   }
 }
 // Breaks in the upper floors reveal pipes spanning multiple storeys.
 for(const [l,r,y] of [[-189,-181,8.8],[-189,-181,13.6],
      [-165,-133,8.8],[-165,-133,13.6],[-165,-149,18.4],[-141,-133,18.4]]){
   floor(l,r,y,-298.27,-286.99)
   const edge=l===-165&&y===8.8?-165.03:l+.12
   rail(edge,-287.12,r-.12,-287.12,y)
   const cut=l===-165&&y===13.6
   if(!cut&&y!==8.8)rail(l+.11,-297.98,l+.11,-287.57,y)
   if(l===-165&&y===8.8)rail(l+.11,-297.98,l+.11,-291,y)
   if(r!==-133)rail(r-.11,-297.98,r-.11,-287.6,y)
   slab?.(l,r,y-.51,y-.36,-287.03,-286.96,slate,'iron')
 }
 // Pair of risers in the last bay, sweeping into the rear wall.
 const shafts=[[-137.22,-290.02,cream],[-135.58,-290.04,faded]]
 foreground(()=>{
   for(const [x,z] of shafts)solid?.(x-.57,x+.57,4,20.16,z-.57,z+.57)
   for(const [l,r,y,c] of [[-189,-180.6,5.19,red],[-189,-180.6,6.52,cream],
          [-165,-141.6,10.17,faded],[-165,-141.6,15.11,cream]]){
     const turn=l===-165
     solid?.(l,turn?r-.33:r,y-.59,y+.59,-294.75,-293.62)
     if(turn)solid?.(r-.57,r+.57,y-.59,y+.59,-298.27,-294.66)
     if(kit)galleryPipe(kit,l,r,y,c)
   }
 })
 // The sloping western blade has a stepped hull for camera and player.
 const sections=[[4,-189.86,-186.2,-284.46],[10.2,-189.5,-186.38,-285.01],
   [12.8,-189.3,-186.51,-285.31],[16.9,-188.98,-186.65,-285.67],
   [18.61,-188.46,-187.02,-285.74]]
 if(solid)for(let i=0;i<sections.length-1;i++){
   const [h,l,r,z]=sections[i]
   solid(l,r,h,sections[i+1][0],-288.26,z)
 }
 solid?.(-189.9,-189.5,4,26,-285.5,-284.2,{safety:true})
 if(!kit)return
 let seed=3817
 const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 foreground(()=>{
   for(const [x,z,c] of shafts){
     beam([x,4,z],[x,20.18,z],.57,c,'iron',12)
     for(const y of [4.16,7.12,9.72,12.88,16.8,19.26])
       beam([x,y,z],[x,y+.23,z],.69,ash,'iron',10)
     line([[x,20.04,z],[x,20.79,z-.37],[x,21.1,z-1.17],[x,21.1,-298.54]],.56,c,'iron',10)
     beam([x,21.1,-298.35],[x,21.1,-297.92],.69,ash,'iron',12)
   }
 })
 // Face the returning pier with the same worn orange band as the gate.
 function ring([h,l,r,z]){
   return [[l,h,z],[r,h,z],[r,h,-288.26],[l,h,-288.26]]
 }
 for(let i=1;i<sections.length;i++){
   const a=ring(sections[i-1]),b=ring(sections[i])
   for(let j=0;j<4;j++){
     const k=(j+1)%4
     face([a[j],a[k],b[k],b[j]],i===2?red:j===0?bone:cement)
   }
   if(i===sections.length-1)face(b,ash)
 }
 // The roof broke along its joints. Each torn edge has a thick pale
 // upper skin over a darker core, with bar ends exposed below it.
 function cap(start,end,heights,edges){
   const n=heights.length-1
   let back,lip,cut
   for(let i=0;i<=n;i++){
     const x=start+(end-start)*i/n,y=heights[i],z=edges[i]
     const far=[x,y+.43+rnd(),-299.72],front=[x,y,z],low=[x,y-.62-rnd()*.54,z-.12]
     if(i){
       const a=[back,lip,front,far],b=a.map(([u,h,v])=>[u,h-.61,v])
       face(a,cement,'floor',[[0,1,2],[2,3,0]])
       face(b.reverse(),slate)
       face([cut,low,front,lip],i%3?bone:cement)
       face([lip,front,[x,y-.19,z+.04],[lip[0],lip[1]-.19,lip[2]+.04]].reverse(),bone)
       if(i%3!==0)line([[x,y-.36,z-.23],[x+.13,y-.6,z+.39],
            [x+.15,y-1.34-rnd()*1.78,z+.41]],.045,rust)
     }
     back=far;lip=front;cut=low
   }
 }
 cap(-189.65,-180.44,[18.77,18.21,17.9,17.33,17.5,16.7,16.55],
      [-287.1,-287.46,-286.8,-288.14,-288.52,-290.63,-294.38])
 cap(-181.1,-165.21,[20.54,20.63,21.42,22.4,21.83,21.05,21.1,21.53,21.28],
      [-294.6,-293.38,-292.5,-290.36,-290.93,-292.27,-293.85,-293.64,-291.4])
 cap(-165.64,-132.43,[21.67,22.6,22.5,22.39,21.06,20.8,21.47,21.66,22.56,22.15,22.89,23.28,22.8,22.89,22.6,22.9],
      [-289.58,-286.76,-286.5,-286.8,-287.95,-288.45,-287.8,-286.95,-286.8,-286.47,-287.21,-289.41,-286.35,-286.52,-286.95,-286.73])
 for(const x of [-181,-165,-157,-149,-141,-133]){
   if(x===-133)continue
   line([[x,19.82,-287.44],[x+1.73,18.72,-287.98],[x+3.63,18.31,-288.78],
      [x+5.32,18.71,-289.1],[min(-132.43,x+7.94),20.13,-290.01]],.083,shadow)
 }
 line([[-181.2,18.26,-287.4],[-178,17.91,-287.61],[-176.12,16.73,-287.65]],.3,ash,'wall')
 line([[-180.86,17.91,-287.25],[-179,15.7,-287.62],[-176.51,14.9,-287.21],
       [-173.94,14.64,-288],[-169.21,15.32,-287.37],[-165,18.3,-287.5]],.101,shadow)
 beam([-164.89,18.21,-287.62],[-167.23,15.62,-287.41],.28,rust)
}
