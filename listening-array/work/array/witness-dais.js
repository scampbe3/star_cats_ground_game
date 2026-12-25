import {Vector2,ShapeUtils} from 'three'

// The two contact plates, paint and conductors are part of the permanent
// geometry. Everything shares the existing room batches and surface maps.
export function witnessDais(kit){
 const {face,group,mul,profile}=kit
 group('witness')
 const ink=0x271d18,brass=0xc78135,gold=0xe7a33f
 let seed=7241
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 // Local v points away from the entry on the floor and up on the wall.
 const deck=([u,v],h)=>[u-1.5,h,-57-v]
 const rear=([u,v],d)=>[u-1.5,v,-68+d]
 const plate=(p,h,c,m='iron')=>face(p.map(q=>deck(q,h)),c,m)
 function oct(x,y,w,h,b){
   return [[x-w+b,y-h],[x+w-b,y-h],[x+w,y-h+b],[x+w,y+h-b],
           [x+w-b,y+h],[x-w+b,y+h],[x-w,y+h-b],[x-w,y-h+b]]
 }
 function band(a,lo,b,hi,col,mat='iron'){
   for(let j=0;j<a.length;j++){
     const k=(j+1)%a.length
     face([deck(a[j],lo),deck(a[k],lo),deck(b[k],hi),deck(b[j],hi)],col,mat)
   }
 }
 // Mitred strips follow the turns without cracks or overlapping corners.
 function strip(map,pts,width,h,color,mat){
   const normals=pts.slice(1).map(([x,y],i)=>{
     const a=x-pts[i][0],b=y-pts[i][1],l=Math.hypot(a,b)
     return [b/l,-a/l]
   })
   let last
   for(let j=0;j<pts.length;j++){
     const a=normals[j-1]||normals[0],b=normals[j]||a
     const r=.5*width/(1+a[0]*b[0]+a[1]*b[1])
     const ends=[-1,1].map(s=>map([pts[j][0]+s*r*(a[0]+b[0]),pts[j][1]+s*r*(a[1]+b[1])],h))
     if(last)face([last[0],last[1],ends[1],ends[0]],color,mat)
     last=ends
   }
 }
 function track(map,p,h){
   strip(map,p,.19,h,ink,'iron')
   strip(map,p,.126,h+.01,gold,'lit')
   strip(map,p,.021,h+.014,0xffd681,'lit')
 }

 // Chipped vermilion identification field underneath the suspended optics.
 // Vary both edges and the exposure of the concrete between vertical pours.
 const edge=u=>1.57+.88*Math.abs(u)
 const crown=u=>Math.min(13.63,8.18+.81*Math.abs(u))
 // End both coats behind the lintel. The extra width covers one full
 // paint strip on either side, including the irregular lower seam.
 const cut=(u,v)=>Math.abs(u)<1.69?Math.max(5.51,v):v
 for(let j=-50;j<50;j++){
   const l=j*.18,r=l+.18
   const q=[[l,cut(l,edge(l)-1.23)],[r,cut(r,edge(r)-1.23)],[r,crown(r)],[l,crown(l)]]
   face(q.map(v=>rear(v,.012)),0xe3cdb4,'wall')
 }
 let prev
 for(let j=-96;j<=96;j++){
   const x=j*.092
   const erosion=.12*Math.sin(4*x)+.09*Math.cos(12*x)+rnd()**3*.37
   const base=[x,cut(x,Math.max(1.41,edge(x)+erosion))],top=[x,crown(x)-.09-rnd()**2*.19]
   const row=[base,top]
   if(prev){
     const paint=mul(0xe74b37,.76+.28*rnd())
     face([prev[0],base,top,prev[1]].map(p=>rear(p,.027)),paint,'wall')
     const seam=p=>[p[0],p[1]-.045]
     face([seam(prev[0]),seam(base),base,prev[0]].map(p=>rear(p,.024)),0x74322a,'wall')
   }
   prev=row
 }
 for(let i=0;i<185;i++){
   const u=(rnd()-.5)*17.3,v=edge(u)+(i<104?rnd()*.96-.44:rnd()*(crown(u)-edge(u)))
   const r=.019+.117*rnd()**3,h=r*(1.1+1.85*rnd())
   if(Math.abs(u)-r<1.5&&v-h<5.4)continue
   const q=[[u-r,v-h*.26],[u-r*.32,v-h],[u+.73*r,v-h*.23],[u+r,v+h*.44],[u-.53*r,v+h]]
   face(q.map(p=>rear(p,.035)),i%5===0?0x943624:0xd6b69b,'wall')
 }

 // The top seats meet the opening flush on both sides. A stepped beam
 // bears on these two ends and leaves the full three-metre aisle clear.
 const casing=(points,a,b,color,mat='iron')=>
   profile(points.map(([u,v])=>[u-1.5,v]),-68+a,-68+b,color,mat)
 const cap=(w,h,bevel)=>[[1.5,4.4],[w,4.4],[w,h-bevel],[w-bevel,h],
   [bevel-w,h],[-w,h-bevel],[-w,4.4],[-1.5,4.4],[-1.5,5.4],[1.5,5.4]]
 casing(cap(2.52,6.29,.79),0,.066,0x282427)
 casing(cap(2.42,6.19,.73),.066,.095,0xd28c45)
 casing(cap(2.36,6.13,.70),.095,.118,0x404149,'wall')
 casing(cap(1.76,5.67,.11),.118,.148,0x111b23)
 for(const side of [-1,1]){
   const mirror=pts=>pts.map(([x,y])=>[x*side,y])
   casing(mirror([[1.8,4.405],[2.26,4.405],[2.26,5.38],[1.65,6.01],
     [.69,6.01],[.5,5.77],[1.61,5.77],[1.8,5.56]]),.118,.166,0x706660,'wall')
   casing(mirror([[1.86,4.46],[2.18,4.46],[2.18,4.67],[1.86,4.88]]),.166,.18,0xc34024,'wall')
   strip(rear,mirror([[1.574,4.41],[1.574,5.48],[.18,5.48]]),.044,.157,0xf0ad55,'lit')
   strip(rear,mirror([[1.96,5.01],[1.96,5.33],[1.45,5.86],[.76,5.86]]),.05,.173,0xdda253,'lit')
   for(const [u,v] of [[2.115,5.255],[1.61,5.827],[.92,5.943]]){
     face(oct(side*u,v,.049,.049,.028).map(p=>rear(p,.175)),ink,'iron')
     face(oct(side*u,v,.027,.027,.015).map(p=>rear(p,.178)),brass,'iron')
   }
 }
 // A three-contact coupling receives the conductors above the split doors.
 casing([[-.57,6.34],[-.57,5.86],[-.34,5.64],[.34,5.64],
   [.57,5.86],[.57,6.34]],.039,.172,0x23282d)
 casing([[-.47,6.3],[-.47,5.91],[-.29,5.73],[.29,5.73],
   [.47,5.91],[.47,6.3]],.172,.181,0x966234)
 for(const n of [-1,0,1]){
   const x=.26*n,bend=6.93+n*.14
   const a=n===1?2.05:-2.2+x
   track(rear,[[x,6.32],[x,bend],[a,bend+Math.abs(a-x)],[a,13.7]],.058)
   track(rear,[[x,5.89],[x,6.34]],.184)
   track(deck,[[x,-11],[x,-8.78-n*.11],[x+1.03,-7.75-n*.11],
     [x+1.03,-6.64+n*.11],[x,-5.61+n*.11],[x,-2.09]],1.416)
   track(deck,[[x,2.09],[x,4.08+n*.11],[x-.67,4.75+n*.11],
     [x-.67,6.56-n*.11],[x,7.23-n*.11],[x,11]],1.416)
 }

 // Octagonal casting with a narrow toe, vertical enamel panels and a
 // bronze rim. The lower band remains visible in the shadows of the room.
 const ring=w=>oct(0,0,w,w,w*1.16/2.1)
 const a=ring(2.1),b=ring(2.052),c=ring(1.929),d=ring(1.895)
 band(ring(2.06),1.398,a,1.443,ink)
 band(a,1.443,a,1.645,0xc44332,'wall')
 band(a,1.645,a,1.661,0x44251d)
 band(a,1.661,b,1.7,0xe2ad62)
 band(b,1.7,c,1.7,0xffdf91,'floor')
 band(c,1.7,d,1.7,0x59251e)
 plate(d,1.7,0xef523c,'floor')
 for(let i=0;i<8;i++){
   const [x,y]=a[i],[u,v]=a[(i+1)%8]
   const at=(t,h)=>deck([(x+t*(u-x))*1.002,(y+t*(v-y))*1.002],h)
   for(let j=0;j<7;j++){
     const t=j/7
     face([at(t,1.443),at(t+.009,1.443),at(t+.009,1.646),at(t,1.646)],0x53251e,'iron')
     const s=t+.009+rnd()*.10
     face([at(s,1.64),at(s,1.63-rnd()*.18),at(s+.018,1.64)],0x752f24,'wall')
   }
   for(const t of [.13,.87]){
     const X=(x+t*(u-x))*.947,Y=(y+t*(v-y))*.947
     plate(oct(X,Y,.028,.028,.016),1.705,ink)
     plate(oct(X,Y,.016,.016,.008),1.709,brass)
   }
 }
 for(let i=0;i<107;i++){
   const u=(rnd()-.5)*3.96,v=(rnd()-.5)*3.96,r=.008+rnd()**3*.046
   if(Math.abs(u)+Math.abs(v)>2.8)continue
   plate([[u-r,v],[u,v-r*.7],[u+r*1.2,v+r*.27],[u+r*.2,v+r*.5]],1.704,
    i%3===0?0x8a3026:0xffc788,'floor')
 }
 for(const s of [-1,1])for(const n of [-1,0,1]){
   const x=n*.26
   const riser=([u,h],depth)=>deck([s*u,-s*(2.1+depth)],h)
   track(riser,[[x,1.415],[x,1.71]],.008)
   track(deck,[[x,s*2.123],[x,s*1.69]],1.706)
 }

 // Matching left and right hand casts. Concave silhouettes are triangulated
 // once so the spaces between the fingers remain sharp from any viewpoint.
 const hand=[[-.123,-.393],[-.178,-.218],[-.23,-.126],[-.258,.158],[-.24,.184],
   [-.203,.178],[-.172,.016],[-.155,.01],[-.185,.309],[-.173,.337],[-.133,.339],
   [-.117,.32],[-.083,.08],[-.063,.078],[-.063,.386],[-.046,.411],[-.009,.41],
   [.007,.389],[.012,.085],[.032,.073],[.079,.322],[.1,.345],[.132,.338],
   [.146,.312],[.122,.004],[.143,-.051],[.227,.062],[.26,.068],[.284,.044],
   [.285,.012],[.185,-.199],[.112,-.301],[.1,-.393]]
 for(const side of [-1,1]){
   const x=side*.82
   const pad=(w,h)=>oct(x,0,w,h,.052)
   band(pad(.456,.624),1.7,pad(.415,.583),1.726,0x372823)
   band(pad(.415,.583),1.726,pad(.381,.549),1.734,0xf8ae49)
   band(pad(.381,.549),1.734,pad(.361,.529),1.73,0x8f522b)
   plate(pad(.361,.529),1.73,0xffc85b,'floor')
   for(const dx of [-.304,.304])for(const dy of [-.468,.468])
     plate(oct(x+dx,dy,.018,.018,.009),1.735,ink)
   const points=hand.map(([u,v])=>[x-side*u,v])
   if(side===-1)points.reverse()
   const tris=ShapeUtils.triangulateShape(points.map(p=>new Vector2(...p)),[])
   face(points.map(p=>deck(p,1.737)),0x33221d,'iron',tris)
   plate(oct(x,-.128,.116,.14,.069),1.742,0x88582d,'iron')
   plate(oct(x,-.128,.09,.114,.057),1.746,0xd19341,'floor')
 }
}
