import {Group,MathUtils} from 'three'
import {roomKit} from './kit.js'
import {batch} from '../temple/index.js'
import {low} from './decks.js'

const sides=[-1,1],X=40,Z=10
const {abs}=Math
// Build the car and the four telescoping safety bars at zero elevation.
// The range tree and player solids translate with their visible steelwork.
function component(ctx,bodies){
 const body=new Group()
 ctx.scene.add(body)
 bodies.push(body)
 const shapes=[]
 const frame=roomKit(ctx.scene,body,ctx.mat).local(X,0,Z)
 function solid(x0,x1,y0,y1,z0,z1,kind){
   const box=ctx.solid(x0+X,x1+X,y0,y1,z0+Z,z1+Z,kind)
   shapes.push({box,y0,y1})
 }
 function position(y){
   body.position.y=y
   for(const {box,y0,y1} of shapes){
     box.y0=y+y0
     box.y1=y+y1
   }
 }
 return {...frame,body,solid,position}
}

function buildCar({box,slab,solid,mesh,T,body}){
 const deck=(w,cut,a,b,m)=>slab([[-w+cut,-w],[w-cut,-w],[w,-w+cut],[w,w-cut],
   [w-cut,w],[-w+cut,w],[-w,w-cut],[-w,-w+cut]],a,b,m,.008)
 deck(2.79,.47,-.91,-.38,'roof')
 deck(2.92,.34,-.66,-.43,'wine')
 deck(2.99,.24,-.46,-.12,'graphite')
 deck(3,.19,-.137,-.02,'metal')
 deck(2.876,.225,-.034,0,'floor')
 solid(-3,3,-.91,0,-3,3,'deck')
 for(let i=-2;i<=2;i++){
   box(i*1.04,.002,0,.014,.004,5.73,'seal')
   box(0,.002,i*1.04,5.73,.004,.014,'seal')
 }
 for(const s of sides){
   box(s*2.369,.005,0,.038,.01,4.78,'bronze')
   box(0,.005,s*2.369,4.78,.01,.038,'bronze')
   box(0,-.007,s*2.925,4.38,.026,.136,'copper')
   box(s*2.984,-.314,0,.06,.308,4.65,'wine')
   box(s*2.927,-.542,0,.05,.041,4.33,'bronze')
   box(s*2.84,.99,0,.108,.126,5.31,'metal')
   box(s*2.84,1.061,0,.114,.035,5.31,'bronze')
   box(s*2.84,.451,0,.061,.063,5.31,'blade')
   solid(s*2.78,s*2.95,0,1.08,-2.78,2.78)
   for(const d of sides){
     box(s*2.84,.49,d*1.02,.088,.99,.112,'blade')
     const x=s*2.67,z=d*2.67
     box(x,.14,z,.626,1.626,.626,'graphite')
     box(x,.74,z,.671,.174,.672,'metal')
     box(x,.85,z,.675,.042,.675,'copper')
     for(const face of sides){
       box(x,.26,z+.313*face,.45,.36,.035,'seal')
       for(const k of [-1,0,1])box(x+.104*k,.26,z+.337*face,.058,.215,.02,'light')
       box(x+face*.318,.241,z,.018,.506,.218,'wine')
     }
     // Paired sheaves on each suspension point with recessed axle caps.
     for(const j of [-1,1]){
       const disk=(r,dx,w,m)=>{
         const o=mesh(new T.CylinderGeometry(r,r,w,14),m)
         o.rotation.z=Math.PI/2
         o.position.set(x+j*dx,1.097,z)
       }
       disk(.322,.153,.181,'metal')
       disk(.24,.251,.031,'seal')
       disk(.139,.274,.051,'copper')
       disk(.073,.308,.031,'graphite')
       const cable=mesh(new T.CylinderGeometry(.047,.047,37,9),'graphite')
       cable.position.set(x+j*.153,19.613,z+d*.25)
       box(x+j*.153,1.57,z+d*.25,.143,.291,.129,'blade')
       box(x+j*.153,1.714,z+d*.25,.145,.037,.132,'bronze')
     }
     solid(x-.325,x+.325,0,1.44,z-.325,z+.325)
   }
 }
 batch(body)
}

