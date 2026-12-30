import {pits,roofHeight,pitDepth} from './plan.js'

// The shell is drawn from below. Its two in-plane axes are dock X and Z.
// Keep the well outlines identical to the floor, including the short lamp bays.
export function overheadWells(k,cap){
 const {T,add,box,cyl,armor:m,matte}=k
 const black=new T.MeshBasicMaterial({color:0x020207,side:T.DoubleSide,fog:false})
 const sections=new Map()
 // Offset out of the opening, height above the ceiling, finish of next surface.
 const edge=[
   [1.02,.04,matte.joint],[1.02,-.12,m.iron],[.89,-.24,m.plate],
   [.57,-.24,m.joint],[.51,-.29,m.trim],[.42,-.29,m.joint],
   [.32,-.24,m.mantle],[.08,-.24,m.iron],[0,-.11,m.plate],
   [0,.48,m.joint],[.06,.55,m.hull],[.06,2.71,m.joint],
   [0,2.81,m.iron],[0,2.99,m.dark],[.1,3.08,m.dark],[.1,pitDepth]
 ]
 for(const pit of pits){
   const hole=new T.Path(pit.map(([x,z])=>new T.Vector2(x,z)))
   cap.holes.push(hole)
   const back=new T.Shape(hole.getPoints())
   add(new T.ShapeGeometry(back).rotateX(Math.PI/2),black,0,roofHeight+pitDepth,0)
   // The mirrored wells wind oppositely. Miter the stepped bronze lip at
   // each corner so its slope is continuous around the octagonal opening.
   const dir=Math.sign(pit[0][0]*pit[0][1])
   const edges=pit.map(([x,z],i)=>{
     const [a,b]=pit[(i+1)%pit.length]
     const length=Math.hypot(a-x,b-z),u=(a-x)/length,v=(b-z)/length
     return {x,z,u,v,length,nx:-dir*v,nz:dir*u}
   })
   const rim=edges.map(({x,z,nx,nz},i)=>{
     const prev=edges[(i+edges.length-1)%edges.length]
     const scale=1/(1+nx*prev.nx+nz*prev.nz)
     return edge.map(([r,y])=>[x-r*(nx+prev.nx)*scale,roofHeight+y,z-r*(nz+prev.nz)*scale])
   })
   for(const [i,{x,z,u,v,length,nx,nz}] of edges.entries()){
     const a=rim[i],b=rim[(i+1)%rim.length]
     for(let j=0;j<edge.length-1;j++){
       const material=edge[j][2]
       if(!sections.has(material))sections.set(material,[])
       sections.get(material).push(...a[j],...b[j],...b[j+1],...b[j+1],...a[j+1],...a[j])
     }
     const pos=(t,h,d)=>[x+t*u+d*nx,roofHeight+h,z+t*v+d*nz]
     const bar=(t,h,d,w,height,depth,metal)=>{
       const part=box(...pos(t,h,d),w,height,depth,metal)
       part.rotation.y=-Math.atan2(v,u)
     }
     const mid=length*.5
     for(const h of [5.25,9.65,14.05])bar(mid,h,0,length+.02,.28,.38,m.mantle)
     const n=Math.max(1,Math.round(length/2.05))
     for(let j=0;j<n;j++){
       const t=length*(j+.5)/n
       bar(t,9.65,.014,.32,13.26,.29,m.pipe)
       bar(t,9.65,.18,.116,13.26,.068,m.iron)
     }
     // Amber approach lamps sit in the bevel, facing down. A separate
     // line of light higher in the shaft makes its depth readable.
     if(length>2.8){
       const width=Math.min(2.18,.69*length)
       bar(mid,-.254,-.75,width,.19,.54,m.seal)
       bar(mid,-.353,-.75,width-.16,.065,.38,m.iron)
       bar(mid,-.391,-.75,width-.22,.033,.33,m.joint)
       for(const d of [-1,0,1])bar(mid+d*width*.278,-.422,-.75,width*.222,.036,.18,m.light)
       bar(mid,1.36,.11,width*.8,.42,.36,m.joint)
       bar(mid,1.37,.30,width*.58,.115,.055,m.light)
     }
     if(length>4){
       const inset=.64
       cyl(pos(inset,2,.02),pos(length-inset,2,.02),.24,m.bronze,10)
       for(const t of [inset,length-inset]){
         bar(t,1.61,.18,.43,2.12,.55,m.mantle)
         bar(t,1.81,.48,.24,1.52,.093,m.gateWine)
         bar(t,1.24,.53,.22,.088,.045,m.trim)
       }
     }
   }
 }
 // Bake the continuous stepped rims into a few strips, without end caps
 // at every lamp or join along the straight runs.
 for(const [material,vertices] of sections){
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   geometry.setAttribute('uv',new T.BufferAttribute(new Float32Array(vertices.length/3*2),2))
   geometry.computeVertexNormals()
   add(geometry,material)
 }
 add(new T.ShapeGeometry(cap).rotateX(Math.PI/2),ceilingPanels(matte.hull),0,roofHeight,0)
}

function ceilingPanels(base){
 const metal=base.clone()
 metal.customProgramCacheKey=()=>'dry-dock-ceiling'
 metal.onBeforeCompile=s=>{
   base.onBeforeCompile(s)
   s.fragmentShader=s.fragmentShader.replace('#include <alphamap_fragment>',`
     #include <alphamap_fragment>
     vec2 size=vec2(4.7,5.5);
     vec2 seam=mod(p.xz,size);
     vec2 gap=min(seam,size-seam);
     vec2 pixel=max(fwidth(p.xz),vec2(.001));
     vec2 joint=clamp((.033-gap)/pixel+.5,0.,1.);
     vec2 lip=clamp((.077-gap)/pixel+.5,0.,1.);
     diffuseColor.rgb*=.95+.05*mod(dot(floor(p.xz/size),vec2(1.)),2.);
     diffuseColor.rgb*=1.-.78*max(joint.x,joint.y);
     diffuseColor.rgb+=vec3(.037,.022,.014)*max(lip.x-joint.x,lip.y-joint.y);
   `)
 }
 return metal
}
