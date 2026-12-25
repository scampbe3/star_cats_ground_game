// A retired four-duct racer. Local -Z points towards the prow. Longitudinal
// stations drive both the upper shell and the steps under Rose's feet.
export function skimmer(solid,k,ivy,x,y,z,yaw=0,paint=0xc5452b){
 const {sin,cos,PI,min,max,abs}=Math
 const c=cos(yaw),s=sin(yaw)
 const world=([u,h,v])=>[x+c*u+s*v,y+h,z-s*u+c*v]
 const mix=(a,b,t)=>a+(b-a)*t
 const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
 // z, half beam, top of bonnet, canopy breadth and crown
 const hull=[
   [-4.22,.076,.673,0,0],[-3.54,.613,.84,0,0],[-2.78,.971,.989,.14,.013],
   [-2.19,1.166,1.083,.485,.157],[-1.42,1.334,1.151,.689,.355],
   [-.57,1.401,1.194,.815,.56],[.24,1.346,1.204,.843,.65],
   [.953,1.216,1.203,.795,.59],[1.61,1.083,1.217,.632,.32],
   [2.08,1.038,1.194,.315,.018],[2.82,.933,1.161,0,0],
   [3.52,.717,1.16,0,0],[3.78,.51,1.12,0,0]
 ]
 function box(u,v,w,d,h){
   const [X,Y,Z]=world([u,h,v])
   const dx=abs(c)*w+abs(s)*d,dz=abs(s)*w+abs(c)*d
   solid(X-dx,X+dx,y-.1,Y,Z-dz,Z+dz,{step:true})
 }
 if(solid){
   for(let i=1;i<hull.length;i++){
     const [v,w,h,r,t]=lerp(hull[i-1],hull[i],.5)
     const d=(hull[i][0]-hull[i-1][0])*.5
     box(0,v,.82*w,d,h-.04)
     if(t>.07)box(0,v,r*.71,d,h+.91*t)
   }
   for(const a of [-1,1]){
     box(a*1.535,-2.042,.44,.69,1.144)
     box(a*1.512,3.083,.45,.78,1.457)
     box(a*1.026,2.34,.275,.49,1.13)
   }
 }
 if(!k)return
 k.group('skimmers')
 const ivory=0xffedc6,trim=0xead6ac,rust=0x77392b,coal=0x22232a,black=0x111720,
       alloy=0x58585b,sky=0x698193,bronze=0xbb7742
 let seed=8079
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const plate=(q,col,m='iron',flip=false)=>k.face((flip?q.slice().reverse():q).map(world),col,m)
 const beam=(a,b,r,col)=>k.beam(world(a),world(b),r,col)
 const wire=(pts,r,col)=>k.line(pts.map(world),r,col)
 const scar=(p,dx,dz,col)=>plate([p,[p[0]+dx*.46,p[1]+.003,p[2]+dz],
   [p[0]+dx,p[1]+.002,p[2]+dz*.7],[p[0]+dx*.85,p[1],p[2]+dz*.22]],col)

 // Cross sections run from the central ridge, across the paint and
 // the recessed black trim, down to the keel. Break up the flanks
 // with a white racing flash that cuts back towards the windshield.
 const edge=[0,.36,.6,.728,.79,.881,.976,1,.978,.806,.503,0]
 const fall=[0,.022,.053,.066,.074,.099,.16,.221,.263,.361,.684,.79]
 for(const a of [-1,1]){
   function shell(i,j){
     const [v,w,h]=hull[i]
     let u=edge[j]
     if(j===1||j===2)u+=i>7?.14:i>2?.27:(i===2?.154:0)
     u=min(u,j===1?.51:j===2?.709:1)
     return [a*w*u,h-fall[j]*min(1,w*.76),v]
   }
   for(let i=0;i<hull.length-1;i++){
     for(let j=0;j<edge.length-1;j++){
       const q=[shell(i,j),shell(i+1,j),shell(i+1,j+1),shell(i,j+1)]
       const col=j===1&&(i<3||i>=7)?ivory:j<7?paint:j===7?trim:j===8?rust:j===9?black:coal
       plate(q,k.mul(col,(j<7?1.26:1.03)*(.94+.095*rand())),j===7?'iron':'shell',a<0)
       if(j!==5&&j!==1)continue
       // Enamel chips and burnt edges, laid directly on the curved skin.
       for(let b=0;b<3;b++){
         const t=rand(),u=rand()
         const p=lerp(lerp(q[0],q[1],t),lerp(q[3],q[2],t),u)
         p[1]+=.014
         scar(p,.012+.045*rand(),.023+rand()*.091,b?rust:trim)
       }
     }
     if([1,3,6,9,11].includes(i)){
       wire([2,4,6,7,8].map(j=>shell(i,j)),.017,coal)
     }
     beam(shell(i,8),shell(i+1,8),.024,black)
   }
   for(const i of [0,hull.length-1]){
     plate(edge.map((_,j)=>shell(i,j)),coal,'iron',(a<0)!==(i!==0))
   }
   // Deeply raked, faceted smoked glass. Each horizontal highlight
   // follows a separate facet all the way round to the aft fairing.
   function glass(i,t,offset=0){
     const [v,,h,r,b]=hull[i],theta=t*PI/2
     return [a*(r+offset)*sin(theta),h-.022+(b+.04+offset)*cos(theta),v]
   }
   for(let i=2;i<9;i++){
     for(let j=0;j<6;j++){
       const u=j/6,v=(j+1)/6
       const col=[0x4a6475,0x273c4c,0x1d2a39,0x142336,0x19232b,0x303942][j]
       const q=[glass(i,u),glass(i+1,u),glass(i+1,v),glass(i,v)]
       plate(q,k.mul(col,.85+.28*rand()),'iron',a<0)
       if(j===0||j===3&&i<5){
         const p=(t,f)=>lerp(glass(i,t,.007),glass(i+1,t,.007),f)
         plate([p(u+.02,.01),p(u+.035,.96),p(u+.052,.97),p(u+.077,.01)],i<6?sky:0x384550,'iron',a<0)
       }
     }
     const rim=(n,d)=>{const p=glass(n,1,.013);p[0]+=a*d;p[1]+=.045-.22*d;return p}
     plate([rim(i,-.01),rim(i+1,-.01),rim(i+1,.136),rim(i,.136)],ivory,'shell',a<0)
     beam(rim(i,0),rim(i+1,0),.03,black)
     beam(rim(i,.135),rim(i+1,.135),.014,rust)
   }
   for(const i of [2,7,9]){
     wire(Array.from({length:7},(_,j)=>glass(i,j/6,.015)),i===7?.039:.032,i===7?trim:coal)
   }
   // A star fracture and hairline branches projected onto the canopy.
   const start=a===1?4.95:5.76
   const crack=(i,u)=>{
     i=min(8.98,max(2,i));u=min(.99,max(.02,u))
     const j=Math.floor(i)
     return lerp(glass(j,u,.013),glass(j+1,u,.013),i-j)
   }
   for(let i=0;i<8;i++){
     const t=2*PI*i/8,length=.53+rand()*.991,points=[]
     for(let j=0;j<=6;j++){
       const d=length*j/6
       const f=start+cos(t)*d+(j?rand()*.061:0),g=.416+sin(t)*d*.5+(j?rand()*.041:0)
       points.push(crack(f,g))
       if(j===3&&i%2===0)beam(points[j],crack(f+.31*cos(t+.6),g+.145*sin(t+.6)),.006,0xc4d9cd)
     }
     wire(points,.0075,i%2?0xc8dcda:0x829899)
   }
   // A pair of uncovered channels and copper coolant fins on the rear deck.
   for(let i=0;i<9;i++){
     const v=2.25+i*.13,h=1.18-.043*(v-2.25)
     beam([a*.16,h,v],[a*.53,h-.02,v-.08],.043,i%4?coal:bronze)
   }
 }

 // Each nacelle is lofted around a clipped octagon, with a recessed
 // intake at the forward end and a burnt ceramic exhaust at the rear.
 for(const a of [-1,1])for(const aft of [false,true]){
   const u=a*(aft?1.5:1.543),v=aft?2.2:-2.94,h=aft?1.015:.791
   const rx=aft?.573:.528,ry=aft?.503:.432
   const oct=[[.67,1],[1,.51],[1,-.48],[.68,-1],[-.66,-1],[-1,-.49],[-1,.56],[-.67,1]]
   const ring=(j,t,r)=>{
     const [U,H]=oct[j%8]
     return [u+U*r*rx,h+H*r*ry+.023*t,v+t-.073*H]
   }
   const bands=[[.46,.57],[.15,.6,black],[.119,.65,bronze],[.04,.69,alloy],
     [0,.774,black],[-.015,.864,ivory],[.106,.974,ivory],[.477,1,ivory],
     [.49,.991,coal],[.545,.994,rust],[.64,1,trim],[1.19,.93,paint],
     [1.24,.926,coal],[1.43,.89,paint],[1.49,.804,ivory],[1.49,.68,black],
     [1.664,.697,alloy],[1.69,.614,bronze],[1.51,.472,coal]]
   for(let j=0;j<8;j++){
     for(let i=1;i<bands.length;i++){
       const [b,r]=bands[i-1],[e,R,col]=bands[i]
       plate([ring(j,b,r),ring(j,e,R),ring(j+1,e,R),ring(j+1,b,r)],col,i>=5&&i<15?'shell':'iron')
     }
   }
   for(const [t,r] of [bands[0],bands.at(-1)]){
     plate(oct.map((_,j)=>ring(j,t,r)),0x080e14,'iron',t>1)
     for(let j=-2;j<=2;j++){
       const X=u+j*.081
       beam([X,h-.163,v+t+.018],[X+.036,h+.166,v+t-.033],.014,0x333638)
     }
   }
   // Recessed outboard winglet and leading-edge cap.
   const mount=(d,t,l)=>[a*d,h+l,v+t]
   const span=[mount(.516,.39,.133),mount(1.61,.25,.042),mount(1.624,1.35,.041),mount(.54,1.476,.104)]
   plate(span,paint,'shell',a>0)
   const low=span.map(([x,y,z])=>[x,y-.243,z])
   plate(low,coal,'iron',a<0)
   for(let j=0;j<4;j++)plate([span[j],low[j],low[(j+1)%4],span[(j+1)%4]],j?coal:rust,'iron',a>0)
   beam(span[0],span[1],.037,ivory)
   beam(ring(7,.229,.989),ring(0,.229,.989),.021,coal)
 }

 // Salt-resistant flowers have rooted behind the windscreen. One of the
 // vines hangs down across the pale cockpit seal. All use the car batch.
 function leaf(p,angle,length,rise,col){
   const dx=cos(angle)*length,dz=sin(angle)*length
   const pt=(u,f,g)=>[p[0]+u*dx-f*dz,p[1]+rise*u+g*length,p[2]+u*dz+f*dx]
   const end=pt(1,0,0),b=pt(.47,-.29,.035),t=pt(.48,0,.17),d=pt(.42,.3,.042)
   plate([p,d,t],col);plate([t,d,end],col)
   plate([p,t,b],k.mul(col,.56));plate([b,t,end],k.mul(col,.56))
 }
 for(let i=0;i<37;i++){
   const a=i*2.4,r=.47*rand(),p=[cos(a)*r,1.18,2.46+sin(a)*r*.74]
   const top=[p[0]+.08*cos(a),1.28+rand()*.33,p[2]+.17*sin(a)]
   beam(p,top,.013,0x5b6523)
   leaf(p,a,.164+rand()*.23,.04+rand()*.19,i%3?0x789329:0xb6b325)
   leaf(lerp(p,top,.55),a+1.87,.165,.04,0x9fba25)
   if(i%3===0){
     for(let j=0;j<5;j++)leaf(top,1.257*j,.09,.062,i%2?0xff7c51:ivory)
   }
 }
 for(const a of [-1,1]){
   const trail=[[.28,1.26,2.25],[.7,1.48,1.65],[.83,1.4,1.13],[.88,1.286,.87],[1.06,1.154,.74],[1.33,1.037,.66],[1.49,.84,.51],[1.49,.48,.36]].map(([u,h,v])=>[a*u,h,v])
   wire(trail,.016,0x7c721c)
   for(let j=1;j<trail.length;j++)for(let i=0;i<4;i++){
     leaf(lerp(trail[j-1],trail[j],i*.25),i*2.41,.124+rand()*.119,j<5?.07:-.136,i%3?0x8bad25:0xc8b920)
   }
 }
}
