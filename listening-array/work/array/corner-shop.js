import {handrail} from './incline.js'
import {spall} from './spall.js'
import {cellWorks} from './cell-works.js'

const stone=0x9b8d78,bone=0xdbcdb4,ink=0x152429,steel=0x34424a,rust=0xa54a30,light=0xffdc90

// Follow the intake's outside wall from the lookout, then pass behind
// the maple to meet the pipe road at its full width.
function sideWalk(solid,k,ivy,deck,rail){
 deck(-48,-44,8,-249.8,-243.6)
 deck(-55.8,-44,4,-233.6,-224)
 rail(-43.8,-249.6,-47.8,-249.6,8)
 rail(-47.8,-249.6,-47.8,-243.6,8)
 rail(-47.8,-243.6,-47.8,-233.6,8,4)
 handrail(solid,[-47.8,9.11,-243.6],[-47.8,5.11,-233.6],.074)
 rail(-47.8,-233.45,-55.6,-233.45,4)
 rail(-55.6,-233.45,-55.6,-223.75,4)
 // Only the flared trunk blocks movement. The roots flatten into the road.
 solid?.(-48.99,-47.97,3.91,8.12,-227.76,-226.74,{tree:true})
 if(k)brokenPaving(k)
 for(let i=0;i<20;i++){
   const z=-233.6-i*.5,y=4.2+i*.2
   solid?.(-48,-44,y-.86,y,z-.5,z,{step:true})
   k?.slab(-48,-44,y-.86,y,z-.5,z,bone,'floor')
   k?.slab(-47.97,-44.03,y-.056,y,z,z+.022,steel,'iron')
 }
 if(!k)return
 const {slab,beam}=k
 for(const x of [-47.7,-44.8]){
   beam([x,7.41,-244.2],[x,3.27,-233.38],.32,steel)
   beam([x,7.18,-244.2],[x,3.04,-233.38],.21,rust)
 }
 for(const z of [-248.94,-244.3]){
   slab(-47.95,-44,6.89,7.28,z-.18,z+.18,steel,'iron')
   beam([-47.35,7.01,z],[-43.96,4.25,z],.25,steel)
 }
 for(const z of [-232.51,-225.2]){
   slab(-55.68,-44,2.88,3.29,z-.19,z+.19,steel,'iron')
   slab(-54.95,-54,-16,2.9,z-.49,z+.49,stone)
 }
 for(const x of [-47.8,-55.6]){
   slab(x-.115,x+.115,4,5.14,-233.61,-233.31,rust,'iron')
   slab(x-.086,x+.086,5.14,5.25,-233.55,-233.37,light,'lamp')
   slab(x-.12,x+.12,5.25,5.296,-233.59,-233.33,ink,'iron')
 }
 ivy.push([-48.04,7.99,-247.12,2.04,2.26,'z',0,-1],[-55.83,4,-228.73,1.7,1.51,'z',0,-1])
}

// Root pressure has lifted fragments of the original pavement. Keep the
// thinner branches of the cracks flush with the road, between the roots.
function brokenPaving(k){
 const {sin,cos,PI}=Math
 let seed=932
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const at=(a,r,w=0,y=.009)=>[-48.48+cos(a)*r-sin(a)*w,4+y,-227.25+sin(a)*r+cos(a)*w]
 const top=(pts,c,m='wall')=>k.face(pts,c,m,[[0,1,2],[0,2,3],[2,1,0],[3,2,0]])
 for(let i=0;i<11;i++){
   const a=i*2*PI/11+.18
   const crack=(r,w,length,n,drift)=>{
     let side=0,prev
     for(let j=0;j<=n;j++){
       const t=j/n,half=w*(1-t)**1.8+.005
       const dist=r+t*length
       const next=[at(a,dist,side-half),at(a,dist,side+half)]
       if(prev)top([prev[0],prev[1],next[1],next[0]],0x342c2b,'iron')
       if(j===4&&n>6){
         const p=at(a,dist,side+.05)
         spall(k,p[0],4,p[2],.35,.26,7,.16)
       }
       prev=next
       side+=(rnd()-.49)*.33+drift
     }
   }
   crack(.56,.17+rnd()*.14,2.02+1.22*rnd(),10,.012)
   if(i%2===0)crack(1.69,.062,1.28,5,-.18)
   const r=1.12+rnd()*.58
   const p=at(a,r,.12,.067+rnd()*.087),q=at(a,r+.32,.48,.058)
   const b=at(a,r+.69,.17,-.01),d=at(a,r+.63,.38,-.01)
   top([p,q,d,b],i%3?0xbeb29d:0xa0907c,'floor')
   top([p,q,at(a,r+.32,.48,0),at(a,r,.12,0)],0x605344)
   k.face([p,b,at(a,r,.12,0)],0x6c5946,'wall',[[0,1,2],[2,1,0]])
   for(let j=0;j<6;j++){
     const t=a+rnd()*.57,R=1.16+rnd()**1.5*2.47,d=.025+rnd()*.051
     top([at(t,R,-d,.012),at(t,R-.094,0,.045),at(t,R,d,.011),at(t,R+.123,.025,.018)],j%3?0x9e402c:0xd75b26,'iron')
   }
 }
}

export function cornerShop(solid,k,ivy,deck,rail,volume){
 sideWalk(solid,k,ivy,deck,rail)
 volume(-44,-31,4,16,-239.6,-224,stone,'wall')
 deck(-44,-31,8,-245.6,-239.6,4)
 volume(-44,-31,12,16,-245.6,-239.6,stone,'wall')
 for(const x of [-44,-31.58])volume(x,x+.58,8,12,-245.6,-239.6,stone,'wall')
 for(const x of [-43.83,-31.33])volume(x-.15,x+.15,8,16.21,-245.93,-245.59,rust,'iron')
 volume(-43.49,-31.51,11.39,12.04,-245.84,-245.28,ink,'iron')
 cellWorks(solid,k)
}
