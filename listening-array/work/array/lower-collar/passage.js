import * as T from 'three'
import {toolkit} from '../crosscut/kit.js'
import {grade,run,rise,turn,bendHalf,end,climbStart,climbEnd,climbAt,climbGrade,
        rampEnd,landingLength} from './outer.js'

// Local X follows the SE rim. Distance s is measured outwards, away from the hammer.
export {grade,run}
export const hallFacet=3, bay=0, half=bendHalf, H=4.26
// One pair of inlays follows both walls from the ring to the hatch.
const lineInner=half-.32,lineOuter=half-.263

// Use the same dimensions for the jambs and the aperture in the shaft mesh.
export function opening(hi,mid,outside){
 const mouth=hi-outside,sill=mouth*grade,lintel=rise+H
 return {mouth,sill,lintel,high:-.48-mid,facet:hallFacet,
   left:bay-half-.01,right:bay+half+.01,top:-mid-lintel,bottom:-mid-sill+.015}
}
export function passage(face,mat,{outside,lamp,aperture}){
 const {mouth,sill,lintel,high}=aperture
 const ring=toolkit(face,mat)
 function group(parent,x,y,z,rotation=0){
   const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=rotation
   return g
 }
 function box(k,x,y,z,w,h,d,m){
   const o=k.mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return o
 }
 function block(k,l,r,b,t,near,far,m){
   return box(k,(l+r)/2,(b+t)/2,-(near+far)/2,r-l,t-b,far-near,m)
 }
 const inner=group(face,bay,0,0), kit=toolkit(inner,mat)
 inner.name='Lower passage'
 // The projecting shoulders open straight onto the lower gallery.
 const w=outside*Math.tan(Math.PI/8)
 for(const [a,b] of [[-w,bay-half-.09],[bay+half+.09,w]]){
   block(ring,a,b,-.73,.80,0,.47,'metal')
   block(ring,a,b,.50,.688,-.073,-.002,'edge')
   block(ring,a,b,.77,.8,-.067,-.011,'bronze')
   lamp(face,(a+b)/2,.39,.074,.72)
 }
 // Shear each span along its grade. Vertical cuts keep the skirting
 // and bronze lips flush where the inclined deck meets the flat hall.
 function span(parent,start,y,length,slope=0){
   const root=group(parent,0,y,-start)
   root.matrixAutoUpdate=false
   root.matrix.set(1,0,0,0, 0,1,-slope,y, 0,0,1,-start, 0,0,0,1)
   return {root,k:toolkit(root,mat),length}
 }
 function skirting(strip){
   strip(half-.095,half,0,.71,'side')
   strip(half-.114,half,.68,.727,'edge')
   strip(half-.121,half-.101,.69,.715,'copper')
   strip(lineInner,lineOuter,.001,.007,'bronze')
 }
 function sideLamp(root,sign,d){
   const q=group(root,half*sign,0,-d,-sign*Math.PI/2)
   lamp(q,0,.355,.101,.86)
   return q
 }
 const {root:incline,k}=span(inner,0,0,run,grade)
 const deck=(...args)=>block(k,...args)
 deck(-half-.18,half+.18,-.67,-.132,0,run,'side')
 deck(-half-.245,half+.245,-.147,-.055,0,run,'metal')
 // Tuck the toe just under the bevel in the octagonal floor.
 deck(-half-.04,half+.04,-.058,0,-.025,run,'deck')
 // Flush butt joints make the gentle slope legible without any steps.
 for(let n=1;n<12;n++){
   const u=n*run/12
   deck(-half+.03,half-.03,0,.0025,u-.009,u+.009,'seal')
   deck(-half+.03,half-.03,0,.003,u+.011,u+.018,'edge')
 }
 for(const side of [-1,1]){
   const wing=(a,b,bot,top,from,to,m)=>deck(...(side===1?[a,b]:[-b,-a]),bot,top,from,to,m)
   skirting((a,b,lo,hi,m)=>wing(a,b,lo,hi,0,run,m))
   wing(half,half+.206,-.61,.836,.028,mouth+.017,'metal')
   wing(half-.025,half+.212,.815,.86,.07,mouth,'edge')
   wing(half,half+.23,-.64,-.56,.12,mouth,'seal')
   wing(half-.031,half+.204,.855,.873,.085,mouth,'metal')
   wing(half-.032,half+.01,.872,.881,.085,mouth,'bronze')
   wing(half+.202,half+.225,-.39,-.35,.24,mouth,'copper')
   wing(half+.202,half+.217,-.32,.54,.58,mouth,'wall')
   // A single taper carries each parapet into the vertical jamb.
   const profile=group(inner,side*(half+.106),0,0,Math.PI/2)
   const rib=toolkit(profile,mat)
   const a=mouth-1.42,b=mouth-.58
   rib.poly([[a-1.1,.23],[a,grade*a+.8],[b,grade*b+1.55],[mouth-.19,lintel+.3],[mouth+.08,lintel+.26],[mouth+.12,.12]],-.12,.12,'metal',.022)
   rib.poly([[a-.42,a*grade+.44],[b+.14,grade*b+1.49],[mouth-.13,lintel-.31],[mouth-.05,lintel-.38],[mouth-.11,.66]],side*.118,side*.136,'edge',.006)
   const x=half*side
   block(kit,Math.min(x,x+.29*side),Math.max(x,x+.29*side),sill+.23,lintel+.11,mouth+.017,run,'wall')
   const cheek=pts=>pts.map(([u,v])=>[u*side,v])
   kit.poly(cheek([[half,sill-.19],[half+.43,sill-.19],[half+.43,lintel+.24],[half-.34,lintel+.24],[half-.34,lintel-.08],[half,lintel-.74]]),-mouth-.04,-mouth+.133,'metal',.025)
   kit.poly(cheek([[half+.17,sill+1],[half+.33,sill+.89],[half+.33,lintel+.06],[half+.02,lintel+.06]]),-mouth+.13,-mouth+.18,'edge',.013)
   // The long facets meet the underside of the deck at the same angle as the room.
   kit.poly(cheek([[half+.46,sill+.81],[half+.44,high-.13],[half+1.26,high-.13],[half+.82,lintel+.3]]),-mouth-.04,-mouth+.22,'metal',.025)
   kit.poly(cheek([[half-.53,lintel+.01],[half+.05,lintel-.88],[half+.15,lintel],[half+.16,lintel+.25]]),-run,-mouth-.02,'metal',.02)
 }
 block(kit,-half-.3,half+.3,lintel,lintel+.34,mouth-.24,run,'metal')
 block(kit,-half-.22,half+.22,lintel+.085,lintel+.133,mouth-.25,mouth-.24,'copper')
 // Chamfer the entrance and continue the upper structural panels into the shaft.
 for(const hand of [-1,1]){
   const pts=(arr)=>arr.map(([u,v])=>[u*hand,v])
   kit.poly(pts([[half-.02,sill+1.07],[half-.02,lintel-.68],[half-.405,lintel-.024],[.01,lintel-.024],[.01,lintel+.032],[half-.353,lintel+.032],[half+.033,lintel-.68],[half+.033,sill+.93]]),-mouth+.135,-mouth+.169,'edge',.008)
   kit.poly(pts([[half+.58,lintel+.12],[half+1.19,high-.05],[half+.69,high-.05]]),-mouth+.208,-mouth+.244,'wall',.008)
 }
 block(kit,-half-.08,half+.08,lintel-.057,lintel,mouth-.22,mouth+.26,'edge')
 function lining(panel){
   panel(-half,half,-.41,0,'floor')
   panel(-half,half,H,H+.34,'roof')
   for(const sign of [-1,1]){
     const strip=(a,b,lo,hi,m)=>panel(...(sign<0?[-b,-a]:[a,b]),lo,hi,m)
     strip(half,half+.3,0,H+.05,'wall')
     skirting(strip)
     strip(half-.19,half,H-.37,H,'metal')
     strip(half-.21,half-.182,H-.356,H-.323,'copper')
   }
 }
 function shell(parent,start,y,length,slope=0){
   const section=span(parent,start,y,length,slope)
   lining((a,b,lo,hi,m)=>block(section.k,a,b,lo,hi,0,length,m))
   return section
 }
 function lightWell(k,d,parent){
   box(k,0,H-.04,-d,1.83,.11,1.25,'metal')
   box(k,0,H-.11,-d,1.72,.036,1.14,'seal')
   for(const j of [-1,0,1])box(k,0,H-.15,-d+j*.31,1.38,.049,.16,'white')
   k.flare(0,H-.187,-d,3.51,2.27,0xff9943,.37,true)
   if(parent){
     const light=new T.PointLight(0xffc38c,19,10.2,1.65)
     light.position.set(0,H-.55,-d)
     parent.add(light)
   }
 }
 function spans({root,k,length},towardBend){
   // Keep the same lamp spacing as the passage grows. The light at
   // the elbow already reaches the adjoining ceiling wells.
   const count=1+2*Math.floor(length/11)
   const pitch=length/count
   // Continue the very same pairs back across the bridge, measuring
   // from the junction so the interval does not change at the seam.
   if(towardBend){
     for(let d=run-pitch/2;d>0;d-=pitch){
       for(const sign of [-1,1])sideLamp(incline,sign,d)
     }
   }
   for(let i=0;i<count;i++){
     const d=(i+.5)*pitch
     if(i%2===0)lightWell(k,d,(towardBend?length-d:d)>7?root:null)
     for(const sign of [-1,1]){
       const q=sideLamp(root,sign,d)
       if(!i)continue
       // Forked steel ribs separate the lamp bays. The heel stays
       // behind the skirting, leaving both shoulders clear at the turn.
       const t=toolkit(q,mat)
       const rib=(pts,a,b,m)=>t.poly(pts.map(([u,y])=>[u+sign*pitch/2,y]),a,b,m,.008)
       rib([[-.145,.71],[-.97,H-.37],[.97,H-.37],[.145,.71]],.002,.064,'seal')
       rib([[-.49,H-.38],[0,2.35],[.49,H-.38]],.064,.084,'wine')
       for(const hand of [-1,1])rib([[0,.72],[hand*.127,.72],[hand*.954,H-.37],
         [hand*.56,H-.37],[0,2.11]],.086,.137,'metal')
       const x=sign*half
       k.poly([[x,H-1.1],[x-sign*.89,H],[x,H]],-i*pitch-.18,-i*pitch+.18,'metal',.015)
     }
     if(i)box(k,0,H-.06,-i*pitch,half*2,.137,.37,'metal')
   }
 }
 const near=turn-half
 spans(shell(inner,run,rise,near-run),true)
 const bend=group(inner,0,rise,-turn),elbow=toolkit(bend,mat)
 block(elbow,-half,half,-.41,0,-half,half,'floor')
 block(elbow,-half,half,H,H+.34,-half,half,'roof')
 block(elbow,-half,half,0,H,half,half+.3,'wall')
 block(elbow,half,half+.31,0,H,-half,half,'wall')
 for(const [x,z,yaw] of [[half,0,-Math.PI/2],[0,-half,0]]){
   const wall=group(bend,x,0,z,yaw)
   const trim=toolkit(wall,mat)
   box(trim,0,.35,.047,half*2,.7,.095,'side')
   box(trim,0,.708,.059,half*2,.051,.118,'edge')
   box(trim,0,H-.18,.09,half*2,.36,.18,'metal')
   lamp(wall,0,.355,.099,.86)
 }
 // A recessed louver bank faces the bridge.
 box(elbow,0,1.91,-half+.031,2.24,1.07,.076,'seal')
 for(let i=0;i<5;i++){
   const lip=box(elbow,0,1.51+i*.201,-half+.121,2.144,.065,.157,'metal')
   lip.rotation.x=.44
 }
 const stripe=(a,b,l,h)=>block(elbow,a,b,.001,.007,l,h,'bronze')
 for(const [a,b] of [[-lineOuter,-lineInner],[lineInner,lineOuter]]){
   stripe(a,b,-half,a)
   stripe(-half,b,a,b)
 }
 lightWell(elbow,0,bend)
 const exit=group(inner,0,0,-turn,Math.PI/2)
 spans(shell(exit,climbStart,rise,climbEnd-climbStart,climbGrade),false)
 // Turn the last few level metres inside the hall. Both faces of the
 // hatch are now normal to the walkway, including the sliding leaves.
 const level=group(exit,0,climbAt(end),0),landing=toolkit(level,mat)
 const edge=d=>[[d,climbEnd],[d,rampEnd(d)],
   [(d-landingLength)*Math.SQRT1_2,end+(d+landingLength)*Math.SQRT1_2]]
 lining((a,b,lo,hi,m)=>{
   landing.poly([...edge(a),...edge(b).reverse()],lo,hi,m,0).rotation.x=-Math.PI/2
 })
 const straight=group(level,0,0,-end,Math.PI/4)
 for(const sign of [-1,1])sideLamp(straight,sign,landingLength/2)
 lightWell(toolkit(straight,mat),landingLength/2,straight)
}
