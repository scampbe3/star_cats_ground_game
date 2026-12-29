import {pumpBase,expansion} from './plan.js'

// Closed-loop hydraulic plant for the stern service ram, set against the left wall.
export function pump(k){
 const {T,scene,box,cyl,glow,armor:m,toolkit}=k
 const start=scene.children.length
 const group=new T.Group()
 group.name='Crosscut · piston hydraulic plant'
 const {poly}=toolkit(group,m)
 const shaft=(x,y,a,b,r,mat,n=24)=>cyl([x,y,a],[x,y,b],r,mat,n)
 const pedestal=[[-3.02,0],[-3.02,.27],[-2.62,.63],[2.6,.63],[3.01,.25],[3.01,0]]
 const back=-4.6*expansion
 poly(pedestal,1.26,back,'dark')
 poly([[-2.78,.12],[-2.55,.45],[2.56,.45],[2.85,.12]],1.31,1.23,'iron')
 poly([[-2.72,.59],[-2.51,2.67],[-1.62,3.75],[.48,3.75],[1.41,2.88],[1.7,.61]],.56,back,'hull',.09)
 poly([[-2.64,.58],[-2.4,2.63],[-1.58,3.66],[.41,3.66],[1.3,2.78],[1.54,.58]],.67,.53,'plate')
 poly([[-2.52,.65],[-2.33,2.57],[-1.46,3.51],[.31,3.51],[1.18,2.7],[1.38,.65]],.76,.65,'wine')
 const x=-.6,y=2.01
 for(const [a,b,r,material] of [[.7,.86,1.54,m.dark],[.84,.94,1.43,m.bronze],[.93,.99,1.36,m.iron],[.98,1.03,1.25,m.trim],[1,1.04,1.192,m.void]]){
   shaft(x,y,a,b,r,material)
 }
 const rotor=new T.Group()
 rotor.position.set(x,y,1.063);rotor.userData.moving=true;group.add(rotor)
 const blade=new T.Shape([[-.08,.19],[-.17,.58],[.015,1.13],[.38,1.05],[.18,.74],[.09,.23]].map(a=>new T.Vector2(...a)))
 const blades=new T.ExtrudeGeometry(blade,{depth:.045,bevelSize:.012,bevelThickness:.007,bevelSegments:1})
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   const vane=new T.Mesh(blades,m.iron)
   vane.rotation.z=a;rotor.add(vane)
   const u=x+1.31*Math.cos(a),v=y+1.31*Math.sin(a)
   shaft(u,v,.96,1.066,.055,i%3?m.seal:m.light,6)
 }
 k.tick.push(t=>rotor.rotation.z=-t*1.8)
 for(const [a,b,r,material] of [[1.04,1.165,.454,m.seal],[1.165,1.21,.373,m.bronze],[1.21,1.235,.28,m.joint],[1.235,1.246,.155,m.light],[1.246,1.26,.11,m.white]])shaft(x,y,a,b,r,material,12)
 glow(x,y,1.3,0xff721c,1.45,.56)
 for(const u of [1.57,2.36]){
   cyl([u,.55,-.4],[u,3.15,-.4],.357,m.bronze)
   for(const h of [.6,.93,2.55,2.89,3.09])cyl([u,h,-.4],[u,h+.14,-.4],.411,m.joint)
   cyl([u,3.21,-.4],[u,3.53,-.4],.143,m.iron)
   cyl([u,3.52,-.4],[u,3.52,back],.156,m.iron)
   for(const z of [-.45,-1.44,-2.91])shaft(u,3.52,z,z+.1,.18,m.trim)
   box(u,1.87,-.048,.125,1.23,.075,m.seal)
   box(u,1.74,-.006,.045,.9,.025,m.light)
 }
 for(const h of [.87,1.31,1.75])shaft(-2.52,h,back,.37,.185,m.pipe)
 poly([[1.05,.55],[.9,1.7],[1.14,2.36],[2.67,2.36],[2.92,1.86],[2.87,.55]],1.14,.21,'mantle')
 poly([[1.13,1.19],[1.15,1.91],[1.29,2.15],[2.56,2.15],[2.69,1.91],[2.66,1.19]],1.18,1.1,'void')
 for(let i=0;i<3;i++){
   box(1.47+i*.441,1.9,1.198,.32,.087,.045,m.light)
   for(let j=0;j<3;j++)box(1.47+i*.441,1.43+.093*j,1.205,.3,.051,.056,(j+i)%3?m.iron:m.trim)
 }
 box(1.88,.83,1.153,1.46,.29,.089,m.red)
 for(const u of [-2.22,-1.92,1.93,2.23])box(u,.27,1.32,.19,.071,.038,m.light)
 group.add(...scene.children.slice(start))
 const [px,pz,yaw]=pumpBase
 group.position.set(px,0,pz);group.rotation.y=yaw
 scene.add(group)
 k.point(px+.52,2.3,pz+2.46,0xffa843,9,5)
}
