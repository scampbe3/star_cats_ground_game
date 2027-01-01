import {Group,MathUtils} from 'three'
import {toolkit} from '../crosscut/kit.js'
import {batch} from '../temple/index.js'

// Same recessed four-sided hatch section for the apartments and the pit.
// The two sloping reveals form the sides of the actual opening.
export function hatch(ctx,w,h,open=false,main=false){
 const {box,poly,solid,flare,shadow}=ctx
 const foot=w*.5,top=foot-(main?.79:.38),trim=main?.25:.155
 const sill=h+trim
 for(const s of [-1,1]){
   const strip=(a,b,y0,y1,z0,z1,m)=>{
     const u=y=>foot+(top-foot)*y/h
     return poly([[s*(u(y0)+a),y0],[s*(u(y0)+b),y0],[s*(u(y1)+b),y1],[s*(u(y1)+a),y1]],z0,z1,m,.006)
   }
   poly([[s*foot,0],[s*(foot+.01),h],[s*top,h]],-.438,.002,'wall',0)
   strip(0,trim,.004,sill,-.445,.114,'metal')
   strip(.01,.041,.008,h+.012,.115,.128,'bronze')
   strip(trim-.028,trim,.01,sill,.106,.125,'blade')
   strip(-.045,0,.008,h,-.43,.061,'deep')
   if(open){
     const inner=foot-(foot-top)*2/h
     solid(s*inner,s*(foot+trim),0,h,-.45,.092)
   }else{
     poly([[s*.008,.009],[s*(foot-.01),.009],[s*top,h],[s*.008,h]],-.22,-.05,'side',.006)
     poly([[s*.055,.08],[s*(foot-.118),.08],[s*(top-.087),h-.09],[s*.055,h-.09]],-.049,-.029,'wall',.01)
     box(s*.109,1.43,-.018,.096,.51,.065,'seal')
     box(s*.109,1.43,.021,.059,.397,.027,'light')
   }
 }
 box(0,h+trim/2,.039,top*2+trim*1.5,trim,.151,'metal')
 box(0,h+.017,.121,top*2+.056,.026,.019,'bronze')
 if(!open){
   box(0,h/2,-.21,.033,h,.025,'seal')
   solid(-foot-trim,foot+trim,0,h,-.45,.09)
 }
 solid(-foot,foot,h,sill,-.45,.11)
 const lamp=main?.192:.167
 for(let i=-1;i<=1;i++){
   box(i*lamp,sill+.184,.021,.086,.254,.042,'light')
   if(open)box(i*lamp,sill+.184,-.47,.086,.254,.068,'light')
 }
 flare(0,sill+.18,.131,1.38,.86,0xff7821,.53)
 if(!main&&!open)flare(0,1.43,.067,1.01,1.13,0xff7722,.36)
 flare(0,.036,.54,main?5.2:2.04,main?3.9:2.73,0xff771e,open?.37:.19,true)
 shadow(0,0,.047,w*1.5,.69,0,.69)
}

// Both bands dip towards the sloping jamb, matching the armour across
// the court. The pilaster stands proud of the bands at the window return.
function gateShoulder({poly,box,solid,flare,shadow},s){
 const plate=(pts,a,b,m)=>poly(pts.map(([x,y])=>[s*x,y]),a,b,m,.008)
 const panel=(x,y,z,w,h,d,m)=>box(s*x,y,z,w,h,d,m)
 const band=(y,h,x0,x1,z,m)=>{
   const rise=1.03
   plate([[x0,y],[x0+1.18,y+rise],[x1-.69,y+rise],[x1,y+rise+.58],
          [x1,y+rise+h+.58],[x1-.69,y+rise+h],[x0+1.18,y+rise+h],[x0,y+h]],
         Math.min(.025,z-.032),z,m)
 }
 panel(8.32,.126,.06,10.34,.25,.15,'graphite')
 panel(8.32,.263,.091,10.34,.041,.112,'metal')
 band(.4,1.83,3.14,13.49,.03,'deep')
 band(.48,.31,3.2,13.47,.055,'wine')
 band(.98,1.17,3.2,13.47,.064,'wine')
 band(2.087,.048,3.21,13.46,.087,'bronze')
 band(.818,.048,3.21,13.46,.083,'copper')
 // A recessed lamp strip ends in louvres under the outer eave.
 panel(8.63,2.56,.084,3.47,.218,.054,'graphite')
 panel(7.49,2.56,.121,.89,.073,.026,'light')
 flare(s*7.49,2.56,.157,2.14,.75,0xff731a,.49)
 plate([[10.38,2.18],[10.77,2.94],[12.73,2.94],[12.34,2.18]],.062,.095,'deep')
 for(let j=0;j<4;j++)panel(11.41+.084*j,2.302+j*.162,.129,1.75,.074,.105,'metal').rotation.x=-.29
 // The brace and its recessed pair of lamps sit within the original footprint.
 panel(6.15,1.32,.184,.916,2.64,.37,'graphite')
 panel(6.15,.62,.366,.677,1.09,.062,'metal')
 plate([[5.69,1.85],[6.61,1.85],[6.61,3.53],[7.41,4.32],[4.96,4.32],[5.69,3.53]],-.016,.42,'metal')
 plate([[5.84,1.87],[6.46,1.87],[6.46,3.58],[7.03,4.14],[5.34,4.14],[5.84,3.58]],.411,.44,'console')
 panel(6.15,1.32,.374,.93,.074,.112,'bronze')
 panel(6.15,1.579,.38,.48,.368,.082,'deep')
 for(const j of [-1,1])panel(6.15+.094*j,1.58,.43,.075,.24,.026,'light')
 flare(s*6.15,1.58,.465,1.03,1.1,0xff6e1f,.38)
 solid(s*5.67,s*6.64,0,4.35,-.12,.44)
 shadow(s*6.15,.002,.51,2.48,1.7)
 // End posts close the armoured bands at the corners of the stair landings.
 panel(13.62,2.175,.089,.38,4.35,.21,'graphite')
 panel(13.62,1.63,.201,.094,.69,.039,'ember')
 panel(14.46,2.175,.016,1.24,4.35,.053,'side')
 solid(s*13.43,s*13.81,0,4.35,0,.2)
}

