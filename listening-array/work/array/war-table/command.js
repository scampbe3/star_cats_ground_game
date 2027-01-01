import {tableOutline} from './map.js'
import {chairSolids,commandChair} from './chair.js'

// Reflect the table's near half into the centre of the upper flight.
// Offsetting each face keeps the coping the same width around both corners.
const [[,long], [nose], [width,short]]=tableOutline(.75)
const front=15.25, shoulder=front+long-short, landing=19.14, deck=2.66
const angle=Math.atan2(long-short,width-nose)
function edge(d,end=landing){
 const x=width-d,l=nose-d*Math.tan(angle/2),z=shoulder+d*Math.tan((Math.PI/2-angle)/2)
 return [[-x,end],[-x,z],[-l,front+d],[l,front+d],[x,z],[x,end]]
}
const outer=edge(0,18.6),inner=edge(.39,18.6)
const rails=outer.slice(1).map((p,i)=>[outer[i],p,inner[i+1],inner[i]])
export const commandTrim=edge(.62,landing+.086)

// Use the actual cut corners for the sloping stair approach, the flat
// standing area and the low parapet.
export function commandSolids(block){
 function solid(points,low,high){
   const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
   const cuts=[]
   points.forEach(([x,z],i)=>{
     const [u,v]=points[(i+1)%points.length]
     if(u!==x&&v!==z)cuts.push([v-z,0,x-u,x*v-u*z])
   })
   block(Math.min(...xs),Math.max(...xs),low,high,Math.min(...zs),Math.max(...zs),cuts,'deck')
 }
 solid(edge(0,19.45),0,deck)
 for(const p of rails)solid(p,deck,deck+.76)
 block(-1.18,1.18,deck-.2,deck+.73,front-.14,front,[],'deck')
 block(-1.31,1.31,deck,deck+1.02,front,front+.82,[[0,1,.58,deck+1.02+.58*(front+.37)]],'deck')
 chairSolids(block,deck)
}

export function commandPost(ctx){
 const {T,kit,arch,line,slab,shadow}=ctx
 commandChair(ctx,deck)
 const {poly,beam,mesh}=kit
 // A recessed plinth grows out of the steps. Its lip finishes flush with
 // the landing, leaving the back completely open to the upper walkway.
 slab(edge(.11),.94,deck-.33,'seal',.03)
 slab(edge(.075),deck-.36,deck-.17,'metal',.022)
 slab(edge(.018),deck-.2,deck-.14,'deep',.01)
 slab(edge(0,landing-.011),deck-.14,deck,'floor',.012)
 for(const p of rails){
   slab(p,deck-.02,deck+.084,'deep',.012)
   slab(p,deck+.076,deck+.68,'metal',.009)
   slab(p,deck+.674,deck+.733,'seal',.01)
   slab(p,deck+.73,deck+.76,'edge',.006)
 }
 line(edge(.12,18.56),deck+.762,.02,'bronze')
 // Inset oxblood panels face the chamber. The lower courses disappear
 // into the staircase as the balcony returns to the landing.
 for(let i=0;i<rails.length;i++){
   const [[x,z],[u,v]]=rails[i],half=Math.hypot(x-u,z-v)/2
   const group=new T.Group()
   group.position.set((x+u)/2,deck,(z+v)/2)
   group.rotation.y=-Math.atan2(v-z,u-x)
   arch.add(group)
   const panel=(w,b,h,cut,d,m)=>{
     const pts=[[-w+cut,b],[w-cut,b],[w,h],[-w,h]]
     group.add(poly(pts,-d,.012,m,.009))
   }
   panel(half-.036,.062,.683,.15,.025,'deep')
   panel(half-.106,.127,.629,.112,.047,'wine')
   if(i>0&&i<4){
     panel(half-.13,-1.64,-.34,.34,-.066,'metal')
     panel(half-.23,-1.59,-.43,.33,-.046,'side')
   }
 }
 // The three marks under the nose repeat the table's locator lamps.
 const badge=(w,b,h,cut,d,m)=>poly([[-w+cut,b],[w-cut,b],[w,h],[-w,h]],front-d,front,m,.015)
 badge(1.27,deck-.2,deck+.73,.42,.086,'seal')
 badge(1.13,deck-.16,deck+.69,.37,.119,'blade')
 badge(.79,deck-.09,deck+.58,.27,.143,'deep')
 for(let i=-1;i<=1;i++){
   const q=mesh(new T.BoxGeometry(.083,.206,.044),'light')
   q.position.set(i*.17,deck+.336,front-.146)
 }
 kit.flare(0,deck+.32,front-.18,1.87,.86,0xff7814,.49)
 for(const s of [-1,1])beam([s*.861,deck-.08,front-.127],[s*1.14,deck+.63,front-.127],.024,.025,'copper')

 // Low, raked plotting desk. Its instruments face the commander and sit
 // below the sight line from the deck to the near edge of the map.
 const side=(points,x,w,m)=>{
   const q=poly(points,x-w/2,x+w/2,m,.015)
   q.rotation.y=Math.PI/2;q.position.set(0,deck,front)
 }
 side([[-.2,0],[-.62,0],[-.54,.58],[-.79,.72],[-.37,.98],[-.06,.98],[-.06,.64]],0,2.28,'seal')
 const profile=[[-.04,.71],[-.04,1.025],[-.37,1.025],[-.825,.761],[-.822,.677]]
 side(profile,0,2.61,'metal')
 for(const s of [-1,1])side(profile,s*1.213,.108,'edge')
 const panel=new T.Group()
 panel.position.set(0,deck+1.025,front+.37)
 panel.rotation.x=Math.atan(.58)
 arch.add(panel)
 function key(x,z,w,l,h,m){
   const q=mesh(new T.BoxGeometry(w,.014,l),m)
   q.position.set(x,h,z);panel.add(q)
 }
 key(0,.255,2.26,.464,.006,'deep')
 key(0,.235,1.23,.364,.015,'black')
 for(const s of [-1,1]){
   key(s*.872,.094,.361,.018,.018,'copper')
   for(let i=0;i<4;i++){
     key(s*(.711+i*.098),.39,.064,.062,.022,i===1?'ember':'metal')
     key(s*(.871-.032*i),.161+i*.046,.33-.064*i,.012,.019,'bronze')
   }
 }
 // Wire outline of the central table with both active gallery banks.
 const trace=tableOutline(.039)
 for(let i=0;i<trace.length-1;i++){
   const pt=([x,z])=>[x,.025,.237+z]
   panel.add(beam(pt(trace[i]),pt(trace[i+1]),.009,.009,'ember'))
 }
 for(const s of [-1,1])for(let i=0;i<5;i++)key(s*.42,.115+i*.06,.072,.019,.026,'ember')
 key(0,.237,.046,.032,.026,'light')
 shadow(0,deck,front+.45,4.52,1.94,0,.94)
}
