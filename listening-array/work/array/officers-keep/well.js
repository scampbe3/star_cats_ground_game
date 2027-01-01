import {hatch} from './doors.js'

const low=-3.6,halfTurn=Math.PI
const signs=[-1,1]

// Landings sit on opposite sides of a free-hanging platform. The stair
// gallery follows the inner hull and is always open, even during a lift run.
export function liftWell(ctx){
 const {local,point}=ctx
 shell(ctx)
 deck(ctx,22,50,26,34,low)
 deck(ctx,22,50,-13,-5,0)
 deck(ctx,37.8,42.2,13,26,low)
 deck(ctx,37.8,42.2,-5,7,0)
 for(const [y,z,tip] of [[low,26,13],[0,-5,7]]){
   rail(ctx,29,z,37.8,z,y)
   rail(ctx,42.2,z,50,z,y)
   rail(ctx,50,z,50,z+(y===low?8:-8),y)
   for(const x of [37.8,42.2])rail(ctx,x,z,x,tip,y)
   for(const x of [37.72,42.28,49.78])bollard(ctx,x,y,z)
   // A projected plate below each landing carries the same red armour
   // and three amber indicators as the cabin bridge.
   const end=local(40,y,tip,y===low?halfTurn:0)
   end.poly([[-2.2,-.21],[2.2,-.21],[1.66,-.87],[-1.66,-.87]],-1.3,-.018,'metal')
   end.poly([[-1.95,-.29],[1.95,-.29],[1.56,-.76],[-1.56,-.76]],-.04,.01,'wine')
   for(let k=-1;k<=1;k++)end.box(k*.177,-.51,.029,.1,.23,.045,'light').rotation.z=-.45
   for(const s of signs){
     end.box(s*2.06,-.526,-6,.27,.59,11.9,'graphite')
     end.box(s*2.196,-.547,-6,.019,.31,11.88,'wine')
     for(let i=0;i<5;i++){
       const z=-1.6-i*2.33
       end.box(s*1.84,.006,z,.17,.01,.77,'graphite')
       end.box(s*1.84,.015,z,.064,.018,.52,'ember')
     }
   }
 }
 deck(ctx,22,29,19,26,low)
 deck(ctx,22,29,5,15.4,-1.8)
 deck(ctx,22,29,-5,1.4,0)
 for(const [rear,front,y] of [[19,26,low],[5,15.4,-1.8],[-5,1.4,0]]){
   rail(ctx,29,rear,29,front,y)
   bollard(ctx,28.94,y,(rear+front)/2)
 }
 for(const [z,y] of [[19,low],[5,-1.8]])flight(ctx,25.5,z,y,7,9)
 // The wardroom and duty post are on opposite aprons.
 mess(local(37,low,34,halfTurn))
 for(const x of [26.2,46.6]){
   const bay=local(x,low,34,halfTurn)
   pod(bay,0,0,4.05,6,true)
 }
 const watch=local(40,0,-13)
 pod(watch,0,0,9.6,3.2,true)
 pod(local(26.1,0,-12.96),0,0,4.02,3.2,true)
 sideGalleries(ctx)
 point(26,1.1,10,21,8.4)
 point(25.6,-.93,29.4,16,7.1)
 point(40,2.51,-10.78,26,9)
 // Reflected pool on the cage and both landing noses. Illumination
 // falls off before the passages back into the officers' quarters.
 point(40.6,5.6,10,292,21,0xa8c6ff)
}

function deck({box,solid},a,b,c,d,y){
 const w=b-a,l=d-c,x=(a+b)/2,z=(c+d)/2
 box(x,y-.158,z,w,.316,l,'floor')
 box(x,y-.41,z,w-.15,.21,l-.04,'blade')
 solid(a,b,y-.51,y,c,d,'deck')
 const nx=Math.round(w/1.45),nz=Math.round(l/1.45)
 for(let i=1;i<nx;i++)box(a+w*i/nx,y+.001,z,.014,.004,l,'seal')
 for(let i=1;i<nz;i++)box(x,y+.001,c+l*i/nz,w,.004,.014,'seal')
}

