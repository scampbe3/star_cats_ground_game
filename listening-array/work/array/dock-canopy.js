import {foreground} from './foreground.js'
import {incline} from './incline.js'

const iron=0x4c4d55,coal=0x292930,rust=0x703626,skin=0x88776d,edge=0xc99162
const x0=-213.34,x1=-199.63,rear=-309.2,lip=-299.8,hinge=-304.93
// The sheet has folded in along a diagonal tear. Each station gives the
// distance across the roof, depth of the missing sheet, and drop at its lip.
const tear=[
 [0,3.92,.49],[.25,3.76,.74],[.59,4.07,.38],[.9,3.5,.88],
 [1.26,3.71,.44],[1.54,3.23,.64],[1.82,3.05,1.09],[2.12,3.16,.74],
 [2.43,2.3,.56],[2.7,2.54,.34],[2.98,1.42,1.65],[3.35,1.87,.83],
 [3.57,1.61,.62],[3.83,.77,1.25],[4.22,.93,.54],[4.54,.29,.51],
 [4.87,.4,.23],[5.14,0,0]
]
export function canopy(solid,k,y){
 const {beam,line,slab,face}=k||{}
 const roof=y+5.63
 for(const x of [-212.48,-200.52])for(const z of [-308.54,-300.46]){
   // The piling still holds the deck below the failed upright.
   beam?.([x,-15.5,z],[x,y-.4,z],.33,coal,'iron',8)
   const h=x< -210&&z> -301?.49:5.6
   foreground(()=>{
     solid?.(x-.111,x+.111,y,y+h,z-.111,z+.111)
     slab?.(x-.111,x+.111,y,y+h,z-.111,z+.111,iron,'iron')
   })
 }
 const intact=x0+tear[tear.length-1][0]
 function flat(l,r,n,s){
   solid?.(l,r,roof-.16,roof,n,s)
   slab?.(l,r,roof-.16,roof,n,s,skin,'iron')
 }
 flat(x0,x1,rear,hinge)
 flat(intact,x1,hinge,lip)
 // The last metre of each rib follows the bent metal, then ends in air.
 function section([dx,depth,drop]){
   const x=x0+dx,z=lip-depth
   return [[x,roof,hinge],[x,roof,z-Math.min(.88,(z-hinge)*.65)],[x,roof-drop,z]]
 }
 const down=([x,h,z])=>[x,h-.16,z]
 for(let i=1;i<tear.length;i++){
   const a=section(tear[i-1]),b=section(tear[i])
   const l=a[0][0],r=b[0][0]
   for(let j=0;j<2;j++){
     const u=a[j],v=b[j],p=a[j+1],q=b[j+1]
     const z=(u[2]+v[2])/2,Z=(p[2]+q[2])/2,h=(p[1]+q[1])/2
     solid?.(l,r,Math.min(p[1],q[1])-.16,roof,z,Z,j?incline('z',z,Z,roof,h):undefined)
     if(!k)continue
     // Split the twisted facets so each part catches light independently.
     for(const tri of [[p,q,v],[v,u,p]]){
       face(tri,j?0x71605a:skin,'iron')
       face(tri.map(down).reverse(),j?0x554849:skin,'iron')
     }
     if(i===1)face([down(u),down(p),p,u],iron,'iron')
     if(j)face([down(p),down(q),q,p],i%3?0x382a29:rust,'iron')
   }
 }
 if(!k)return
 for(let i=0;i<25;i++){
   const u=-213.16+i*.55,x=u+.0525
   const tint=i%7?0x817c7b:rust
   slab(u,u+.105,roof-.01,roof+.09,rear+.02,x<intact?hinge:lip+.03,tint,'iron')
   if(x>=intact)continue
   const j=tear.findIndex(t=>t[0]>=x-x0),a=tear[j-1],b=tear[j]
   const t=(x-x0-a[0])/(b[0]-a[0]),far=section(b)
   const path=section(a).map((pt,n)=>pt.map((u,d)=>u+t*(far[n][d]-u)+(d===1?.04:0)))
   if(i===1||i===5){
     const [u,h,z]=path[2]
     path.push([u-.12,h-.51,z+.22],[u-.36,h-.86,z+.19])
   }
   line(path,.073,tint)
 }
 slab(x1-.13,x1-.01,roof-.29,roof-.07,rear-.02,lip+.02,iron,'iron')
 const [a,b,c]=section(tear[0]).map(down)
 line([[x0,roof-.16,rear],a,b,c,[x0+.16,roof-1.29,-303.09],[x0+.73,roof-1.63,-302.92]],.113,iron)
 // Flayed sheet lips and twisted scraps of the two detached ribs.
 for(const i of [2,6,10,13,15]){
   const p=section(tear[i])[2],q=section(tear[i+1])[2]
   const tip=[q[0]-.16,p[1]-.28-.11*(i%4),p[2]+.18]
   face([p,q,tip],i%2?rust:iron,'iron',[[0,1,2],[2,1,0]])
   beam(p,tip,.022,edge)
 }
 wreckage(k,y)
}

