// The optical heads share the chamber's indexed batches. The concentric
// collars, cracked stone and glass reflections need no separate lights.
export function witnessEyes(kit){
 const {face,line,group,mul}=kit
 group('witness')
 const {cos,sin,PI}=Math
 const ink=0x141b22,basalt=0x333945,slate=0x48515c,bronze=0xb67c40,gold=0xeaad57
 function head(cx,cy,cz,yaw,pitch,s,side){
   const C=cos(yaw),S=sin(yaw),co=cos(pitch),si=sin(pitch)
   const point=([x,y,z])=>[cx+s*(C*x+S*z),cy+s*y,cz+s*(C*z-S*x)]
   const glass=(x,y,z=0)=>[x,co*y-si*z,si*y+co*z]
   const panel=(pts,c,m='wall')=>face(pts.map(point),c,m)
   const trace=(pts,r,c,m='iron',n=4)=>line(pts.map(point),r*s,c,m,n)
   const loop=(pts,r,c,m)=>trace([...pts,pts[0]],r,c,m)
   // Connect corresponding edges of two counterclockwise profiles.
   const skin=(a,b,colors,mat='wall')=>{
     for(let j=0;j<a.length;j++){
       const k=(j+1)%a.length
       panel([a[j],b[j],b[k],a[k]],colors[j%colors.length],mat)
     }
   }
   const frame=(w,h,d,z,y)=>[[-w,y-h,z],[w,y-h,z],[d,y+h,z],[-d,y+h,z]]
   const plane=(p,z=0)=>p.map(([x,y])=>glass(x,y,z))
   const shape=[[-1.07,-2.06],[1.07,-2.06],[1.37,1.39],[-1.37,1.39]]
   const top=side?4.67:3.95
   const front=plane(shape)
   const ridge=[[-1.17,-1.68,-1.43],[1.17,-1.68,-1.43],[1.65,1.52,-.25],[-1.65,1.52,-.25]]
   const back=frame(.88,1.39,1.24,-2.77,.96)
   panel(front,0x262e3a)
   skin(front,ridge,[0x10151d,slate,ink,basalt])
   skin(ridge,back,[ink,basalt,ink,0x252a33])
   panel([...back].reverse(),ink)
   loop(front,.037,bronze,'lit')
   loop(ridge,.021,0x977346)
   // Looms feed into a stepped service spine on the back. Keep the
   // silhouette and milled seams readable from the upper seating too.
   const spine=frame(.61,1.2,.97,-2.79,.98)
   panel([...spine].reverse(),0x484948)
   loop(spine,.035,0x836344,'lit')
   for(let j=0;j<8;j++){
     const y=.31+j*.218,w=.55+j*.03
     panel([[-w,y,-2.81],[-w,y+.14,-2.81],[w,y+.14,-2.81],[w,y,-2.81]],ink)
     trace([[-w,y+.128,-2.83],[w,y+.128,-2.83]],.024,0x79624a,'lit')
   }
   for(const dx of [-.12,0,.12]){
     trace([[dx+.31,top+.4,-2.15],[dx+.31,3.25,-2.44],[dx,2.67,-2.73],
       [dx,2.25,-2.85],[dx,2.04,-2.83]],.065,bronze)
     trace([[dx,.22,-2.825],[dx,-.44,-2.794],[dx,-.75,-2.45],
       [dx-.31,-1.21,-1.99],[dx-.31,-1.69,-1.45]],.036,0xc68544,'lit')
   }
   for(const sign of [-1,1]){
     const p=(t,h)=>ridge[sign<0?0:1].map((v,i)=>{
       const j=sign<0?0:1
       return (v*(1-h)+ridge[j===1?2:3][i]*h)*(1-t)+
         (back[j][i]*(1-h)+back[j===1?2:3][i]*h)*t+(i===0?sign*.027:0)
     })
     trace([p(0,.21),p(.16,.26),p(.32,.21),p(.43,.34),p(.89,.43),p(1,.57)],.015,0xc1976d,'lit',3)
     trace([p(.43,.34),p(.47,.19),p(.76,0)],.012,0x986e45,'lit',3)
   }
   // The glossy upper bevel catches the broken yellow window along its rim.
   const visor=(x,t,lift=0)=>[x*(1.37+.17*t),co*1.39+(top-co*1.39)*t,si*1.39+t*(1.73-si*1.39)+lift]
   const cap=[front[3],front[2],visor(1,1),visor(-1,1)]
   const neck=[ridge[3],ridge[2],[1.59,top,-1.91],[-1.59,top,-1.91]]
   panel(cap,side?0x656260:0x4f5862)
   skin(cap,neck,[ink,ink,basalt,ink])
   panel([back[3],neck[3],neck[2],back[2]],0x353840)
   for(const j of [1,3]){
     const i=j===1?2:0,k=j===1?2:3
     const flank=[ridge[i],back[i],neck[k]]
     panel(j===1?flank:flank.reverse(),slate)
   }
   loop(cap,.022,0xcc985e,'lit')
   panel([visor(.02,0,.009),visor(.97,0,.009),visor(.97,.64,.009)],0xad6d31,'lit')
   panel([visor(.53,0,.014),visor(.91,.08,.014),visor(.91,.52,.014)],0xf6b849,'lit')
   panel([visor(-.98,.03,.014),visor(-.43,.91,.014),visor(-.98,.73,.014)],0x696965,'lit')
   // Branching impact lines continue across the bevel. Use thin splinters
   // alongside the dark core so cracks are visible even in deep shadow.
   const shard=(route,projection,r=.012)=>{
     const pts=route.map(([x,y])=>projection(x,y))
     trace(pts,r*1.75,0x191d23,'lit',3)
     trace(pts.map(([x,y,z])=>[x+.007,y,z+r*1.26]),r,0xd1ac81,'lit',3)
   }
   const flip=side<0?-1:1
   const upper=(x,t)=>visor(flip*x,t+side*t*(1-t)*.69,.024)
   const lower=(x,y)=>glass(flip*x,y,.022)
   shard([[-.94,.81],[-.69,.7],[-.4,.76],[-.11,.63],[.09,.64],[.32,.57],[.52,.64],[1,.91]],upper)
   shard([[.32,.57],[.23,.41],[-.23,.19],[-.16,0]],upper)
   shard([[-.23,.19],[-.64,.1],[-1,.32]],upper,.009)
   shard([[.32,.57],[.54,.35],[.62,.14],[.93,0]],upper,.009)
   shard([[-.4,.76],[-.42,.91],[-.3,1]],upper,.009)
   shard([[-.22,1.39],[-.31,1.19],[-.59,1.08],[-.64,.84],[-.85,.63]],lower)
   shard([[-.59,1.08],[-.99,.92],[-1.34,1.14]],lower,.009)
   shard([[-.68,-.68],[-.76,-.97],[-.98,-1.15],[-1.12,-1.54]],lower)
   shard([[-.76,-.97],[-.52,-1.37],[-.07,-1.49],[.11,-1.72],[.03,-2.06]],lower,.009)
   shard([[.11,-1.72],[.41,-1.52],[.53,-1.55],[.85,-1.38],[1.16,-.98]],lower)
   shard([[.85,-1.38],[.69,-1.19],[.81,-.9],[.74,-.68]],lower,.009)
   shard([[1.27,.19],[1.12,.42],[.91,.49],[.78,.71]],lower)
   // Turned rings form the outer socket, a dark recess, two polished
   // brass collars and a convex smoke-glass lens. Use angular bronze
   // highlights in the window direction, with a cool reflected ceiling.
   const count=side?24:32,tau=2*PI
   const polar=(j,r,d)=>glass(r*cos(tau*j/count),r*sin(tau*j/count),d)
   const bands=[
     [1.045,.025,ink],[1.02,.085,bronze],[.975,.12,0x322c2a],[.927,.121,ink],
     [.886,.174,0xf0b457],[.827,.17,0x583923],[.805,.111,0x171d22],
     [.74,.122,0x513626],[.712,.235,0xa26b32],[.675,.253,0xf3bb64],
     [.628,.244,0x89562b],[.603,.199,0x151d26],[.56,.225,0x33404b],
     [.496,.278,0x47515b],[.38,.317,0x505865],[.19,.34,0x576067]
   ]
   const optics=[0x333e4a,0x414953,0x52565a,0x72675b,0x968167,0xc39c68]
   for(let j=0;j<count;j++){
     const t=tau*(j+.5)/count
     const sheen=.7+.29*cos(t+.89)+.27*cos(t*3-1.1)+.085*sin(t*9)
     for(let k=1;k<bands.length;k++){
       const [r0,d0]=bands[k-1],[r,d,c]=bands[k]
       let col=mul(c,Math.max(.24,sheen))
       if(k>=12){
         const n=Math.floor(1.1-2.55*sin(t)+.61*cos(t*3)+(16-k)*.39)
         col=mul(optics[Math.max(0,Math.min(5,n))],.95+.071*sin(j*5+k*17))
       }
       panel([polar(j,r0,d0),polar(j+1,r0,d0),polar(j+1,r,d),polar(j,r,d)],col,'lit')
     }
     panel([polar(j,.19,.34),polar(j+1,.19,.34),glass(0,0,.351)],0x4a555f,'lit')
     if(j%4===0){
       const w=.114
       panel([polar(j-w,.97,.126),polar(j+w,.97,.126),polar(j+w,.895,.126),polar(j-w,.895,.126)],0xc5914d,'lit')
     }
   }
   // Dust, edge wear and a broken glint on the lens.
   let seed=24631+side*927
   const random=()=>((seed=seed*16807%2147483647)/2147483647)
   for(let j=0;j<56;j++){
     const a=tau*random(),r=.51*Math.sqrt(random()),x=cos(a)*r,y=sin(a)*r
     const w=.009+.032*random()**2
     const z=.36-.37*r*r
     panel([glass(x-w,y,z),glass(x+w,y+.19*w,z),glass(x-.17*w,y+1.51*w,z)],j%3?0xebc380:0x242b34,'lit')
   }
   for(const [x,y,w] of [[.18,.19,.073],[.294,.26,.023],[-.3,-.14,.029]]){
     const p=(u,v)=>glass(x+w*u,y+w*v,.363-.34*((x+w*u)**2+(y+w*v)**2))
     panel([p(-1,-.34),p(.05,-.88),p(1,.26),p(.18,.78)],0xffdc95,'lit')
   }
   // Exposed cable looms bend around the side housings and gather into
   // the fractured concrete sockets above the instruments.
   for(const dir of [-1,1]){
     for(let i=0;i<6;i++){
       const d=.24*i-.96,x=dir*(1.60+.15*sin(i*2.21))
       const wire=[[x,top+.27,d+.18],[x,top-.77,d+.14],[x+dir*.17,top-1.04,d-.05],
                   [x+dir*.25,2.26,d-.45],[x+dir*.16,1.63,d-.72],[x,1.18,d-.83],
                   [x*.76,.65,d-.8]]
       trace(wire,.094,0x1e2024,'iron',5)
       trace(wire.map(([a,b,c])=>[a+.082*dir,b,c+.042]),.035,i%3===1?0x735032:0xcb873f,'lit',3)
     }
     const x=dir*1.53
     trace([[x,top+.13,-1.45],[x,top-1.2,-1.47],[x*.93,1.65,-2.13],[x*.66,1.24,-2.32]],.155,0x6c5038,'iron',6)
   }
   const roof=(13.81-cy)/s
   const socket=(z,x,base)=>[
     [-x,base,z],[-1.95,base,z],[-1.57,base+.84,z],[1.57,base+.84,z],
     [1.95,base,z],[x,base,z],[x,roof,z],[-x,roof,z]
   ]
   const a=socket(2.07,2.43,top-.53),b=socket(-2.67,2.43,top-.53)
   skin(a,b,[0xbdb099,0xf3e2c0,0x82786b,0xf3e2c0,0xbdb099,0xe8d5b7,0xd5b892,0xe8d5b7],'shell')
   for(const [pts,rev] of [[a,false],[b,true]]){
     const sidePanel=(ids)=>panel((rev?ids.reverse():ids).map(i=>pts[i]),0xffedce,'shell')
     sidePanel([0,1,2,7])
     sidePanel([2,3,6,7])
     sidePanel([3,4,5,6])
   }
   trace(a.slice(1,5),.045,0x7c664d)
   panel([[-1.56,top-.26,1.46],[1.56,top-.26,1.46],[1.56,top+.45,1.46],[-1.56,top+.45,1.46]],ink)
   for(const dx of [-1,1]){
     const start=dx*1.86
     const stripe=[[start,roof-.38,2.08],[start+.26*dx,roof-.38,2.08],[start+.23*dx,roof-.22,2.08],[start-.03*dx,roof-.22,2.08]]
     panel(dx>0?stripe:stripe.reverse(),0xbd502c,'shell')
   }
 }
 head(-1.5,8.5,-57,0,.55,1,0)
 head(-7,8.25,-60.5,.53,.63,.78,-1)
 head(4,8.25,-60.5,-.53,.63,.78,1)
}
