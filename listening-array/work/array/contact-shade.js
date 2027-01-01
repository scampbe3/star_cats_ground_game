import * as T from 'three'
const {cos,sin,PI}=Math

// Ground props in shade and pool lamplight without adding light sources.
// All the feathered ellipses at one location share a single draw.
export function contacts(scene,name,plots,ground){
 if(!scene)return
 const xyz=[],rgba=[],indices=[]
 for(const [x,y,z,w,d,opacity,angle=0,color=[.015,.01,.009]] of plots){
   const start=xyz.length/3
   const put=(u,v,a)=>{
     const X=x+u*cos(angle)-v*sin(angle),Z=z+u*sin(angle)+v*cos(angle)
     xyz.push(X,ground?ground(X,Z)+.009:y,Z)
     rgba.push(...color,opacity*a)
   }
   put(0,0,1)
   for(let r=1;r<=5;r++)for(let j=0;j<18;j++){
     const a=PI*j/9,first=start+1+18*(r-1),i=first+j,n=first+(j+1)%18
     put(w*r*cos(a)/5,d*r*sin(a)/5,(1-(r/5)**2)**2)
     if(r===1)indices.push(start,n,i)
     else indices.push(i-18,n,i,i-18,n-18,n)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 g.setIndex(indices)
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const shade=new T.Mesh(g,mat)
 shade.name=name
 scene.add(shade)
 return shade
}
