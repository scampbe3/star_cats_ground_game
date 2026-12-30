import {watchZ,halfWidth,landingRib,pipeX,pipeY} from './watch.js'
import {tableOutline,inlayGap} from './map.js'
import {commandTrim} from './command.js'

export const shutters={x:-halfWidth,y:8.19,z:-8,spacing:2.35,width:.48,length:20.68,slopeY:-.5,slopeZ:.65}
const jambY=8.35,jambHeight=10.66
const firstRib=8.9
export const speakerZ=(firstRib+landingRib)/2

export function architecture({T,kit,arch,slab,line,shadow,tableZ}){
 const {poly,mesh,beam,flare}=kit
 const box=(x,y,z,w,h,d,m)=>{
  const a=mesh(new T.BoxGeometry(w,h,d),m)
  a.position.set(x,y,z);return a
 }
 const W=-shutters.x,H=19,back=-23,front=watchZ
 const mid=(front+back)/2,length=front-back
 slab([[-W,back],[W,back],[W,front],[-W,front]],-.36,0,'floor',0)
 box(0,H+.22,mid,W*2+1,.44,length+2,'roof')
 box(0,H/2,back-.4,W*2+1,H,.8,'wall')
 box(W+.36,H/2,mid,.72,H,length,'wall')
 box(0,H/2,front+.45,W*2+1,H,.9,'wall')
 // The armoured portal keeps the original Crosscut profile at hall scale.
 const start=arch.children.length,jambDepth=.474
 for(let s of [-1,1]){
  box(s*7.3,1.13,-10.95,9.64,2.26,.114,'side')
  box(s*7.3,2.31,-10.93,9.64,.056,.18,'metal')
  box(s*7.3,2.33,-10.83,9.64,.012,.05,'copper')
  const p=(pts,a,b,m,k=.014)=>poly(pts.map(([x,y])=>[s*x,y]),-11+a,-11+b,m,k)
  p([[4.6,0],[11.9,0],[11.9,13],[3.4,13],[5.3,9.5],[7.46,5.16]],.01,.046,'seal')
  p([[4.72,0],[12,0],[12,13],[3.52,13],[5.39,9.5],[7.55,5.16]],.046,.079,'wall')
  p([[7.63,5.11],[11.98,7.21],[12,7.26],[7.57,5.2]],.07,.09,'metal',.003)
  p([[10.44,0],[12,0],[12,12.7],[9.33,12.7],[10.97,6.35]],.08,.34,'metal')
  p([[10.96,4.74],[11.57,6.81],[11.43,9.01],[10.52,10.8],[11.13,7.18]],.343,.362,'wine')
  p([[.007,.012],[.007,2.86],[1.57,2.86],[2.296,0]],.06,.19,'seal')
  p([[.081,.07],[.057,2.747],[1.45,2.747],[2.156,.07]],.198,.234,'side')
  p([[.1,.86],[.07,2.66],[1.29,2.67],[1.61,2.43],[.39,1.86]],.24,.26,'side',0)
  p([[2.195,-.015],[3.08,-.015],[2.18,3.5],[1.41,3.5]],.09,.355,'deep')
  p([[2.33,.01],[2.98,.01],[2.102,3.4],[1.49,3.4]],.31,jambDepth,'metal')
  p([[2.4,.012],[2.55,.012],[1.76,3.04],[1.625,3.04]],jambDepth,.49,'wine',.012)
  p([[2.23,0],[2.28,0],[1.588,2.89],[1.534,2.89]],.393,.453,'bronze',.005)
 }
 poly([[-2.21,3.48],[-2.47,2.77],[2.47,2.77],[2.21,3.48]],-10.90,-10.49,'metal')
 poly([[-1.39,3.28],[-1.57,2.862],[1.57,2.862],[1.39,3.28]],-10.5,-10.44,'deep')
 for(let x of [-.212,0,.212])box(x,3.06,-10.415,.093,.231,.05,'light')
 box(0,1.392,-10.74,.05,2.784,.04,'light')
 box(0,1.392,-10.71,.016,2.784,.018,'white')
 flare(0,1.2,-10.55,1.12,3.19,0xff6515,.36)
 flare(0,.025,-10,4,3.6,0xff7e1c,.47,true)
 flare(0,3,-10.31,1.7,.71,0xff8623,.52)
 const rear=new T.Group()
 rear.add(...arch.children.slice(start))
 rear.scale.set(W/12,1.5,1.48)
 rear.position.z=back+11*rear.scale.z
 arch.add(rear)
 // Reuse the approach lights along the six short faces outside the inlay.
 const inset=new T.MeshBasicMaterial({color:0xd58140}),stripLength=2.52
 const well=(w,l,y,m)=>{
   const h=w*.5,d=l*.5,c=h*.67
   const rim=[[-h,-d+c],[-h+c,-d],[h-c,-d],[h,-d+c],[h,d-c],[h-c,d],[-h+c,d],[-h,d-c]]
   return slab(rim,y-.006,y,m,.001)
 }
 function strip(x,z,angle=0){
   const group=new T.Group()
   group.position.set(x,0,z);group.rotation.y=angle
   group.add(well(.35,2.94,.005,'seal'),well(.275,2.83,.010,'metal'),
     well(.212,2.73,.015,'deep'),well(.121,stripLength,.019,inset),
     flare(0,.024,0,1.95,5.85,0xff7e25,.15,true),
     flare(0,.026,0,.62,4.82,0xff9d42,.19,true))
   arch.add(group)
 }
 const edges=tableOutline(1.04)
 let firstTableLight=Infinity
 for(let i=0;i<edges.length-1;i++){
   const [x,z]=edges[i],[u,v]=edges[i+1]
   if(v===z)continue
   const offset=(inlayGap+1.56)/Math.hypot(u-x,v-z)
   const centerZ=tableZ+(z+v)/2+(u-x)*offset,angle=Math.atan2(u-x,v-z)
   strip((x+u)/2-(v-z)*offset,centerZ,angle)
   firstTableLight=Math.min(firstTableLight,centerZ-.5*stripLength*Math.abs(Math.cos(angle)))
 }
 // Three equal clear stretches along the aisle, measured to the lit ends.
 const doorZ=back+jambDepth*rear.scale.z
 const gap=(firstTableLight-doorZ-2*stripLength)/3
 for(const x of [-4.05,4.05]){
   strip(x,doorZ+gap+stripLength/2)
   strip(x,firstTableLight-gap-stripLength/2)
 }
 // Shutter edges catch the light above the left gallery.
 box(-W-.34,1.65,mid,.68,3.3,length,'wall')
 box(-W-.34,16,mid,.68,6.04,length,'wall')
 for(const [a,b] of [[back,-18.4],[2.4,front]])box(-W-.34,8.12,(a+b)/2,.68,9.8,b-a,'wall')
 const plate=new T.MeshBasicMaterial({color:new T.Color(7.,3.3,1.23)})
 box(-21,7.9,-9,.18,15,26,'deep').castShadow=false
 for(const s of [-1,1]){
  // Identical pivots on both galleries. On the east the blades sit upright
  // with overlapping seals, backed by the wall instead of a light well.
  const open=s<0
  box(s*18.09,3.21,shutters.z,.67,.3,21.3,'edge')
  for(let i=-2;i<=2;i++){
   const y=shutters.y+i*shutters.spacing
   const base=i===-2?-.53:-1.175,top=i===2?.74:1.175
   const profile=open?
    [[-.59,-.63],[-.48,-.704],[.54,-1.207],[.59,.69],[.54,.725],[-.59,1.201]]:
    [[.06,base-.025],[.42,base-.025],[.59,base+.13],[.59,top-.12],[.48,top-.024],[.06,top+.026]]
   const u=poly(profile.map(([x,h])=>[-s*x,h]),-18.46,2.46,'blade',.024)
   u.position.set(s*18.45,y,0)
   for(const z of [-18.08,2.08]){
    for(const [x,r,m] of [[17.84,.405,'metal'],[17.76,.326,'seal'],[17.69,.202,'copper'],[17.65,.119,'blade']]){
     const hub=mesh(new T.CylinderGeometry(r,r,.2,10),m)
     hub.position.set(s*x,y-.06,z);hub.rotation.z=Math.PI/2
    }
    beam([s*17.74,y-.06,z],[s*17.74,y+.75,z+(z>0?.83:-.83)],.2,.25,'metal')
   }
   if(open)box(-17.85,y-1.16,shutters.z,.064,.064,20.64,'copper')
   if(i===-2)continue
   const seam=y-shutters.spacing/2
   if(open){
    box(-17.802,seam,shutters.z,.045,.079,20,plate).castShadow=false
    const glow=flare(-17.75,seam,shutters.z,30,1.03,0xff8240,.52)
    glow.rotation.y=Math.PI/2
   }else{
    box(17.91,seam,shutters.z,.16,.15,20.64,'deep')
    box(17.826,seam+.1,shutters.z,.07,.049,20.64,'seal')
    box(17.845,seam+.147,shutters.z,.045,.023,20.64,'copper')
   }
  }
  for(const z of [-18.65,2.65]){
   box(s*17.97,jambY,z,1.15,10.8,.68,'seal')
   box(s*17.47,jambY,z,.53,jambHeight,.73,'metal')
   box(s*17.184,jambY,z,.046,10.4,.064,'copper')
  }
  box(18.14*s,15.34,mid,.33,.56,length,'seal')
  box(pipeX*s,pipeY,(back+landingRib)/2,.125,.055,landingRib-back,'bronze')
  // Continue the low seam past the gallery into the entry.
  for(const [a,b] of [[-23,-18],[-2.84,8.95]]){
   const c=(a+b)*.5,L=b-a
   box(18.136*s,1.66,c,.15,3.32,L,'side')
   box(18.09*s,3.326,c,.235,.074,L,'metal')
   box(17.98*s,3.35,c,.085,.019,L,'copper')
   box(18.04*s,.12,c,.27,.24,L,'seal')
  }
  // A recessed pair of announcement grilles between the two shoulders.
  const face=(pts,x,d,m)=>{
   const p=poly(pts,s*x,s*(x+d),m,.013)
   p.rotation.y=Math.PI/2
   p.position.set(0,6.13,speakerZ)
  }
  const bezel=(w,h,cut)=>[[-w,-h+cut],[-w+cut,-h],[w-cut,-h],[w,-h+cut],[w,h-cut],[w-cut,h],[-w+cut,h],[-w,h-cut]]
  face(bezel(2.64,.94,.63),17.99,.24,'seal')
  face(bezel(2.52,.84,.57),17.91,.12,'metal')
  face(bezel(2.34,.69,.5),17.88,.05,'black')
  for(let i=-2;i<=2;i++){
   const len=4.6-.33*Math.abs(i)
   box(s*17.85,6.13+.244*i,speakerZ,.11,.095,len,'blade')
  }
  face([[-.53,.78],[.53,.78],[.34,-.78],[-.34,-.78]],17.72,.2,'seal')
  face([[-.42,.72],[.42,.72],[.28,-.66],[-.28,-.66]],17.68,.07,'wine')
  box(s*17.63,6.13,speakerZ,.084,.43,.59,'deep')
  for(let i=-1;i<=1;i++)box(s*17.58,6.13,speakerZ+.139*i,.041,.214,.062,'ember')
  const f=(P,a,b,m)=>poly(P.map(([x,y])=>[s*x,y]),a,b,m,.03)
  for(const z of [firstRib,landingRib]){
   f([[18.32,0],[15.72,0],[16.88,6.4],[14.3,14.5],[9.32,19],[18.3,19]],z-.77,z+.77,'seal')
   f([[18.31,0],[16.1,0],[17.17,6.4],[14.85,14.7],[10.36,19],[18.3,19]],z-.89,z+.89,'blade')
   f([[16.1,0],[16.48,0],[17.34,6.4],[14.98,14.67],[17.1,6.4]],z+.87,z+.94,'wine')
   f([[14.75,14.64],[15.98,14.7],[12.48,19],[10.47,19]],z+.9,z+.96,'metal')
   beam([s*15.77,.1,z+.78],[s*16.93,6.39,z+.78],.035,.045,'copper')
   shadow(s*16.61,.005,z,6.5,4.5,0,.81)
  }
 }
 // Approach steps, cut back on the sides.
 for(let i=0;i<14;i++){
   const Z=11.6+.58*i,Y=.19*(i+1)
   const pts=[[-W,Z+1.58],[-10.36,Z],[10.36,Z],[W,Z+1.58],[W,front],[-W,front]]
   slab(pts,Y-.213,Y,'floor',.017)
   const trim=pts.slice(0,4).map(([x,z])=>[x,z+.086])
   if(i===13)trim.splice(2,0,...commandTrim)
   line(trim,Y+.001,.026,i%6?'copper':'bronze')
 }
}
