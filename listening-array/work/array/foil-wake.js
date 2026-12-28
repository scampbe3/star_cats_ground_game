import * as T from 'three'

const {cos,sin,min,hypot}=Math
const {lerp,smoothstep}=T.MathUtils

// Four metres of broken crest. Keep the fine spray mipmapped so it
// disappears smoothly when the camera looks back along a long turn.
function foam(){
 const w=64,h=256,data=new Uint8Array(w*h*4)
 for(let j=0;j<h;j++){
   const a=j*Math.PI*2/h
   for(let i=0;i<w;i++){
     const x=(i+.5)*2/w-1
     const r=Math.abs(x+.076*sin(7*a)+.06*sin(19*a+x*4)+.038*sin(33*a))
     const cuts=.17*sin(x*23+4*a)+.13*cos(12*a-x*39)+.11*sin(29*a+x*17)+.08*sin(44*a+x*25)
     const pulse=.095*sin(5*a)+.14*cos(9*a)+.074*cos(17*a)
     const white=smoothstep(.21-r+cuts+pulse,-.06,.06)
     const k=(j*w+i)*4
     data[k]=112+143*white
     data[k+1]=226+29*white
     data[k+2]=239
     data[k+3]=(39+216*white)*(1-smoothstep(r,.54,1))
   }
 }
 const texture=new T.DataTexture(data,w,h)
 texture.wrapT=T.RepeatWrapping
 texture.generateMipmaps=true
 texture.minFilter=T.LinearMipmapLinearFilter
 texture.magFilter=T.LinearFilter
 texture.needsUpdate=true
 return texture
}

