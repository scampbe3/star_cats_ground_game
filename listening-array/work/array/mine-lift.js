import {MathUtils} from 'three'
import {offsetX,offsetZ} from './plains-bend.js'

const x=offsetX-65.5,z=offsetZ+1586.5,pit=9,travel=33,deck=.065
const tar=0x202529,iron=0x444749,scale=0x726f69,silver=0x99968d,
  oxide=0x934229,red=0xb6371e,ochre=0xc28126,yellow=0xefaa32,cream=0xe6cda0,glow=0xffd180
const sides=[-1,1],pass={cameraPass:true}
const {abs,max,min}=Math

// All coordinates relative to the centre of the well. The mesh batches
// and the ray / foot contacts use the same vertical displacement.
export function liftShaft({solid,k}){
 const pt=([u,h,v])=>[x+u,pit+h,z+v]
 const bounds=(l,r,b,h,n,s)=>[x+l,x+r,pit+b,pit+h,z+n,z+s]
 const box=(l,r,b,h,n,s,c,m='iron')=>k?.slab(...bounds(l,r,b,h,n,s),c,m)
 const rod=(a,b,w,c,n=6,m='iron')=>k?.beam(pt(a),pt(b),w,c,m,n,true)
 let moving=''
 const part=(id='')=>{moving=id;k?.group(id?'oreLift'+id:'plainMine')}
 const block=(l,r,b,h,n,s,c,flags,m)=>{
   box(l,r,b,h,n,s,c,m)
   solid?.(...bounds(l,r,b,h,n,s),moving?{...flags,hoist:moving}:flags)
 }
 // Concrete lining, the old gallery lintel and the scuffed rim.
 const wall=(l,r,n,s,b=-.2)=>block(l,r,b,33.016,n,s,0x5a5752,{step:true},'wall')
 wall(-5.5,-4.5,-5.5,5.5)
 wall(4.5,5.5,-5.5,5.5)
 wall(-4.5,4.5,4.5,5.5)
 wall(-4.5,-2.5,-5.5,-4.5)
 wall(3.5,4.5,-5.5,-4.5)
 wall(-2.5,3.5,-5.5,-4.5,4.71)
 // Riveted guide rails, grease tracks, junction boxes and a row of
 // recessed inspection lights. Several lamps have gone dark.
 for(const d of sides){
   const u=4.42*d
   for(const v of [-1.32,1.32]){
     box(u-.09,u+.09,0,33.21,v-.13,v+.13,tar)
     rod([4.27*d,0,v],[4.27*d,33.66,v],.082,silver)
   }
   for(let j=0;j<=8;j++){
     const y=.52+j*3.97
     box(u-.105,u+.105,y,y+.28,-4.49,4.49,j%3?iron:oxide)
     if(d>0)box(-4.49,4.49,y,y+.22,4.39,4.52,iron)
     if(d<0&&j>1)box(-4.49,4.49,y+.22,y+.4,-4.52,-4.39,iron)
     for(const v of [-1.32,1.32]){
       box(u-.2,u+.2,y-.063,y+.31,v-.19,v+.19,j%4?scale:ochre)
     }
     const p=d*2.76,lit=(j+(d>0?1:0))%3!==1
     box(p-.73,p+.73,y+.5,y+1.31,4.38,4.51,tar)
     for(let i=0;i<4;i++)box(p-.66,p+.66,y+.59+.167*i,y+.65+.167*i,4.31,4.4,scale)
     box(p-.71,p+.71,y+1.36,y+1.68,4.28,4.5,iron)
     box(p-.54,p+.54,y+1.42,y+1.57,4.255,4.29,lit?glow:oxide,lit?'lamp':'iron')
   }
   for(let i=0;i<2;i++){
     const u=d*(1.14+.29*i)
     rod([u,0,4.38],[u,33.5,4.38],.096,i?oxide:tar)
     for(let h=2.3;h<33;h+=4)rod([u,h,4.38],[u,h+.16,4.38],.138,scale)
   }
   for(let j=0;j<10;j++){
     const v=-4.2+j*.92
     box(v,v+.58,33.019,33.04,5*d-.17,5*d+.17,j%2?ochre:tar)
   }
   // Steel headframe at the high end. The cross rails support a
   // double drum, reduction gear and the projecting brake housing.
   for(const v of [-3.81,3.81]){
     block(4.8*d-.22,4.8*d+.22,33,38.7,v-.24,v+.24,iron,pass)
     box(4.8*d-.39,4.8*d+.39,33,33.66,v-.39,v+.39,oxide)
     rod([4.8*d,35.5,v],[4.8*d,38.4,v*.45],.21,ochre,4)
     rod([4.8*d,36.4,v],[2.8*d,38.56,v],.21,iron,4)
   }
   block(4.8*d-.27,4.8*d+.27,38.42,38.99,-4.5,4.5,oxide)
   block(-5.18,5.18,38.35,38.88,3.81*d-.27,3.81*d+.27,iron)
   {
     const v=.98*d
     box(-5.11,5.11,38.44,39.15,v-.18,v+.18,iron)
     box(-5.14,5.14,38.33,38.49,v-.3,v+.3,ochre)
   }
   const hub=3.47*d
   box(hub-1.02,hub+1.02,38.93,39.56,-1.31,1.31,oxide)
   rod([hub,39.81,-.9],[hub,39.81,.9],.79,tar,14)
   for(const v of [-.93,.93]){
     rod([hub,39.81,v-.09],[hub,39.81,v+.09],.95,ochre,12)
     rod([hub,39.81,v-.14],[hub,39.81,v+.14],.38,scale,10)
   }
   // The two cable runs hang just inboard of the wheels.
   for(const v of [-.33,.33]){
     part('Rope')
     rod([2.73*d,2.61,v],[2.73*d,39.81,v],.057,tar)
     part()
   }
   // Mesh screens around the well on the fort side.
   const screen=(a,b,c,e)=>{
     solid?.(...bounds(min(a,c)-.068,max(a,c)+.068,33.02,35.98,min(b,e)-.068,max(b,e)+.068),{cameraPass:'open'})
     for(const h of [33.19,34.07,35.8])rod([a,h,b],[c,h,e],.101,h===34.07?ochre:iron,4)
     const count=Math.ceil(Math.hypot(c-a,e-b)/.38)
     for(let j=0;j<=count;j++){
       const f=j/count,u=a+(c-a)*f,v=b+(e-b)*f
       rod([u,33.1,v],[u,35.86,v],j%6?.026:.081,j%6?scale:iron,4)
     }
   }
   screen(4.83*d,-4.72,4.83*d,4.72)
   screen(0,-4.76,4.83*d,-4.76)
   screen(4.83*d,4.72,2.23*d,4.72)
 }
 // Depth plates are read looking forward from the cage. A flash of
 // old cream paint every five metres makes the slow haul legible.
 const segments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
 for(let depth=5;depth<=30;depth+=5){
   const y=travel+1.8-depth
   box(-.83,.83,y-.78,y+.78,4.24,4.54,depth===5?oxide:iron)
   box(-.77,.77,y-.72,y+.72,4.2,4.25,tar)
   for(const d of sides){
     const u=.36*d
     const bars=segments[d>0?Math.floor(depth/10):depth%10]
     for(const [i,c] of [...'agd'].entries()){
       const h=y+.49*(1-i)
       if(bars.includes(c))box(u-.224,u+.224,h-.057,h+.057,4.17,4.21,cream)
     }
     for(const [i,c] of [...'bcfe'].entries()){
       const a=u+(i<2?-.22:.22),h=y+(i%2?-.25:.25)
       if(bars.includes(c))box(a-.053,a+.053,h-.197,h+.197,4.17,4.21,cream)
     }
     box(.84*d-.07,.84*d+.07,y-.72,y+.72,4.19,4.33,ochre)
   }
 }
 // Sliding steel grilles retract into slots in the sill. One opens
 // into the inspection tunnel, the other onto the yard opposite.
 for(const d of sides){
   const y=d<0?0:travel,v=d*4.7
   for(const side of sides){
     const u=side*2.18
     block(u-.17,u+.17,y,y+3.71,v-.21,v+.21,iron,pass)
     box(u-.24,u+.24,y+.04,y+.36,v-.27,v+.27,oxide)
     box(u-.19,u+.19,y+2.8,y+3.45,v-.24,v+.24,ochre)
   }
   block(-2.39,2.39,y+3.42,y+3.97,v-.27,v+.27,iron)
   box(-1.35,1.35,y+3.55,y+3.71,v-.31,v+.31,glow,'lamp')
   const u=d*2.19,q=v+d*.38
   box(u-.28,u+.28,y+.76,y+1.73,q-.17,q+.17,ochre)
   box(u-.22,u+.22,y+.84,y+1.65,q-.194,q+.194,tar)
   rod([u,y+1.16,q],[u,y+1.16,q+d*.245],.144,red,9)
   box(u-.126,u+.126,y+1.46,y+1.55,q-.213,q+.213,glow,'lit')
   if(d<0)block(2.33,3.5,0,4.5,-4.77,-4.5,oxide)
   part(d<0?'Lower':'Upper')
   solid?.(...bounds(-2.04,2.04,y,y+3.46,v-.1,v+.1),{hoist:moving,cameraPass:'open'})
   for(let i=-6;i<=6;i++){
     const u=i*.315
     box(u-.034,u+.034,y+.1,y+3.43,v-.048,v+.048,iron)
   }
   for(const h of [0,1.06,3.23])box(-2.04,2.04,y+h,y+h+.227,v-.081,v+.081,ochre)
   for(const w of sides)rod([w*1.95,y+3.26,v],[0,y+1.18,v],.092,oxide,4)
   for(let j=0;j<7;j++)box(-1.91+j*.59,-1.64+j*.59,y+1.064,y+1.283,v-.09,v+.09,tar)
   part()
 }

 // The cage is open above the deck. Worn chevrons, replacement plates
 // and two mismatched rails frame a wide passage for ore carriers.
 part('Car')
 block(-4.05,4.05,-.51,deck,-4.472,4.472,iron,{step:true})
 for(let i=-4;i<=4;i++){
   const v=.897*i
   for(const d of sides){
     const u=1.99*d
     box(u-1.973,u+1.973,deck,deck+.018,v-.435,v+.435,(i+d)%5?0x666360:0x78564a)
     for(const j of [-1.73,1.73])rod([u+j,deck,v+.3],[u+j,deck+.03,v+.3],.055,tar)
   }
 }
 for(const d of sides){
   const u=3.78*d
   block(u-.14,u+.14,deck,1.36,-4.31,4.31,iron,{cameraPass:'open'})
   box(u-.17,u+.17,1.36,1.46,-4.32,4.32,ochre)
   box(2.61*d-.055,2.61*d+.055,.082,.105,-4.31,4.31,yellow)
   for(let j=0;j<6;j++){
     const v=-3.8+j*1.45
     box(u-.16,u+.16,.13,1.25,v-.063,v+.063,oxide)
     rod([u,1.35,v],[u,2.36,v],.055,scale)
   }
   rod([u,2.36,-4.28],[u,2.36,4.28],.077,iron)
   for(const w of sides){
     const v=4.34*w
     const a=3.03*d
     block(a-.95,a+.95,deck,1.28,v-.09,v+.09,oxide,pass)
     box(a-.99,a+.99,1.28,1.37,v-.12,v+.12,ochre)
     for(let j=0;j<6;j++){
       const t=a-.71+j*.28
       box(t-.06,t+.06,.44,1.04,v-.102,v+.102,tar)
     }
     block(u-.18,u+.18,deck,3.06,v-.15,v+.15,iron,pass)
     box(u-.19,u+.19,2.78,3.02,v-.16,v+.16,glow,'lamp')
   }
   // Recessed winch shoes grip the guide rails. A cable fork transfers
   // each side's load into the underslung beams.
   block(u-.26,u+.26,deck,2.78,-.69,.69,tar,pass)
   box(u-.28,u+.28,1.46,2.68,-.58,.58,d>0?ochre:oxide)
   for(const w of sides){
     rod([u,1.79,.33*w],[2.73*d,2.72,.33*w],.15,silver,5)
     rod([2.73*d,2.56,.33*w],[2.73*d,3.06,.33*w],.115,iron)
     box(u-.5,u+.5,-.28,.46,1.32*w-.31,1.32*w+.31,tar)
   }
   box(-2,2,.084,.104,4.12*d-.145,4.12*d+.145,ochre)
   for(let i=0;i<6;i++)box(-1.84+.66*i,-1.52+.66*i,.104,.109,4.12*d-.14,4.12*d+.14,tar)
 }
 // Angled chevrons and the battered push-button cabinet.
 for(const d of sides)for(const w of sides)for(let j=0;j<2;j++){
   rod([0,.105,d*(2.69-j*.51)],[w*.69,.105,d*(2.25-j*.51)],.066,cream,4)
 }
 block(-3.58,-3.09,.08,1.75,-.47,.47,ochre,pass)
 box(-3.092,-3.06,.87,1.67,-.37,.37,tar)
 for(const w of sides)rod([-3.06,1.14,w*.159],[-3,1.14,w*.159],.11,w>0?glow:red,9,w>0?'lit':'iron')
 for(let i=0;i<5;i++)box(-3.06,-3.01,1.45,1.56,-.305+.128*i,-.22+.128*i,i===1?oxide:glow,i===1?'iron':'lit')
 part()
}