function wreckage({beam,line,face,mul},y){
 const pos=(x,h,z)=>[x,y+h,z]
 // Buckled support and a length of the header on the seaward side of
 // the opening. Leave the approach to the transformer aisle unobstructed.
 line([pos(-212.48,.41,-300.46),pos(-212.19,.72,-300.76),pos(-212.01,.91,-301.35)],.15,iron)
 line([pos(-212.95,.015,-300.05),pos(-212.88,.6,-299.97),pos(-213.24,.36,-299.64),
   pos(-214.57,.1,-299.05),pos(-215.24,.1,-299.36)],.107,rust)
 const rim=[pos(-213.36,.08,-299.62),pos(-214.35,.39,-298.96),pos(-215.46,.17,-298.58),pos(-215.91,.08,-297.99)]
 line(rim,.098,0xb86f35)
 // A collapsed piece of the canopy, with matching seams and a crease.
 const rows=[
   [[-215.6,.05,-298.61],[-215.42,.09,-298.03],[-215.14,.045,-297.54]],
   [[-215.04,.18,-298.81],[-214.68,.46,-297.94],[-214.52,.07,-297.43]],
   [[-214.21,.16,-299.07],[-214.05,.37,-298.25],[-213.75,.06,-297.71]],
   [[-213.72,.06,-298.81],[-213.6,.19,-298.44],[-213.05,.04,-297.35]]
 ].map(row=>row.map(p=>pos(...p)))
 for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i]
   for(let j=0;j<2;j++){
     const panel=[a[j+1],b[j+1],b[j],a[j]]
     face(panel,j?0x938076:skin,'iron',[[0,1,2],[0,2,3],[2,1,0],[3,2,0]])
   }
   line(b,.057,i===3?rust:iron)
 }
 // A piece of the fence folded over the post. Keep the same diamond
 // pitch as the upright wire but curl its free edge against the paving.
 const buckle=(u,v)=>pos(-213.03-u+.21*v,.056+(.49-.12*u)*Math.sin(2.83*v)+.074*Math.sin(5*u)*v,
                         -299.89+.42*u+1.05*v)
 for(let i=-3;i<8;i++){
   for(const d of [-1,1]){
     const wire=[]
     for(let j=0;j<=6;j++){
       const v=j/6,u=i*.53+v*d/1.2
       if(u>=0&&u<=2.12-.48*v)wire.push(buckle(u,v))
     }
     if(wire.length>1)line(wire,.028,i%3?iron:rust)
   }
 }
 // The impact chipped the finish off the last piece of yellow header.
 for(let i=0;i<3;i++){
   const p=rim[i],q=rim[i+1]
   const chip=t=>p.map((a,j)=>a+t*(q[j]-a)+(j===1?.064:0))
   beam(chip(.32),chip(.45+i*.08),.03,iron)
 }
 // Split cables and loose strips follow the direction of the fallen post.
 line([pos(-212.92,.53,-300.01),pos(-213.44,.15,-299.62),pos(-214.41,.046,-299.46),
   pos(-214.68,.05,-299.68),pos(-215.63,.04,-299.43)],.038,coal,'iron',5)
 line([pos(-212.84,.04,-297.48),pos(-212.47,.11,-298.09),pos(-212.16,.06,-298.22),
   pos(-211.53,.05,-298.26)],.054,iron)
 let seed=28631
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(const [x,z,size,count] of [[-213.06,-299.26,1.8,26],[-210.31,-299.76,1.26,16],
      [-214.93,-297.72,1.53,16],[-205.3,-298.83,.76,6]]){
   for(let i=0;i<count;i++){
     const u=x+(rnd()-.5)*2*size,v=z+(rnd()-.25)*size,r=(.047+.19*rnd())*size*.7
     const h=.025+r*rnd()*.65,c=[0x534644,rust,0x867979,coal,0xaa9580][i%5]
     const tip=pos(u,h,v),a=rnd()*6.28
     const pt=t=>pos(u+Math.cos(t)*r,.004,v+Math.sin(t)*r*.69)
     for(let j=0;j<4;j++)face([tip,pt(a+(j+1)*Math.PI/2),pt(a+j*Math.PI/2)],mul(c,.58+.43*rnd()),'iron')
   }
 }
}
