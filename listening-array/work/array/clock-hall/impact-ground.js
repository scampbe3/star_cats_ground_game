import {ShapeUtils,Vector2} from 'three'
import {inclineRange} from '../incline.js'
import {clockEndZ,hallY,pierX,shaftEnd as Z} from './levels.js'

const X=pierX[1],paving=0xe2d6c4
const {cos,sin,atan2,PI}=Math
const radii=[2.2,2.23,1.94,2.06,2.01,2.27,2.12,2.18,1.91,2.04,1.96,2.22,2.29,2.07,
 2.14,1.93,2.07,2.23,2.03,2.09,1.96,2.27,2.15,2.21,1.94,2.13,2.02,1.97]
const count=radii.length,arc=2*PI/count
const point=(a,r,y,t=0)=>[X+r*cos(a)-t*sin(a),y,Z+r*sin(a)+t*cos(a)]
export const impactRim=radii.map((r,i)=>point(arc*i,r,hallY))

// From the sheared paving through the broken foundation to vitrified fill.
// Store triangles by sector so movement and sight lines sample the same cut.
const core=[X,-.39,Z]
const layers=impactRim.map((p,i)=>[p,
 point(arc*i,radii[i]-.21+.07*cos(i*7),1.14+.06*sin(i*4)),
 point(arc*i,1.33+.14*sin(i*2),.53+.14*cos(i*3.7)),
 point(arc*i,.62+.11*cos(i*4),-.24+.09*sin(i*1.8))])
const sectors=layers.map((a,i)=>{
 const b=layers[(i+1)%count],tris=[]
 for(let j=0;j<a.length-1;j++){
   tris.push([a[j],a[j+1],b[j+1]],[a[j],b[j+1],b[j]])
 }
 tris.push([a.at(-1),core,b.at(-1)])
 return tris
})

function surface(x,z){
 const dx=x-X,dz=z-Z
 if(dx*dx+dz*dz>2.3**2)return hallY
 const i=(Math.floor(atan2(dz,dx)/arc)+count)%count
 for(const [a,b,c] of sectors[i]){
   const u=b[0]-a[0],v=b[2]-a[2],s=c[0]-a[0],t=c[2]-a[2],d=u*t-v*s
   const h=((x-a[0])*t-(z-a[2])*s)/d,k=((z-a[2])*u-(x-a[0])*v)/d
   if(h>=-1e-7&&k>=-1e-7&&h+k<=1.0000001)return a[1]+h*(b[1]-a[1])+k*(c[1]-a[1])
 }
 return hallY
}

export function impactGround(solid,k){
 if(solid){
   // Keep the incline local to the blast. Leave room all round for the
   // player's capsule to get back onto level paving before the joins.
   const l=X-3,r=X+3,n=Z-3,s=Z+3
   for(const [x,u,z,v] of [[-16,l,clockEndZ,-42],[r,11,clockEndZ,-42], [l,r,clockEndZ,n],[l,r,s,-42]]){
     solid(x,u,-4,hallY,z,v,{step:true})
   }
   const box={min:{x:l,y:-4,z:n},max:{x:r,y:hallY,z:s}}
   solid(l,r,-4,hallY,n,s,{step:true,continuousTop:true,incline:surface,
     rayRange(p,d,len,pad){return pad?null:inclineRange(this,box,p,d,len)}
   })
   return
 }
 const {face,line,mul}=k
 const corners=[[-16,hallY,clockEndZ],[11,hallY,clockEndZ],[11,hallY,-42],[-16,hallY,-42]]
 const base=corners.map(([x,,z])=>[x,-4,z])
 const flat=([x,,z])=>new Vector2(x,z)
 const index=ShapeUtils.triangulateShape(corners.map(flat),[impactRim.map(flat)])
 face([...corners,...impactRim],paving,'floor',index.map(([a,b,c])=>[a,c,b]))
 face(base,paving,'floor')
 for(let i=0;i<4;i++){
   const j=(i+1)%4
   face([corners[i],corners[j],base[j],base[i]],paving,'floor')
 }

 const palette=[0xc0ad92,0x978975,0x77614e,0x695445,0x4c413a,0x605349,0x3e3531]
 for(const [i,tris] of sectors.entries()){
   for(const [j,tri] of tris.entries())face(tri,mul(palette[j],.93+.19*cos(i*3+j)),'wall')
 }
 // Short bundles of buckled steel pulled out of the lip.
 for(const i of [1,2,6,10,11,15,16,17,22,23,26]){
   const p=(r,y,t)=>point(i*arc,r,y,t)
   const r=radii[i],w=sin(i*3.7),h=1.23+.18*w
   line([p(r+.03,1.22,0),p(r-.39,1.27,.03),p(r-.63,h,.07*w),p(r-.79,h-.25,.25*w)],.031,0x814329,'iron',5)
 }
 // Splintered slabs and smaller chips lodge at different angles in the fill.
 for(let i=0;i<62;i++){
   const a=i*2.4,r=.17+1.32*(i*47%61)/61
   const [x,,z]=point(a,r,0),y=surface(x,z)
   const size=i%7?.06+.04*cos(i*7):.23+.065*sin(i)
   const chip=[[1,.42],[.58,-.65],[-.57,-.58],[-1,.34],[.23,.71]].map(([u,v])=>{
     const d=u*size,w=v*size
     return [x+d*cos(a)-w*sin(a),y+size*.42+d*(r>.5?.91:.28)+.23*w,z+d*sin(a)+w*cos(a)]
   })
   const c=[0xae9e86,0x716557,0x54493c,0xc3b397,0x846f5e][i%5]
   face(chip,c,'wall')
   const toe=chip.map(([u,h,v])=>[u,h-size*1.6,v])
   for(let j=0;j<chip.length;j++){
     const m=(j+1)%chip.length
     face([chip[j],toe[j],toe[m],chip[m]],mul(c,.61),'wall')
   }
 }
}
