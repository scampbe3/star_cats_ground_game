import * as T from 'three'

// Survey only the slice of the coast on the table. Work from world-space
// geometry once, on first entry, independent of the current LOD visibility.
export function surveyRelief(overworld){
 const bounds=new T.Box3(),p=new T.Vector3(),c=Math.cos(.53),s=Math.sin(.53)
 // In 1/64 m units the entire rotated survey fits in signed shorts.
 let coords=new Int16Array(0),out=new Int16Array(9*350000),n=0
 overworld.updateMatrixWorld(true)
 overworld.traverse(m=>{
   if(!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh||!m.material.color||m.material.transparent||m.material.isShaderMaterial)return
   if(m.name==='Storm-flattened grass'||m.name.startsWith('Rolling Plains'))return
   const g=m.geometry,pos=g.attributes.position,idx=g.index?.array
   if(!g.boundingBox)g.computeBoundingBox()
   bounds.copy(g.boundingBox).applyMatrix4(m.matrixWorld)
   if(bounds.min.z>-105||bounds.max.z<-830||bounds.max.x<-340||bounds.min.x>520)return
   const stacks=m.name.endsWith('Sea stacks and promontories'),mountain=m.name.endsWith('mountain strata')
   if(coords.length<pos.count*3)coords=new Int16Array(pos.count*3)
   for(let i=0,j=0;i<pos.count;i++,j+=3){
     p.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld)
     coords[j]=-32768
     if(p.z>-106||p.z<-828||(stacks&&p.z>-423))continue
     const x=p.x-136,z=p.z+429,u=x*c-z*s,v=x*s+z*c
     if(Math.abs(u)>478||Math.abs(v)>323||(u>400&&v<-155))continue
     coords[j]=Math.round(u*64)
     coords[j+1]=Math.round(Math.max(0,p.y+14)*64)
     coords[j+2]=Math.round(v*64)
   }
   // Clip faces at the survey boundary and omit tiny details and the
   // oversized backdrop triangles at the far edge of the mountain.
   const {start,count}=g.drawRange,end=Math.min(idx?idx.length:pos.count,start+count)
   for(let i=start;i+2<end;i+=3){
     const a=(idx?idx[i]:i)*3,b=(idx?idx[i+1]:i+1)*3,d=(idx?idx[i+2]:i+2)*3
     if(coords[a]===-32768||coords[b]===-32768||coords[d]===-32768)continue
     if(!coords[a+1]&&!coords[b+1]&&!coords[d+1])continue
     const x=coords[b]-coords[a],y=coords[b+1]-coords[a+1],z=coords[b+2]-coords[a+2]
     const u=coords[d]-coords[a],v=coords[d+1]-coords[a+1],w=coords[d+2]-coords[a+2]
     const area2=(y*w-z*v)**2+(z*u-x*w)**2+(x*v-y*u)**2
     if(area2<(.98*4096)**2||area2>(4020*4096)**2)continue
     if(mountain&&Math.max(Math.abs(x),Math.abs(z),Math.abs(u),Math.abs(w))>80*64)continue
     if(n===out.length){
       const next=new Int16Array(n+9*50000)
       next.set(out);out=next
     }
     out[n++]=coords[a];out[n++]=coords[a+1];out[n++]=coords[a+2]
     out[n++]=coords[b];out[n++]=coords[b+1];out[n++]=coords[b+2]
     out[n++]=coords[d];out[n++]=coords[d+1];out[n++]=coords[d+2]
   }
 })
 return out.subarray(0,n)
}
