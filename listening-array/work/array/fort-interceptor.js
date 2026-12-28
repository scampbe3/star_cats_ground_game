import * as T from 'three'
import {softOccluder} from './shoulder.js'
import {batch,patina} from './hover-model.js'

// Tarn S7. The two counter-rotating fans intake through the flanks and
// discharge down through the tail. The starboard rotor is out for service.
// In bike space +Z points to the nose, +X toward the open side of the bay.
const {PI,cos,sin}=Math
const ink=0x171e26,tyre=0x29252b,iron=0x384853,steel=0x91a29f,edge=0xd4c4a3,
 paint=0x218786,blue=0x185361,ivory=0xffe6bc,red=0xee4c29,copper=0xd57837,
 hide=0x813d25,glass=0x263e50
const sides=[-1,1]

// Use the same blade pitch, rim and drilled hub on and off the vehicle.
function rotor({turn,face,pipe},p){
 turn(p,[[-.054,.302,iron],[-.052,.364,steel],[.012,.371,ivory],
   [.038,.35,blue],[.038,.315,edge],[.024,.303,ink],[-.054,.302]],28)
 for(let i=0;i<13;i++){
   const a=i*2*PI/13
   const v=(r,h,d)=>p(r*cos(a+d),h,r*sin(a+d))
   const mid=[v(.086,.033,.07),v(.31,.016,.28)]
   face([v(.086,.002,0),v(.31,-.029,.11),mid[1],mid[0]],steel)
   face([mid[0],mid[1],v(.31,.008,.486),v(.091,.048,.36)],iron)
 }
 turn(p,[[-.052,.092,iron],[.034,.105,copper],[.072,.086,ink],
   [.072,.055,steel],[.09,.041,iron],[.09,.001]],12)
 for(let i=0;i<6;i++){
   const a=i*PI/3,x=.071*cos(a),z=.071*sin(a)
   pipe([p(x,.071,z),p(x,.08,z)],.008,edge,5)
 }
}

// The exposed stator stays bolted to the airframe. Its centre shaft
// lines up with the removable hub on the cart.
function ducts(body,loose){
 const {turn,pipe,face,join,box}=body
 for(const s of sides){
   const p=(x,h,z)=>[s*h,.724+x,-.999+z]
   turn(p,[[.135,.244,blue],[.265,.364,paint],[.376,.406,ivory],
     [.437,.406,steel],[.468,.385,ink],[.468,.367,iron],[.294,.348,ink],
     [.269,.318,iron],[.269,.001]],28)
   if(s<0){
     rotor(body,(x,h,z)=>p(x,.44+h,-z))
     continue
   }
   rotor(loose,(x,h,z)=>[x,h,z])
   turn(p,[[.26,.296,ink],[.307,.294,iron],[.308,.145,ink],[.275,.143]],24)
   // Flat copper windings visible in the empty duct.
   for(let i=0;i<12;i++){
     const a=i*PI/6
     const rib=(u,h)=>[.158,.295].map(r=>p(r*cos(a+u),h,r*sin(a+u)))
     const loop=u=>[...rib(u,.295),...rib(u,.369).reverse()]
     const l=loop(-.178),r=loop(.178)
     join(l,r,i===3||i===9?steel:copper)
     face(l,hide);face(r,hide)
     for(const f of [.195,.25]){
       const corner=(r,t)=>p(r*cos(a+t),.37,r*sin(a+t))
       face([corner(f,-.18),corner(f,.18),corner(f+.013,.18),corner(f+.013,-.18)],hide)
     }
   }
   turn(p,[[.259,.118,iron],[.36,.136,steel],[.386,.119,ink],
     [.386,.063,steel],[.492,.052,edge],[.507,.044,ink],[.507,.001]],12)
   for(let i=0;i<8;i++){
     const a=i*PI/4,x=.386*cos(a),z=.386*sin(a)
     pipe([p(x,.463,z),p(x,.483,z)],.015,iron,6)
   }
 }
 box(0,.69,-.98,.486,.509,.531,iron)
 const jet=(x,h,z)=>[x,.444+h,-1.05+z+.47*h]
 turn(jet,[[.183,.23,ink],[-.06,.28,steel],[-.111,.28,blue],
   [-.129,.235,ink],[-.02,.18,iron],[-.02,.001]],16)
}

