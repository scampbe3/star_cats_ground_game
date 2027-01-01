import {Group,MathUtils} from 'three'
import {batch} from '../temple/index.js'
import {roomKit} from './kit.js'
import {mid,farEnd} from './layout.js'
import {low} from './decks.js'
import {bulkheadZ,hatch} from './doors.js'

const sides=[-1,1],upperZ=-9.85
// Vertical arrows mark the lift. The stack of trays identifies the
// ration court. Both ends of a passage carry the same illuminated stamp.
function stamp({box,beam},x,z,lift){
 const y=1.63
 box(x,y,z,.583,.784,.058,'graphite')
 box(x,y,z+.034,.5,.7,.018,'console')
 const line=(u,v,a,b)=>beam([x+u,y+v,z+.055],[x+a,y+b,z+.055],.033,.024,'light')
 for(const s of sides){
   if(lift){
     line(0,.211*s,-.133,.078*s)
     line(0,.211*s,.133,.078*s)
   }else{
     line(s*.162,-.123,s*.133,-.175)
     line(s*.162,.048,s*.133,-.004)
     line(s*.162,.219,s*.133,.167)
   }
 }
 if(!lift)for(let i=-1;i<=1;i++)line(-.14,.171*i,.14,.171*i)
}

function passage(ctx,s,upper){
 const z=upper?upperZ:mid,y=upper?0:low,x=upper?15.6:7.845
 const end=22-x,run=22-(upper?15.6:7.9)
 const face=ctx.local(s*x,y,z,-s*Math.PI/2)
 const {box,solid,poly,flare,point}=face
 hatch(face,3.18,2.84,true)
 // Return jambs sit on the district side, beyond the last corridor rib.
 const portal=ctx.local(s<0?-22.39:22,y,z,s*Math.PI/2)
 for(const d of sides){
   portal.box(d*1.843,1.61,.088,.285,3.22,.251,'metal')
   portal.box(d*1.739,1.54,.229,.054,3.08,.044,'copper')
   portal.box(d*1.881,.31,.159,.38,.62,.307,'blade')
   portal.box(d*1.891,1.69,.222,.105,.81,.051,'seal')
   portal.box(d*1.891,1.69,.257,.057,.62,.026,'light')
   portal.poly([[d*1.7,2.51],[d*1.7,3.13],[d*1.055,3.13]],-.08,.18,'blade',.007)
 }
 portal.box(0,3.276,.084,3.98,.312,.255,'metal')
 portal.box(0,3.281,.217,1.6,.218,.037,'graphite')
 for(let j=-1;j<=1;j++)portal.box(j*.162,3.29,.246,.084,.149,.036,'light')
 portal.flare(0,3.29,.291,1.8,.79,0xff862a,.38)
 if(upper){
   const a=s*(bulkheadZ-z),b=s*(farEnd-z)
   for(const [u,v] of [[a,-1.59*s],[1.59*s,b]]){
     const w=Math.abs(v-u)
     box((u+v)/2,3,-.25,w,14,.5,'wall')
     solid(u,v,-4,10,-.5,0)
   }
   box(0,6.92,-.25,3.18,8.16,.5,'wall')
   solid(-1.59,1.59,2.84,11,-.5,0)
   for(const d of sides){
     box(d*2.35,2.1,.022,1.02,3.98,.078,'graphite')
     box(d*2.35,2.1,.071,.917,3.86,.033,'side')
     box(d*2.35,.47,.093,.916,.121,.029,'wine')
     for(let i=0;i<4;i++)box(d*2.35,3.24+i*.092,.096,.686,.041,.035,'metal')
     stamp(face,d*2.35,.095,s>0)
   }
 }else{
   // Short vertical strips at the bridge mouths pick out the two routes.
   for(const d of sides){
     box(d*2.297,1.53,-.019,.847,2.846,.106,'graphite')
     box(d*2.297,1.53,.048,.752,2.746,.045,'panel')
     stamp(face,d*2.297,.071,s>0)
   }
 }
 const start=end-run,center=-(end+start)*.5
 box(0,-.15,center,3.4,.3,run,'floor')
 solid(-1.7,1.7,-.3,0,-end,-start,'deck')
 box(0,3.21,center,3.76,.18,run,'roof')
 solid(-1.9,1.9,3.12,3.3,-end,-start)
 box(0,.008,-.2,3.16,.016,.37,'copper')
 box(0,.008,-end+.075,3.4,.016,.15,'copper')
 const bays=upper?2:4,pitch=(end-.5)/bays
 for(const d of sides){
   const m=-(end+.44)/2
   box(d*1.81,1.57,m,.22,3.14,end-.44,'side')
   solid(d*1.7,d*1.92,0,3.14,-end,-.44)
   box(d*1.635,.193,m,.163,.386,end-.44,'graphite')
   box(d*1.626,.39,m,.172,.03,end-.44,'copper')
   box(d*1.25,.004,m,.021,.008,end-.44,'bronze')
   box(d*1.622,2.43,m,.17,.266,end-.44,'wine')
   box(d*1.61,2.296,m,.186,.023,end-.44,'copper')
   solid(d*1.54,d*1.7,0,2.65,-end,-.44)
   poly([[d*1.697,2.5],[d*1.698,3.127],[d*1.031,3.127]],-end,-.44,'metal',.005)
 }
 for(let i=0;i<bays;i++){
   const v=-.5-i*pitch,w=v-pitch/2
   for(const d of sides){
     box(1.651*d,1.341,w,.079,1.772,pitch-.21,'wall')
     box(1.6*d,1.35,w,.027,.036,pitch-.27,'metal')
     box(d*1.577,1.248,v,.17,2.49,.147,'metal')
     box(d*1.567,1.89,v,.226,.39,.161,'seal')
     box(d*1.451,1.89,v,.02,.236,.07,'ember')
     box(d*1.25,.008,w,.055,.014,.46,'light')
     flare(d*1.25,.026,w,.47,1.16,0xff902d,.29,true)
   }
   box(0,.003,w,3.17,.006,.017,'seal')
   box(0,.003,v,3.17,.006,.016,'seal')
   box(0,3.048,v,2.37,.166,.159,'blade')
   box(0,3.074,w,1.813,.102,.413,'seal')
   box(0,3.005,w,1.502,.056,.242,'copper')
   box(0,2.977,w,1.361,.024,.151,'light')
   flare(0,2.955,w,2.86,1.24,0xffaf5a,.37,true)
   if(i%2===0)point(0,2.45,w-.82,5.8,5.4,0xffc48b)
 }
}

