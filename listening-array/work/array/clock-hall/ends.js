import {arenaDoorX,clockDoorX,clockEndZ,deckY,soffitY as roof} from './levels.js'
import {fixture} from './fixtures.js'
const sand=0xe4d7bd,red=0xbf3622,ink=0x1a2d35,blue=0x185057,metal=0x94612d,brass=0xedb354
export function ends(solid,k,ivy){
 k?.group('clockShell')
 for(const s of [-1,1]){
   const z=s===1?0:clockEndZ,X=s===1?5:11
   if(s<0)fallenRim(solid,k)
   function box(a,b,y,h,d,D,c,m='shell',flags){
     const n=z+s*d,t=z+s*D
     if(solid)solid(a,b,y,h,Math.min(n,t),Math.max(n,t),flags)
     else k.slab(a,b,y,h,Math.min(n,t),Math.max(n,t),c,m)
   }
   const centre=s>0?arenaDoorX:clockDoorX
   box(-16,centre-3.58,1.4,8.18,-1,0,sand)
   box(centre+3.58,X,1.4,8.18,-1,0,sand)
   box(centre-3.58,centre+3.58,6.34,8.18,-1,0,sand)
   // Each sidelight has one pane set into a deep reveal. Its jambs
   // preserve the clear width of the original open doorway.
   for(const side of [-1,1]){
     const frame=(a,b,...args)=>box(centre+(side<0?-b:a),centre+(side<0?-a:b),...args)
     frame(2.2,2.35,1.4,6.34,-1.11,.08,ink,'iron')
     frame(3.4,3.58,1.4,6.34,-1.11,.08,ink,'iron')
     frame(2.35,3.4,1.4,1.63,-1.11,.08,blue,'iron')
     frame(2.35,3.4,6.21,6.34,-1.11,.08,ink,'iron')
     const prev=k?.group('clockGlass')
     frame(2.35,3.4,1.63,6.21,-.51,-.47,0x568492,'iron')
     if(k){
       k.group(prev)
       // Keep the lattice visible on both faces of the opaque pane.
       const pitch=(6.21-1.63)/13
       for(const depth of [-.514,-.466]){
         const wire=(x,y)=>[centre+side*x,y,z+s*depth]
         for(let i=0;i<13;i++){
           const low=1.63+i*pitch,high=low+pitch
           k.beam(wire(2.35,low),wire(3.4,high),.014,0xaaccbf,'iron')
           k.beam(wire(2.35,high),wire(3.4,low),.014,0xaaccbf,'iron')
         }
       }
     }
   }
   for(const x of [centre-2.31,centre+2.07])box(x,x+.24,1.4,6.11,-.28,2.15,blue,'iron')
   // Project the end buttresses beyond the glazing, leaving a deep
   // reveal around the punched windows and a recessed centre portal.
   const fins=s<0?[-14.42,-8.27,-6.83,3.78,9.82]:[-14.88,-11.23,3.31]
   for(const x of fins){
     // The two flutes at the clock breach now land on the lintel.
     if(s<0&&x<centre+4.98&&x+.57>centre-4.98){
       box(x,x+.57,8.18,roof,-.07,.79,sand)
       continue
     }
     box(x,x+.57,.18,roof,-.07,.79,sand)
     if(k){
       box(x-.06,x+.63,.21,2.35,.035,.96,0xc9bca9)
       box(x-.032,x+.6,2.35,2.64,.051,.88,red)
       box(x+.09,x+.48,2.68,15.74,.78,.83,0xe6d8c2)
       box(x-.045,x+.615,15.68,roof,.11,1.27,sand)
       box(x+.1,x+.47,15.69,16.24,1.275,1.315,red)
     }
   }
   if(solid){
     if(s<0){
       box(-16,-6.45,8.18,roof,-1,0,sand)
       box(-1.47,X,8.18,roof,-1,0,sand)
       box(-6.45,-1.47,8.18,11.34,-1,0,sand)
       // The open quarter of the movement is protected by its low cradle.
       box(-6.67,-1.21,deckY,deckY+1.075,-1.35,-.94,sand)
     }else{
       box(-16,-8,8.18,roof,-1,0,sand)
       box(3.6,X,8.18,roof,-1,0,sand)
     }
     continue
   }
   const {profile,line}=k
   const p=(x,h,d)=>[x,h,z+s*d]
   const tube=(q,w,c,m='iron',sides=6)=>line(q.map(v=>p(...v)),w,c,m,sides)
   const inset=(q,c,d=-1,D=0)=>profile(q,Math.min(z+s*d,z+s*D),Math.max(z+s*d,z+s*D),c)
   const plate=(a,b,y,h,c,d=0)=>box(a,b,y,h,d,d+.05,c,'iron')
   box(-16,X,7.53,8.16,.003,.035,red)
   entrance(centre,box,inset,tube)
   for(const side of [-1,1]){
     fixture(k,p(centre+side*4.415,4.29,.41),s>0?'south':'north',2.34,side===s?'shattered':'cracked')
     fixture(k,p(centre+side*4.46,4.285,-1),s>0?'north':'south',2.35,side===s?'clouded':s>0?'stripped':'cracked')
   }
   // Continue the flared red haunches into the deep end soffits.
   const curve=[]
   for(let i=0;i<=18;i++){
     const q=i*Math.PI/36
     curve.push([X-.35+4.07*(1-Math.cos(q)),3.92+12.48*Math.sin(q)])
   }
   inset([...curve,[X-1.04,roof],[X-1.04,3.92]],sand,-1.33,.43)
   const inlay=curve.map(([x,y],i)=>[x-.11-.24*i/18,y])
   inset([...inlay,...inlay.map(([x,y],i)=>[x-.085-.68*i/18,y]).reverse()],red,.43,.46)
   for(const x of [-14.99,X-1.04]){
     box(x,x+.43,1.4,roof,-1.37,.23,sand)
     box(x-.01,x+.44,1.92,2.45,-1.4,.25,red)
   }
   if(s===-1){
     // A single breach through the clock housing and the floor above
     // the doors. Both sides of the movement look out through this cut.
     const cutL=[[-6.45,roof],[-6.04,15.47],[-6.31,14.3],[-5.61,13.89],[-5.69,12.91],[-4.31,12.55],[-4.47,11.92],[-3.47,12.08],[-2.31,11.38]]
     const cutR=[[-2.31,11.38],[-1.91,12.6],[-1.99,13.51],[-1.47,14.43],[-1.92,15.03],[-1.41,roof]]
     inset([[-16,8.18],[-16,roof],...cutL,[-2.31,8.18]],sand)
     inset([[-2.31,8.18],...cutR,[X,roof],[X,8.18]],sand)
     for(const q of [cutL,cutR]){
       for(let i=1;i<q.length;i++){
         const [x,y]=q[i],[u,v]=q[i-1]
         const cap=[p(x,y,-1.01),p(u,v,-1.01),p((x+u)/2+.13,y+.31,-1.31)]
         k.face(cap,0xa29987);k.face(cap.reverse(),0xa29987)
       }
     }
     dial(k,(x,y,d)=>p(-1.5+(x+1.5)*.764,12.13+(y-14.02)*.764,d))
     movement(k,p,box)
     // The crack runs down through the dial into the concrete pier.
     tube([[-5.43,11.45,.085],[-5.94,10.36,.085],[-6.45,10.05,.085],[-6.57,8.78,.085],[-7.2,8.22,.085],[-8.16,8.04,.435],[-8.4,7.67,.435],[-8.89,7.55,.435],[-9.31,6.96,.435]],.032,0x524039)
     tube([[-8.89,7.55,.436],[-9.42,7.47,.436],[-9.77,7.6,.086],[-10.12,7.19,.086]],.02,0x524039)
     // The exposed return of the clock tower is fluted. The old clock
     // rim still casts a dark, incomplete crescent below the breach.
     for(let i=0;i<6;i++)box(-7.65+i*.138,-7.58+i*.138,8.18,15.41,.011,.19,0xa69782)
     ivy.push([-7.94,10.07,z-.82,1.7,3.09,'x',0,-1,{seed:231,creep:true}])
     ivy.push([5.42,15.2,z-.38,1.51,4.83,'x',0,-1,{seed:317}])
     for(const [x,y,l] of [[-6.4,15.86,1.1],[-5.98,14.52,.66],[-1.65,15.55,-1.1],[-1.37,14.61,-.64],[-1.56,16.21,-.97]])
       tube([[x,y,0],[x+l*.64,y+.13,.17],[x+l,y+.29,.25],[x+l*1.43,y+.96,.37]],.067,0x733620)
     for(const x of [-13.32,5.15]){
       plate(x,x+4.32,9.25,11.99,ink)
       for(let i=0;i<9;i++)box(x+.11,x+4.22,9.35+i*.289,9.46+i*.289,.05,.2,0x514538,'iron')
       plate(x,x+4.32,12.66,15.06,ink)
       box(x-.14,x+4.47,12.47,12.73,.02,.54,sand)
       for(let i=0;i<4;i++){
         const u=x+.08+i*1.06
         const points=[[u,14.96],[u+.94,14.96],[u+.94,14.61-.19*(i%3)],[u+.59,14.69-.16*i],[u+.51,14.47-.18*i],[u+.21,14.65-.19*i],[u,14-.16*i]]
         inset(points,0x427384,.062,.095)
         tube(points.slice(2).map(([a,b])=>[a,b,.104]),.023,0x9abbb2)
         if(i===2)inset([[u,12.72],[u+.94,12.72],[u+.94,13.16],[u+.71,13.04],[u+.39,13.73]],0x4e7981,.056,.09)
         box(u-.075,u+.014,12.71,15.06,.053,.134,blue,'iron')
       }
       tube([[x+.025,13.82,.134],[x+1.86,13.82,.134],[x+2.28,14.08,.27],[x+2.46,14.58,.49]],.059,blue)
       if(x<0)ivy.push([x+2.17,12.77,z-.53,2.31,3.63,'x',0,-1,{seed:75}])
     }
   }else{
     inset([[-16,8.18],[-16,roof],[-2.5,roof],[-3.3,16.04],[-5.12,15.98],[-5.52,15.46],[-9.12,15.52],[-9.12,8.18]],sand)
     inset([[.15,8.18],[.85,9.42],[.79,10.7],[2.15,11.8],[2,12.52],[3.41,13.82],[3.17,15.04],[3.6,roof],[5,roof],[5,8.18]],sand)
     ivy.push([-10.96,16.61,.95,1.48,6.1,'x',0,1,{seed:743}])
     ivy.push([-12.96,9.32,.31,2.08,3.2,'x',0,1,{seed:783,creep:true}])
     for(const x of [-14.04,-13.08,-12.12]){
       plate(x,x+.76,9.4,14.4,ink)
       for(let i=0;i<13;i++)box(x,x+.76,9.56+i*.38,9.68+i*.38,.06,.19,0x55483c,'iron')
     }
     for(let i=0;i<5;i++){
       const x=-9.16+1.64*i
       box(x,x+.14,8.16,[15.88,15.68,13.9,10.76,8.92][i],-.74,-.5,ink,'iron')
       if(i<3)box(x,x+1.58,13.98,15.51,-.78,-.56,i===1?0xbc8645:0xd4a05c,'iron')
     }
     for(let j=0;j<4;j++)box(-9.1,j===3?-3.9:-5,8.27+1.87*j,8.43+1.87*j,-.86,-.45,ink,'iron')
     for(const [x,h] of [[-9.1,10.28],[-7.5,12.14],[-9.12,14.07],[-7.54,8.24]]){
       inset([[x,h],[x+1.56,h],[x+.81,h+.48],[x+.64,h+.36],[x+.17,h+1.39]],0x477181,-.52,-.489)
       tube([[x+1.56,h,-.435],[x+.81,h+.48,-.435],[x+.64,h+.36,-.435],[x+.17,h+1.39,-.435]],.022,0xafdbd6)
     }
     for(const [x,y,t] of [[2.5,13,-1],[3.35,14.4,-1],[-2.94,16.12,1],[3.47,15.68,-1]])
       tube([[x,y,-.39],[x+t*.9,y-.22,-.46],[x+t,y-.55,-.07],[x+t*1.45,y-1.03,.04]],.055,0x7d4428)
     tube([[-3.9,13.92,-.56],[-2.67,13.84,-.55],[-2.21,12.71,.65],[-1.6,12.49,.72]],.14,blue)
     tube([[2.88,13.48,0],[1.02,13.01,-.1],[-.04,11.24,.58],[-.91,10.75,1.11]],.13,blue)
   }
   for(const [x,y,d,w,h] of [[-7.42,roof+1,2.16,3.22,4.44],[4.08,roof+1,2.16,2.38,5.67],[s<0?-6.78:-9.51,13.78,.26,1.35,3.5],[centre+3.04,7.6,.39,1.56,3.22]]){
     ivy.push([x,y,z+s*d,w,h,'x',0,s,{seed:Math.round(595+x*36)}])
     if(y===roof+1)ivy.push([x+.92,y,z+s*d,1.47,h*.6,'x',0,s,{seed:Math.round(782+x*16)}])
   }
 }
}
// Both door surrounds are drawn about the middle of the opening. The
// projecting leaves use the same centre as the gap and its collision.
function entrance(cx,wall,extrude,pipe){
 const box=(l,r,...args)=>wall(l+cx,r+cx,...args)
 const plate=(l,r,y,h,c,d)=>box(l,r,y,h,d,d+.05,c,'iron')
 const tube=(pts,...args)=>pipe(pts.map(([x,y,z])=>[cx+x,y,z]),...args)
 const inset=pts=>extrude(pts.map(([x,y])=>[cx+x,y]),0xdfd0b7,.01,.41)
 inset([[-4.98,1.32],[-4.98,6.66],[-3.6,8.04],[3.6,8.04],[4.98,6.66],[4.98,1.32],[4.04,1.32],[4.04,6.26],[2.82,7.47],[-2.82,7.47],[-4.04,6.26],[-4.04,1.32]])
 for(const d of [0,-1.18]){
   const frame=[[-3.8,1.4,d],[-3.8,6.38,d],[-2.97,7.21,d],[2.97,7.21,d],[3.8,6.38,d],[3.8,1.4,d]]
   tube(frame,.42,sand,'shell',4)
   tube(frame.map(([x,y])=>[x,y,d+.32]),.058,0x493d33)
   const bg=0x49676b,paint=0xbfb294
   // Bring the cast header out to the face of the arch trim so the
   // whole sign rests on concrete even from a low angle at the doors.
   const outward=d<0?-1:1,base=d<0?-1.49:.43
   box(-1.27,1.27,7,8.115,d<0?base:0,d<0?-1:base,sand)
   const sign=(l,r,y,Y,c,layer=1)=>{
     const a=base+outward*(layer ? .045+(layer-1)*.014 : 0)
     const b=a+outward*(layer ? .014 : .045)
     box(l,r,y,Y,Math.min(a,b),Math.max(a,b),c,'iron')
   }
   sign(-1.09,1.09,7.155,7.925,bg,0)
   sign(-.38,.38,7.37,7.76,paint)
   sign(-.319,.319,7.52,7.7,bg,2)
   sign(-.016,.016,7.52,7.71,paint,3)
   sign(-.47,.47,7.26,7.308,paint)
   sign(-.21,.21,7.795,7.834,paint)
   for(const x of [-.29,.23])sign(x,x+.06,7.308,7.37,paint)
   for(const x of [-.99,.99])for(const y of [7.25,7.83])sign(x-.02,x+.02,y-.02,y+.02,metal)
 }
 plate(-2.18,2.18,6.36,6.97,ink,-1.15)
 for(let i=0;i<6;i++)plate(-2.09+i*.71,-1.48+i*.71,6.42,6.91,0x376572,-1.22)
 plate(-3.45,3.45,6.28,7,ink,.07)
 for(let i=0;i<9;i++)plate(-3.35+i*.75,-2.69+i*.75,6.38,6.94,0x407480,.14)
 for(const x of [-2.31,2.07]){
   box(x-.017,x+.258,1.43,1.77,-.25,2.16,metal,'iron')
   box(x-.02,x+.264,3.08,5.72,.04,1.84,ink,'iron')
   box(x-.031,x+.276,3.21,5.57,.19,1.69,0x51818c,'iron')
   const xx=x<0?x+.415:x-.16
   tube([[x+.12,2.6,1.85],[xx,2.6,1.85],[xx,3.56,1.85],[x+.12,3.56,1.85]],.069,brass)
 }
}

