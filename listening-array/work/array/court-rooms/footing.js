import {ShapeUtils,Vector2} from 'three'
import {random} from '../highland-stone.js'
import {spall} from '../spall.js'
import {cream as bone} from './structure.js'

// The exposed wall continues the stairwell down to the court. Cut the
// missing concrete out of the outer face before making the broken edges.
export function stairFooting(solid,k){
 const x=31.6,z=-214.65,base=4,top=13.51,width=6.1
 solid?.(x,35,base,top,z,z+width)
 if(!k)return
 const {face,mul}=k,rnd=random(291)
 const pt=(u,v,d=0)=>[x+d,base+v,z+u]
 const frame=[[0,0],[width,0],[width,top-base],[0,top-base]]
 const cuts=[[1.57,5.74,.69,1.17,.36],[2.43,4.54,.19,.26,.12],[4.72,2.11,.94,.51,.29]]
 const rims=cuts.map(([u,v,w,h])=>Array.from({length:17},(_,i)=>{
   const a=i*2*Math.PI/17,r=rnd(.65,1.16)
   return [u+w*r*Math.cos(a)-.29*h*r*Math.sin(a),v+h*r*Math.sin(a)]
 }))
 const poly=p=>p.map(([u,v])=>new Vector2(u,v))
 const idx=ShapeUtils.triangulateShape(poly(frame),rims.map(poly))
 face([...frame,...rims.flat()].map(([u,v])=>pt(u,v)),bone,'shell',idx)
 for(const u of [0,width]){
   const side=[[x,base,z+u],[x,top,z+u],[35,top,z+u],[35,base,z+u]]
   face(u?side.reverse():side,bone)
 }
 for(const [i,rim] of rims.entries()){
   const [u,v,,,depth]=cuts[i]
   const edge=rim.map(([a,b])=>pt(a,b))
   const inner=rim.map(([a,b])=>pt(u+(a-u)*.69,v+(b-v)*.69,depth*rnd(.72,1)))
   for(const tri of ShapeUtils.triangulateShape(poly(rim),[])){
     face(tri.map(j=>inner[j]),mul(0x958b7c,rnd(.57,.82)))
   }
   for(let j=0;j<rim.length;j++){
     const n=(j+1)%rim.length
     face([edge[j],edge[n],inner[j]],mul(bone,rnd(.5,.97)))
     face([inner[j],edge[n],inner[n]],mul(bone,rnd(.31,.69)))
   }
 }
 // Taper each fracture away from a torn edge.
 function crack(i,j,...path){
   let [a,b]=rims[i][j],r=.014
   for(const [u,v] of path){
     const w=r*.79,scale=1/Math.hypot(u-a,v-b)
     const du=(v-b)*scale,dv=(a-u)*scale
     face([pt(a+du*r,b+dv*r,-.006),pt(u+du*w,v+dv*w,-.006),
       pt(u-du*w,v-dv*w,-.006),pt(a-du*r,b-dv*r,-.006)],0x54493e)
     a=u;b=v;r=w
   }
 }
 crack(0,4,[1.38,7.03],[1.05,7.41],[1.12,7.55],[.86,7.72],[.74,8.18],[.46,8.39],[.4,8.75])
 crack(0,1,[2.66,6.08],[2.89,5.97],[3.21,6.19],[3.41,6.15],[3.79,6.61])
 crack(0,10,[.81,4.78],[.47,4.66],[.46,4.41],[.04,4.18])
 crack(0,14,[2.11,4.71],rims[1][8])
 crack(1,13,[2.43,4.11],[2.67,3.75],[2.6,3.59],[2.99,3.52],[3.09,3.32])
 crack(2,6,[3.83,2.98],[3.89,3.25],[3.59,3.71],[3.68,3.96],[3.47,4.1])
 crack(2,15,[5.55,1.33],[5.83,1.18],[5.81,.93],[6.09,.79])
 crack(2,11,[4.26,1.21],[3.98,1.13],[3.84,.72],[3.92,.55],[3.62,.05])
 for(const [u,r] of [[cuts[0][0],.54],[cuts[2][0],.39]]){
   spall(k,x-.85,base,z+u,.78,1.05,29,r*.58)
   // A larger slab and a split-off piece lie flat in each debris field.
   for(const s of [-1,1]){
     const X=x-(s<0?.5:1.1),Z=z+u+s*.26,w=s<0?r:r*.64
     const lip=[[-1,.1],[-.63,-.82],[.72,-.41],[.91,.44],[-.23,.63]]
     const hi=lip.map(([a,b])=>[X+w*a,base+w*(.4+.14*a-.12*b),Z+w*b])
     face(hi.slice().reverse(),bone)
     for(let j=0;j<hi.length;j++){
       const a=hi[j],b=hi[(j+1)%hi.length]
       face([[a[0],base,a[2]],a,b,[b[0],base,b[2]]],mul(bone,rnd(.43,.74)))
     }
   }
 }
}
