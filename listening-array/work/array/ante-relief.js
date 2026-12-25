// Two reciprocal resonators. Local u runs right as seen from the doorway,
// v points up, d measures relief from the stone face into the vestibule.
export function anteRelief({face,beam,mul}){
 const {sin,cos,PI}=Math
 const iron=0x182530,shade=0x101924,gold=0xfab753,brass=0xbc803c,cream=0xffde91
 for(const dir of [1,-1]){
   const point=(u,v,d)=>[-1.5+dir*(d-5.2),4.225+v,-74.25-dir*u]
   const skin=(a,b,col,mat='lit')=>{
     for(let i=0;i<a.length;i++){
       const j=(i+1)%a.length
       face([a[i],a[j],b[j],b[i]],typeof col==='function'?col(i):col,mat)
     }
   }
   const disc=(u,v,r,d,n=24,angle=0)=>Array.from({length:n},(_,i)=>{
     const a=angle+2*PI*i/n
     return point(u+r*cos(a),v+r*sin(a),d)
   })
   function rim(x,y,b,d){
     return [[-x+b,-y],[x-b,-y],[x,-y+b],[x,y-b],[x-b,y],[-x+b,y],[-x,y-b],[-x,-y+b]]
       .map(([u,v])=>point(u,v,d))
   }
   // A stepped, cast surround gives the harp a deep shadow line at a
   // grazing angle. Narrow strips of milled brass edge the two bevels.
   let prev=rim(3,2.025,.44,0)
   for(const [w,h,b,d,c,m] of [
     [3,2.025,.44,.16,iron,'wall'],[2.92,1.945,.39,.247,0x806b54,'wall'],
     [2.89,1.915,.38,.25,brass],[2.86,1.885,.37,.25,0x402c20],
     [2.73,1.755,.33,.25,0x3e4752,'wall'],[2.71,1.735,.32,.251,gold],
     [2.64,1.665,.29,.134,0x66482d,'wall'],[2.62,1.645,.28,.089,iron,'wall']
   ]){
     const next=rim(w,h,b,d)
     skin(prev,next,c,m)
     prev=next
   }
   face(prev,0x243345,'wall')
   for(const s of [-1,1]){
     // Dark backing fins and short enamelled banks of tuning pins.
     for(let j=0;j<6;j++){
       const u=s*(1.26+j*.216)
       face([point(u-.026,-1.644,.093),point(u+.026,-1.644,.093),
         point(u+.026,1.644,.093),point(u-.026,1.644,.093)],shade,'iron')
     }
     for(const [x,w,d,c] of [[2.44,.122,.12,0x543724],[2.44,.071,.14,0xb87b3c],[2.555,.016,.146,gold]]){
       beam(point(x*s,-1.41,d),point(x*s,1.41,d),w,c,'lit')
     }
     for(const t of [-1,1]){
       const u=2.613*s,v=1.621*t
       face(disc(u,v,.092,.259,8),shade,'iron')
       face(disc(u,v,.058,.269,6),brass,'lit')
       face(disc(u,v,.029,.275,6),cream,'lit')
       for(let i=0;i<4;i++){
         const x=s*(.45+i*.24),h=t*1.821
         beam(point(x,h,.264),point(x+.095*s,h,.264),.021,i===0?cream:brass,'lit')
       }
     }
     // Opposed anchor orders describe two twisted fans. Vary the depth
     // by string so the inner and outer rails never meet in one flat knot.
     for(let j=0;j<=20;j++){
       const t=j/20,a=(.5-t)*2.67
       const x=s*2.44,y=2.66*(t-.5)
       const u=s*1.114*cos(a),v=1.114*sin(a)
       const d=.215+.071*t
       if(dir===1&&s===-1&&j>=11&&j<=15){
         // Five slack wires still cling to the corroded comb.
         const bend=point(x+.21,y-.47,d+.04)
         beam(point(x,y,d),bend,.016,brass,'lit',3)
         beam(bend,point(x+.08+.19*Math.sin(j),y-1.07-.65*Math.cos(j),d+.12),.012,brass,'lit',3)
       }else beam(point(x,y,d),point(u,v,d),j%5?.012:.017,j%5?(j%2?gold:0xe8963e):cream,'lit',3)
       face(disc(x,y,.052,d+.017,6),j%5?0xe5a757:cream,'lit')
       face(disc(u,v,.038,d+.007,5),gold,'lit')
     }
   }
   // Concentric collars, then a faceted amber lens. The two lenses have
   // complementary highlights from the plane of the entrance.
   let ring=disc(0,0,1.153,.096)
   for(const [radius,depth,c] of [[1.145,.162,0x473426],[1.066,.175,0xae7338],
      [1.025,.174,0x503725],[.99,.194,gold],[.944,.206,0x69472d],
      [.889,.161,0x171e29],[.843,.161,0xa27242],[.798,.19,cream],[.753,.19,0x62341e]]){
     const next=disc(0,0,radius,depth)
     skin(ring,next,i=>mul(c,.85+.32*sin(i*PI/6)+.22*dir*cos(i*PI/4)))
     ring=next
   }
   for(let i=0;i<24;i++){
     const a=i*PI/12
     const ray=r=>point(r*cos(a),r*sin(a),.192)
     beam(ray(.897),ray(i%3?.932:.976),.013,i%3?brass:cream,'lit',3)
   }
   for(const [radius,depth,c] of [[.687,.24,0xd36c29],[.61,.268,0xa94818],
       [.46,.305,0x963e19],[.329,.32,0x622716],[.279,.322,gold]]){
     const next=disc(0,0,radius,depth)
     skin(ring,next,i=>mul(c,.96-.55*sin(i*PI/12)+.28*dir*cos(i*PI/6)))
     ring=next
   }
   face(ring,0x211d23,'lit')
   face(disc(-.41*dir,.37,.097,.316,8),cream,'lit')
   face(disc(-.259*dir,.46,.034,.321,6),0xffeeac,'lit')
 }
}
