import * as T from 'three'
const {sin,cos,PI}=Math
const metal=0x475159,oxide=0x9f512e

// The sill and window guards still keep Rose and the shoulder camera
// inside. Test shots against only the surviving glass and metalwork.
function windowRange(triangles){
 const ray=new T.Ray(),hit=new T.Vector3()
 return (p,dir,len,pad)=>{
   if(pad)return null
   ray.set(p,dir)
   for(let i=0;i<triangles.length;i+=3){
     if(ray.intersectTriangle(triangles[i],triangles[i+1],triangles[i+2],false,hit))
       len=Math.min(len,p.distanceTo(hit))
   }
   return len
 }
}

export function boothWindows(solid,k,scene){
 const {beam,line,face}=k||{}
 // Both sides of the raked glazing look into the same world. Keep the
 // tint light so the courtyard and the instruments read through it.
 const points=[],index=[]
 // The two different rakes meet in a tapered corner mullion.
 const corner=(h)=>[[-18.71,19.54+h,-214.04-.039*h],[-18.71+.109*h,19.54+h,-214.04]]
 face?.([corner(0)[0],...corner(3.36)],metal,'prop',[[0,1,2],[0,2,1]])
 for(const side of [false,true]){
   const at=(s,h,d=0)=>side?[-18.71+.109*h+d,19.54+h,-214.04+s]:
     [-29.57+s,19.54+h,-214.04-.039*h-d]
   const count=side?5:8, step=side?1.4:1.3575
   const triangles=[]
   function sheet(coords){
     const vertices=coords.map(([u,h])=>new T.Vector3(...at(u,h)))
     const planar=coords.map(([u,h])=>new T.Vector2(u,h))
     const tris=T.ShapeUtils.triangulateShape(planar,[])
     if(solid)for(const tri of tris)for(const i of tri)triangles.push(vertices[i])
     if(!k)return
     const start=points.length/3
     for(const v of vertices)points.push(v.x,v.y,v.z)
     for(const tri of tris)for(const i of tri)index.push(start+i)
   }
   function bar(u,v,b,t){
     if(!solid)return
     const A=new T.Vector3(...at(u,b)),B=new T.Vector3(...at(v,b))
     const C=new T.Vector3(...at(v,t)),D=new T.Vector3(...at(u,t))
     triangles.push(A,B,C,A,C,D)
   }
   for(let j=0;j<=count;j++){
     const p=j*step
     bar(p-.113,p+.113,0,3.39)
     beam?.(at(p,0),at(p,3.39),.113,metal,'prop')
     for(const y of [.18,3.16]){
       beam?.(at(p,y,-.085),at(p,y,-.115),.029,oxide,'prop',6,true)
     }
     if(j===count)continue
     pane(coords=>sheet(coords.map(([u,h])=>[u+p,h])),(u,h)=>at(p+u,h),side,j,step,line,face)
   }
   for(const y of [.09,3.29]){
     bar(0,count*step,y-.1,y+.1)
     beam?.(at(0,y),at(count*step,y),.1,metal,'prop')
   }
   if(solid){
     const range={rayRange:windowRange(triangles)}
     if(side)solid(-18.86,-18.54,19.54,22.87,-214.17,-207.18,range)
     else solid(-29.46,-18.53,19.54,22.87,-214.18,-213.92,range)
   }
 }
 if(!k)return
 const glass=new T.BufferGeometry()
 glass.setAttribute('position',new T.Float32BufferAttribute(points,3))
 glass.setIndex(index)
 const windows=new T.Mesh(glass,new T.MeshBasicMaterial({side:T.DoubleSide,color:0x294465,opacity:.275,transparent:true,depthWrite:false}))
 windows.name='Last Tap · observation windows'
 scene.add(windows)
}

// Breaks are actual cut edges in the angled glazing. The two window
// banks use different silhouettes so the courtyard reads through them.
function pane(sheet,at,side,j,step,line,face){
 const pattern=(side?['web','split','open','split','whole']:
   ['whole','web','split','whole','open','web','whole','split'])[j]
 const lower=.065,upper=3.35
 const fissure=(path,r=.006)=>line?.(path.map(([x,y])=>at(x,y)),r,0xb4ccdd,'painted',3)
 if(pattern==='split'||pattern==='open'){
   const open=pattern==='open',flip=side?j===1:j===7,seed=j+(side?17:0)
   const orient=u=>(flip?1-u:u)*step
   const profile=(height,scale,edge)=>{
     const x=[.006,.152,.245,.284,.434,.489,.564,.628,.824,.93,.994]
     const jagged=x.map((t,i)=>{
       const d=.41+.36*Math.abs(cos(seed*1.3+i*2.9+edge))+.35*sin(7.7*i+seed+edge)
       const slope=(j%2?1:-1)*(t-.5)*.41
       return [orient(t),height+scale*(d+slope+(i===0||i===10?.49:0))]
     })
     sheet([[orient(.006),edge],...jagged,[orient(.994),edge]])
     if(!line)return
     fissure(jagged,.011)
     for(const i of [1,4,7]){
       const [a,b]=jagged[i],[c,d]=jagged[i+1]
       const inward=(edge-b)*.14
       face?.([at(a,b),at(c,d),at(a+(c-a)*.31,b+inward)],0x8297a9,'painted',[[0,1,2],[2,1,0]])
     }
     const [u,v]=jagged[4]
     fissure([[u,v],[orient(.368),v+(edge-v)*.34],[orient(.291),v+(edge-v)*.49],[orient(.1),edge]])
   }
   profile(open?.13:.46,.19+.16*Math.abs(sin(seed)),lower)
   profile(open?3.18:2.82,-.38-.29*Math.abs(cos(seed*.63)),upper)
   return
 }
 sheet([[0,lower],[step,lower],[step,upper],[0,upper]])
 if(!face||pattern!=='web')return
 const x=side?.46:j===1?.75:.98, y=side?1.26:j===1?1.86:2.43
 for(const [a,b] of [[0,y+.8],[0,y-.32],[.35,lower],[step,y-.84],[step,y+.2],[.97,upper]]){
   const bend=.07*sin(a*5+b*3)
   const joint=[x+(a-x)*.43+bend,y+(b-y)*.43]
   fissure([[x,y],[x+(a-x)*.22,y+(b-y)*.22],joint,[x+(a-x)*.6,y+(b-y)*.64],[a,b]],.008)
   if(b<y)fissure([joint,[joint[0]-.05,joint[1]-.13],[joint[0]+.012,joint[1]-.31]],.004)
 }
 for(let i=0;i<6;i++){
   const a=PI*i/3
   face?.([at(x,y),at(x+.135*cos(a),y+.16*sin(a)),at(x+.05*cos(a+.73),y+.08*sin(a+.73))],
     0xc4d0d9,'painted',[[0,1,2],[2,1,0]])
 }
}
