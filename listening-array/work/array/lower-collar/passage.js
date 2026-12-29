import * as T from 'three'
import {toolkit} from '../crosscut/kit.js'
import {door} from './fittings.js'

// Local X follows the SE rim. Distance s is measured outwards, away from the hammer.
export const hallFacet=3, bay=-1.36, half=1.48, grade=.103, run=10.25
const angle=Math.atan(grade),rise=run*grade
export const turn=run+2.21, end=6.44, H=4.26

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
 }
 lamp(face,1.57,.39,.074,1.02)
 const incline=group(inner,0,0,0)
 incline.rotation.x=angle
 const k=toolkit(incline,mat),s=x=>x/Math.cos(angle)
 const deck=(l,r,b,t,from,to,m)=>block(k,l,r,b,t,s(from),s(to),m)
 deck(-half-.18,half+.18,-.67,-.132,0,run,'side')
 deck(-half-.245,half+.245,-.147,-.055,0,run,'metal')
 deck(-half-.04,half+.04,-.058,0,0,run,'deck')
 // Flush butt joints make the gentle slope legible without any steps.
 for(let n=1;n<12;n++){
   const u=n*run/12
   deck(-half+.03,half-.03,0,.0025,u-.009,u+.009,'seal')
   deck(-half+.03,half-.03,0,.003,u+.011,u+.018,'edge')
 }
 for(const side of [-1,1]){
   const wing=(a,b,bot,top,from,to,m)=>deck(...(side===1?[a,b]:[-b,-a]),bot,top,from,to,m)
   wing(half-.075,half-.04,0,.013,0,run,'copper')
   wing(half,half+.206,-.61,.836,.028,run,'metal')
   wing(half-.025,half+.212,.815,.86,.07,run,'edge')
   wing(half,half+.23,-.64,-.56,.12,mouth,'seal')
   wing(half-.031,half+.204,.855,.873,.085,mouth,'metal')
   wing(half-.032,half+.01,.872,.881,.085,mouth,'bronze')
   wing(half-.036,half,.134,.603,.01,run,'side')
   wing(half-.051,half,.108,.143,.014,run,'copper')
   wing(half+.202,half+.225,-.39,-.35,.24,mouth,'copper')
   wing(half+.202,half+.217,-.32,.54,.58,mouth,'wall')
   // A single taper carries each parapet into the vertical jamb.
   const profile=group(inner,side*(half+.106),0,0,Math.PI/2)
   const rib=toolkit(profile,mat)
   const a=mouth-1.42,b=mouth-.58
   rib.poly([[a-1.1,.23],[a,grade*a+.8],[b,grade*b+1.55],[mouth-.19,lintel+.3],[mouth+.08,lintel+.26],[mouth+.12,.12]],-.12,.12,'metal',.022)
   rib.poly([[a-.42,a*grade+.44],[b+.14,grade*b+1.49],[mouth-.13,lintel-.31],[mouth-.05,lintel-.38],[mouth-.11,.66]],side*.118,side*.136,'edge',.006)
   for(let i=0;i<6;i++){
     const d=.88+1.67*i
     wing(half-.088,half-.023,.19,.571,d-.412,d+.41,'metal')
     wing(half-.096,half-.085,.25,.524,d-.336,d+.333,'seal')
     wing(half-.109,half-.088,.316,.458,d-.269,d+.269,'light')
     wing(half-.115,half-.106,.357,.405,d-.246,d+.246,'white')
     let glow=k.flare((half-.126)*side,.388,-s(d),1.66,.93,0xff751a,.63)
     glow.rotation.y=-side*Math.PI/2
     glow=k.flare((half-.627)*side,.012,-s(d),3.26,1.94,0xff831f,.48,true)
     // Limit each footprint to the plane of the passage deck.
     const xyz=glow.geometry.attributes.position,uv=glow.geometry.attributes.uv
     for(let n=0;n<xyz.count;n++){
       const x=T.MathUtils.clamp(glow.position.x+xyz.getX(n),-half,half)-glow.position.x
       const y=T.MathUtils.clamp(s(d)+xyz.getY(n),0,s(run))-s(d)
       xyz.setXY(n,x,y);uv.setXY(n,x/3.26+.5,y/1.94+.5)
     }
   }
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
 // A short return turns out of sight inside the hull. Both legs share one landing.
 const back=run+4.42
 block(kit,-end,half+.32,rise-.41,rise,run,back,'floor')
 block(kit,-end,half+.32,lintel,lintel+.5,run,back,'roof')
 block(kit,-end,half+.3,rise,lintel,back,back+.32,'wall')
 block(kit,-end,-half,rise,lintel,run-.28,run,'wall')
 block(kit,half,half+.31,rise,lintel,run,back,'wall')
 block(kit,-end-.43,-end,rise-.25,lintel+.22,run-.18,back+.19,'wall')
 const terminal=group(inner,-end+.012,rise,-turn,Math.PI/2)
 terminal.name='End of passage'
 door(terminal,mat)
 const endKit=toolkit(terminal,mat)
 for(const side of [-1,1]){
   const fillet=(points,a,b,m)=>endKit.poly(points.map(([x,y])=>[x*side,y]),a,b,m,.012)
   fillet([[1.84,.83],[2.18,.83],[2.18,H],[.73,H]],.01,.14,'seal')
   fillet([[1.98,.84],[2.18,.84],[2.18,H],[.94,H]],.118,.205,'metal')
   fillet([[1.96,1.69],[2.17,2.2],[2.17,3.93],[1.22,3.93]],.205,.228,'wall')
   fillet([[1.78,2.41],[2.03,2.84],[2.03,3.81],[1.38,3.81]],.219,.237,'wine')
   fillet([[.78,3.98],[2.21,3.98],[2.21,H],[.52,H]],.1,.32,'blade')
 }
 box(endKit,0,3.87,.128,2.12,.047,.07,'copper')
 box(endKit,0,.012,.54,3.48,.022,.31,'metal')
 box(endKit,0,.019,.719,3.38,.013,.025,'bronze')
 for(const [a,b,depth,sign] of [[-end,half,back,1],[-end,-half,run,-1]]){
   box(kit,(a+b)/2,rise+.44,-depth+sign*.054,b-a,.87,.11,'metal')
   box(kit,(a+b)/2,rise+.88,-depth+sign*.073,b-a,.055,.15,'copper')
   for(let x=-4.93;x<b-.45;x+=2.49){
     lamp(group(inner,x,rise,-depth+sign*.112,sign===1?0:Math.PI),0,.44,0,.86)
   }
 }
 block(kit,half-.08,half,rise,rise+.88,run,back,'metal')
 block(kit,half-.126,half,rise+.854,rise+.89,run,back,'copper')
 lamp(group(inner,half-.104,rise,-turn,-Math.PI/2),0,.44,0,.92)
 for(let x of [-5.91,-2.95,.52]){
   kit.poly([[x-.78,rise+.42],[x-.61,lintel],[x+.57,lintel],[x+.84,rise+.42]],-back-.03,-back+.03,'metal',.013)
   kit.poly([[x-.58,rise+1.05],[x-.44,lintel-.14],[x+.44,lintel-.14],[x+.52,rise+1.05]],-back+.02,-back+.084,'wall',.012)
 }
 const lampCentre=group(inner,-2.27,lintel-.003,-turn)
 lampCentre.rotation.x=Math.PI/2
 const lens=toolkit(lampCentre,mat)
 box(lens,0,0,0,2,1.25,.13,'metal')
 box(lens,0,0,.075,1.87,1.14,.025,'seal')
 for(const j of [-1,0,1])box(lens,0,j*.31,.11,1.5,.17,.065,'white')
 lens.flare(0,0,.16,3.67,2.24,0xff9943,.4)
 for(const [x,y,d,level,tint] of [[-2.32,lintel-.42,turn,16,0xffc890],[0,rise+1.46,run-.68,4.4,0xff9953],[-4.83,rise+1.43,turn,3,0xff7734]]){
   const fill=new T.PointLight(tint,level,6.4,1.68)
   inner.add(fill);fill.position.set(x,y,-d)
 }
}