// Narrow continuous copper handrail floating on dark cantilever posts.
function rail({box,beam,solid},x,z,X,Z,y,Y=y){
 const n=Math.ceil(Math.hypot(X-x,Z-z)/2.12)
 const nx=Math.abs(X-x)<.001?.085:0,nz=nx?0:.085
 for(const [h,d,m] of [[-.13,.25,'metal'],[.032,.057,'copper'],[.49,.054,'graphite'],[.973,.098,'blade'],[1.03,.052,'bronze']]){
   beam([x,y+h,z],[X,Y+h,Z],h<0?.143:.095,d,m)
 }
 for(let i=0;i<=n;i++){
   const f=i/n,px=x+(X-x)*f,pz=z+(Z-z)*f,h=y+(Y-y)*f
   box(px,h+.497,pz,.096,.988,.096,'graphite')
   box(px,h+.078,pz,.138,.156,.138,'metal')
   if(i<n)solid(px-nx,px+(X-x)/n+nx,h-.18,h+1.07,pz-nz,pz+(Z-z)/n+nz)
 }
}

function bollard({box,solid,flare},x,y,z){
 box(x,y+.21,z,.52,.42,.52,'blade')
 box(x,y+.755,z,.416,.746,.416,'metal')
 box(x,y+1.17,z,.426,.129,.426,'edge')
 for(const s of signs){
   box(x,y+.79,z+s*.212,.248,.566,.027,'seal')
   box(x,y+.78,z+s*.231,.133,.43,.027,'light')
   box(x+s*.213,y+.78,z,.026,.43,.142,'light')
 }
 flare(x,y+.78,z+.254,1.17,1.37,0xff8127,.38)
 flare(x,y+.018,z,3.6,3.6,0xff8031,.44,true)
 solid(x-.26,x+.26,y,y+1.24,z-.26,z+.26)
}

function flight(ctx,x,z,y,w,n){
 const {box,solid,ramp}=ctx
 const a=x-w/2,b=x+w/2
 for(let i=0;i<n;i++){
   const dz=z-(i+.5)*.4,h=y+.2*(i+.5)
   box(x,h-.35,dz,w,.62,.4,'side')
   box(x,h-.022,dz,w,.044,.396,'floor')
   box(x,h-.015,dz+.196,w,.031,.031,'copper')
 }
 ramp(a,b,z-.4*n,z,y+.2*n,y)
 rail(ctx,b,z,b,z-.4*n,y,y+.2*n)
 for(let i=0;i<n;i++)solid(b-.08,b+.08,y-.52,y+.20*(i+1)+1,z-.4*(i+1),z-.4*i)
}

// Crosscut shutters and a row of canted pilot windows. Local +Z looks
// into the well. The top storey has clipped corners and a projecting brow.
function crown({box,poly,slab,flare},w,d,y){
 const outline=(a,b)=>[[-a,-d],[a,-d],[a,b-.97],[a-.98,b],[-a+.98,b],[-a,b-.97]]
 slab(outline(w,1.43),y-.41,y,'metal')
 slab(outline(w-.12,1.28),y,y+1.96,'roof')
 slab(outline(w+.06,1.55),y+1.96,y+2.36,'blade')
 slab(outline(w-.49,1.14),y+2.36,y+2.72,'roof')
 const span=2*w-2.63,n=Math.max(4,Math.round(span/1.42))
 for(let i=0;i<n;i++){
   const x=span*((i+.5)/n-.5),pw=span/n-.081
   box(x,y+1,1.396,pw,1.65,.096,'tint').rotation.x=.103
   box(x,y+.54,1.403,pw-.035,.43,.067,'window').rotation.x=.103
   box(x,y+.58,1.443,pw-.13,.058,.047,'filament')
   if(i%2===0)flare(x,y+.67,1.62,2.7,1.9,0xff7e29,.23)
 }
 box(0,y+.127,1.413,span+.21,.156,.186,'edge')
 box(0,y+1.89,1.552,span+.34,.087,.123,'copper')
 poly([[-w+.08,y-.48],[-w+.6,y-1.24],[w-.6,y-1.24],[w-.08,y-.48]],-.15,.98,'wine')
 box(0,y-1.265,.919,2*w-1.11,.04,.102,'copper')
}