// World-space history belongs alongside the hull, never under its pivot.
// Capture the course at 40 Hz, with a live first point at each chine.
export function makeFoilWake(){
 const root=new T.Group(),geometry=new T.BufferGeometry()
 const material=new T.MeshBasicMaterial({map:foam(),transparent:true,depthWrite:false,
   vertexColors:true,side:T.DoubleSide,forceSinglePass:true})
 const mesh=new T.Mesh(geometry,material)
 mesh.frustumCulled=false
 root.name='Kestrel · hull wash'
 root.add(mesh)
 const step=.025,rows=Array.from({length:82},()=>({}))
 // One quad of foam and up to four airborne splinters per sample per track.
 const capacity=3*(rows.length*6+Math.ceil(.32/step)*12+8*3)
 function buffer(name,size){
   const attr=new T.BufferAttribute(new Float32Array(capacity*size),size)
   geometry.setAttribute(name,attr.setUsage(T.DynamicDrawUsage))
   return attr
 }
 const position=buffer('position',3),color=buffer('color',4),uv=buffer('uv',2)
 let count,now,vertices
 function reset(){
   count=now=0
   mesh.visible=false
   geometry.setDrawRange(0,0)
 }
 function vertex(x,y,z,u,v,alpha){
   position.setXYZ(vertices,x,y,z)
   color.setXYZW(vertices,1,1,1,alpha)
   uv.setXY(vertices++,u,v)
 }
 function track(side){
   let lx,lz,rx,rz,y,v,alpha
   for(let i=0;i<count;i++){
     const p=rows[i],t=now-p.t
     const a=p.strength*(1-smoothstep(t,.14,2))
     const arm=side?p.bow:-1.18
     const u=p.distance*.25+side*.32
     const width=p.width*(.5+min(1,t*16)+t*.69)*(side?1:1.5)
     const out=side*(.94+t*p.spread)+p.drift*t
     const x=p.x+p.c*out+p.s*arm,z=p.z-p.s*out+p.c*arm
     const dx=p.c*width,dz=-p.s*width,h=p.y+.014
     // Keep a low lip of spray along each black chine and a larger
     // fan of aerated water at the stern.
     if(!i)for(let n=0;n<8;n++){
       const dir=side||(n%2?1:-1),phase=n*31+side*3+now*24
       const f=n/8,k=p.wash*(side?.63:1.32)
       const run=(.21+.49*f+.12*cos(phase))*k
       const spread=dir*(.116+.07*sin(phase*1.5)+f*.11)*k
       const height=(.088+.073*cos(phase+1.6))*k
       vertex(x+p.s*.046,h,z+p.c*.046,.5,0,a)
       vertex(x-p.s*run+p.c*spread,h+height,z-p.c*run-p.s*spread,.5,0,a*.51)
       vertex(x-p.s*run*.7+p.c*spread*.33,h,z-p.c*run*.7-p.s*spread*.33,.5,0,a*.9)
     }
     if(i){
       vertex(lx,y,lz,0,v,alpha);vertex(rx,y,rz,1,v,alpha);vertex(x-dx,h,z-dz,0,u,a)
       vertex(rx,y,rz,1,v,alpha);vertex(x+dx,h,z+dz,1,u,a);vertex(x-dx,h,z-dz,0,u,a)
     }
     lx=x-dx;lz=z-dz;rx=x+dx;rz=z+dz;y=h;v=u;alpha=a
     // Short ballistic fans, flung outward at the bows and split at the jet.
     if(!i||t>.32)continue
     for(let k=0;k<4;k++){
       const phase=p.t*173+side*9+k*4.13
       const life=.22+.1*sin(phase)
       if(t>life)continue
       const sign=side||(k%2?1:-1)
       const offset=sign*t*(.85+.68*cos(phase*1.73))*p.strength
       const drift=t*(1.3+sin(phase*2.93)*2.1)*p.strength
       const x0=x+p.c*offset+p.s*drift,z0=z-p.s*offset+p.c*drift
       const height=(side?3.4:9)*t*(life-t)*p.strength
       const size=(.028+.016*sin(phase*2.1))*p.strength
       const tail=t/life
       vertex(x0,h+height,z0,.5,0,a)
       vertex(x0+size*(p.s+p.c),h+height-size*1.4,z0+size*(p.c-p.s),.5,0,a)
       vertex(x0-p.s*size*4,h+height+size*4*(.5-tail),z0-p.c*size*4,.5,0,a*.5)
     }
   }
 }
 function update(b,dt=0){
   const speed=hypot(b.speed,b.slip)
   if(speed<.12){reset();return}
   material.opacity=smoothstep(speed,.12,1.8)
   const c=cos(b.yaw),s=sin(b.yaw),prev=rows[0]
   if(count&&(dt>.15||hypot(prev.x-b.x,prev.z-b.z)>dt*24+.15))reset()
   const distance=count?prev.distance+hypot(prev.x-b.x,prev.z-b.z):0
   now+=dt
   if(!count)count=1
   else while(count===1||now-rows[1].t>=step){
     const t=count===1?prev.t:rows[1].t+step
     const f=dt>0?(t-prev.t)/dt:0
     const p=rows[rows.length-1]
     for(let i=rows.length-1;i>1;i--)rows[i]=rows[i-1]
     rows[1]=p
     p.t=t;p.x=lerp(prev.x,b.x,f);p.z=lerp(prev.z,b.z,f);p.y=lerp(prev.y,b.y,f)
     p.c=lerp(prev.c,c,f);p.s=lerp(prev.s,s,f)
     p.distance=lerp(prev.distance,distance,f);p.bow=prev.bow
     p.strength=prev.strength;p.drift=prev.drift;p.width=prev.width;p.spread=prev.spread
     count=min(rows.length,count+1)
   }
   prev.x=b.x;prev.z=b.z;prev.y=b.y;prev.t=now;prev.c=c;prev.s=s;prev.distance=distance
   prev.bow=lerp(.79,2.31-.34*b.lift,smoothstep(b.speed,-2,1))
   prev.wash=smoothstep(speed,1,11)+b.flare*.35
   prev.strength=.52+.46*min(1,speed/13)+.15*b.flare
   prev.width=.32+.06*(1-b.lift)+.08*b.flare
   prev.spread=min(1,speed*.24)*(1.06+.18*(1-b.lift))
   prev.drift=b.slip*.15
   vertices=0
   track(-1);track(1);track(0)
   geometry.setDrawRange(0,vertices)
   mesh.visible=vertices>0
   position.needsUpdate=color.needsUpdate=uv.needsUpdate=true
 }
 function dispose(){
   root.removeFromParent()
   geometry.dispose();material.map.dispose();material.dispose()
 }
 reset()
 return {root,update,reset,dispose}
}
