import {ShapeUtils,Vector2} from 'three'
import {deckY as deck,stairBay,pierX,shaftEnd as cz,hallY} from './levels.js'
import {impactRim} from './impact-ground.js'
import {looseChip} from './breach-rubble.js'

const cx=pierX[1]
const outline=points=>points.map(([x,z])=>[cx+x,cz+z])
// Broad entry through the battens, narrowing where the gallery
// punched out around the pier. Leave the ticket counter on its footing.
export const roofHole=outline([
 [-3.52,-1.1],[-2.98,-1.87],[-3.07,-2.34],[-1.81,-2.59],[-1.3,-3.57],[-.52,-3.44],
 [.32,-4.19],[.67,-3.75],[1.78,-3.84],[1.69,-3.22],[2.98,-2.51],[3.11,-1.89],
 [3.95,-1.24],[3.55,-.57],[3.69,.35],[2.92,.52],[3.14,1.45],[2.28,1.64],
 [1.87,2.7],[1.16,2.48],[.56,3.21],[-.35,2.73],[-1.17,3.01],[-1.62,2.23],
 [-2.75,2.07],[-2.52,1.38],[-3.31,.87],[-3.03,.12],[-3.71,-.35]
])
const deckHole=outline([
 [-2.31,-.45],[-1.78,-1.09],[-1.91,-1.82],[-1.44,-2.04],[-1.15,-2.92],[-.23,-2.56],
 [.53,-3.16],[1.19,-2.51],[2.17,-2.48],[2.04,-1.93],[2.85,-1.41],[2.69,-.81],
 [3.13,-.15],[2.67,.47],[2.96,1.21],[2.17,1.35],[1.62,2.34],[.97,2.13],
 [.38,3.13],[-.32,2.76],[-1.24,2.92],[-1.6,2.02],[-2.37,2.1],[-2.29,1.43],
 [-3.13,1.07],[-2.41,.31],[-2.45,-.13]
])

export function crossings(path,axis,h){
 const cuts=[]
 for(let i=0;i<path.length;i++){
   const a=path[i],b=path[(i+1)%path.length]
   if((a[axis]<h)===(b[axis]<h))continue
   const u=1-axis
   cuts.push(a[u]+(b[u]-a[u])*(h-a[axis])/(b[axis]-a[axis]))
 }
 return cuts
}
export function slabWithHole(solid,k,plan,hole,b,t,under,mat,top,finish,flags){
 const points=plan.concat(hole)
 if(solid){
   // Slice both outlines together. Split long diagonal edges near
   // the breach more finely so feet can slip over the lip.
   const zs=new Set(points.map(q=>q[1]))
   for(let i=0;i<hole.length;i++){
     const [x,z]=hole[i],[u,v]=hole[(i+1)%hole.length]
     const count=Math.ceil(Math.abs(x-u)/.24)
     for(let j=1;j<count;j++)zs.add(z+(v-z)*j/count)
   }
   const levels=[...zs].sort((a,b)=>a-b)
   for(let j=1;j<levels.length;j++){
     const n=levels[j-1],s=levels[j],h=(n+s)/2
     if(s-n<.0001)continue
     const xs=crossings(plan,1,h).concat(crossings(hole,1,h)).sort((a,b)=>a-b)
     for(let m=0;m<xs.length;m+=2)solid(xs[m],xs[m+1],b,t,n,s,flags)
   }
   return
 }
 const vectors=path=>path.map(p=>new Vector2(...p))
 const idx=ShapeUtils.triangulateShape(vectors(plan),hole.length?[vectors(hole)]:[])
 // In x,z space positive winding points down.
 k.face(points.map(([x,z])=>[x,b,z]),under,mat,idx)
 k.face(points.map(([x,z])=>[x,t,z]),top,finish,idx.map(([a,b,c])=>[a,c,b]))
 if(hole.length)fracture(k,hole,b,t)
}