function pod(ctx,x,y,w,d,door){
 const {local}=ctx
 const face=local(x,y,0)
 const {box,solid,poly,flare}=face
 box(0,2.91,-d/2-.137,2*w,5.86,d,'wall')
 solid(-w,w,0,5.86,-d-.137,.05)
 for(const s of signs){
   const plate=(pts,a,b,m)=>poly(pts.map(([u,v])=>[s*u,v]),a,b,m,.009)
   plate([[w-.67,.01],[w,.01],[w,5.45],[w-1.59,5.45]],-.16,.69,'metal')
   plate([[w-.52,.17],[w-.16,.17],[w-.15,4.95],[w-1.28,4.95]],.68,.73,'blade')
   solid(s*w,s*(w-1.04),0,5.5,0,.74)
   const k=(1.7+w-.95)*.5
   box(s*k,1.56,-.086,.19,1.06,.17,'graphite')
   box(s*k,1.56,.012,.095,.84,.07,'light')
   flare(s*k,1.56,.07,.85,1.7,0xff8135,.35)
   box(s*k,.15,-.032,w-2.77,.29,.22,'metal')
   if(w>5){
     plate([[2.16,2.7],[3.28,3.62],[w-1.44,3.62],[w-1.32,2.27],[3.33,2.27],[2.16,1.39]],-.15,.011,'wine')
     box(s*(w-2.67),2.95,.03,1.5,.52,.13,'seal')
     for(let i=-1;i<2;i++)box(s*(w-2.67),2.95+i*.147,.133,1.38,.078,.11,'metal')
   }
 }
 if(door)hatch(face,2.58,2.99)
 crown(face,w,d,5.49)
}

// Stainless serving shelf and metal stools with a running foot rail.
// All furniture is bolted down. The galley behind is a separate service bay.
function mess(ctx){
 const {box,solid,shadow,mesh,T,flare,point}=ctx
 const drum=(x,y,z,r,h,m)=>{
   const o=mesh(new T.CylinderGeometry(r,r,h,12),m)
   o.position.set(x,y,z)
 }
 box(0,2,-4.43,13.62,4.4,.43,'wall')
 box(0,3.76,-1.97,13.62,.38,5.2,'metal')
 box(0,-.11,-2.08,13.62,.22,4.16,'floor')
 box(0,4.45,-2.35,13.62,1.32,4.86,'wall')
 for(const s of signs){
   box(s*5.76,1.95,-1.83,2.06,4.22,4.05,'side')
   box(s*4.82,1.8,.19,.34,3.62,.37,'metal')
   box(s*4.82,2.14,.389,.085,.72,.034,'light')
   box(s*5.85,1.944,.23,1.52,3.76,.17,'blade')
   for(let i=-1;i<=1;i++)box(s*5.85,2.67+i*.17,.321,1.21,.082,.079,'graphite')
   solid(s*4.66,s*6.8,0,4.86,-4.6,.42)
 }
 crown(ctx,6.83,5,5.16)
 for(const y of [.49,2.48]){
   for(let i=-3;i<=3;i++){
     const x=i*1.252
     box(x,y,-3.78,1.229,.994,.84,'locker')
     box(x,y,-3.332,1.13,.886,.061,'console')
     box(x+.453,y,-3.267,.04,.27,.067,'alloy')
   }
 }
 box(0,1,-3.69,9.12,.111,1.13,'alloy')
 box(0,1.87,-3.36,8.66,.064,.216,'light')
 for(const x of [-3,0,3]){
   box(x,3.51,-1,2.51,.16,.85,'seal')
   box(x,3.41,-1,2.31,.052,.68,'white')
   flare(x,3.36,-1,4,2,0xff9623,.38,true)
 }
 box(0,.504,-.04,9.58,1.03,.73,'side')
 box(0,.61,.316,9.1,.65,.119,'wine')
 box(0,.61,.411,8.97,.54,.09,'panel')
 box(0,1.048,.339,9.68,.145,1.68,'graphite')
 box(0,1.14,.339,9.71,.061,1.69,'alloy')
 box(0,1.072,1.183,9.69,.05,.045,'copper')
 solid(-4.86,4.86,0,1.17,-4.49,1.185)
 solid(-4.86,4.86,1.16,3.75,-4.49,-.34)
 shadow(0,0,.13,12,2.44)
 const mug=(x,z)=>{
   drum(x,1.287,z,.107,.232,'edge')
   drum(x,1.408,z,.114,.02,'alloy')
   drum(x,1.423,z,.096,.009,'deep')
   const ear=mesh(new T.TorusGeometry(.068,.013,5,10),'alloy')
   ear.position.set(x+.111,1.297,z)
   shadow(x,1.17,z,.56,.43)
 }
 for(const [x,z] of [[-3.29,.61],[-.59,.38],[.33,.81],[3.44,.75]])mug(x,z)
 for(const x of [-3,0,3]){
   box(x,.708,1.96,2.28,.134,.61,'graphite')
   box(x,.786,1.96,2.25,.054,.603,'case')
   for(const s of signs){
     drum(x+s*.76,.36,1.96,.089,.631,'metal')
     drum(x+s*.76,.041,1.96,.187,.08,'blade')
   }
   box(x,.25,1.96,1.55,.05,.055,'edge')
   shadow(x,0,1.96,3.34,1.6)
   solid(x-1.14,x+1.14,0,.81,1.65,2.27,'deck')
 }
 for(let i=0;i<5;i++)box(1.96,1.19+.03*i,.206,.65,.029,.45,'metal')
 // A water tap and two inset dispensers break the run of cupboards.
 for(const x of [-2.5,2.5]){
   box(x,2.45,-3.207,1.22,1.12,.29,'metal')
   box(x,2.34,-3.052,1.037,.734,.047,'graphite')
   box(x,2.53,-2.927,.175,.288,.231,'alloy')
   box(x,2.016,-2.922,1.024,.066,.422,'blade')
   for(let j=-1;j<=1;j++)box(x+.124*j,2.852,-3.048,.073,.131,.038,'light')
 }
 drum(.16,1.275,-3.337,.056,.451,'edge')
 box(.16,1.47,-3.184,.119,.101,.419,'alloy')
 box(.16,1.393,-2.997,.104,.145,.094,'alloy')
 box(0,1.061,-3.252,1.528,.017,.831,'graphite')
 box(0,1.073,-3.217,1.34,.021,.69,'deep')
 point(.55,2.92,-1.51,16,7)
 point(-3.33,2.74,1.7,7,5)
}