function dial(k,p){
 const {sin,cos,PI}=Math
 const c=(r,a,d)=>p(-1.5-r*sin(a),14.02+r*cos(a),d)
 const slice=(r,R,a,b,d,col,m='iron')=>{
   const pt=[c(r,a,d),c(r,b,d),c(R,b,d),c(R,a,d)]
   k.face(pt,col,m);k.face(pt.reverse(),col,m)
 }
 for(let i=0;i<96;i++){
   const a=2*PI*i/96,b=a+2*PI/96
   if(i>=1&&i<20)continue
   // A cast drum, open only where the rim has sheared.
   const edge=[c(5.19,a,-.01),c(5.19,b,-.01),c(5.19,b,.29),c(5.19,a,.29)]
   k.face(edge,ink,'iron');k.face(edge.reverse(),ink,'iron')
   if(i===0||i===20){
     slice(1.3,3.5,i===0?b:a,i===0?b+.141:a-.135,.34,0x345460)
   }
   for(const [l,r,col,d] of [[.01,5.19,ink,.29],[.1,3.48,0x12394a,.31],[3.57,3.72,metal,.34],[4.14,4.22,metal,.36],[4.98,5.11,brass,.38]])slice(l,r,a,b,d,col)
   slice(3.81,4.06,a,a+.042,.39,brass)
   slice(4.28,4.85,a,a+.035,.386,metal)
   if(i%8===0)slice(4.22,4.91,a-.05,a+.05,.4,0xffe2aa,'iron')
 }
 for(const [x,h,r,n] of [[-3.53,16.62,1.17,18],[-4.7,15.21,.89,14]]){
   const wheel=(a,t)=>p(x+sin(a)*t,h+cos(a)*t,.24)
   k.beam(p(x,h,-.32),p(x,h,.42),r*.19,ink,'iron',n,true)
   for(let i=0;i<6;i++)k.beam(p(x,h,.24),wheel(i*PI/3,r),.066,metal,'iron',5)
   k.line(Array.from({length:n+1},(_,i)=>wheel(i*2*PI/n,r)),.125,metal,'iron',7)
   for(let i=0;i<n;i++){
     const a=2*PI*i/n
     k.beam(p(x+sin(a)*r*.9,h+cos(a)*r*.9,.27),p(x+sin(a)*r*1.17,h+cos(a)*r*1.21,.27),.108,metal)
   }
 }
 for(const crack of [[[3.54,4.1],[2.32,4.26],[2.13,4.66],[.22,4.82]],[[3.51,3.72],[2.76,3.81],[2.32,4.26]],[[3.43,5.82],[2.65,6.03],[1.4,5.83],[.19,5.86]],[[2.13,4.66],[2.6,5.02],[3.56,4.94]]])k.line(crack.map(([r,a])=>c(r,a,.399)),.022,0x9fbfc6)
 for(let i=0;i<48;i++){
   if(i>0&&i<10)continue
   const a=2*PI*i/48
   slice(3.33,3.52,a,a+.023,.32,metal)
 }
 k.beam(c(0,0,.59),c(3.26,-1.02,.62),.22,brass,'iron',5,true)
 k.line([c(0,0,.58),c(2.1,2.8,.59),c(3.08,3.02,.61),c(4.85,3.14,.68)],.17,brass,'iron',6)
 k.beam(c(4,3.14,.67),c(4.86,3.14,.7),.186,red,'iron',5,true)
 k.beam(c(0,0,.4),c(0,0,.85),.48,metal,'iron',12,true)
 k.beam(c(0,0,.85),c(0,0,.97),.34,brass,'iron',12,true)
}