function barrier(ctx,bodies,z){
 const {body,box,solid,position}=component(ctx,bodies)
 box(0,.87,z,4.54,.144,.115,'graphite')
 box(0,.955,z,4.558,.034,.128,'bronze')
 box(0,.39,z,4.54,.065,.087,'metal')
 for(const s of sides){
   box(2.193*s,.47,z,.108,.94,.122,'metal')
   box(1.12*s,.87,z,.41,.07,.123,'light')
 }
 solid(-2.26,2.26,0,.99,z-.062,z+.062)
 batch(body)
 return (y,amount)=>{
   body.visible=amount>0
   position(y-(1-amount)*1.002)
 }
}

export function keepLift(ctx,audio){
 const bodies=[],car=component(ctx,bodies),gates=[]
 buildCar(car)
 const dock=ctx.local(X,0,Z)
 for(const s of sides){
   const y=s>0?low:0,z=s*4,x=s*1.68
   gates.push({y,edge:barrier(ctx,bodies,s*3.22),rail:barrier(ctx,bodies,s*2.826)})
   dock.box(0,y+.003,s*3.43,4.29,.01,.078,'bronze')
   dock.box(x,y+.092,z,.48,.184,.425,'graphite')
   dock.box(x,y+.568,z,.316,1.064,.281,'blade')
   dock.box(x,y+1.077,z,.44,.434,.405,'metal')
   dock.box(x,y+1.331,z,.465,.103,.44,'copper')
   for(const f of sides){
     dock.box(x,y+1.086,z+f*.208,.349,.31,.025,'seal')
     for(const j of sides)
       dock.beam([x,y+1.086+s*.067,z+f*.231],[x+j*.107,y+1.086-s*.042,z+f*.231],.047,.034,'light')
     dock.flare(x,y+1.086,z+f*.238,.83,.72,0xff9024,.44)
   }
   dock.solid(x-.23,x+.23,y,y+1.4,z-.226,z+.226)
 }
 const close=.41,travel=2.95,duration=travel+close*2
 let height,from,to,time
 function pose(y,seal){
   car.position(y)
   for(const gate of gates){
     const amount=gate.y===y?seal:1
     gate.edge(gate.y,amount)
     gate.rail(y,amount)
   }
   height=y
 }
 function reset(){time=duration;from=to=low;pose(low,0)}
 function moving(){return time<duration}
 function prompt(p,g){
   if(!g.grounded||g.roll||g.climb||g.dash||g.slash||moving())return ''
   const x=p.x-X,z=p.z-Z
   if(abs(x)<2.56&&abs(z)<2.29&&abs(p.y-height)<.08)
     return height===low?'E   Ride up to captain’s walk':'E   Ride down to the mess'
   const s=z>0?1:-1,dockY=s>0?low:0
   if(abs(x)<2.2&&abs(z)>3&&abs(z)<5.88&&abs(p.y-dockY)<.08&&height!==dockY)
     return 'E   Call lift'
   return ''
 }
 function sound(arriving){
   if(!audio.ctx||audio.paused||audio.muted)return
   const t=audio.ctx.currentTime
   audio.hiss(audio.fx,t,arriving?520:190,137,.36,.085)
   audio.note(audio.fx,t,'triangle',arriving?164:55,arriving?86:98,.44,.091)
   if(!arriving)audio.note(audio.fx,t+.31,'sine',48,65,travel,.058)
 }
 function start(){
   if(moving())return
   time=0;from=height;to=from===low?0:low
   sound(false)
 }
 function advance(dt,p,g){
   if(!moving())return
   const nextTime=Math.min(duration,time+dt)
   const t=MathUtils.smoothstep(nextTime,close,close+travel)
   const y=t===1?to:from+(to-from)*t
   const aboard=abs(p.x-X)<=3&&abs(p.z-Z)<=3
   if(aboard){
     if(g.grounded&&abs(p.y-height)<.03)p.y=g.floor=y
     else if(p.y>=height&&p.y<y)p.y=y
   }
   time=nextTime
   pose(y,MathUtils.smoothstep(Math.min(time,duration-time),0,close))
   if(!moving())sound(true)
 }
 return {bodies,prompt,start,advance,reset}
}
