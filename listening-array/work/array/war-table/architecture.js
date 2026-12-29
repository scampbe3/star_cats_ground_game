import {watchZ,halfWidth,landingRib,pipeX,pipeY} from './watch.js'

export const shutters={x:-halfWidth,y:8.19,z:-8,spacing:2.35,width:.48,length:20.68,slopeY:-.5,slopeZ:.65}

export function architecture({T,kit,arch,slab,line,shadow}){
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
 const start=arch.children.length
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
  p([[2.33,.01],[2.98,.01],[2.102,3.4],[1.49,3.4]],.31,.474,'metal')
  p([[2.4,.012],[2.55,.012],[1.76,3.04],[1.625,3.04]],.474,.49,'wine',.012)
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
 // Follow the two outer jambs with three flush light wells per side.
 const inset=new T.MeshBasicMaterial({color:0xd58140})
 const well=(x,z,w,l,y,m)=>{
   const h=w*.5,d=l*.5,c=h*.67
   const rim=[[-h,-d+c],[-h+c,-d],[h-c,-d],[h,-d+c],[h,d-c],[h-c,d],[-h+c,d],[-h,d-c]]
   slab(rim.map(([u,v])=>[u+x,v+z]),y-.006,y,m,.001)
 }
 for(const x of [-4.05,4.05]){
   for(const z of [-19.55,-13.34,-7.13]){
     well(x,z,.35,2.94,.005,'seal')
     well(x,z,.275,2.83,.010,'metal')
     well(x,z,.212,2.73,.015,'deep')
     well(x,z,.121,2.52,.019,inset)
     flare(x,.024,z,1.95,5.85,0xff7e25,.15,true)
     flare(x,.026,z,.62,4.82,0xff9d42,.19,true)
   }
 }
 // Shutter edges catch the light above the left gallery.
 box(-W-.34,1.65,mid,.68,3.3,length,'wall')
 box(-W-.34,16,mid,.68,6.04,length,'wall')
 for(const [a,b] of [[back,-18.4],[2.4,front]])box(-W-.34,8.12,(a+b)/2,.68,9.8,b-a,'wall')
 box(-W+.11,3.21,-8,.67,.3,21.3,'edge')
 const plate=new T.MeshBasicMaterial({color:new T.Color(7.,3.3,1.23)})
 const sky=box(-21,7.9,-9,.18,15,26,'deep')
 sky.castShadow=false
 for(let i=-2;i<=2;i++){
  const y=shutters.y+i*shutters.spacing
  const u=poly([[-.59,-.63],[-.48,-.704],[.54,-1.207],[.59,.69],[.54,.725],[-.59,1.201]],-18.46,2.46,'blade',.024)
  u.position.set(-18.45,y,0)
  for(const z of [-18.08,2.08]){
    for(const [x,r,m] of [[-17.84,.405,'metal'],[-17.76,.326,'seal'],[-17.69,.202,'copper'],[-17.65,.119,'blade']]){
     const hub=mesh(new T.CylinderGeometry(r,r,.2,10),m)
     hub.position.set(x,y-.06,z);hub.rotation.z=Math.PI/2
    }
    beam([-17.74,y-.06,z],[-17.74,y+.75,z+(z>0?.83:-.83)],.2,.25,'metal')
  }
  box(-17.85,y-1.16,shutters.z,.064,.064,20.64,'copper')
  if(i>-2){
   box(-17.802,y-shutters.spacing/2,shutters.z,.045,.079,20,plate).castShadow=false
   const glow=flare(-17.75,y-shutters.spacing/2,shutters.z,30,1.03,0xff8240,.52)
   glow.rotation.y=Math.PI/2
  }
 }
 for(let z of [-18.65,2.65]){
  box(-17.97,8.35,z,1.15,10.8,.68,'seal')
  box(-17.47,8.35,z,.53,10.66,.73,'metal')
  box(-17.184,8.35,z,.046,10.4,.064,'copper')
 }
 for(const s of [-1,1]){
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
  // Two tapered shoulders frame the entrance without crowding the floor.
  const f=(P,a,b,m)=>poly(P.map(([x,y])=>[s*x,y]),a,b,m,.03)
  for(const z of [8.9,landingRib]){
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
   line(pts.slice(0,4).map(([x,z])=>[x,z+.086]),Y+.001,.026,i%6?'copper':'bronze')
 }
}