// Outboard cabins are built into the shaft liner. The reverse flight
// joins their balconies without ever crossing the platform's cables.
function sideGalleries(ctx){
 const face=ctx.local(55.4,-4.3,10.4,-Math.PI/2)
 const {box,local,poly}=face
 box(0,2,-2,17,13,4,'side')
 const front=local(0,0,.15)
 pod(front,0,4.4,8.45,4.11,true)
 hatch(local(0,0,.151),2.84,3.05)
 for(const s of signs){
   box(s*5.97,2,.325,1.82,3.96,.75,'metal')
   box(s*5.97,2,.718,1.48,3.26,.081,'wine')
   box(s*3.04,1.61,.128,.26,1.24,.29,'seal')
   box(s*3.04,1.61,.29,.127,.77,.082,'light')
   const support=local(s*6.8,0,0,Math.PI/2)
   support.poly([[-3.85,-.36],[-.7,-8],[.35,-8],[.35,-.36]],-.63,.63,'blade')
   support.poly([[-3.26,-.67],[-.56,-6.83],[-.44,-6.83],[-.44,-.67]],-.66,.66,'wine')
 }
 for(const h of [0,4.4]){
   deck(face,-8.5,8.5,0,3.66,h)
   rail(face,-8.5,.53,-8.5,3.66,h)
   rail(face,8.5,.53,8.5,3.66,h)
   rail(face,-8.5,3.66,h?4.4:-6.64,3.66,h)
   rail(face,h?6.64:-4.4,3.66,8.5,3.66,h)
   box(0,h-.331,3.677,17.01,.292,.157,'blade')
   box(0,h-.54,3.684,16.96,.141,.128,'wine')
   for(const x of [-7.9,7.9])bollard(face,x,h,3.53)
 }
 // Each flight runs across the outer face of the lower balcony.
 for(let i=0;i<22;i++){
   const x=-4.4+(i+.5)*.4,y=(i+.5)*.2
   box(x,y-.24,4.6,.408,.48,1.88,'metal')
   box(x-.195,y-.015,4.6,.021,.03,1.88,'copper')
 }
 deck(face,-6.64,-4.4,3.66,5.54,0)
 deck(face,4.4,6.64,3.66,5.54,4.4)
 rail(face,-6.64,5.54,-4.4,5.54,0)
 rail(face,4.4,5.54,6.64,5.54,4.4)
 rail(face,-4.4,5.54,4.4,5.54,0,4.4)
 for(const s of signs)rail(face,s*6.64,3.66,s*6.64,5.54,s>0?4.4:0)
 poly([[-8.4,-.62],[-6.66,-2.76],[6.66,-2.76],[8.4,-.62]],.12,2.17,'wall')
 for(const z of [-8.4,30.5]){
   const bay=ctx.local(56.1,z<0?4:-1.5,z,-Math.PI/2)
   pod(bay,0,0,5.46,3.44,true)
   deck(bay,-5.46,5.46,0,2.58,0)
   rail(bay,-5.46,2.58,5.46,2.58,0)
   for(const s of signs)rail(bay,5.46*s,.2,5.46*s,2.58,0)
   bay.box(0,-10.27,-1.48,10.91,19.52,3.05,'blade')
 }
}

