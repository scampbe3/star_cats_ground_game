import {stairBay,soffitY as y} from './levels.js'
import {slabWithHole,roofHole,crossings} from './strike.js'

// Plan polygons at the top of the shell. The two missing sections over
// the portals are separate from the strike over the yellow tree.
const near=[[-16,-42],[-16,2.12],[-2.5,2.12],[-2.1,.7],[-2.52,.13],[-2.38,-1.2],[-1.97,-1.74],[-2.28,-2.16],[-1.5,-2.31],[.4,-3.72],[2.6,-3.29],[2.44,-2.38],[3.25,-2.07],[3.48,-.55],[3.6,-.12],[3.93,2.12],[5.4,2.12],[6.76,1.91],[7.88,1.19],[8.59,.09],[8.85,-1.29],[8.85,-20.12],[6.55,-20.39],[6.02,-19.72],[4,-20.72],[3.84,-21.65],[2.39,-21.28],[1.42,-22.46],[-1,-21.69],[-1.78,-23.5],[-3.65,-23.03],[-3.72,-24.13],[-5,-25],[-4.49,-26.27],[-6.38,-28],[-5.86,-29.06],[-6.26,-30.18],[-4.75,-32.17],[-2.55,-32.63],[-2.87,-33.82],[-.98,-33.3],[.55,-34.73],[1.51,-34],[1.82,-35],[3.69,-34.55],[5.74,-35.61],[6.2,-34.8],[8.85,-35.71],[8.85,-42]]
const far=[[-16,-81.64],[-6.54,-81.64],[-6.4,-79.55],[-6,-78.38],[-5.37,-78.13],[-5.5,-77.22],[-4.1,-77.51],[-2.82,-76.64],[-2.1,-78.25],[-1.12,-79.08],[-1.47,-79.88],[-.74,-81.64],[11.46,-81.64],[12.77,-81.38],[13.86,-80.64],[14.56,-79.56],[14.85,-78.23],[14.85,-42],[-16,-42]]
// The blast crosses the joint between the stair wing and the main roof.
// Trace both sides back to the same points at the joint.
const tear=[[-16,-65.76],[-15.09,-65.37],[-14.69,-64.16],[-13.76,-64.29],[-13.92,-63.08],[-12.83,-62.56],[-12.24,-61.37],[-12.84,-60.67],[-12.22,-60.06],[-12.98,-58.56],[-14.12,-58.46],[-14.46,-57.37],[-15.2,-57.61],[-16,-56.93]]
far.push(...tear.slice().reverse())
export function canopy(solid,k,ivy){
 let seed=562
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const {west,front,back}=stairBay
 const wing=[[west-1,back-1],[-21.17,back-1],[-20.72,-61.24],[-20.95,-60.74],[-20.29,-59.97],[-20.44,-58.54],[-19.04,-58.73],[-18.48,-57.11],[-17.66,-57.56],[-17.14,-56.45],tear.at(-1),[-16,front+1],[west-1,front+1]]
 for(const plan of [near,far,wing]){
   const south=plan===near
   const cut=plan===far?roofHole:[]
   slabWithHole(solid,k,plan,cut,y,y+1,0x645145,'wall',0xbfb19b,'shell')
   if(solid)continue
   const {face,beam,line}=k
   for(let i=0;i<plan.length;i++){
     const [x,z]=plan[i],[u,v]=plan[(i+1)%plan.length]
     if(z===-42&&v===-42){
       // Only the six metre return over the wider north wing is exposed.
       if(!south){
         for(const [lo,hi,col] of [[0,.2,0xe4cfb8],[.2,.86,0xb93c28],[.86,1,0xe2d0b4]]){
           face([[8.85,y+lo,z],[14.85,y+lo,z],[14.85,y+hi,z],[8.85,y+hi,z]],col)
         }
       }
       continue
     }
     if(x===-16&&u===-16)continue
     const torn=south?(i>=2&&i<15||i>=21&&i<47):plan===far?(i>=1&&i<11||i>=far.length-tear.length):i>=1&&i<10
     const band=(lo,hi,c)=>{
       const q=[[x,lo,z],[u,lo,v],[u,hi,v],[x,hi,z]]
       face(q,c);face(q.reverse(),c)
     }
     if(torn){
       band(y,y+1,rnd()<.46?0xb5a189:0x928577)
       const h=y-.43+rnd()*.64
       const a=[x,y+.36,z],b=[u,y+.33,v],c=[(x+u)*.5+.42*rnd(),h,(z+v)*.5+.27]
       for(const p of [[a,b,c],[a,c,[x-.19,y,z]],[b,[u-.31,y,v],c]]){
         const tint=rnd()<.46?0xb3a89b:0x867367
         face(p,tint);face(p.reverse(),tint)
       }
       if(rnd()<.56){
         const dx=south?(z<-12?1.12:.1):.41,dz=south?(z<-12?.43:1.05):-.93
         line([[x,y+.37,z],[x+dx*.68,y+.53,z+dz*.57],[x+dx,y+.78-rnd(),z+dz],[x+dx*1.4,y+.99-rnd()*2,z+dz*1.21]],.056,0x884221,'iron',6)
       }
     }else{
       band(y,y+.115,0x3f3731)
       band(y+.115,y+.21,0xf1dec3)
       band(y+.21,y+.86,0xbe3925)
       band(y+.86,y+1,0xe2d0b4)
     }
   }
   if(plan===wing)continue
   // Wood soffit battens under the surviving slab.
   for(let j=-15;j<(south?8:14);j++){
     const lo=south?-42:(j>=-6&&j<=-.5?-76.62:-79.62)
     const hi=south?(j>=-5&&j<5?-3.76:0):-42
     const slat=(a,b)=>beam([j,y-.019,a],[j,y-.019,b],.046,0x352c28,'iron',4)
     const cuts=crossings(cut,0,j)
     if(cuts.length){
       const n=Math.min(...cuts),s=Math.max(...cuts)
       slat(lo,n);slat(s,hi)
       if(j===4||j===7)beam([j,y-.019,s],[j+.19,y-.77,s-.59],.046,0x49352a,'iron',4,true)
     }else if(south&&j>=-6){slat(lo,-35.72);slat(-19.69,hi)}
     else if(!south&&j<=-13){slat(lo,-65.76);slat(-56.93,hi)}
     else slat(lo,hi)
   }
 }
 if(!k)return
 for(const [x,z,w,d] of [[8.85,-9,2.2,4.5],[8.85,-19.3,1.3,4.2],[-4.9,-25,.88,5.42],[-2.8,-32,1.14,3.92],[8.85,-37.4,3.5,6.77],[14.85,-46.72,2.3,5.8],[14.85,-69.6,3.75,7.42],[14.85,-75.66,1.21,2.96]]){
   ivy.push([x,y+1.03,z,w,d,'z',0,1,{seed:Math.round(138-z*52),shade:1.15}])
 }
}