// Two long, independently faired steering forks. A flat at z=1.08
// seats each one inside the hoist webbing, above the loose power leads.
function forks({join,face,pipe,plate}){
 for(const s of sides){
   let last,colour
   for(const [z,x,w,lo,hi,c] of [
     [.31,.17,.061,.64,1.04,blue],[.61,.209,.13,.55,1.178,paint],
     [.92,.232,.143,.546,1.106,ivory],[1.12,.244,.128,.545,1.026,paint],
     [1.47,.244,.094,.585,.842,red],[1.61,.221,.077,.619,.775,ivory],
     [1.76,.191,.043,.62,.733,iron]
   ]){
     const ring=[[x-w,lo+.051],[x-w,hi-.052],[x-.55*w,hi],[x+.43*w,hi],
       [x+w,hi-.027],[x+w,lo+.022],[x+.53*w,lo],[x-.6*w,lo]]
       .map(([u,h])=>[s*u,h,z])
     if(last)join(last,ring,i=>i===0||i===6?ink:i===5||i===7?blue:colour)
     else face(ring,blue)
     last=ring;colour=c
   }
   face(last,ink)
   const side=(x,w,shape,c)=>plate(s*x,s*w,shape,c)
   side(.312,.073,[[.492,.75],[.604,1.093],[.86,1.058],[1.015,.891],
     [.92,.67],[.69,.618]],blue)
   side(.385,.008,[[.527,.766],[.625,1.065],[.851,1.03],[.984,.89],[.895,.705],[.684,.652]],paint)
   // Stencilled racing number, set forward of the rider's knee.
   const seven=[[.626,.981],[.883,.981],[.883,.923],[.756,.734],
     [.664,.734],[.796,.918],[.626,.918]]
   side(.394,.004,seven.map(([z,h])=>[s>0?1.51-z:z,h]),ivory)
   for(const [z,y] of [[.59,.759],[.89,.759],[.838,1.005]]){
     pipe([[s*.388,y,z],[s*.404,y,z]],.015,edge,6)
   }
   // Stainless rub strip and recessed amber running lenses.
   pipe([[s*.283,.573,.51],[s*.33,.548,.83],[s*.31,.548,1.12],
     [s*.29,.588,1.46],[s*.225,.641,1.723]],.021,steel,6)
   const pane=(u,v,c,d=0)=>{
     const f=(z,h)=>[s*(.377-.097*(z-1.12)+d),.65+h+(1.47-z)*.226,z]
     face([f(u,0),f(v,0),f(v,.069),f(u,.069)],c)
   }
   pane(1.185,1.465,ink)
   for(let i=0;i<3;i++)pane(1.209+.081*i,1.259+.081*i,0xffbf62,.003)
 }
}

// The saddle hangs between a high tail and a short headstock. Exposed
// trusses carry the ducts and leave the drive pack accessible below it.
function frame({plate,box,pipe,turn}){
 plate(-.143,.286,[[-1.5,.999],[-1.5,1.322],[-1.089,1.285],[-.593,1.006],
   [-.327,.9],[.197,.9],[.42,1.05],[.652,1.081],[.715,.524],[.296,.498],
   [.23,.771],[-.398,.759],[-.752,.56],[-.98,.83]],ink)
 plate(-.167,.334,[[-.041,.536],[-.091,.809],[.26,.929],[.485,.858],
   [.59,.53],[.268,.36],[.03,.398]],iron)
 for(const s of sides){
   const line=(path,r,c,n=7)=>pipe(path.map(([x,y,z])=>[s*x,y,z]),r,c,n)
   const panel=(x,d,q,c)=>plate(s*x,s*d,q,c)
   line([[.166,.847,-.971],[.248,.69,-.527],[.27,.553,-.225],
     [.27,.553,.704],[.306,.764,.841]],.043,steel)
   line([[.231,.769,-.561],[.22,.866,-.375],[.221,.866,.244],
     [.254,.655,.403],[.27,.553,.663]],.037,red)
   line([[.222,.863,-.357],[.27,.553,-.152],[.22,.866,.077]],.027,red)
   for(const z of [-.181,.319]){
     line([[.126,.514,z],[.283,.514,z],[.386,.552,z]],.028,steel)
     line([[.32,.53,z],[.42,.568,z]],.035,tyre)
   }
   for(let j=0;j<3;j++){
     const y=.407+.044*j
     line([[.141,y,-.014],[.185,y,.23],[.189,y+.116,.414],[.187,y+.32,.424]],.018,copper)
   }
   turn((x,y,z)=>[s*y,.696+x,.149+z],[[.13,.166,ink],[.198,.166,steel],
     [.212,.137,blue],[.212,.099,ink],[.219,.093,copper],[.22,.001]],12)
   for(let i=0;i<6;i++){
     const a=i*PI/3
     line([[.211,.696+.119*cos(a),.149+.119*sin(a)],
       [.226,.696+.119*cos(a),.149+.119*sin(a)]],.014,edge,6)
   }
   panel(.23,.034,[[-.702,.808],[-.632,1.081],[-.306,.965],[-.52,.75]],ivory)
   for(let j=0;j<3;j++){
     const z=-.613+.061*j
     panel(.265,.005,[[z,.968],[z+.036,.953],[z+.004,.845],[z-.034,.84]],ink)
   }
   // Paired swept tail fins and the small unpowered brake lenses below.
   panel(.146,.099,[[-1.57,1.13],[-1.59,1.415],[-1.28,1.392],[-.907,1.226],
     [-.599,1.031],[-.772,.966],[-1.254,1.133]],blue)
   panel(.246,.019,[[-1.596,1.29],[-1.61,1.457],[-1.248,1.41],[-.693,1.074],
     [-.962,1.105],[-1.268,1.235]],paint)
   panel(.266,.006,[[-1.471,1.421],[-1.318,1.398],[-1.188,1.224],[-1.27,1.25],[-1.359,1.27]],ivory)
   panel(.266,.006,[[-1.549,1.434],[-1.502,1.427],[-1.387,1.272],[-1.44,1.281]],red)
   box(s*.209,1.197,-1.568,.057,.071,.06,red)
   box(s*.15,1.225,-1.513,.079,.2,.052,iron)
   for(const y of [1.17,1.277])line([[.15,y,-1.497],[.15,y,-1.558]],.039,copper)
 }
}