function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
const aggregate=[0xbcb1a2,0x89796b,0xd6cab8,0xa79c90,0xc6b8a2,0x806f61]
function fracture(k,hole,b,t){
 const roof=hole===roofHole,rnd=random(roof?827:439)
 const stone=()=>aggregate[Math.floor(rnd()*aggregate.length)]
 // Each lip, exposed core and torn underside shares its vertices
 // with the next section. Bend the exposed reinforcing bars down.
 const rim=hole.map(([x,z])=>{
   const inset=(rnd()-.6)*.15
   return [[x,b,z],[x+(x-cx)*inset,b+(t-b)*(.23+.54*rnd()),z+(z-cz)*inset],[x,t,z]]
 })
 for(let i=0;i<rim.length;i++){
   const [a,m,p]=rim[i],[d,n,q]=rim[(i+1)%rim.length]
   const fang=[(a[0]+d[0])*.5,(rnd()-.83)*(roof?.74:.39)+b,(a[2]+d[2])*.5]
   fang[0]+=(cx-fang[0])*.1
   fang[2]+=(cz-fang[2])*.1
   for(const tri of [[p,m,q],[m,n,q],[m,fang,n],[a,fang,m],[fang,d,n],[d,fang,a]])k.face(tri,stone())
   if(i%4===2||rnd()<.24)continue
   const dx=(cx-a[0])*.28,dz=(cz-a[2])*.28,L=.55+rnd()*.83
   const y=b+.16+rnd()*(t-b-.22),drop=.2+rnd()**2*(roof?1.8:1.15)
   const hook=(rnd()-.5)*.79
   for(const v of i%5?[0]:[0,.19]){
     const f=(r,h,s=0)=>[a[0]+r*dx-dz*(v+s),y+h,a[2]+r*dz+dx*(v+s)]
     k.line([f(-.38,0),f(.41,.035),f(L,-drop*.32,hook*.62),f(L+.13,-drop-v,hook)],.036,0x733b26,'iron',6)
     if(v)k.beam(f(.42,.03),f(.42,.03,-v),.021,0x442a23)
   }
 }
}

export function galleryBreach(solid,k){
 const plan=[[-15,-78.58],[10.6,-78.58],[10.6,stairBay.top],[-15,stairBay.top]],pale=0xdfd3bd
 slabWithHole(solid,k,plan,deckHole,deck-.6,deck,pale,'floor',pale,'floor',{step:true})
 fallenRib(solid,k)
 if(!k)return
 debris(k,deckHole,deck,true)
 debris(k,impactRim.map(([x,,z])=>[x,z]),hallY,false)
 for(let i=0;i<4;i++){
   const [x,z]=plan[i],[u,v]=plan[(i+1)%4]
   k.face([[x,deck,z],[u,deck,v],[u,deck-.6,v],[x,deck-.6,z]],pale,'floor')
 }
}

// The largest identifiable piece upstairs is the outer rib, lodged
// on its side against the back wall, with a little of its stripe left.
function fallenRib(solid,k){
 const n=-77.39,s=-76.48
 if(solid){
   solid(5.05,6.19,deck,deck+.65,n,s)
   solid(6.19,7.83,deck,deck+1.08,n,s)
   return
 }
 const shape=(pts,offset,c)=>k.profile(pts.map(([x,h])=>[x,deck+h]),n-offset,s+offset,c)
 shape([[4.83,.14],[5.19,.37],[5.12,.56],[5.98,.75],[6.89,1.09],[7.6,1.54],[7.65,1.19],
   [8,1.16],[7.85,.95],[8.14,.75],[7.79,.46],[7.63,.13],[6.38,0],[5.31,0]],0,0xd5c6b0)
 shape([[5.1,.31],[5.83,.45],[6.57,.68],[7.62,1.24],[7.62,1.06],[6.55,.49],[5.78,.32],[5,.23]],.012,0x9d3625)
 for(const d of [0,.37,.65]){
   k.line([[7.44,deck+.87,n+.12+d],[8.29,deck+.96-d*.41,n+.12+d],[8.64,deck+.64-d*.5,n+.23+d]],.044,0x733b26,'iron',6)
 }
 k.line([[6.62,deck+.93,s+.027],[6.45,deck+.81,s+.027],[6.59,deck+.61,s+.027],[6.27,deck+.46,s+.027],[6.12,deck+.05,s+.027]],.017,0x574639)
}

