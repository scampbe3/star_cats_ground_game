// Edge distance in model units. Ignore the interior diagonals of flat panels.
export function edges(T,g){
 const pos=g.attributes.position,dist=new Float32Array(pos.count*3)
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 const records=new Map(),inv=new T.Vector3()
 function id(q){return Math.round(q.x*2500)+','+Math.round(q.y*2500)+','+Math.round(q.z*2500)}
 for(let i=0;i<pos.count;i+=3){
   const v=[a.fromBufferAttribute(pos,i),b.fromBufferAttribute(pos,i+1),c.fromBufferAttribute(pos,i+2)]
   const e=v.map(id),n=new T.Vector3().subVectors(b,a).cross(inv.subVectors(c,a)),area=n.length()
   n.normalize()
   for(let j=0;j<3;j++){
     const k=(j+1)%3,l=(j+2)%3
     const len=v[k].distanceTo(v[l])
     if(len<.0001||area<.0000001)continue
     const d=area/len,key=e[k]<e[l]?e[k]+'|'+e[l]:e[l]+'|'+e[k]
     const old=records.get(key)
     const here={i,j,n,d}
     if(!old)records.set(key,here)
     else if(Math.abs(old.n.dot(n))>.97){
        old.flat=here.flat=true;records.set(key+'#'+i,here)
     }else records.set(key+'#'+i,here)
   }
 }
 for(const {i,j,d,flat} of records.values()){
    if(flat){for(let k=0;k<3;k++)dist[(i+k)*3+j]=1}
    else dist[(i+j)*3+j]=d
 }
 g.setAttribute('edgeSpace',new T.BufferAttribute(dist,3))
}
export function honed(m){
 if(!m.isMeshPhongMaterial)return m
 const o=m.clone()
 o.color=m.color
 o.specular.setHex(0x514740)
 o.shininess=18
 o.onBeforeCompile=(s)=>{
    m.onBeforeCompile(s)
    s.vertexShader='attribute vec3 edgeSpace;varying vec3 de;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n de=edgeSpace;')
    s.fragmentShader='varying vec3 de;\n'+s.fragmentShader.replace('vec3(.041,.021,.009)*salt','vec3(.009,.006,.005)*salt')
      .replace('float tint=.67','float tint=.745')
      .replace('#include <opaque_fragment>',`
       float mm=min(min(de.x,de.y),de.z);
       float fw=clamp(fwidth(mm),.0001,.04);
       float strip=(1.-smoothstep(.001,.004+fw,mm))*(1.-smoothstep(.009,.038,fw));
       float wear=clamp(.22+grain.g*.54+fine.b*.28,0.,1.);
       float lit=clamp(abs(dot(normal,normalize(vec3(-.52,.8,.3)))),.13,1.);
       outgoingLight*=.975+.24*lit;
       outgoingLight+=vec3(.134,.095,.07)*strip*wear*(.28+.85*lit);
       #include <opaque_fragment>
    `)
 }
 o.customProgramCacheKey=()=>'crosscut-brushed'
 return o
}