// The two lower hatches retract into the wall as Rose approaches. Each
// leaf is built at its closed coordinates so collision probes translate
// by exactly the same amount as the visible panel.
export function passages(ctx,audio){
 const {scene,mat,solid}=ctx
 const leaves=[],doors=[]
 for(const s of sides){
   passage(ctx,s,true)
   passage(ctx,s,false)
   const panels=[]
   for(const d of sides){
     const body=new Group()
     const {box}=roomKit(scene,body,mat).local(s*8.068,low,mid,-s*Math.PI/2)
     box(d*.825,1.427,0,1.65,2.854,.226,'side')
     // Rebate the centre seam so even a straight shot down the axis
     // hits the closed hatch, including after the vertices are batched.
     if(d===1)box(0,1.42,0,.019,2.84,.237,'seal')
     for(const side of sides){
       box(d*.83,1.43,side*.122,1.534,2.708,.029,'wall')
       box(d*.035,1.43,side*.127,.042,2.84,.039,'copper')
       box(d*.18,1.411,side*.149,.138,.564,.046,'seal')
       box(d*.18,1.411,side*.177,.074,.43,.022,'light')
     }
     batch(body)
     scene.add(body)
     leaves.push(body)
     panels.push({body,sign:s*d,block:solid(s*7.89,s*8.25,low,low+2.85,mid,mid)})
   }
   doors.push({s,panels,t:0,open:false})
 }
 function pose(door){
   const h=1.65*MathUtils.smoothstep(door.t,0,1)
   for(const {body,sign,block} of door.panels){
     body.position.z=sign*h
     block.z0=mid+(sign>0?h:-1.65)
     block.z1=mid+(sign>0?1.65:-h)
     block.disabled=h>=1.59
   }
 }
 function advance(dt,p){
   for(const door of doors){
     const margin=door.open?.7:0
     const near=p.y<-.55&&p.y>low-.6&&Math.abs(p.x*door.s-8.068)<3.25+margin&&Math.abs(p.z-mid)<2.12+margin
     if(near!==door.open){
       door.open=near
       if(audio.ctx&&!audio.paused&&!audio.muted)
         audio.hiss(audio.fx,audio.ctx.currentTime,near?356:480,144,.34,.042)
     }
     const t=MathUtils.clamp(door.t+(near?dt:-dt)/.43,0,1)
     if(door.t!==t){door.t=t;pose(door)}
   }
 }
 function reset(){
   for(const door of doors){door.t=0;door.open=false;pose(door)}
 }
 return {leaves,advance,reset}
}
