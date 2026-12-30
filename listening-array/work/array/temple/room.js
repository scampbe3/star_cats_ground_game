import {switchback} from './ramp.js'
import {descent} from './descent.js'
import {dais} from './dais.js'
import {wallRelief,vault} from './armour.js'
import {outline,creepers,overheadIvy} from './growth.js'
import {skylight,well} from './skylight.js'
import {cornice} from './cornice.js'
import {shafts} from './shafts.js'
import * as T from 'three'
import {weatherTexture} from '../coast-air.js'
import {glowMap, toolkit} from '../crosscut/kit.js'
const V=(...v)=>new T.Vector3(...v)
export function palette({projectWalls=false}={}){
 let seed=385
 const field=weatherTexture(()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const mat={}
 const tones={floor:0x494151,side:0x433944,wall:0x433b49,edge:0x63515a,metal:0x564756,blade:0x514456,seal:0x211d29,deep:0x15121f,black:0x090816,bronze:0xbd855b,copper:0x875137,wine:0x671f24,red:0x802c20,roof:0x382e41}
 for(const [id,value] of Object.entries(tones)){
   const floor=id=='floor',trim=id=='bronze'||id=='copper'
   const m=new T.MeshPhongMaterial({color:value,specular:trim?0xdbc6ac:floor?0x4a3946:0x413143,shininess:trim?26:floor?15:27,side:T.DoubleSide,flatShading:true})
   if(trim)m.emissive.setHex(id=='bronze'?0x91491e:0x38201b)
   if(id==='roof'||id==='blade')m.specular.setHex(0x141217)
   m.onBeforeCompile=o=>{
     o.uniforms.weather={value:field}
     o.vertexShader='varying vec3 pMetal;\n'+o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npMetal=(modelMatrix*vec4(position,1.)).xyz;')
     o.fragmentShader='uniform sampler2D weather; varying vec3 pMetal;\n'+o.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 p=pMetal;
       vec3 n=abs(normalize(cross(dFdx(p),dFdy(p))));
       vec2 plane=vec2(p.x+.39*p.z-.09*p.y,p.y+.72*p.z-.16*p.x);
       vec2 uv=(n.z>.67?p.xy:(n.y>.7?p.xz:p.zy));
       // The oblique projection runs nearly edge-on along the switchback wall.
       ${projectWalls?'if(n.y<.5) plane=mat2(.927,.375,-.375,.927)*uv;':''}
       vec3 ox=texture2D(weather,uv*vec2(.123,.135)).rgb;
       vec3 grain=texture2D(weather,plane*.52).rgb;
       vec3 fine=texture2D(weather,uv*vec2(1.4,.7)).rgb;
       float patina=.47*grain.g+.4*ox.r+.13*fine.g;
       float salt=smoothstep(.60,.662,patina+.035*(grain.b-.5));
       float tint=.63+.61*ox.r+.39*(grain.g-.4)+.46*(fine.r-.49);
       diffuseColor.rgb*=tint*mix(vec3(.73,.82,1.08),vec3(1.16,1.03,.89),ox.r);
       diffuseColor.rgb+=vec3(.031,.016,.009)*salt;
       ${floor?`
       if(n.y>.8){
          vec2 t=uv*mat2(.964,.266,-.266,.964);
          vec2 cell=t/vec2(2.25,3.6);
          vec2 dd=abs(fract(cell+.5)-.5)*vec2(2.25,3.6);
          float d=min(dd.x,dd.y);
          float aa=length(fwidth(uv))*.5+.001;
          diffuseColor.rgb*=.926+.096*fract(sin(dot(floor(cell),vec2(18.,7.52)))*584.7);
          diffuseColor.rgb*=1.-.54*(1.-smoothstep(.007-aa,.009+aa,d));
          diffuseColor.rgb+=vec3(.016,.012,.01)*(1.-smoothstep(.003-aa,.005+aa,abs(d-.015)));
          diffuseColor.rgb*=1.-.38*smoothstep(5.,11.,length(p.xz));
       }else diffuseColor.rgb*=.49;`:`
       diffuseColor.rgb*=.66+.34*smoothstep(-.9,3.,p.y);`}
     `).replace('#include <opaque_fragment>',`
       
       float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),4.);
       outgoingLight+=vec3(.012,.007,.008)*edge+diffuseColor.rgb*.047;
       float fade=smoothstep(-14.,-4.7,pMetal.y)*.986+.014;
       outgoingLight*=vec3(fade,fade,fade+.026*(1.-fade));
       #include <opaque_fragment>
     `)
   }
   m.customProgramCacheKey=()=>(floor?'hubDeck':'hubShell')+(projectWalls?'WallUV':'')
   mat[id]=m
 }
 for(const [id,c] of Object.entries({light:0xff9b22,white:0xffe09a,ember:0xc6601a})) mat[id]=new T.MeshBasicMaterial({color:c,side:T.DoubleSide})
 return mat
}
const UP=[0,1,0],X=[1,0,0],F=[0,0,-1]
export function room(scene,ivy){
 const arch=new T.Group();scene.add(arch)
 const mat=palette({projectWalls:true}),kit=toolkit(arch,mat)
 const stemMat=new T.MeshPhongMaterial({color:0x543524,shininess:7})
 // Widen the chamber around the roots, preserving the shape of the climb lip.
 const scale=1.82,entryShift=14
 const expand=([x,z])=>[x*scale,z*scale]
 const balcony=([x,z])=>[x,z+entryShift]
 const [A,B,C,D]=[[-22,9],[-11.92,-19.6],[5.4,-19.6],[20,-4.6]].map(expand)
 const front=[[-9.2,18.49],[1.4,10.34],[12.58,7.5],[20,7.5]].map(balcony)
 const rear=[[20,31],[-16.6,31],[-16.6,20.9]].map(balcony)
 const gatePos={x:(rear[0][0]+rear[1][0])/2,z:rear[0][1]-.5}
 const arrival={x:gatePos.x,z:14.5+entryShift}
 const entry=[...front,...rear]
 const perim=[A,B,C,D,front[3],...rear]
 const pit=-29, high=4.2, leftT=19.48*scale, rightT=19
 // Align the top of the lit header with the entry gate. Keep each lintel
 // span and jamb slope (run / rise) fixed so only the sill grows wider.
 const gateHeight=3.8,openingHeight=gateHeight-.3
 const doors=[[leftT,0,3.62,1.25/3.26],null,[rightT,high,3.19,.87/2.51]],doorways=[]
 doors[7]=[14.8,-5.2,3.74,.87/2.85]
 function slab(pts,y0,y1,m='floor',bevel=.035){
   const g=kit.poly(pts.map(([x,z])=>[x,-z]),y0,y1,m,bevel)
   g.rotation.x=-Math.PI/2
   return g
 }
 function line(points,y,width,m='bronze'){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1], [a,b]=points[i]
   const g=kit.mesh(new T.BoxGeometry(width,.012,Math.hypot(a-x,b-z)+.002),m)
   g.position.set((x+a)/2,y,(z+b)/2);g.rotation.y=Math.atan2(a-x,b-z)
   g.userData.trim=true
  }
 }
 const shadeMap=glowMap()
 function shadow(x,y,z,w,h,r=0,alpha=.86){
  const m=new T.MeshBasicMaterial({map:shadeMap,color:0x0c0715,opacity:alpha,depthWrite:false,transparent:true})
  const o=kit.mesh(new T.PlaneGeometry(w,h),m)
  o.position.set(x,y+.012,z);o.rotation.x=-Math.PI/2;o.rotateZ(r);o.renderOrder=3
 }
 // The relocated doorway opens onto the spur of the dais, with a drop on either side.
 const along=V(B[0]-A[0],0,B[1]-A[1]).normalize(),inward=along.clone().cross(V(...UP))
 const sill=V(A[0],0,A[1]).addScaledVector(along,leftT)
 const landing=(side,depth)=>{
   const v=sill.clone().addScaledVector(along,side).addScaledVector(inward,depth)
   return [v.x,v.z]
 }
 // Anchor the last corner to the balcony so the floor continues under
 // the climbable lip, even where the left chasm meets the approach.
 const raised=[landing(-6.6,0),landing(-6.2,4.6),...[
   [-11.42,-3.52],[-8.58,-1.24],[-8.89,3.79],[-7.52,7.4]
 ].map(expand),balcony([-.8,12.05]),balcony([9.2,19])]
 const bank=[landing(6.6,0),landing(6.1,4.4),...[
   [-10.61,-9.86],[-7.92,-8.65],[-2.22,-8.65],[2.98,-9.56],[5.4,-11.88]
 ].map(expand),C]
 const rake=(a,b,y,h)=>{
   const x=a[0],z=a[1],yaw=-Math.atan2(b[1]-z,b[0]-x)
   const g=new T.Group();g.position.set(x,y,z);g.rotation.y=yaw;arch.add(g)
   const w=Math.hypot(b[0]-x,b[1]-z)
   const {poly}=toolkit(g,mat)
   const part=(v,depth,m)=>poly(v,.035,depth,m,.005)
   part([[.01,-.06],[w-.01,-.06],[w-.04,-.21],[w*.29,-.21],[w*.26,-.145],[.01,-.145]],.103,'seal')
   part([[.12,-.079],[w-.13,-.079],[w-.14,-.108],[.147,-.108]],.108,'copper')
   if(w>5.1){
     part([[w*.29,-.28],[w-.13,-.28],[w-.13,-h+.13],[w*.41,-h+.13]],.08,'metal')
     part([[.12,-h+.15],[w*.37,-h+.15],[w*.27,-.3],[.1,-.3]],.086,'wall')
     part([[w*.308,-.35],[w*.414,-h+.16],[w*.423,-h+.16]],.096,'copper')
     for(let i=0;i<3;i++){
       const x=.34+i*.172
       part([[x,-.39],[x+.116,-.39],[x+.16,-.48],[x+.046,-.48]],.096,'ember')
     }
   }
 }
 const ramp=switchback({slab,line,rake,ivy,arch,mat,toolkit,C,D,rightT,high,pit})
 // Meet the entire foot of the low run, then sweep back to the balcony.
 // The faceted rim leaves about four metres clear outside the gold circle.
 const [foot,,,apron]=ramp
 const east=[foot.pts[3],[14.24,-12.42],[16.62,-8.72],[18.61,-2.42],
   [18.38,4.16],[16.56,9.62],[16.09,14.13],[17.35,18.24],front[3]]
 const core=[raised[0],...bank,...apron.pts.slice(0,3),foot.pts[0],...east,
   balcony([20,12]),...raised.slice(1).reverse()]
 const tier=dais({core,kit,scale,slab,pit})
 slab(perim,pit-.5,pit,'black',0)
 const lower=descent({slab,line,arch,mat,toolkit,ivy,pit,rim:raised.slice(5,7),wall:[rear[2],A],door:doors[7]})
 shafts({line,rake,arch,toolkit,mat,bank,raised,east,ivy,mouth:lower.mouth})
 slab(entry,pit-.01,1.34)
 const lip=[rear[2],...front]
 line(lip,1.342,.074)
 for(let i=1;i<lip.length;i++)rake(lip[i],lip[i-1],1.34,1.34)
 line(lip.map(([x,z])=>[x,z+.38]),1.343,.062,'seal')
 line(lip.map(([x,z])=>[x,z+.48]),1.343,.021,'copper')
 ramp.push(...lower.surfaces)
 shadow(0,tier.y,0,5.9,5.9,0,.96);shadow(0,tier.y,0,3.9,3.9,0,.94)
 shadow(3.55,tier.y,.72,7.1,1.31,.23,.92)
 shadow(2.72,tier.y,1.08,3.41,.79,.18,.86)
 kit.flare(1.17,tier.y+.013,-.05,10.7,8.51,0xff9a45,.33,true)
 kit.flare(1.35,tier.y+.014,.06,5.25,4.45,0xffbc73,.3,true)
 kit.flare(1.85,1.355,10.96+entryShift,4.8,1.7,0xff9945,.18,true)
 skylight({kit,mat,perim})
 overheadIvy(ivy,vault({arch,mat,toolkit}))
 const trimTargets=cornice({arch,mat,toolkit,perim})||[]
 function wall(a,b,index,door){
   const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),u=[dx/L,0,dz/L]
   const [t=L/2,y=0,span,slope]=door||[],h=openingHeight
   const left=-t,right=L-t,lo=pit-.6-y,hi=well.y+.8-y
   const group=new T.Group();group.rotation.y=-Math.atan2(dz,dx);group.position.set(a[0]+u[0]*t,y,a[1]+u[2]*t);arch.add(group)
   const {poly,beam,mesh,flare}=toolkit(group,mat)
   function panel(l,r,b,t,z,m,d=.085,bv=.014){
      return poly([[l,b],[r,b],[r,t],[l,t]],z-d,z,m,bv)
   }
   function foliage(pts,offset=.32,size=.31,seed=0){
    const x0=group.localToWorld(V(0,0,offset)),N=V(...u).cross(V(...UP)),ray=new T.Raycaster()
    const targets=group.children.filter(o=>o.isMesh&&!o.material.transparent).concat(trimTargets)
    // Tall wall and cornice meshes have very broad bounding spheres.
    // Reject unreachable trim before projecting each individual leaf.
    for(const target of targets)if(!target.geometry.boundingBox)target.geometry.computeBoundingBox()
    group.updateMatrixWorld(true)
    const conform=(a,b)=>{
      ray.set(group.localToWorld(V(a,b,2)),N.clone().negate())
      const hit=ray.intersectObjects(targets,false)[0]
      return hit&&hit.distance<2.1?2.012-hit.distance-offset:0
    }
    ivy.patch(x0.toArray(),u,UP,pts,size,seed+index*48+7,conform)
   }
   // Taper both sides of a branching runner. Each leaf still conforms to
   // the actual armour, including where the vine crosses the cornice.
   function runner(seed,...points){
     foliage(outline(points),.32,.43,seed)
   }
   // Stem positions are wall-local, with heights relative to the door mantle.
   function trail(points,seed){
     const path=new T.CatmullRomCurve3(points.map(([x,dy,z])=>V(x,h+dy,z)))
     mesh(new T.TubeGeometry(path,14,.011,5,false),stemMat)
     for(const [i,[x,dy,z,width,tilt]] of points.entries()){
       if(!width)continue
       const p=group.localToWorld(V(x+.12*width*Math.sin(tilt),h+dy-.12*width*Math.cos(tilt),z-.013))
       const n=V(-.1*Math.sin(i+seed),-.14,1).applyQuaternion(group.quaternion)
       ivy.leaf(p.toArray(),n.toArray(),width,tilt,seed+i)
     }
   }
   const big=index===0
   if(door){
     const j=span/2,k=j+slope*h,w=2*k,f=big?.95:.55
     doorways.push({a,b,t,w,h,y,slope})
     const lintel=hi
     poly([[left-.04,lo],[-k,lo],[-k,0],[-j,h],[-j,lintel],[left-.04,lintel]],-.68,0,'wall',0)
     poly([[k,lo],[right+.04,lo],[right+.04,lintel],[j,lintel],[j,h],[k,0]],-.68,0,'wall',0)
     panel(-j,j,h,lintel,0,'wall',.68,0)
     panel(-k,k,lo,0,0,'wall',.68,0)
     for(const s of [-1,1]){
       const p=(pts,front,back,m,r=.03)=>poly(pts.map(([x,y])=>[s*x,y]),front,back,m,r)
       p([[k,-.15],[k+f+.19,-.15],[j+f+.115,h+f],[j-.23,h+f],[j,h]],.005,.18,'seal')
       p([[k+.05,-.08],[k+f+.07,-.08],[j+f+.02,h+f-.09],[j-.12,h+f-.09],[j+.02,h]],.108,.30,'metal')
       p([[k+.16,0],[k+f-.035,0],[j+f-.03,h+f-.17],[j+.09,h+f-.17]],.296,.33,big?'wine':'edge',.006)
       p([[k+.022,0],[k+.077,0],[j+.05,h],[j-.009,h]],.3,.338,'bronze',.004)
       p([[k-.008,-.14],[k+.45,-.14],[j+.45,h+.02],[j-.008,h+.02]],-6,.04,'seal',.003)
       for(const z of [-4.1,-2.6,-.58]){
          p([[k-.14,-.1],[k+.15,-.1],[j+.15,h],[j-.14,h]],z,z+.24,'side',.012)
          const q=mesh(new T.BoxGeometry(.085,.016,.25),'light');q.position.set(s*(k-.28),.012,z+.1)
       }
     }
     panel(-j-.54,j+.54,h+.02,h+f+.015,.22,'metal',.22)
     panel(-j-.25,j+.25,h,h+.26,.35,'seal',.19)
     panel(-j-.24,j+.24,h+.28,h+.309,.325,'copper',.085,.004)
     panel(-j-.45,j+.45,h,h+.42,-.005,'seal',6,0)
     panel(-k-.41,k+.41,-.28,.009,.01,'floor',6,0)
     panel(-k-.4,k+.4,0,h+.3,-5.93,'deep',.19)
     poly([[-k+.18,0],[k-.18,0],[j-.04,h-.26],[-j+.04,h-.26]],-5.89,-5.77,'black',.022)
     panel(-k+.29,k-.29,.01,.064,-5.67,'ember',.1,.002)
     const rib=(v1,v2,c)=>poly([[v1,-.05],[v1+.061,-.05],[v2+.061,h-.14],[v2,h-.14]],-5.74,-5.69,c,.01)
     rib(-.9,-.1,'seal');rib(-.86,-.06,'side');rib(.9,.1,'seal');rib(.86,.06,'side')
     for(const z of [-3.87,-1.22,.07]){
       const q=mesh(new T.BoxGeometry(w-.12,.022,.069),z>0?'bronze':'copper');q.position.set(0,.023,z)
     }
     for(const x of [-.232,0,.232])panel(x-.085,x+.085,h+.047,h+.176,.371,'light',.028,.003)
     flare(0,h+.13,.38,2.45,1.16,0xff7410,.59)
     flare(0,.042,-1.18,4,4.4,0xdb611d,big?.23:.55,true)
     flare(0,.14,-5.6,5,1.33,0xec7313,.21)
     const glow=new T.PointLight(0xff8a48,big?4:3.4,5,1.7);glow.position.set(0,h-.09,.22);group.add(glow)
   }else panel(left-.06,right+.06,lo,hi,0,'wall',.69,0)
   if(index>=3&&!door&&L>7){
     const k=left+L*.23
     poly([[left,lo],[k,lo],[k+2.06,6.45],[k+4.7,8.36],[k+5.3,9.15],[left,9.58]],.00,.19,'seal')
     poly([[left,lo],[k-.17,lo],[k+1.89,6.58],[k+4.19,8.32],[left,9.15]],.12,.38,'metal')
     poly([[left,4.4],[k+1.57,6.65],[k+3.65,8.17],[left,8.93]],.26,.41,'wall')
     poly([[k-.7,1.62],[k+1.28,6.36],[k+1.58,6.46]],.37,.4,'copper',.004)
   }
   wallRelief({poly,flare,index,y,left,right})
   creepers(index,(seed,...points)=>foliage(outline(points),.32,.49,seed))
   if(index===0){
      // Old ivy on the left of the room trails down the shaft wall.
      const offset=-8.58
      const oldPatch=(p,size,seed)=>foliage(p.map(([x,y])=>[x+offset,y-2.03]),.118,size,seed)
      oldPatch([
        [-6.54,-4.08],[-6.03,-2.96],[-6.17,-1.72],[-5.51,-1.02],[-5.26,-2.02],
        [-5.03,-.16],[-5.32,.58],[-5.03,1.16],[-4.4,1.9],[-4.05,3.6],[-3,4.05],
        [-1.9,5.54],[-1.52,7.32],[-.7,7.01],[.2,8.67],[1.34,9.6],[5.9,9.9],
        [4.5,10.32],[3,10.21],[1.64,10.77],[-.15,11.39],[-2,10.6],[-3,8],
        [-4.62,7.43],[-5.8,7.31],[-6.62,6.78],[-5.92,6.49],[-5.57,5.81],
        [-5.05,5.59],[-5.98,5.28],[-6.7,5.43],[-7.49,4.76],[-7.06,4.79],
        [-6.85,4.24],[-6.35,4.53],[-5.68,4.11],[-5.46,3.55],[-5.83,3.22],
        [-5.48,3.03],[-6.21,2.57],[-6.89,2.4],[-7.31,1.99],[-6.56,2.12],
        [-6.22,1.76],[-6.37,1.53],[-5.91,1.21],[-6.12,.71],[-7.14,.04],
        [-7.62,-1.45],[-6.84,-.99],[-6.24,-1.26],[-6.53,-2.66]
      ],.42,0)
      oldPatch([[-4.95,8.08],[-3.61,10.77],[-2,13.09],[-.92,14.35],[.45,13.49],[2.54,13.62],[3.38,13.14],[4.92,13.07],[1.32,12.41],[-.28,10.7],[-1.16,9.65]],.38,1)
      foliage([[-13.22,1.08],[-13.53,-.82],[-12.38,-1.67],[-11.6,-1.32],[-10.08,-2.31],[-9.56,-3.27],[-9.62,-1.5],[-10.76,-.23],[-11.78,.1],[-11.21,1.46],[-11.69,2.18]],.12,.36,33)
      foliage([[-4.84,.16],[-3.61,3.31],[-2.86,4.81],[-2.37,5.11],[-1.42,7.95],[-.63,7.12],[-.64,5.84],[.9,6.59],[2.56,6.23],[2.85,5.27],[4.32,5.68],[3.06,4.7],[3.56,2.43],[4.86,.36],[3.34,.03],[2.94,.91],[2.84,2.21],[1.9,3.69],[.49,4.05],[-1.27,3.93],[-2.64,3.91],[-3.42,2.12],[-3.73,1.13]],.37,.436)
      foliage([[4.81,5.8],[6.21,6.84],[7.27,7.17],[8.32,7.4],[9.75,6.42],[9.36,5.7],[10.84,5.1],[10.84,8.79],[9.24,8.28],[7.84,8.81],[7.99,8.12],[6.84,8.16],[6.12,7.32]],.1,.38,510)
      // Carry the dead ivy out over the mantle, then let individual stems fall clear of the face.
      foliage([[-1.64,4.15],[-1.23,3.78],[-.79,3.86],[-.43,3.69],[.02,3.85],[.32,3.78],[.82,3.72],[1.13,4.03],[1.53,4.21]],.36,.34,22)
      trail([[-1.12,.63,.245],[-1.05,.42,.31,.36,.58],[-1.09,.28,.389,.34,-.71],[-1.16,.09,.419,.28,.28],[-1.1,-.065,.435,.24,-.49],[-1.11,-.18,.416,.18,.29]],390)
      trail([[-.57,.64,.25],[-.44,.46,.305,.32,-.42],[-.43,.32,.38,.31,.67],[-.316,.211,.418,.267,.47],[-.277,.059,.428,.211,-.49]],411)
      trail([[.21,.65,.25],[.11,.47,.324,.34,.35],[.09,.346,.389,.318,-.42],[.064,.223,.421,.219,.29]],427)
      trail([[.72,.56,.25],[.59,.39,.34,.322,.46],[.411,.23,.419,.305,-.73],[.339,.126,.437,.241,-.44],[.398,-.031,.447,.209,.55],[.39,-.162,.443,.17,-.15]],439)
      trail([[.94,.55,.245],[.84,.37,.355,.29,.59],[.824,.255,.418,.25,-.33]],464)
      ivy.patch(group.localToWorld(V(0,.029,0)).toArray(),u,[u[2],0,-u[0]],
        [[-.14,-.52],[3.79,-.082],[4.74,-1.47],[4.34,-1.3],[3.49,-2.08],[2.89,-1.23],[1.56,-1.7]],.356,44)
      ivy.patch(group.localToWorld(V(0,.029,0)).toArray(),u,[u[2],0,-u[0]],
        [[-5.18,-.04],[-3.46,-.16],[-3.82,-1.44],[-2.59,-2.44],[-2.76,-2.74],[-3.82,-2.58],[-3.98,-3.28],[-4.82,-3.49],[-4.69,-2.21],[-5.26,-1.68]],.368,322)
   }
   if(index===1){
      // Broken swags beneath the high band, visible beyond the tree crown.
      runner(81,[-12,14.1,.12],[-8.4,13.28,.75],[-6.2,13.62,.51],[-4.6,12.74,.83],[-1,12.3,.36],[1.7,10.8,.05])
      runner(82,[-8.4,13.6,.72],[-9.3,12.04,.64],[-8.56,11.3,.44],[-8.14,9.8,.58],[-6.88,8.5,.08])
      runner(83,[-4.8,12.9,.51],[-4.08,11.84,.34],[-4.56,10.71,.16],[-4.28,9.9,.04])
      // Wall opposite the open pit. Unequal fingers leave most of the drop bare.
      foliage([[-8.62,8.69],[-7.33,9.6],[-6.62,8.79],[-5.29,9.43],[-3.61,8.98],[-2.68,8.06],[-.76,7.28],[-2.18,7.16],[-2.64,6.24],[-3.61,7.26],[-4.81,7.45],[-4.25,6.24],[-5.46,5.58],[-5.94,4.24],[-5.9,3.46],[-6.36,2.51],[-6.46,3.88],[-7.22,4.46],[-7.72,5.99],[-8.6,5.11]],.09,.395,75)
      foliage([[3.02,-3.64],[3.49,-1.48],[3.83,1.21],[5.2,2.12],[5.59,3.91],[6.83,4.26],[7.04,6.6],[8.64,7.75],[8.65,-1.46],[7.49,-.38],[6.54,-1.21],[6.06,.48],[5.03,-.99],[4.99,-2.37],[4.29,-2.09],[3.51,-3.53]],.05,.414,47)
   }
   if(index===2){
      // Let one strand cross the folded band beside the skylight.
      runner(94,[-11.9,13.64,.06],[-10.33,12.88,.58],[-10.47,11.96,.68],[-9.35,11.52,.45],[-9.67,10.24,.89],[-8.3,9.06,.81],[-6.64,8.84,.53],[-5.46,7.56,.16],[-5.61,6.88,.05])
      runner(95,[-8.6,9.53,.45],[-8.81,8.22,.61],[-9.98,7.33,.44],[-9.65,6.11,.23],[-10.03,4.72,.05])
      runner(96,[-8.69,9.28,.63],[-6.94,9.48,.32],[-5.39,9.06,.33],[-4.21,9.59,.06])
      runner(90,[14.9,10.2,.08],[12,9.36,.5],[10.62,9.66,.75],[8.6,8.64,1.12],[8.12,7.1,.76],[6.5,6.82,.63],[5.36,5.74,.16])
      runner(91,[10.7,9.35,.5],[11.4,8.36,.76],[11.27,7.27,.33],[12.39,5.85,.52],[12.54,4.2,.09])
      runner(92,[9,8.62,.68],[7.08,8.56,.43],[5.48,9.05,.29],[3.2,8.7,.06])
      runner(93,[8.33,7.62,.59],[8.94,6.14,.49],[8.46,4.63,.18],[8.65,3.86,.04])
      foliage([[-4.59,.15],[-4.12,1.57],[-2.67,2.45],[-2.52,3.81],[-1.27,4.76],[.31,5.02],[1.25,5.7],[2.54,5.52],[3.44,5.74],[4.64,5.47],[5.77,6.44],[6.13,6.21],[5.83,5.29],[4.22,4.68],[4.16,3.44],[4.86,1.34],[5.35,.35],[3.65,.07],[2.83,1.57],[2.27,3.75],[1.61,4.16],[-.92,4.05],[-1.86,3.75],[-2.91,1.38],[-3.37,.12]],.37,.398)
   }
   if(index===7){
      // A sweeping fork from the shaft wall to the buried lintel, with
      // isolated tendrils hanging clear of the threshold and its lamps.
      runner(101,[-10.3,15.7,.13],[-9.2,13.2,.87],[-9.52,11.04,1.13],[-8.44,9.87,.79],[-8.28,8.1,1.16],[-6.2,7.58,.92],[-5.12,5.96,.48],[-3.39,5.92,.81],[-1.15,4.18,.12])
      runner(102,[-8.45,8.73,.73],[-8.66,6.65,.55],[-7.54,5.62,.89],[-7.68,3.36,.54],[-6.66,1.84,.3],[-7.1,.13,.08])
      runner(103,[-7.93,10.44,.08],[-6.4,8.02,.58],[-4.7,8.36,.42],[-2.45,7.3,.25],[-1.9,6.4,.03])
      runner(104,[-3.35,5.83,.45],[-3.21,4.18,.63],[-3.86,3.18,.38],[-4.24,1.6,.07])
      runner(105,[.81,4.09,.08],[2.25,4.64,.56],[3.58,3.4,.72],[4.42,3.36,.65],[5.38,1.33,.75],[5.29,-.94,.4],[6.42,-3.29,.06])
      runner(106,[4.42,3.41,.43],[5.77,4.15,.41],[6.93,3.8,.17],[7.99,4.38,.07])
      trail([[-1.71,.92,.22],[-1.71,.51,.36,.34,.62],[-1.63,.28,.41,.29,-.68],[-1.78,.08,.44,.26,.28],[-1.76,-.19,.43,.19,-.41]],1122)
   }
 }
 perim.forEach((p,i)=>wall(p,perim[(i+1)%perim.length],i,doors[i]))
 // The inner face of the summit seal sits against the rear wall of
 // the entry balcony. Its amber seam is visible across the chamber.
 const seal=new T.Group()
 seal.position.set(gatePos.x,1.34,gatePos.z)
 arch.add(seal)
 const gate=toolkit(seal,{...mat,gateWine:mat.wine,dark:mat.deep,hull:mat.metal,trim:mat.bronze,plate:mat.blade,void:mat.black})
 gate.gate(0,0,4.8,gateHeight)
 for(const s of [-1,1]){
   const brace=(outline,front,back,m)=>gate.poly(outline.map(([u,v])=>[s*u,v]),front,back,m,.012)
   brace([[2.36,0],[2.23,3.31],[1.96,3.82],[2.48,3.82],[3.26,0]],-.08,.2,'seal')
   brace([[2.54,.03],[2.33,3.12],[2.67,2.33],[3.15,.03]],-.16,.12,'wall')
   brace([[2.61,.13],[2.44,2.71],[2.54,2.45],[2.65,.13]],-.18,-.14,'copper')
 }
 // Leaves on the lip of the entry balcony and an off-centre patch just inside.
 ivy.patch([-16.6,1.373,gatePos.z+.5],X,F,[[.27,4.5],[.54,1.71],[1.66,1.07],[.99,.17],[3.28,.03],[4.69,1.06],[3.36,1.24],[4.82,3.05],[5.62,3.26],[4.28,3.54],[2.03,2.09],[1.34,2.76]],.355,304)
 ivy.patch([0,1.37,entryShift],X,F,[[-8.52,-18.36],[-6.85,-17.54],[-6.32,-16.99],[-5.72,-17.17],[-4.77,-16.25],[-4.12,-15.32],[-3.16,-15.44],[-2.75,-14.1],[-1.23,-13.63],[-1.51,-14.74],[-.59,-15.26],[.58,-14.72],[.34,-15.88],[-.77,-16.76],[-2.13,-16.49],[-2.34,-17.82],[-5.66,-18.64],[-6.22,-19.56],[-7.39,-19.18]],.374,290)
 arch.traverse(o=>{o.castShadow=!!o.userData.sunMask})
 return {arch,plan:{perim,core,tier,front:entry,ramp,doorways,gatePos,arrival,entryShift,ceilingY:well.y}}
}