// Only the two passage openings cut the inner hull. A second set of
// buttresses continues below both aprons until it disappears in the dark.
function shell(ctx){
 const {box,solid,local}=ctx
 const wall=(a,b,c,d)=>{
   box(22.04,(c+d)/2,(a+b)/2,.08,d-c,b-a,'wall')
   solid(22,22.08,c,d,a,b)
 }
 wall(-17,-11.55,-40,7.25)
 wall(-8.15,28.3,-40,7.25)
 wall(31.7,44,-40,7.25)
 for(const [z,y] of [[-9.85,0],[30,low]]){
   wall(z-1.7,z+1.7,-40,y)
   wall(z-1.7,z+1.7,y+3.12,7.25)
 }
 // Set the watch galleries back from the port-facing edge. Stepped roofs
 // frame the headgear from the captain's window above the rows of bunks.
 box(22.43,7.24,13.5,.86,.37,61,'blade')
 for(const [z,w,h] of [[-.7,6.3,9.16],[16.2,5.1,10.86],[33.7,8.26,8.47]]){
   box(23.85,(h+6.41)/2,z,3.44,h-6.41,2*w,'wall')
   box(23.85,6.45,z,3.49,.262,2*w,'graphite')
   const court=local(23.62,0,z,-Math.PI/2)
   crown(court,w,2,h)
   const inside=local(25.62,0,z,Math.PI/2)
   inside.box(0,h-.53,.035,2*w,.28,.22,'copper')
   inside.box(0,h+.68,.075,2*w-1.44,.69,.24,'graphite')
   for(let i=-2;i<=2;i++){
     inside.box(i*(w-.91)/2.5,h+.68,.211,(w-.91)*.37,.36,.061,'window')
     inside.box(i*(w-.91)/2.5,h+.624,.247,(w-.91)*.315,.072,.033,'filament')
   }
   for(const s of signs){
     const knee=local(22.08,0,z+s*(w-.84))
     knee.poly([[3.36,6.43],[2.54,6.43],[0,4.53],[0,3.95]],-.27,.27,'metal')
   }
 }
 // Solid returns behind the sealed bays, including the narrow joints.
 for(const [z,y] of [[-13,0],[34,low]]){
   solid(22,50,y,y+9,z<0?z-.65:z,z<0?z:z+.65)
   box(36,y+2.58,z+(z<0?-.61:4.95),28,6.55,.27,'wall')
 }
 box(59.64,-4,13.5,.72,70,61,'side')
 box(41,-4,-16.72,38,70,.56,'wall')
 box(41,-4,43.64,38,70,.72,'wall')
 box(41,-36,13.5,38,.49,61,'black')
 // The back of the shaft liner rises above the starboard cabin roofs.
 // Carry the three-light insignia around the corner facing the arrival deck.
 const tower=local(22,0,44)
 for(const face of [tower,tower.local(0,0,-8.44,-Math.PI/2)]){
   face.box(.32,18,.18,1.16,26.7,.63,'blade')
   face.box(.32,17.69,.517,.52,20.67,.067,'graphite')
   face.box(.32,14.33,.575,.177,7.96,.058,'copper')
   face.box(4.64,18.72,.261,6.98,21.64,.59,'metal')
   face.box(4.64,18.72,.571,6.46,21.31,.21,'side')
   face.poly([[1.411,8.21],[7.88,8.21],[7.88,10.22],[4.31,10.22],[1.411,13.12]],.68,.825,'wine')
   face.box(4.64,17.68,.705,3.16,1.85,.284,'seal')
   for(const i of [-1,0,1])face.box(4.64+.533*i,17.68,.877,.282,1.111,.102,'light')
   face.flare(4.64,17.68,.969,5,3.64,0xff7e24,.41)
   for(let k=0;k<6;k++)face.box(4.64,21.67+k*.344,.691,4.91,.207,.364,'graphite')
   face.box(4.64,29.63,.355,7.54,.62,1.62,'blade')
 }
 for(let j=0;j<3;j++){
   const bay=tower.local(13+9.3*j,0,0)
   bay.box(0,13.61,.311,9.08,1.56,.711,'wine')
   bay.box(0,14.43,.612,9.1,.113,.219,'bronze')
   bay.box(0,15.68,.427,9.19,2.44,1.12,'graphite')
   for(let i=-2;i<=2;i++){
     bay.box(i*1.768,15.71,1.015,1.64,1.81,.16,'tint')
     bay.box(i*1.768,15.36,1.112,1.621,.68,.06,'window')
     bay.box(i*1.768,15.19,1.158,1.28,.065,.038,'filament')
   }
   bay.box(0,17.14,.517,9.28,.538,1.87,'metal')
   bay.box(-4.59,24.19,.205,.46,13.97,.59,'blade')
 }
 const west=local(22.08,0,0,Math.PI/2)
 for(const z of [-13,-7,-.95,6.31,12.32,20.19,25.99,32.89,40]){
   west.box(-z,-4.37,.19,.89,23.21,.38,'graphite')
   west.box(-z,-4.37,.42,.713,23.21,.16,'metal')
   west.box(-z,5.53,.52,.39,3.11,.081,'wine')
   const h=z<1.4?0:z<5?-.9:z<15.4?-1.8:z<19?-2.7:low
   west.box(-z,h+1.46,.53,.36,1.5,.107,'graphite')
   west.box(-z,h+1.46,.599,.122,1.05,.078,'light')
   west.flare(-z,h+1.46,.67,1.6,2.2,0xff811f,.38)
   west.solid(-z-.48,-z+.48,-16,16,.01,.641)
 }
 for(const [z,y] of [[-3.9,0],[9.4,-1.8],[23,-3.6]]){
   const post=local(22.18,y,z,Math.PI/2)
   hatch(post,2.35,2.93)
   post.box(0,3.61,.17,5.81,.22,.78,'blade')
   post.box(0,3.75,.37,5.79,.034,.49,'copper')
   post.box(0,4.19,.08,5.41,.81,.41,'wine')
   post.solid(-2.88,2.88,3.41,4.58,-.29,.58)
 }
 for(const [x,z,a,d] of [[59.3,13.5,-Math.PI/2,59],[41,-16.47,0,36],[41,43.3,Math.PI,36]]){
   const rib=local(x,0,z,a)
   for(let i=-d/2;i<=d/2;i+=6){
     rib.box(i,-4,.225,1.41,69.9,.47,'graphite')
     rib.box(i,-4,.598,.882,69.9,.315,'blade')
     rib.beam([i,9,.49],[i,30,5.3],1.12,.97,'metal')
     rib.beam([i,11,1.56],[i,30,5.91],.53,.136,'wine')
     if(i+5.1>d/2)continue
     for(const h of [-26,-18,-11,14.72,22]){
       const u=i+2.81
       rib.box(u,h,.33,4.48,.62,.79,'seal')
       for(let j=-1;j<=1;j++)rib.box(u+.28*j,h,.736,.14,.11,.062,h>0?'light':'ember')
     }
   }
 }
 // Each gallery is supported by a line of deep, sloped steel knees.
 for(let z=0;z<=23;z+=5.5){
   const top=z<1.4?0:z<15.4?-1.8:low
   ctx.poly([[22.1,top-.43],[29,top-.43],[29,top-.87],[24,top-6.59],[24,-27],[22.1,-27]],z-.46,z+.46,'blade')
   box(24,top-16,z,.242,19,.34,'graphite')
   box(24.14,top-11,z,.072,.14,.41,'ember')
 }
 for(const [z,y,s] of [[-5,0,1],[26,low,-1]]){
   box(36,-20+y,z-6*s,28,38.91,1,'side')
   for(let x=29;x<=50;x+=6.8){
     const leg=local(x,y,z,Math.PI/2)
     leg.poly([[0,-.51],[s*6,-.51],[s*6,-28],[s*4.52,-28],[s*4.52,-6.35],[0,-1.08]],-.514,.514,'blade')
     leg.box(s*4.48,-12.76,0,.164,.177,.711,'ember')
   }
 }
 skylight(ctx)
}

