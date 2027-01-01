import {count,pitch,length,cabinZ,mid} from './layout.js'
import {hatch} from './doors.js'
import {cabin} from './cabin.js'

// Transverse sections run along the barracks. Positive local Z faces
// the court and the window housings step outward from the inclined roof.
function section(room,x,w,profile,m,r=.012){
 const o=room.poly(profile,-x-w/2,-x+w/2,m,r)
 o.rotation.y=-Math.PI/2
 return o
}
function apartment(room,variant,i,s){
 const {box,solid,flare,shadow}=room
 const open=variant>=0
 const w=1.23,h=2.96
 for(const s of [-1,1]){
   box(s*(3+w)/2,1.99,-.221,3-w,3.98,.442,'wall')
   solid(s*w,s*3,0,3.98,-.445,0)
 }
 box(0,(3.98+h)/2,-.22,2*w,3.98-h,.44,'wall')
 solid(-w,w,h,3.98,-.44,0)
 hatch(room,2*w,h,open)
 if(open){
   box(0,-.145,-3.25,5.99,.29,6.5,'floor')
   solid(-3,3,-.29,0,-6.5,0,'deck')
   box(0,4.016,-3.404,6,.23,6.09,'roof')
   solid(-3,3,3.9,4.14,-6.45,-.44)
   box(0,1.95,-6.57,5.99,3.9,.24,'wall')
   solid(-3,3,0,4,-6.69,-6.45)
   for(const s of [-1,1]){
     box(s*2.895,1.95,-3.449,.21,3.9,6.01,'wall')
     solid(s*2.79,s*3,0,4,-6.5,-.44)
     box(s*2.75,.12,-3.45,.09,.24,6,'metal')
     box(s*2.736,.236,-3.45,.11,.016,6,'copper')
   }
   for(let i=-1;i<=1;i++)box(i*1.37,.004,-3.45,.018,.006,6,'seal')
   for(let i=1;i<=4;i++)box(0,.004,-1.32*i,5.58,.006,.015,'seal')
   box(0,.008,-.17,w*2,.016,.34,'bronze')
   flare(0,.031,.46,2.77,3.86,0xff8a37,.29,true)
   room.point(0,2.34,-.88,6.7,4.9)
   cabin(room,variant)
 }
 // Angled wing armour. The dark seams are physical panel breaks.
 for(const s of [-1,1]){
   const x=s*1.5
   section(room,x,2.986,[[.94,3.75],[1.42,3.93],[.19,5.21],[-.68,5.21],[-.68,3.75]],'wine',.006)
   section(room,x,2.974,[[1.445,3.94],[1.399,3.938],[.164,5.218],[.21,5.221]],'red',.003)
 }
 section(room,0,5.982,[[.16,5.23],[.16,5.34],[-1.92,7],[-6.6,7],[-6.6,4.15],[-.36,4.15]],'roof')
 box(0,3.726,.43,5.99,.147,1.37,'metal')
 box(0,3.61,.187,5.99,.069,.38,'seal')
 box(0,5.267,.141,5.996,.097,.115,'blade')
 // Each blind upper storey has a recessed band of four inset panes.
 section(room,0,4.77,[[.05,5.32],[-.43,6.63],[-1.03,6.81],[-2.4,6.81],[-2.4,5.28]],'metal')
 section(room,0,4.52,[[.11,5.39],[-.32,6.542],[-.51,6.542],[-.12,5.39]],'deep')
 for(let i=-2;i<2;i++){
   const x=(i+.5)*1.097
   section(room,x,1.037,[[.113,5.475],[-.26,6.455],[-.32,6.455],[.043,5.475]],'tint',0)
   section(room,x,1.011,[[.11,5.547],[.055,5.692],[-.07,5.692],[.025,5.54]],'window',0)
   section(room,x,.99,[[.108,5.58],[.09,5.63],[.03,5.63],[.03,5.58]],'filament',0)
   flare(x,5.64,.149,1.39,.86,0xff8629,.31)
 }
 box(0,6.69,-.52,4.87,.086,.236,'edge')
 box(0,6.744,-.51,4.865,.023,.211,'bronze')
 // A slim stationary service hatch and cast bench break up the bays.
 unitPlate(room,i+1+(s===1?count:0))
 if(i%4===0||i%4===3){
   const x=-2.035
   box(x,1.03,.064,.55,2.06,.135,'graphite')
   box(x,1.029,.144,.46,1.962,.036,'locker')
   for(let j=0;j<4;j++)box(x,1.73-j*.065,.168,.296,.026,.027,'seal')
   box(x+.128,1.21,.187,.041,.23,.053,'bronze')
   box(x,.53,.186,.267,.042,.049,'copper')
   solid(x-.275,x+.275,0,2.06,0,.184)
 }
 shadow(0,.002,.183,6.4,1.62,0,.75)
}
function buttress({box,solid,shadow,...room},x){
 section(room,x,.36,[[.05,0],[.83,0],[.13,3.72],[-.3,3.72],[-.3,0]],'metal')
 section(room,x,.394,[[.848,0],[.875,0],[.154,3.714],[.109,3.712]],'blade',.003)
 box(x,.264,.419,.52,.526,1.005,'side')
 box(x,.535,.413,.55,.06,.98,'copper')
 box(x,3.508,.171,.544,.32,.534,'blade')
 solid(x-.25,x+.25,0,3.7,-.25,.865)
 shadow(x,0,.622,1.37,1.62,0,.8)
}
function bench({box,solid,poly,shadow},x){
 box(x,.517,.3,1.43,.106,.57,'graphite')
 box(x,.571,.31,1.416,.016,.548,'alloy')
 for(const sign of [-1,1]){
   const p=poly([[0,.1],[.48,.44],[.48,.49],[0,.49]],-.061,.061,'seal')
   p.rotation.y=-Math.PI/2;p.position.x=x+sign*.528
 }
 solid(x-.72,x+.72,0,.58,0,.6,'deck')
 shadow(x,.001,.354,2.14,1.29)
}

