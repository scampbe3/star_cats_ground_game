// The short section visible from the mountain ends in darkness. Its interior
// surfaces have a baked falloff, so outside daylight can't illuminate the far end.
export function vestibule(T,wall){
 const vertices=[],colors=[]
 function face(a,b,c,d,tint,near=1,far=near){
   const color=new T.Color(tint)
   for(const [pos,gain] of [[a,near],[b,near],[c,far],[a,near],[c,far],[d,far]]){
     vertices.push(...pos)
     colors.push(color.r*gain,color.g*gain,color.b*gain)
   }
 }
 const y=.067
 const section=(z,k=0)=>[
   [-1.71+k,y,z],[-1.71+k,3.47-k*.4,z],[-1.24+k*.6,4.02-k,z],
   [1.24-k*.6,4.02-k,z],[1.71-k,3.47-k*.4,z],[1.71-k,y,z]
 ]
 function strip(a,b,start,end,tints){
   for(let i=0;i<5;i++)face(a[i],a[i+1],b[i+1],b[i],tints[i],start,end)
 }
 const shell=[0x2c2331,0x473443,0x241a28,0x473443,0x2c2331]
 const edges=[0x845741,0xa77a56,0x543735,0xa77a56,0x845741]
 const dim=[0x17151c,0x17151c,0x17151c,0x17151c,0x17151c]
 const deck=(x1,x2,z1,z2,h,tint,front,back)=>face([x1,h,z1],[x2,h,z1],[x2,h,z2],[x1,h,z2],tint,front,back)
 strip(section(3.74),section(9.24),1,0,shell)
 face([-2,-.5,9.18],[2,-.5,9.18],[2,4.15,9.18],[-2,4.15,9.18],0x05040a)
 deck(-1.74,1.74,3.69,9.24,y,0x49394a,1,0)
 for(const z of [4.39,6.36,8.39]){
   const f=(9.24-z)/5
   strip(section(z,-.02),section(z+.13,.163),f,f*.46,shell)
   strip(section(z+.13,.163),section(z+.18,.163),f,f,edges)
   strip(section(z+.18,.163),section(z+.34,.163),f,f*.13,dim)
   strip(section(z+.34,.163),section(z+.37,-.02),f*.13,f*.13,dim)
   deck(-1.7,1.7,z,z+.02,y+.002,0x916a53,f*.52)
   for(const s of [-1,1]){
     const x=1.547*s
     face([x,.24,z+.21],[x,.68,z+.21],[x,.68,z+.275],[x,.24,z+.275],0xff8e30,f*f)
     deck(s*1.43,s*1.51,z+.045,z+.289,y+.005,0xffb14d,f*f)
   }
 }
 for(const s of [-1,1]){
   deck(s*1.21,s*1.31,3.75,9.24,y+.003,0x0c0b10,1,0)
   deck(s*1.21,s*1.234,3.75,9.24,y+.004,0xb67949,1,0)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const tunnel=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}))
 tunnel.position.x=2.5
 tunnel.name='Crosscut · entry passage'
 wall.add(tunnel)
 return tunnel
}