function cockpit({plate,pipe,join,box,face}){
 // A narrow, ribbed leather solo seat with a raised backstop.
 plate(-.191,.382,[[-.898,1.213],[-.8,1.247],[-.527,1.069],[-.287,1.017],
   [.104,1.02],[.26,1.064],[.247,.907],[-.369,.908],[-.627,.99]],tyre)
 for(let i=0;i<10;i++){
   const z=-.793+.102*i
   const top=a=>1.023+.616*Math.max(0,-a-.44)+.21*Math.max(0,a-.067)
   const seam=t=>[[-.187,-.048],[-.161,.002],[-.095,.018],[.095,.018],
     [.161,.002],[.187,-.048]].map(([x,y])=>[x,top(t)+y,t])
   const a=seam(z),b=seam(z+.096)
   join(a,b,hide,false);face(a,tyre);face(b,tyre)
 }
 plate(-.173,.346,[[.19,.895],[.17,1.052],[.376,1.201],[.659,1.202],
    [.953,.906],[.818,.679],[.498,.781]],blue)
 for(const s of sides){
   pipe([[0,1.192,.515],[s*.146,1.304,.399],[s*.456,1.287,.262]],.024,steel)
   pipe([[s*.288,1.296,.337],[s*.477,1.285,.254]],.033,tyre)
   pipe([[s*.277,1.296,.35],[s*.342,1.269,.383],[s*.453,1.26,.339]],.012,edge)
   pipe([[s*.251,1.3,.357],[s*.309,1.147,.401],[s*.24,1.022,.605]],.012,ink)
   box(s*.26,1.297,.348,.051,.085,.077,iron)
   box(s*.26,1.341,.327,.032,.011,.035,red)
   plate(s*.176,s*.061,[[.207,1.009],[.249,1.1],[.396,1.169],[.636,1.121],
     [.588,.778],[.349,.833]],ivory)
 }
 box(0,1.202,.506,.196,.072,.173,ink)
 box(0,1.212,.417,.151,.037,.014,steel)
 // A smoked wind deflector, raked away from the two open steering yokes.
 const lip=[[-.226,1.082,.632],[-.156,1.142,.836],[0,1.131,.916],
    [.156,1.142,.836],[.226,1.082,.632]]
 const rim=[[-.203,1.225,.399],[-.137,1.434,.455],[0,1.493,.473],
    [.137,1.434,.455],[.203,1.225,.399]]
 join(lip,rim,i=>i===0||i===3?ink:glass,false)
 pipe(rim,.012,steel,5)
 for(const i of [0,4])pipe([lip[i],rim[i]],.022,iron,6)
}

export function interceptor(parent){
 const body=batch(),loose=batch()
 frame(body)
 ducts(body,loose)
 forks(body)
 cockpit(body)
 const enamel=new T.MeshLambertMaterial({vertexColors:true,map:patina(),side:T.DoubleSide})
 // These two meshes sit outside the repair bay's static geometry batch.
 softOccluder(enamel)
 const bike=body.mesh(parent,'Tarn S7 • service stand',enamel)
 const turbine=loose.mesh(parent,'Tarn S7 • rotor on cart',enamel)
 bike.castShadow=turbine.castShadow=true
 return {bike,turbine}
}