// Pale reflected shaft light is restricted to the well. The skylight
// leaves a central opening for the four cables to reach the headgear.
function skylight({T,box,mesh,beam,flare,local}){
 const x=40,z=10
 // Carry the winding house on two transverse trusses spanning the
 // shaft. Their knees bear directly on the inner and outer hull ribs.
 for(const s of signs){
   const end=z+s*5.8
   box(41,23.96,end,37,1.41,1.52,'blade')
   box(41,24.74,end,37,.21,1.56,'metal')
   for(const [a,dir] of [[23.7,1],[58.16,-1]]){
     box(a,15.39,end,1.76,17.8,1.82,'metal')
     box(a,16.72,end+s*.94,1.08,9.4,.137,'wine')
     beam([a,13.1,end],[a+dir*10.3,23.72,end],1.37,1.49,'blade')
     beam([a,14.33,end+s*.796],[a+dir*9.18,23.59,end+s*.796],.34,.38,'wine')
   }
 }
 box(x,32.47,z,13.86,.96,13.86,'graphite')
 for(let i=0;i<4;i++){
   const side=local(x,0,z,i*Math.PI/2)
   side.box(0,24,6,13.4,1.28,1.36,'metal')
   side.box(0,25.61,6,12.96,2.17,1.18,'side')
   side.box(0,25.52,6.64,12.49,.97,.14,'wine')
   side.box(0,28.09,5.92,13.12,2.89,1.25,'graphite')
   side.box(0,30.51,5.88,13.53,2.05,1.68,'blade')
   side.box(0,31.73,5.89,12.88,.55,1.03,'metal')
   for(let j=-3;j<=3;j++){
     side.box(j*1.68,28.09,6.58,1.48,2.21,.1,'tint')
     side.box(j*1.68,27.48,6.65,1.47,.74,.056,'window')
     side.box(j*1.68,27.37,6.69,1.26,.065,.03,'filament')
     side.box(j*1.68,23.29,5.79,1.49,.19,.91,'white')
   }
   side.box(0,30.1,4.59,10.8,.13,1.35,'white')
 }
 // Overlapping curtains of scattered light follow the same slight
 // rake from the winding house. Fade close to the camera as it rides up.
 const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 uvLight;
    varying vec3 eye;
    void main(){
     uvLight=uv;
     eye=(modelViewMatrix*vec4(position,1.)).xyz;
     gl_Position=projectionMatrix*vec4(eye,1.);
    }`,
   fragmentShader:`varying vec2 uvLight;
    varying vec3 eye;
    void main(){
     float f=sin(3.14159*uvLight.x);
     float t=uvLight.y;
     float light=f*f*smoothstep(.0,.28,t)*(.55+.87*t);
     light*=smoothstep(1.,6.,length(eye));
     light*=.91+.09*cos(31.*uvLight.x);
     gl_FragColor=vec4(.48,.65,1.,.158*light);
    }`
 })
 for(const [dx,dz,w,a] of [[0,0,14.6,.25],[0,0,14.6,1.81],[-2,-2,3.6,-.4],[2.6,1.7,5.13,1.11],[-.7,2.8,2.27,-.63]]){
   const shaft=mesh(new T.PlaneGeometry(w,34.6),material)
   shaft.position.set(x+dx-.69,6.16,z+dz)
   shaft.rotation.order='ZXY'
   shaft.rotation.z=-.135
   shaft.rotation.y=a
   shaft.renderOrder=2
 }
 flare(x,23.12,z,30,30,0xc2d6ff,.83,true)
}