export const bulkheadZ=-14.5
export function captainGate(ctx,audio){
 const {box,solid,mat,scene,point,local}=ctx
 const z=bulkheadZ,h=3.3,w=2.8
 const front=local(0,0,z)
 hatch(front,w*2,h,true,true)
 for(const s of [-1,1]){
   box(s*(w+15.9)/2,2.175,z-.22,15.9-w,4.35,.44,'wall')
   solid(s*w,s*15.9,0,4.35,z-.44,z)
   gateShoulder(front,s)
 }
 box(0,(h+4.35)/2,z-.22,2*w,4.35-h,.44,'wall')
 solid(-w,w,h,4.35,z-.44,z)
 box(0,.012,z-.2,2*w,.024,.42,'copper')
 point(0,3.32,z+1.61,5.3,6,0xffac66)
 const leaves=[],panels=[]
 for(const s of [-1,1]){
   const body=new Group()
   const {poly}=toolkit(body,mat)
   // Rectangular leaves run inside the sloped jambs, hidden in the wall.
   const plate=(a,b,y0,y1,depth,m)=>poly([[s*a,y0],[s*b,y0],[s*b,y1],[s*a,y1]],z-.22-depth,z-.22+depth,m,.003)
   plate(.002,w+.12,0,h+.08,.096,'side')
   plate(.009,.039,.017,h,.115,'deep')
   plate(.028,.04,.028,h-.02,.12,'copper')
   plate(.051,w-.008,.069,h-.07,.105,'wall')
   batch(body)
   scene.add(body)
   leaves.push(body)
   panels.push(solid(-w,w,0,h,z-.36,z-.08))
 }
 let time=0,target=0
 function position(){
   const shift=2.94*MathUtils.smoothstep(time,0,1)
   leaves.forEach((leaf,i)=>{
     leaf.position.x=i?shift:-shift
     const p=panels[i]
     p.x0=i?shift:-w;p.x1=i?w:-shift
     p.disabled=shift>=w
   })
 }
 function reset(){time=target=0;position()}
 function prompt(p,g){
   if(!g.grounded||g.roll||g.dash||g.climb||g.slash||Math.abs(p.x)>2.39||Math.abs(p.y)>.22||Math.abs(p.z-z+.22)>2.56)return ''
   if(target&&Math.abs(p.z-z+.22)<.66)return ''
   return target?'E   Close captain’s door':'E   Open captain’s door'
 }
 function toggle(){
   target=1-target
   audio.play('click',0,.55)
   if(audio.ctx&&!audio.paused&&!audio.muted){
     const t=audio.ctx.currentTime
     audio.hiss(audio.fx,t,245,520,.84,.115,1.2,.06)
     audio.note(audio.fx,t,'triangle',target?54:93,target?93:54,.86,.075,.1,.58)
   }
 }
 function advance(dt,p){
   if(time===target)return
   if(!target&&Math.abs(p.z-z+.22)<.66&&Math.abs(p.x)<w+.34&&p.y<h&&p.y>-.5)target=1
   time=MathUtils.clamp(time+(target?dt:-dt)/.86,0,1)
   position()
   if(time===target)audio.play('ready',0,.27)
 }
 return {leaves,prompt,toggle,reset,advance}
}