// The well has fixed XZ coverage. Its existing spatial bins and ray IDs
// stay valid on every floor, so only the heights need updating.
export function mineLift(runs,shapes,obstacles,walls,audio){
 const batches=runs.filter(([,key])=>key.startsWith('oreLift'))
 const contacts=shapes.filter(b=>b.hoist).map(b=>({b,h:b.h,base:b.base}))
 const floor=contacts.find(({b})=>b.hoist==='Car'&&b.step).b
 const parked=shapes.filter(b=>b.bike)
 const door=.85,journey=13.8,ramp=1.55,duration=2*door+journey
 const offset={Car:0,Lower:0,Upper:0}
 let upper=false,moving=false,elapsed=0
 function heights(b,base,h){
   const box=obstacles[b.id]
   box.min.y=b.base=base
   box.max.y=b.h=h
   walls[b.id].copy(box).expandByScalar(.17)
 }
 // Equipment advances in smaller steps than the car. Sample the same
 // drive curve for a contact earlier in this frame or a predicted bounce.
 function shift(part,t){
   if(part==='Car'){
     const y=rise(MathUtils.clamp(t-door,0,journey))
     return upper?travel-y:y
   }
   const opening=(part==='Upper')!==upper
   return -3.49*(opening?MathUtils.smoothstep(t,duration-door,duration):1-MathUtils.smoothstep(t,0,door))
 }
 for(const {b,h} of contacts)b.topAt=dt=>moving&&dt?h+shift(b.hoist,elapsed+dt):b.h
 function pose(height){
   offset.Car=height
   offset.Lower=shift('Lower',elapsed)
   offset.Upper=shift('Upper',elapsed)
   for(const [m,key] of batches){
     if(key==='oreLiftRope'){
       // Reel the two cables from fixed drum centres.
       m.scale.y=1-height/(39.81-2.61)
       m.position.y=(pit+39.81)*(1-m.scale.y)
     }else m.position.y=offset[key.slice(7)]
     m.updateMatrix()
   }
   for(const {b,h,base} of contacts){
     const d=offset[b.hoist]
     heights(b,base+d,h+d)
   }
 }
 function reset(){
   moving=upper=false
   elapsed=0
   pose(0)
 }
 function action(p,g){
   if(abs(p.x-x)>3.75||abs(p.z-z)>7.3||g.riding||g.ladder||g.climb||!g.grounded)return ''
   if(abs(p.z-z)<3.83&&abs(p.y-(pit+deck+offset.Car))<.13)return 'ride'
   if(abs(p.x-x)>2.86)return ''
   if(p.z<z-4.4&&abs(p.y-pit)<.23)return upper?'call':'board'
   if(p.z>z+4.4&&abs(p.y-pit-travel)<.23)return upper?'board':'call'
   return ''
 }
 // A nearby bike takes E except within reach of the cabinet or a
 // landing's call button. Neither control can change a trip in progress.
 function atPanel(p,g){
   if(moving)return false
   const a=action(p,g)
   if(a==='ride')return Math.hypot(p.x-x+3,p.z-z)<1.2
   const d=p.z<z?-1:1
   return a==='call'&&Math.hypot(p.x-x-d*2.19,p.z-z-d*5.08)<1.2
 }
 function prompt(p,g){
   const a=action(p,g)
   if(!a)return ''
   if(moving){
     if(elapsed<door)return 'Freight lift   ·   Closing gate'
     if(elapsed>=duration-door)return 'Freight lift   ·   Opening gate'
     return 'Freight lift   ·   '+(upper?'Down to the mine':'Up to the fort')+'   ·   '+Math.round(upper?offset.Car:travel-offset.Car)+' m'
   }
   if(a==='call')return 'E   Call freight lift'
   if(a==='board')return 'Step onto the freight lift'
   return upper?'E   Ride down to the mine':'E   Ride up to the fort'
 }
 function sound(p,drive=false){
   if(!audio.ctx||audio.paused||audio.muted)return
   const d=Math.hypot(p.x-x,p.y-pit-offset.Car,p.z-z)
   const k=1-MathUtils.smoothstep(d,7,41)
   if(!k)return
   const t=audio.ctx.currentTime,b=audio.fx
   if(drive){
     const tone=upper?51:59
     audio.note(b,t,'triangle',tone-3,tone,.63,.076*k,.084,.17)
     audio.hiss(b,t,345,173,.41,.045*k)
     audio.note(b,t+.19,'triangle',124,69,.12,.036*k)
   }else{
     audio.hiss(b,t,1300,176,.64,.103*k)
     audio.note(b,t,'triangle',145,39,.44,.18*k)
     audio.note(b,t+.33,'sine',443,442,.47,.058*k)
   }
 }
 function use(p,g){
   const a=action(p,g)
   if(a!=='ride'&&a!=='call')return false
   if(!moving){
     moving=true
     elapsed=0
     sound(p)
   }
   return true
 }
 // A soft start and brake with a long stretch at winding speed.
 function rise(t){
   const v=travel/(journey-ramp)
   if(t<ramp)return .5*v*t*t/ramp
   if(t>journey-ramp)return travel-.5*v*(journey-t)**2/ramp
   return v*(t-.5*ramp)
 }
 const supported=(q,b)=>abs(q.y-b.h)<.02&&abs(q.x-b.x)<=b.w/2+.046&&abs(q.z-b.z)<=b.d/2+.046
 const onDeck=q=>supported(q,floor)
 function advance(dt,p,g,bike){
   if(!moving)return
   const previous=elapsed
   elapsed=min(duration,elapsed+dt)
   const old=offset.Car,next=shift('Car',elapsed),dy=next-old
   const carrying=dy&&bike.carry(dy,onDeck)
   if(carrying&&g.riding)g.floor=bike.state.y
   const riding=!g.riding&&abs(p.x-x)<4.09&&abs(p.z-z)<4.52
   // Test boots against the previous heights, including the parked
   // saddle. The bike's four ray boxes keep their existing XZ cells.
   if(riding&&g.grounded&&(contacts.some(({b})=>b.hoist==='Car'&&supported(p,b))||
      carrying&&parked.some(b=>supported(p,b)))){
     p.y+=dy
     g.floor=p.y
   }else if(riding&&p.y>=pit+deck+old&&p.y<pit+deck+next){
     p.y=pit+deck+next
   }
   if(carrying&&!g.riding)for(const b of parked)heights(b,b.base+dy,b.h+dy)
   pose(next)
   if(elapsed>=duration){
     moving=false
     upper=!upper
   }else if(previous<duration-door&&elapsed>=duration-door)sound(p)
   else if(elapsed>=door&&elapsed<duration-door&&Math.floor((elapsed-door)/.39)!==Math.floor((previous-door)/.39))sound(p,true)
 }
 return {advance,reset,atPanel,prompt,use,get moving(){return moving},get height(){return pit+deck+offset.Car}}
}
