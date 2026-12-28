import {foreground} from './foreground.js'
import * as T from 'three'

// The three west-gallery readers share the chamber's static batches.
function reader(kit,z,index,rnd){
 const {slab,profile,face,line}=kit
 const X=-10.96,Y=4.4
 const ink=0x181d22,iron=0x343537,black=0x101619,edge=0x937049,gold=0xf3bf64
 const box=(l,r,b,h,s,t,c,m='wall')=>slab(X+l,X+r,Y+b,Y+h,z+s,z+t,c,m)
 const plate=(outline,half,c,m='wall')=>profile(outline.map(([x,y])=>[x+X,y+Y]),z-half,z+half,c,m)
 const pipe=(pts,r,c,m='iron')=>line(pts.map(([x,y,s])=>[x+X,y+Y,z+s]),r,c,m)

 // Vented plinth, rolled front lip and porcelain rim around the hood.
 box(.11,.95,0,.12,-.56,.56,ink)
 box(.14,.89,.12,.63,-.54,.54,0x2c2928)
 for(let j=0;j<11;j++){
   const s=-.48+j*.092
   box(.125,.15,.134,.615,s,s+.032,black,'iron')
 }
 plate([[.07,.57],[.98,.57],[1,.66],[1,.72],[.032,.72],[0,.665],[0,.61]],.65,iron)
 plate([[-.008,.655],[.032,.707],[.175,.707],[.175,.724],[.024,.724],[-.008,.675]],.648,edge)
 const dome=[[.126,.72],[.652,1.296],[.932,1.296],[.988,1.233],[.988,.72]]
 plate(dome,.605,ink)
 for(const s of [-1,1]){
   const c=s*.607
   pipe([[.054,.73,c],[.136,.73,c],[.657,1.307,c],[.936,1.307,c],[.992,1.235,c],[.992,.663,c]],.021,edge)
   pipe([[.201,.739,c],[.694,1.268,c],[.902,1.268,c]],.008,0xd8b780,'lit')
   pipe([[.411,.733,c],[.411,.832,c],[.632,1.062,c],[.632,1.175,c]],.019,0x4a4740)
   for(let j=0;j<5;j++){
     const q=.707+j*.047
     pipe([[q,.835,c],[q,1.052,c]],.02,black)
   }
   // Paired conduits turn into the column underneath the desk.
   for(let j=0;j<2;j++){
     const x=.31+j*.071,y=.286+j*.072,d=s*.575
     pipe([[x,.592,d],[x,y+.073,d],[x+.06,y,d],[.643,y,d],[.724+j*.063,y-.07,d],[.724+j*.063,.015,d]],.032,j?0xc67f38:0xefaa4b)
   }
   box(.269,.436,.493,.575,c-.03,c+.03,0x61503a)
   box(.677,.84,.112,.16,c-.03,c+.03,edge)
 }
 box(.977,.995,.795,1.18,-.486,.486,black)
 for(let j=0;j<5;j++)box(.995,1,.83+j*.068,.86+j*.068,-.445,.445,iron,'iron')
 for(const s of [-.51,.51])box(.984,.999,.75,1.224,s-.012,s+.012,edge,'iron')

 // Work in the tilted local screen plane. u increases along +Z, v up the glass.
 const glass=(u,v,n)=>[X+.126+.526*v-.74*n,Y+.72+.576*v+.674*n,z+u]
 function panel(points,depth,c,m='iron'){
   face(points.map(([u,v])=>glass(u,v,depth)),c,m)
 }
 function rim(w,b,h,n,c,m){
   const d=.034
   panel([[-w+d,b],[w-d,b],[w,b+d],[w,h-d],[w-d,h],[-w+d,h],[-w,h-d],[-w,b+d]],n,c,m)
 }
 rim(.574,.031,.964,.003,0x574734)
 rim(.553,.045,.95,.005,black)
 rim(.505,.092,.91,.009,0xd9aa69,'lit')
 rim(.49,.113,.891,.011,0x1d252a)
 rim(.468,.142,.865,.013,0x3b454c,'wall')
 // Reflected amber glass from the opposite wall. Each shattered screen
 // catches a different fragment of the bright clerestory.
 const shine=[.24,-.19,.03][index]
 panel([[-.45,.18],[shine-.23,.18],[shine,.86],[-.45,.86]],.015,0x233039,'wall')
 panel([[.46,.226],[.46,.792],[.105,.46]],.017,index===1?0x475055:0xa67139,'wall')
 panel([[.46,.228],[.46,.38],[.105,.46]],.019,index===1?0x46454a:0xe5a546)
 panel([[-.45,.19],[-.392,.19],[.145,.86],[.127,.86]],.017,0x485056)
 panel([[-.45,.236],[-.45,.263],[-.025,.86],[-.035,.86]],.017,0x45505b)
 const hub=[rnd()*.26-.13,.32+rnd()*.26]
 // Thin paired edges give the cracks a dark cut and a bright chipped side.
 for(const target of [[-.45,.77],[-.45,.2],[.39,.153],[.45,.74],[.12,.86]]){
   let [u,v]=hub
   for(let j=1;j<=4;j++){
     const dr=j===4?0:.066
     const x=hub[0]+j*.25*(target[0]-hub[0])+dr*(rnd()-.5)
     const y=hub[1]+j*.25*(target[1]-hub[1])+dr*(rnd()-.5)
     const ax=x-u,ay=y-v,w=.006/Math.hypot(ax,ay)
     const a=ay*w,b=-ax*w
     panel([[u-a,v-b],[u+a,v+b],[x+a,y+b],[x-a,y-b]],.022,0x171c21)
     panel([[u,v],[u+a,v+b],[x+a*.74,y+b*.74],[x,y]],.023,j%3?0xe9c592:0xb5976c,'lit')
     if(j===2)panel([[u-a,v-b],[u+a,v+b],[u+ax*.11+ay*.48,v+ay*.4-ax*.51]],.024,0xe4ba85,'lit')
     u=x;v=y
   }
 }
 for(let i=0;i<19;i++){
   const s=rnd()*.96-.48,y=rnd()>.5?.936:.078
   panel([[s,y],[s+.006+rnd()*.035,y],[s,y+.003+rnd()*.013]],.01,0xc1a376,'lit')
 }
}

