import * as T from 'three'
import {bays,floor} from './layout.js'
export function hall(scene,kit,ivy,flowers){
 const {slab,profile,face,line,beam,group,mul}=kit
 const gold=0xfcb954,dark=0x182126,stone=0xfff6dc
 let seed=832
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 group('hall')
 slab(-6.86,-6.79,1.41,7.29,-41.9,-.1,dark,'wall')
 slab(3.80,3.86,1.41,2.30,-40.75,-1.25,0x7b7971,'wall')
 slab(3.80,3.86,4.7,7.34,-40.75,-1.25,0x72746c,'wall')
 slab(3.71,3.78,4.7,4.84,-40.75,-1.25,dark)
 for(const [j,z] of bays.entries()){
   const side=z+.63
   // The feet of the receiver sweep directly into the ceiling fins.
   const arch=[[-6.83,floor],[-5.78,floor],[-3.58,4.74],[-2.48,5.57],[3.91,6.89],[3.91,7.56],[-3.58,7.56],[-4.19,7.13],[-6.83,2.89]]
   profile(arch,z-.63,side,stone)
   profile([[-6.77,3.42],[-6.77,7.35],[-4.19,7.35]],z-.56,z+.56,0x343435,'wall')
   for(const s of [1,-1]){
     const f=z+s*.63
     const stroke=(pts,r,c,offset=.022,m='iron')=>line(pts.map(([x,y])=>[x,y,f+s*offset]),r,c,m)
     for(const d of [-.095,.095]){
       const path=[[-6.19+d,1.46],[-5.33+d,2.94],[-5.31+d,3.48],[-4.06+d,5.49],[-3.13+d,5.86],[-2.51+d,6.62],[-1.36+d,6.82],[-.94+d,7.4]]
       stroke(path,.093,0x503622)
       stroke(path,.047,gold,.067,'lit')
     }
     stroke([[-5.79,1.45],[-3.58,4.74],[-2.48,5.56],[3.88,6.88]],.046,0x514333)
     const stripe=[[.18,6.3],[1.8,6.62],[2.79,7.29],[1.07,7.29]].map(([x,y])=>[x,y,f+s*.012])
     face(s>0?stripe:stripe.reverse(),0xd94b29)
     // A few little radial fractures beside the contacts.
     stroke([[-4.39,4.12],[-4.78,4.17],[-4.85,4.05],[-5.04,4.14],[-5.28,4.02],[-5.7,4.61]],.021,0x574837)
   }
   slab(-6.83,-5.82,1.4,1.58,z-.73,z+.73,0x796452)
   if(j===4)continue
   const start=z-1.0,end=z-8.0
   // One dark recessed receiver. Fine gold wire and terminals share a single
   // unlit batch, without a light or transparent plane per strand.
   slab(-6.78,-6.65,1.46,7.31,end,start,0x2e3230,'wall')
   for(let k=0;k<9;k++){
     const uz=start-.45-k*.766
     slab(-6.69,-6.60,1.7,7.32,uz-.065,uz+.065,0x161c1e)
     slab(-6.63,-6.57,1.71,7.32,uz-.027,uz+.027,0x474038)
   }
   for(const h of [2.22,6.59]){
     slab(-6.69,-6.12,h-.11,h+.11,end,start,0x756048)
     slab(-6.26,-6.08,h-.04,h+.04,end,start,0xc88741)
     slab(-6.18,-6.09,h-.016,h+.016,end,start,gold,'lit')
   }
   for(let k=0;k<=35;k++){
     const t=k/35
     const za=T.MathUtils.lerp(start-.08,end+.08,t),zb=T.MathUtils.lerp(end+.08,start-.08,t)
     const x=-6.5+1.22*t,b=-6.5+1.22*t
     const lo=[x,2.40,za],hi=[b,6.41,zb]
     for(const [pt,h] of [[lo,2.22],[hi,6.59]]){
       beam([-6.19,h,pt[2]],pt,.052,0xba7a3b,'iron',5)
       beam([pt[0]-.085,pt[1],pt[2]],[pt[0]+.075,pt[1],pt[2]],.078,0xfbba59,'iron',6)
       beam([pt[0]+.05,pt[1],pt[2]],[pt[0]+.085,pt[1],pt[2]+.001],.044,0xffd889,'lit')
     }
     if((j===0&&k===7)||j===2&&k===32){
       const coil=[lo,[x+.08,2.02,za+.04],[x+.04,1.64,za],[x+.12,1.44,za-.19]]
       for(let k=0;k<42;k++)coil.push([x+.79+.49*Math.cos(k*.51),1.425+k*.001,za-.58+.43*Math.sin(k*.51)+k*.013])
       line(coil,.024,gold,'lit')
       line([hi,[b,5.75,zb-.15],[b+.16,5.1,zb+.05],[b+.19,4.83,zb-.26]],.017,gold,'lit')
     }else{
       // Fan the depth at the twist so the harp reads from the length of the room.
       beam(lo,hi,.013,k%5?0xf8b14e:0xffde91,'lit')
     }
   }
   // Exposed ceiling rails run beside the skylight slots.
   for(const t of [z-1.53,z-5.26]){
     slab(-4.7,3.81,7.12,7.36,t-.17,t+.17,0x646360,'wall')
     slab(-2.34,3.77,7.06,7.12,t-.07,t+.07,dark,'iron')
   }
   if(j!==2)ivy.push([-5.61,7.39,start-.66,1.64,3.61-j*.48,'z'])
   if(j===0||j===2)ivy.push([-.74,7.35,z+.72,1.79,1.73,'x'])
   ivy.push([3.66,4.53,end+.72,.88,1.35,'z'])
   flowers.push([3.88,2.49,end+1.24,.53],[-5.09,1.414,z-.83,.56])
 }
 // Inlaid cartographic service band visible along the sea slit.
 group('details')
 // The rear jamb has sheared away. Keep the passage to the chamber clear.
 profile([[1.37,1.4],[3.79,1.4],[3.79,5.96],[2.97,5.62],[2.84,4.67],[1.68,4.22],[1.88,3.71],[1.21,3.56]],-40.73,-40.39,0x585956,'wall')
 profile([[.57,1.4],[1.43,1.4],[3,3.17],[2.47,3.55],[2,3.27]],-40.42,-39.19,0xc9bba7)
 profile([[.54,1.4],[2.18,1.4],[1.91,1.96],[1.2,2.2]],-39.22,-38.48,0x8f8b7d)
 for(let i=0;i<32;i++){
    const x=.34+rand()*2.86,z=-40.36+rand()*2.84
    const r=rand()**1.8*.39+.045
    profile([[x-r,1.391],[x+r,1.391],[x+r*.82,1.4+r*.73],[x-r*.23,1.4+r*1.26]],z-r*.76,z+r*.75,[0x94897a,0xffebce,0xc4b893][i%3])
 }
 for(let j=0;j<3;j++){
   line([[2.56+j*.24,6.63,-40.65],[2.53+j*.28,5.33-j*.28,-40.2],[2.44+j*.14,4.35,-39.67],[2.56+j*.16,4-j*.18,-39.5]],.042,0x3e322b)
 }
 ivy.push([2.56,7.3,-40.57,2.18,3.36,'x'])
 // Short fractures run between the most worn joints. Put the dark
 // triangle at floor level so there is no extra decal texture or blending.
 for(const [x,z] of [[-4,-4],[-4,-12],[0,-26],[-2,-34],[0,-38]]){
   let a=x,b=z
   for(let j=0;j<13;j++){
     const nx=a+rand()*.38-.065,nz=b-rand()*.28,thick=.052*(1-j/14)
     face([[a,1.408,b],[a+thick,1.408,b],[nx+thick*.78,1.408,nz],[nx,1.408,nz]],0x594a3c,'iron')
     if(j%3===0)face([[a+.019,1.409,b],[a-.23,1.409,b-.23],[a,1.409,b-.043]],0x403731,'iron')
     a=nx;b=nz
   }
 }
 const strip=(l,r,h,z1,z2,c,m='wall')=>face([[l,h,z2],[r,h,z2],[r,h,z1],[l,h,z1]],c,m)
 strip(1.57,3.86,1.411,-40.72,-1.25,0x49494a)
 for(const x of [1.535,1.625,3.59])strip(x,x+.031,1.423,-40.65,-1.3,0xffc36a)
 for(let j=0;j<6;j++){
   let x=1.93+rand()*.6
   const points=[],d=-2.1-j*6.33
   for(let k=0;k<47;k++){
     x=T.MathUtils.clamp(x+rand()*.34-.145,1.88,3.22)
     const z=d-k*.124
     points.push([x,1.43,z])
     if(k%9===0)strip(x-.039,x+.039,1.438,z-.047,z+.047,0xffc779,'lit')
   }
   for(let n=0;n<3;n++)line(points.map(([x,y,z])=>[x+.094*n,y,z]),.012,0xb78e51,'lit',3)
   for(let i=0;i<21;i++)strip(1.68,1.78,1.423,d-i*.285-.025,d-i*.285+.025,0xf5b04f)
 }
 for(let i=0;i<85;i++){
   const left=i%3!==0
   let z=-1.1-rand()*39
   const x=left?-5.95+rand()*1.12:3.33+rand()*.41
   let w=(.029+rand()**4*.29),h=w*(.51+.62*rand())
   profile([[x-w,1.398],[x+w,1.398],[x+w*.67,1.4+h*.65],[x-w*.44,1.4+h]],z-w*.7,z+w*.7,[0xc6b49e,0x9b907f,0xa79881][i%3])
 }
 // A single layer of warm dust shafts. The ground light is cast through the
 // actual skylights by the cached directional shadow, rather than painted on.
 const vertices=[],colors=[]
 for(let n=0;n<4;n++){
   const z=-6.45-n*9
   for(let i=0;i<15;i++){
     const x=-2.11+i*.4
     const y=7.31
     const t=z+.33*Math.cos(i*3.41)
     const start=[x,y,t],end=[x-1.57,1.41,t-2.67]
     const value=(.35+.58*rand())*(i%4?.66:1)
     // Feather both edges to zero, including when looking across the rays.
     for(const half of [-1,1])for(const [p,w] of [[start,0],[end,0],[start,1],[end,0],[end,1],[start,1]]){
       vertices.push(p[0],p[1],p[2]+w*half*1.16)
       const a=(!w&&p===start)?value:0
       colors.push(a*.038,a*.024,a*.009)
     }
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const rays=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
 rays.material.forceSinglePass=true;rays.name='Clerestory • shafts';scene.add(rays)
 const dots=[]
 for(let j=0;j<232;j++)dots.push(rand()*8-5.17,1.6+rand()*5.51,-6-rand()*30)
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(dots,3)),
    new T.PointsMaterial({size:.032,color:0xffd28d,depthWrite:false,transparent:true,opacity:.58,blending:T.AdditiveBlending}))
 dust.name='Drifting pollen';scene.add(dust)
 return (visible,t)=>{
   rays.visible=dust.visible=visible
   dust.position.set(.16*Math.sin(t*.44),.12*Math.cos(t*.62),.29*Math.cos(t*.39))
 }
}