// Slim stamped door numbers make the longer corridors navigable without HUD labels.
function unitPlate({box},number){
 const x=1.814
 box(x,1.57,.036,.58,.394,.077,'graphite')
 box(x,1.57,.083,.525,.328,.022,'console')
 box(x-.271,1.57,.089,.035,.376,.025,'wine')
 const segments=[0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f]
 const bars=[[0,.105],[.058,.052],[.058,-.052],[0,-.105],[-.058,-.052],[-.058,.052],[0,0]]
 for(const j of [0,1]){
   const digit=segments[j?number%10:Math.floor(number/10)]
   bars.forEach(([a,b],k)=>{
     if(digit&(1<<k))box(x+(j-.5)*.19+a,1.57+b,.099,a?.022:.108,a?.09:.021,.012,'bronze')
   })
 }
}

export function wings(ctx){
 const half=length/2
 for(const s of [-1,1]){
   const turn=-s*Math.PI/2,side=ctx.local(13.5*s,0,mid,turn)
   const open=s<0?[0,7]:[10,2]
   for(let i=0;i<count;i++){
     const z=cabinZ(i)
     const room=ctx.local(13.5*s,0,z,turn)
     apartment(room,open.indexOf(i),i,s)
     if(i%4===1||i%4===2)bench(room,-2)
     if(i%2===0){
       ctx.point(s*11.43,3.26,z-3,12.5,9.1,0xffb774)
       ctx.flare(11.62*s,.033,z-3,4.78,6.4,0xfc934a,.154,true)
     }
   }
   for(let i=0;i<=count;i++){
     const x=s*(half-i*pitch)
     // Recess the end support to keep the stair approach clear.
     if(!i||i===count)buttress(ctx.local(14.1*s,0,mid,turn),x)
     else buttress(side,x)
     if(i>0&&i<count&&i%4===0){
       side.box(x,4.52,1.14,.53,1.76,.36,'graphite').rotation.x=-.78
       side.box(x,4.44,1.39,.397,1.47,.101,'wine').rotation.x=-.78
       side.box(x,3.6,1.57,.5,.28,.34,'seal')
       for(let k=0;k<=i/4;k++)side.box(x+(k-i/8)*.119,3.6,1.76,.058,.149,.045,'light')
     }
   }
   side.box(0,2,-6.86,length,4,.36,'wall')
   for(const e of [-1,1]){
     side.box(e*(half+.055),2,-3.38,.114,4,6.95,'wall')
     side.solid(e*(half-.002),e*(half+.112),0,7,-7,0)
     side.box(e*(half+.135),4.95,-3.02,.046,1.85,5.12,'side')
     for(let i=0;i<3;i++)side.box(e*(half+.172),4.47,-1.76-i*.29,.044,.38,.161,'light')
   }
 }
}
