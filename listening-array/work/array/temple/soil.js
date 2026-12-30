import * as T from 'three'
import {chalkSample,highlandField,random} from '../highland-stone.js'

// The scoured ground at the outer threshold, without the trail's green
// verge or path. Use the same grain in metres under the chamber lights.
export function dryBed(kit,radius,y,steps){
 const mat=new T.MeshLambertMaterial({color:0x494644,map:highlandField()})
 mat.customProgramCacheKey=()=>'crosscut-earth'
 mat.onBeforeCompile=o=>{
   o.uniforms.rim={value:radius}
   o.vertexShader='varying vec2 bed;\n'+o.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     bed=(modelMatrix*vec4(position,1.)).xz;
   `)
   o.fragmentShader='varying vec2 bed; uniform float rim;\n'+o.fragmentShader.replace('#include <map_fragment>',`
     vec2 uv=bed*.132;
     ${chalkSample}
     float r=length(bed);
     float edge=smoothstep(rim-.58,rim,r+.19*(sand.r-.5));
     float drift=texture2D(map,bed*.057+soil.rg*.07).g;
     diffuseColor.rgb*=grain*(.73+.54*drift)*(1.-.42*edge);
   `)
 }
 const floor=kit.mesh(new T.CircleGeometry(radius,steps),mat)
 floor.name='Crosscut · dry earth'
 floor.rotation.x=-Math.PI/2;floor.position.y=y
 scatter(kit,y)
}

// Small, static details share one mesh and leave the walk surface level.
function scatter(kit,y){
 const r=random(6719),pos=[],col=[],ix=[],shade=[],shadeCol=[]
 const {cos,sin,PI}=Math
 function vertex(x,h,z,c,s){
   pos.push(x,h,z);col.push(c.r*s,c.g*s,c.b*s)
 }
 function contact(x,z,w,d){
   for(let j=0;j<10;j++){
     shade.push(x,.002,z)
     shadeCol.push(.012,.007,.005,.85)
     for(const t of [j+1,j]){
       const a=t*PI/5
       shade.push(x+w*cos(a),.002,z+d*sin(a))
       shadeCol.push(.012,.007,.005,0)
     }
   }
 }
 const chip=new T.DodecahedronGeometry(1,0),p=chip.attributes.position
 const stone=new T.Color(0xa18a72),pt=new T.Vector3(),rot=new T.Euler()
 for(const [cx,cz,count,spread] of [
   [-3.3,2.4,6,.95],[2.4,1.7,4,.64],[6.9,3.8,5,1.2],[-4.4,8.2,4,.85],
   [-7.1,-5.6,6,1.32],[3.1,-7.4,3,.8],[1.9,10.3,3,.47]
 ]){
   for(let i=0;i<count;i++){
     const a=r(0,2*PI),d=spread*r(.16,1),x=cx+d*cos(a),z=cz+d*sin(a)
     const s=r(.027,.052)+.068*r()**4,light=r(.44,1.12)
     rot.set(r(-.12,.12),a,r(-.31,.31),'YXZ')
     for(let j=0;j<p.count;j++){
       pt.fromBufferAttribute(p,j)
       pt.set(pt.x*1.22,pt.y*.79,pt.z*1.65).applyEuler(rot)
       ix.push(pos.length/3)
       vertex(x+s*pt.x,s*(pt.y-.08),z+s*pt.z,stone,light)
     }
     contact(x,z,s*2.1,s*2.1)
   }
 }
 chip.dispose()
 // Brittle folded leaves with dark bases, bleached tips and broken bends.
 const straw=new T.Color(),ash=new T.Color(0xd7bd90)
 for(const [x,z,scale,yaw] of [[-3.1,2.55,1,-.9],[7.42,3.62,.72,.84],[-6.76,-5.32,.88,2.3]]){
   contact(x,z,.29*scale,.24*scale)
   for(let j=0;j<16;j++){
     const a=yaw+r(-2.6,2.6),u=cos(a),v=sin(a),b=pos.length/3
     const l=scale*r(.16,.43),w=scale*r(.009,.022),h=l*r(.4,1)
     const X=x+scale*r(-.11,.11),Z=z+scale*r(-.08,.08)
     straw.setHex(0x886342).lerp(ash,r(.24,1))
     for(const s of [-1,1])vertex(X+s*v*w,-.016,Z-s*u*w,straw,.28)
     for(const s of [-1,1])vertex(X+l*u*.31+s*v*w*.63,h,Z+l*v*.31-s*u*w*.63,straw,.84)
     vertex(X+l*u*.92,h*r(.19,1.28),Z+l*v*.92,straw,1.22)
     ix.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(ix);g.computeVertexNormals()
 const detail=kit.mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 detail.name='Crosscut · chips and dry grass';detail.position.y=y
 const shadows=new T.BufferGeometry()
 shadows.setAttribute('position',new T.Float32BufferAttribute(shade,3))
 shadows.setAttribute('color',new T.Float32BufferAttribute(shadeCol,4))
 kit.mesh(shadows,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})).position.y=y
}
