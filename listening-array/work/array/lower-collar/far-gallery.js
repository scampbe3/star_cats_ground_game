import * as T from 'three'
import {toolkit} from '../crosscut/kit.js'
import {slidingGate} from './gates.js'
import {endPanel} from './end-panel.js'
import {extractor,pump,lightWell,galleryIvy} from './gallery-air.js'
import {strip,gap,setback,farGate,walkY} from './outer.js'

// This lower service walk follows the backs of the three ranks of
// columns. Both edge bands terminate squarely at the hatch wall.
export function farGallery(arch,scene,mat,gates,lamp,vine,growth){
 const root=new T.Group()
 const moving=[],slots=[]
 root.name='Lower pipe gallery'
 root.position.y=walkY
 arch.add(root)
 function axis(parent,x,y,z,angle=0){
   const g=new T.Group()
   g.position.set(x,y,z)
   g.rotation.y=angle
   parent.add(g)
   return g
 }
 const surface=toolkit(root,mat)
 function ribbon(a,b,lo,hi,m){
   const points=[...strip(a),...strip(b).reverse()]
   surface.poly(points.map(([x,z])=>[x,-z]),lo,hi,m,0).rotation.x=-Math.PI/2
 }
 ribbon(gap,setback,-.37,0,'floor')
 ribbon(gap+.08,setback,-.75,-.37,'side')
 ribbon(gap+.15,setback,-.82,-.75,'seal')
 ribbon(gap,gap+.085,.001,.012,'bronze')
 ribbon(gap+.085,gap+.39,.001,.006,'side')
 ribbon(gap+.39,gap+.42,.001,.008,'copper')
 ribbon(setback-.54,setback-.5,.001,.007,'copper')
 // Cantilevered hood with a narrow copper drip edge.
 ribbon(setback-3.12,setback,5.28,5.68,'roof')
 ribbon(setback-3.14,setback-2.83,5.11,5.3,'metal')
 ribbon(setback-3.15,setback-3.13,5.15,5.2,'bronze')

 const wall=strip(setback),width=setback-gap
 const bottom=-51-walkY,top=13-walkY
 const {x,z}=farGate
 // The left leaf retracts past the open edge. Continue the casing
 // into the end wall so it stays enclosed even at full travel.
 const right=width/2,left=-3.36
 gates.push(slidingGate(arch,scene,mat,farGate,left,right,top,'Pipe gallery door'))
 const gate=axis(root,x,0,z,0)
 const frame=toolkit(gate,mat)
 frame.poly([[left,bottom],[right,bottom],[right,-.085],[left,-.085]],-.22,.22,'wellRib',0)
 frame.poly([[-2.03,3.5],[2.03,3.5],[2.33,4.1],[-2.33,4.1]],-.38,-.17,'blade',.012)
 frame.poly([[-2,3.55],[2,3.55],[2.03,3.61],[-2.03,3.61]],-.4,-.36,'copper',0)
 // The pipe governor terminates the walk against the existing end wall.
 const [ex,ez]=wall[3]
 const regulator=axis(root,ex,0,ez+width/2,Math.PI/2)
 endPanel(regulator,mat)
 vine(regulator,[[-7.77,3.74],[-7.39,3.51],[-6.92,3.12],[-6.77,2.27],[-7.18,1.31],[-7.08,.48]],.39,.71)
 vine(regulator,[[-7.39,3.51],[-6.15,3.28],[-5.32,2.84],[-5.53,2.01]],.31,.71)

 // Spans start at the hatch. Within each span, bays run back towards it.
 const equipment=[
   ['vent',null,'vent','ivy',null],
   ['lamp','vent',null,'lamp','sky','fan','lamp'],
   ['vent','pump','vent']
 ]
 for(let i=0;i<3;i++){
   // Local +X points back towards the hatch, +Z into the well.
   const [x,z]=wall[i+1], dx=wall[i][0]-x,dz=wall[i][1]-z
   const len=Math.hypot(dx,dz)
   const side=axis(root,x,0,z,Math.atan2(-dz,dx))
   const k=toolkit(side,mat)
   const panel=(a,b,lo,hi,f,d,m)=>k.poly([[a,lo],[b,lo],[b,hi],[a,hi]],f,d,m,0)
   panel(0,len,bottom,top,-.42,0,'wellRecess')
   panel(0,len,-.32,5.34,-.01,.045,'wall')
   panel(0,len,0,.85,.04,.158,'side')
   panel(0,len,.79,.84,.151,.182,'edge')
   panel(0,len,4.64,5.3,0,.39,'metal')
   panel(0,len,4.71,4.755,.38,.407,'bronze')
   // Shallow armored supports carry the hood. Between them, paired
   // amber slits in the deck mark the unguarded edge of the chasm.
   const start=i===2?1.15:1.9,finish=len-1.9
   const bays=equipment[i].length
   for(let j=0;j<=bays;j++){
     const a=start+(finish-start)*j/bays
     const rib=(pts,f,d,m)=>k.poly(pts.map(([u,h])=>[u+a,h]),f,d,m,.012)
     rib([[-.23,0],[.23,0],[.33,2.37],[1.03,4.7],[-1.03,4.7],[-.33,2.37]],.05,.24,'metal')
     rib([[-.78,4.63],[.78,4.63],[0,2.48]],.235,.265,'seal')
     rib([[-.58,4.61],[.58,4.61],[0,2.93]],.26,.28,'wine')
     const brace=axis(side,a,0,0,-Math.PI/2)
     const t=toolkit(brace,mat)
     t.poly([[.22,2.57],[.74,3.96],[2.82,5.12],[.21,5.26]],-.131,.131,'blade',.013)
     t.poly([[.44,3.69],[.82,4.16],[2.54,5.1],[1.53,5.1]],-.145,.145,'side',.009)
     // Carry the roof rhythm down into the well with a braced return
     // under the cantilever. Keep the ends back from the open rim.
     const bracket=axis(brace,0,0,0)
     if(j===0||j===bays)bracket.scale.x=.82
     const {poly}=toolkit(bracket,mat)
     poly([[0,-6.2],[.58,-5.72],[4.71,-1.16],[4.71,-.81],[0,-.81]],-.19,.19,'wellRib',0)
     poly([[.39,-5.45],[4.43,-1.05],[2.85,-1.05],[.39,-3.02]],-.201,.201,'wellRecess',0)
     poly([[3.67,-.81],[3.67,-1.65],[4.62,-1.22],[4.62,-.81]],-.26,.26,'metal',0)
     if(j%2===0)poly([[4.606,-1.14],[4.64,-1.14],[4.64,-1.04],[4.606,-1.04]],-.135,.135,'ember',0)
     if(j===bays)break
     const c=a+(finish-start)/(2*bays)
     lamp(side,c,.444,.174,.92)
     panel(c-.73,c+.73,.007,.014,width-.358,width-.105,'seal')
     for(const s of [-1,1])panel(c+s*.291-.21,c+s*.291+.21,.014,.021,width-.263,width-.207,'light')
     const fitting=equipment[i][j]
     if(!fitting)continue
     const station=axis(side,c,0,0)
     if(fitting==='ivy'||fitting==='sky'||fitting==='pump')galleryIvy(station,vine,growth,i)
     if(fitting==='sky'){
       lightWell(station,mat,slots)
     }else if(fitting==='fan'){
       moving.push(extractor(station,scene,mat))
     }else if(fitting==='pump'){
       moving.push(pump(station,scene,mat))
     }else if(fitting==='vent'){
       panel(c-1.18,c+1.18,1.69,2.58,.035,.067,'seal')
       for(let n=0;n<4;n++)panel(c-1.13,c+1.13,1.75+.199*n,1.834+.199*n,.06,.177,'metal')
     }else if(fitting==='lamp'){
       panel(c-.83,c+.83,5.19,5.29,1.43,2.21,'seal')
       for(const dz of [1.51,1.75,1.99])panel(c-.68,c+.68,5.171,5.2,dz,dz+.102,'white')
       k.flare(c,.027,1.99,4.7,3.94,0xffac68,.19,true)
     }
   }
   const a=start+(finish-start)*(i===0?.21:.17)
   vine(side,[[a,4.82],[a+.75,4.04],[a+.69,3.48],[a+1.25,2.92],[a+1.16,2.4]],.33,.425)
   vine(side,[[a+.75,4.04],[a+.05,3.69],[a-.37,3.28]],.28,.422)
 }
 // Light the two corners and the regulator, leaving the intervening
 // stretches in the soft reflected light of the pipe gallery.
 const [landing,firstBend,lastBend,stop]=strip((gap+setback)/2)
 for(const [x,z] of [[landing[0],landing[1]-3.7],firstBend,lastBend,[stop[0]+2.79,stop[1]]]){
   const light=new T.PointLight(0xffb26c,22,10,1.66)
   light.position.set(x,3.45,z)
   root.add(light)
 }
 return {slots,update(time,stroke){for(const animate of moving)animate(time,stroke)}}
}
