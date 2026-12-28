import * as T from 'three'

// A switchback in the plane of the diagonal wall. Local x runs along the
// wall to the right of the door, local z points back into the chamber.
export function switchback({slab,line,rake,ivy,arch,mat,toolkit,C,D}){
 const length=Math.hypot(D[0]-C[0],D[1]-C[1])
 const u=(D[0]-C[0])/length,v=(D[1]-C[1])/length
 const right=[u,0,v],out=[-v,0,u]
 const baseX=C[0]+11.6*u,baseZ=C[1]+11.6*v
 const world=([x,z])=>[baseX+x*u-z*v,baseZ+x*v+z*u]
 const g=new T.Group();arch.add(g)
 g.position.set(baseX,0,baseZ)
 g.rotation.y=-Math.atan2(v,u)
 const {poly,flare}=toolkit(g,mat)
 const turn=9.25,rise=2.1,surfaces=[]
 function run(start,z0,z1,y0){
   const slope=(rise-y0)/(turn-start)
   const y=x=>y0+(x-start)*slope
   // Derive collision height from the same sloping plane as the deck.
   surfaces.push({
     pts:[[start,z0],[turn,z0],[turn,z1],[start,z1]].map(world),
     height:(x,z)=>y((x-baseX)*u+(z-baseZ)*v)
   })
   function strip(x0,x1,a,b,drop,depth,m){
     const p=poly([[x0,y(x0)-drop],[x1,y(x1)-drop],[x1,y(x1)-drop-depth],[x0,y(x0)-drop-depth]],a,b,m,.002)
     if(drop<0)p.userData.trim=true
   }
   const heel=y0===0?start+.24/slope:start
   // Continuous sloping skin, recessed sides, folded angular front armor.
   poly([[heel,-.31],[turn,-.31],[turn,y(turn)-.22],[heel,y(heel)-.22]],z0+.068,z1-.068,'side',.011)
   strip(start,turn,z0,z1,0,.235,'floor')
   strip(heel,turn,z0+.041,z1-.041,.235,.126,'seal')
   const a=y0===0?start+3.34:start+.06,b=turn-.065
   const joint=a+(b-a)*.68
   poly([[a,y(a)-.42],[joint,y(joint)-.42],[joint-.51,.13],[a+.28,.13]],z1-.09,z1-.018,'wall',.012)
   poly([[joint+.086,y(joint+.086)-.42],[b,y(b)-.42],[b,.13],[joint-.424,.13]],z1-.09,z1-.018,'metal',.012)
   strip(a,b,z1-.058,z1+.014,.282,.031,'copper')
   for(const z of [z0,z1]){
     const s=z===z0?1:-1
     for(const [offset,w,m] of [[.054,.069,'bronze'],[.219,.104,'seal'],[.311,.018,'copper']]){
       const center=z+s*offset
       strip(start,turn,center-w/2,center+w/2,-.008,.014,m)
     }
     for(const d of [start+.36,turn-1.08]){
       const center=z+s*.219
       strip(d,d+.72,center-.03,center+.03,-.013,.01,'light')
     }
   }
   for(let j=1;j<4;j++){
     const x=start+(turn-start)*j/4
     strip(x,x+.024,z0+.314,z1-.314,-.005,.009,'seal')
   }
   for(let i=0;i<3;i++){
     const x=turn-.99+i*.206
     strip(x,x+.132,z1-.026,z1+.009,.52,.076,'ember')
   }
   flare(turn-.718,y(turn-.718)-.54,z1+.02,1.42,.47,0xff7733,.19)
 }
 run(-1.07,5.8,9.3,0)
 run(1.71,1.7,5.2,2*rise)

 // The landing is one continuous folded plate. Clip the far corner to
 // follow the room's wall without protruding into its angled paneling.
 const turnRim=[[turn,9.3],[12.76,9.3],[13.66,7.85],[13.1,4.61],[10.23,1.7],[turn,1.7]]
 const apron=[[-5.26,0],[-4.71,3.82],[-3.2,5.2],[1.71,5.2],[1.71,1.7],[4.14,1.7],[4.78,0]]
 function floor(points,height){
   const p=points.map(world)
   surfaces.push({pts:p,height:()=>height})
   slab(p,-.13,height-.211,'side',.006)
   slab(p,height-.23,height,'floor',.005)
 }
 function trim(points,height){
   const rim=points.map(world)
   line(rim,height+.003,.063)
   for(let i=1;i<rim.length;i++)rake(rim[i-1],rim[i],height,height)
 }
 floor(turnRim,rise)
 trim(turnRim,rise)
 trim([[turn,5.8],[turn+.25,5.57],[turn,5.2]],rise)
 floor(apron,2*rise)
 trim(apron.slice(0,4),2*rise)
 trim(apron.slice(4),2*rise)

 // Two asymmetric trails curl around exposed lips without obstructing
 // either run, the inside turn, or the threshold.
 function drape(z,h,top,fall,seed){
   const [x0,z0]=world([0,z])
   ivy.patch([x0,h+.034,z0],right,[v,0,-u],top,.371,seed)
   ivy.patch([x0+out[0]*.103,h,z0+out[2]*.103],right,[0,1,0],fall,.336,seed+1)
 }
 drape(9.3,rise,[[10.06,.04],[10.19,.59],[10.76,.41],[11.09,.95],[11.88,.88],[12.31,1.83],[12.99,1.54],[12.72,.93],[12.78,.41],[12.54,-.04],[11.78,.04],[10.95,-.043]],
   [[10.25,.026],[10.43,-.39],[10.96,-.25],[11.42,-.94],[11.62,-.81],[11.69,-1.6],[11.95,-1.17],[12.17,-.36],[12.51,-.51],[12.61,.042]],722)
 drape(5.2,2*rise,[[-3.12,.01],[-3.45,.63],[-3.33,1.27],[-4.26,2.59],[-3.65,2.9],[-4.27,3.75],[-4.89,4.31],[-4.67,5.12],[-3.11,5.22],[-2.91,4.27],[-2.26,3.66],[-2.46,2.96],[-1.42,1.65],[-1.76,1.16],[-.8,.97],[-.56,.15],[-1.81,.37],[-2.51,-.06]],
   [[-3.1,.03],[-2.89,-.67],[-2.66,-.5],[-2.21,-1.62],[-1.94,-1.85],[-2.02,-1.27],[-1.86,-.58],[-1.49,-.43],[-1.28,.019]],749)
 return surfaces
}