// The missing quadrant goes all the way through to the gallery. The
// remaining rings are bolted to the wall, with one free-standing train
// of gears bridging the ragged edges and daylight visible between spokes.
function movement(k,p,box){
 const {beam,line}=k
 const axis=(x,y,r,t,d)=>p(x+r*Math.sin(t),y+r*Math.cos(t),d)
 const ring=(x,y,r,d,w,col,start=0,end=2*Math.PI,n=48)=>{
   const path=Array.from({length:n+1},(_,i)=>axis(x,y,r,start+(end-start)*i/n,d))
   line(path,w,col,'iron',7)
 }
 box(-6.67,-1.21,deckY,11.29,-1.31,-.94,ink,'iron')
 for(let i=0;i<6;i++){
   const x=-6.53+i*.846
   box(x,x+.769,10.54,11.16,-1.34,-1.31,0x385052,'iron')
   for(const t of [.07,.678])beam(p(x+t,10.86,-1.34),p(x+t,10.86,-1.38),.046,metal,'iron',6,true)
 }
 // Weathered fragments under the one missing quarter of the dial.
 for(let i=0;i<24;i++){
   const x=-4.17+2.46*Math.sin(4.843*i),d=-1.63-(i*17%23)*.081
   const size=.054+.26*((i*13%17)/17)**2
   const q=[p(x-size,deckY+.015,d),p(x+.09,deckY+.016,d+size),p(x+.7*size,deckY+.025,d-.65*size)]
   const top=p(x+.117,deckY+.04+.52*size,d-.03)
   for(let j=0;j<3;j++){
     const pts=[q[j],q[(j+1)%3],top]
     const c=i%4?0xa89981:0x415560
     k.face(pts,c);k.face(pts.reverse(),c)
   }
 }
 box(-6.73,-1.14,11.29,11.43,-1.4,-.94,metal,'iron')
 const origin=[-1.5,12.13]
 for(const [r,w,c] of [[3.88,.19,ink],[3.71,.09,metal],[3.43,.054,brass]]){
   ring(...origin,r,-1.18,w,c,-1.94,2.017,44)
 }
 for(let i=0;i<=23;i++){
   const t=-1.84+i*.16
   beam(axis(...origin,3.24,t,-1.17),axis(...origin,3.46,t,-1.17),.075,metal,'iron',4,true)
 }
 for(const t of [-1.94,-1,0,.97,1.97]){
   beam(axis(...origin,1.37,t,-1.13),axis(...origin,3.76,t,-1.13),.11,ink)
 }
 for(const [x,y,r,n,d] of [[-1.5,12.13,1.32,24,-1.38],[-3.6,12.84,.84,16,-1.36],[-4.85,13.65,.60,12,-1.37],[-1.34,14.43,.95,18,-1.45]]){
   ring(x,y,r,d,.087,metal,0,2*Math.PI,n*2)
   ring(x,y,r-.144,d,.044,ink)
   for(let i=0;i<n;i++){
     const t=i*2*Math.PI/n
     beam(axis(x,y,r,t,d),axis(x,y,r+.162,t,d),.075,brass,'iron',4,true)
   }
   for(let i=0;i<6;i++)beam(p(x,y,d),axis(x,y,r-.08,i*Math.PI/3,d),.071,metal,'iron',6)
   beam(p(x,y,d-.19),p(x,y,-.16),r*.18,ink,'iron',12,true)
   beam(p(x,y,d-.2),p(x,y,d-.34),r*.136,brass,'iron',8,true)
 }
 for(const x of [-6.22,.97]){
   line([p(x,15.9,-1.19),p(x+.19,14.8,-1.2),p(x+.07,14.19,-1.2),p(x+.3,13.93,-1.31)],.046,0x78442a)
 }
 for(const [x,y] of [[-6.14,11.74],[-4.75,12.29],[.77,13.65]]){
   line([p(x,y,-1.016),p(x-.56,y-.26,-1.016),p(x-.64,y-.74,-1.016),p(x-1.09,y-1.16,-1.016)],.025,0x615343)
 }
}