// A creased leaf folded along its veins. The sheltered lower lobes curl up.
const maple=[]
for(let i=0;i<7;i++){
 const a=(i-3)*.637,size=[.52,.81,.96,1,.96,.81,.52][i]
 const at=(delta,len,y)=>[Math.sin(a+delta)*len*size,y,-Math.cos(a+delta)*len*size]
 const start=at(-.3185,.34,.055),tip=at(0,1,.13+.08*Math.cos(i*1.6))
 const end=at(.3185,.34,.055),center=[0,.023,0]
 const l=at(-.18,.63,.094),r=at(.18,.66,.089)
 maple.push([center,end,r],[center,r,tip],[center,tip,l],[center,l,start])
}
maple.push([[0,.023,0],[.023,.03,.26],[0,.043,.59]],[[0,.023,0],[0,.043,.59],[-.023,.03,.26]])
const reds=[0xe64c25,0xff6c3c,0xfc542b,0xd4351d]

function litter(kit,rnd){
 const leaf=(x,y,z)=>{
   const s=.074+rnd()*.089,a=rnd()*Math.PI*2,c=s*Math.cos(a),d=s*Math.sin(a)
   const rotate=([u,h,v])=>[x+u*c+v*d,y+.012+h*s,z+v*c-u*d]
   const shade=.66+rnd()*.33
   for(const [i,triangle] of maple.entries()){
     kit.face(triangle.map(rotate),kit.mul(reds[i%4],shade),'lit')
   }
 }
 for(let i=0;i<18;i++){
   const x=-6.75+10.5*rnd(),z=-61.8+11.15*rnd()
   if(Math.hypot(x+1.5,z+57)>2.7)leaf(x,1.4,z)
 }
 for(let side of [-1,1]){
   const steps=side>0?10:5
   for(let j=0;j<steps+4;j++){
     const k=Math.floor(rnd()*steps)
     leaf((side>0?4:-7)+side*(.25+.5*k+.11*(rnd()-.5)),1.7+.3*k,-61.8+11*rnd())
   }
 }
 for(let j=0;j<5;j++)leaf(-12.55+.73*rnd(),4.4,-61.7+9.86*rnd())
}

// All windblown leaves share one small instanced mesh. Fold them edge-on
// and shrink them away as the updraft dies above the centre of the chamber.
function draft(scene){
 const geo=new T.BufferGeometry(),rgb=[]
 geo.setAttribute('position',new T.Float32BufferAttribute(maple.flat(2),3))
 for(const [i] of maple.entries()){
   const color=new T.Color(reds[i%4])
   for(let j=0;j<3;j++)rgb.push(color.r,color.g,color.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 const leaves=new T.InstancedMesh(geo,mat,6),pose=new T.Object3D()
 leaves.name='Witness Chamber · maple drift'
 leaves.instanceMatrix.setUsage(T.DynamicDrawUsage)
 leaves.boundingSphere=new T.Sphere(new T.Vector3(4.4,5.45,-57),8.2)
 scene.add(leaves)
 return (time,visible)=>{
   leaves.visible=visible
   if(!visible)return
   for(let i=0;i<leaves.count;i++){
     const phase=i*2.4,t=(time*.071+i/6+.022*Math.sin(phase))%1
     const u=phase+time*1.33
     const sway=Math.sin(Math.PI*t)
     pose.position.set(9.88-11*t+.55*sway*Math.sin(u),
       8.8-6.73*t+.38*sway*Math.sin(u*1.52),
       -55-4*t+1.06*sway*Math.cos(u*.72))
     pose.rotation.set(.7+.55*Math.sin(u),u*.83,.8*Math.cos(u*1.24))
     pose.scale.setScalar((.136+.022*Math.cos(phase))*Math.min(1,14*t,9*(1-t)))
     pose.updateMatrix()
     leaves.setMatrixAt(i,pose.matrix)
   }
   leaves.instanceMatrix.needsUpdate=true
 }
}

export function witnessGallery(kit,scene){
 kit.group('witness')
 let seed=20377
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 for(const [i,z] of [-52.9,-56.9,-60.9].entries())foreground(()=>reader(kit,z,i,rnd))
 litter(kit,rnd)
 return draft(scene)
}