function debris(k,rim,y,upper){
 const rnd=random(upper?1713:4251),{cos,sin,PI}=Math
 const stone=()=>aggregate[Math.floor(rnd()*aggregate.length)]
 // Taper each split down to a hairline. The crack across the slab
 // also shows on the soffit, where the skin has broken away.
 function split(x,z,angle,len,radius,fork){
   const steps=Math.ceil(len/.32)
   for(let i=0;i<steps;i++){
     const a=angle+(rnd()-.5)*1.24,u=x+cos(a)*len/steps,v=z+sin(a)*len/steps
     if(u>10.44||v< -78.38||upper&&u<3.31&&v< -71.43)break
     const w=radius*(1-i/steps),W=radius*(1-(i+1)/steps)
     const edge=(h,d)=>[[x-d*w*sin(a),h,z+d*w*cos(a)],[u-d*W*sin(a),h,v+d*W*cos(a)]]
     for(const h of upper?[y+.007,y-.607]:[y+.007]){
       const pts=[...edge(h,1),...edge(h,-1).reverse()]
       k.face(h<y?pts.reverse():pts,0x4d4034,'iron')
     }
     if(fork&&i===2)split(u,v,angle+(rnd()<.5?-.92:.92),len*.44,radius*.47,false)
     x=u;z=v
   }
 }
 for(let i=0;i<rim.length;i+=2){
   const [x,z]=rim[i]
   split(x,z,Math.atan2(z-cz,x-cx),1+rnd()*3.28,.017+rnd()*.03,true)
 }
 const chip=(...args)=>looseChip(k,rnd,y,...args)
 const piles=upper?[[4.85,-67.68],[7.52,-68.3],[6.29,-75.33],[8.78,-73.62],[3.26,-69.05]]:
   [[2.96,-65.7],[5.8,-65.4],[7.98,-66.74],[2.68,-72.07],[7.27,-74.14],[3.19,-69.09],[8.95,-70.57]]
 const scatter=random(817)
 for(const [u,v] of piles){
   for(let i=0;i<33;i++){
     const a=rnd()*2*PI,d=(.18+rnd()**2)*(i<5?.82:2.2)
     const x=u+cos(a)*d,z=v+sin(a)*d
     const r=i<5?.25+rnd()*.32:.034+rnd()**3*.19
     if(x+r>10.24||z-r< -78.3||Math.hypot(x-cx,z-cz)<(upper?3.11:2.3)+r)continue
     if(upper&&(x<4.42&&z< -71.39||x<4.47&&z> -68.35))continue
     // A few slabs skidded west along the approach. Lighter fragments
     // carried farther, fanning out across the tiles toward the aisle.
     const h=r*(.37+rnd()*.49),c=i%13?stone():i?0x973c2b:0x9f8a75
     if(!upper&&u<3.5&&v< -68&&(i===2||i===4||i>=5&&scatter()<.62)){
       const travel=i<5?1.22+scatter()*1.32:1.26+scatter()*2.78
       chip(x-travel,z+(scatter()-.48)*travel,r*.8,h*.6,a+1.41,c)
     }else chip(x,z,r,h,a+1.41,c)
   }
 }
 // Longer runners of the old timber soffit, with one splintered end.
 const sticks=upper?[[4.21,-67.96,6.2,-67.32],[5.19,-67.51,6.73,-68.01],[8.53,-74.48,7.48,-76.62]]:
   [[2.15,-71.89,3.01,-69.5],[4.91,-65.33,6.56,-65.51],[2.63,-66.46,1.33,-65.1]]
 for(const [x,z,u,v] of sticks){
   k.beam([x,y+.053,z],[u,y+.121,v],.082,0x573d2e,'iron',4,true)
   k.beam([u,y+.13,v],[u+.18*(u-x),y+.042,v+.15*(v-z)],.039,0x806148,'iron',4,true)
 }
}