// The severed brass chapter ring has settled into the bank at the
// clock-side entrance. Reuse the radius and divisions of the face.
function fallenRim(solid,k){
 const pt=(t,r,depth)=>{
   const y=-1.27+r*Math.cos(t)
   return [clockDoorX-8.71+r*Math.sin(t),y,-82.64+.23*y-depth]
 }
 for(let i=0;i<18;i++){
   const a=.06545*(i+1),b=a+.06545
   const tint=0x153849
   if(solid){
     const [l,h,z]=pt(a,2.52,0),[r]=pt(b,3.97,0)
     const H=pt(a,3.97,0)[1]
     if(H>.34&&i%2===0)solid(l,r+.24,Math.max(-.1,h-.34),H,z-.32,z+.71)
     continue
   }
   const band=(r,R,d,c,end=b)=>{
     const q=[pt(a,r,d),pt(end,r,d),pt(end,R,d),pt(a,R,d)]
     k.face(q,c,'iron');k.face(q.reverse(),c,'iron')
   }
   band(2.48,3.97,.18,tint)
   band(3.74,3.87,.22,metal)
   band(2.65,2.72,.22,brass)
   band(2.81,3.18,.22,metal,a+.038)
   if(i%8===2)band(3.19,3.7,.23,0xffdfa3,a+.086)
   for(const r of [2.48,3.97]){
     const q=[pt(a,r,.18),pt(b,r,.18),pt(b,r,-.28),pt(a,r,-.28)]
     k.face(q,ink,'iron');k.face(q.reverse(),ink,'iron')
   }
   band(2.48,3.97,-.28,ink)
   if(!i){
     const q=[pt(a,2.48,.18),pt(a,3.97,.18),pt(a,3.97,-.28),pt(a,2.48,-.28)]
     k.face(q,metal,'iron');k.face(q.reverse(),metal,'iron')
   }
 }
}
