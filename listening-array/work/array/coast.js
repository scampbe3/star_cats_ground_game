import * as T from 'three'
import {fabric} from './fabric.js'
import {sprayQuad} from './tree-sprays.js'
import {fernStone} from './coast-rock.js'
import {trailBeds} from './highland-beds.js'
import {coastAir,weatherTexture,rockGrain,SEA,shoreOffset} from './coast-air.js'
import {bluff} from './bluff.js'
import {hallRidge,weatherCrest} from './hall-ridge.js'
import {hallRim,drawHallBeds} from './hall-coast.js'
import {drawBeds} from './sheer-beds.js'
import {plainsLand} from './plains-land.js'
import {passN,smooth,south} from './plains-plan.js'
import {hillside} from './coast-trail.js'
import {x0,x1,z0,z1,gridX,gridY,ground,cove,trailX,coastEdge,cliffX,pathClearance,bankZ} from './heights.js'
const {sin,cos,PI,abs}=Math,tau=PI*2
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
const at=(i,j)=>[gridX(i,j),gridY(i,j),j]

// Vertices outside the walkable area have their own sun and occlusion
// baked into them. This avoids paying for rock normals or shadow maps.
function batch(scene,name,weather,project=name==='Cracked Cove'){
 const fractured=project==='fern'
 const position=[],rgb=[],planes=project?[]:null
 const cache=new Map()
 function point(p,c,k){
  if(!cache.has(c))cache.set(c,new T.Color(c))
  const tint=cache.get(c)
  position.push(p[0],p[1],p[2])
  rgb.push(tint.r*k,tint.g*k,tint.b*k)
 }
 function tri(a,b,c,tint,k=1,k1=k,k2=k){
  point(a,tint,k);point(b,tint,k1);point(c,tint,k2)
  if(planes){
   // Project each sandstone facet along its dominant normal. A fixed
   // projection smears the grain where the path bends around the cleft.
   const u=b.map((p,i)=>p-a[i]),v=c.map((p,i)=>p-a[i])
   const x=abs(u[1]*v[2]-v[1]*u[2]),y=abs(u[2]*v[0]-v[2]*u[0]),z=abs(u[0]*v[1]-v[0]*u[1])
   for(const q of [a,b,c])planes.push((x>z&&x>y?q[2]:q[0])*.121,(y>Math.max(x,z)?q[2]:q[1])*.17)
  }
 }
 function face(a,b,c,d,tint,k=1,k2=k){
  tri(a,b,c,tint,k,k,k2);tri(c,d,a,tint,k2,k2,k)
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  if(planes)g.setAttribute('uv',new T.Float32BufferAttribute(planes,2))
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  mat.customProgramCacheKey=()=>fractured?'fernStone':planes?'bluffStone':'coastStone'
  if(weather)mat.onBeforeCompile=shader=>{
   shader.uniforms.grain={value:weather}
   if(fractured){
     shader.vertexShader='varying vec3 cliffSite; varying vec2 stoneUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       cliffSite=position;
       stoneUV=uv;
     `)
     shader.fragmentShader=fernStone+'uniform sampler2D grain; varying vec3 cliffSite; varying vec2 stoneUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       diffuseColor.rgb*=fernStone(grain,cliffSite,stoneUV);
     `)
     return
   }
   shader.vertexShader='varying vec2 stoneUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    stoneUV=vec2(position.x*.123+position.z*.155+position.y*.021,position.y*.034+position.x*.011);
    // Unwrap the two bends of the west bluff in opposite directions.
    // A single planar projection smears the striations on the approach.
    // Keep the projecting end of the pass on this same UV mapping.
    if(position.x < -6. && position.z<25.){
      float arc=position.z+min(0.,position.x+7.3)*clamp(-(position.z+34.)*.052,-1.,1.);
      stoneUV=vec2(.136*arc+.031*position.y,.117*position.y-.022*arc);
    }
    // Follow the bank into the inlet and turn the grain around the
    // inside corner. Keep both sides of each broken ledge on one scale.
    if(position.z< -166. && position.x> -26. && position.x<7.){
      float arc=position.x+(position.z+168.)*(.22+.76*smoothstep(16.,20.,-position.x));
      stoneUV=vec2(.124*arc+.017*position.y,.142*position.y+.012*arc);
    }
   `)
   if(planes)shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','stoneUV=uv;\n#include <project_vertex>')
   shader.fragmentShader=rockGrain+'uniform sampler2D grain; varying vec2 stoneUV;\n'+
    shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     diffuseColor.rgb*=rockGrain(grain,stoneUV);
    `)
  }
  const mesh=new T.Mesh(g,mat)
  if(name==='Cracked Cove')mesh.castShadow=true
  mesh.name='Headlands • '+name;scene.add(mesh)
  return mesh
 }
 return {tri,face,finish}
}

function shoreMap(){
 const c=document.createElement('canvas')
 // Include the high coast north of the cabin in the waterline mask.
 c.width=1536;c.height=south+shoreOffset+121
 const ctx=c.getContext('2d')
 ctx.fillStyle='#000';ctx.fillRect(0,0,c.width,c.height)
 ctx.translate(768,shoreOffset)
 ctx.lineJoin='round'
 const trace=(points,scale=1)=>{
  ctx.beginPath()
  for(const p of points)ctx.lineTo(p[0],p[2])
  ctx.closePath()
  for(const [w,col] of [[13,'#171717'],[9,'#383838'],[5,'#767676'],[2,'#c8c8c8']]){
   ctx.strokeStyle=col;ctx.lineWidth=w*scale;ctx.stroke()
  }
  ctx.fillStyle='#fff';ctx.fill()
 }
 const texture=new T.CanvasTexture(c)
 texture.flipY=false
 return {trace,texture}
}

function cliffs(scene,r,trace,weather,crowns){
 const {tri,face,finish}=batch(scene,'Wind-cut shelf',weather)
 const edge=[],sprigs=[]
 for(let i=x0;i<x1;i++)edge.push(at(i,bankZ(i)))
 for(let j=z0;j<z1;j++)edge.push(at(x1,j))
 for(let i=x1;i>=x0;i--)edge.push(at(i,z1))
 const skirt=[]
 // Vary the angle of each vertical fracture, but stitch adjacent faces.
 let prev
 for(const [i,top] of edge.entries()){
  const [x,y,z]=top
  const front=z===bankZ(x)
  const east=i>=x1-x0&&i<=x1-x0+z1-z0
  // The two end profiles close against vertical cuts at the exact corners.
  const dx=east?0:.2,dz=east?0:(front?-1:1)
  const point=(width,h)=>[x+width*dx,h,z+width*dz]
  const cut=point(.15+r()*.34,y-.16-r()*.64)
  const foot=point(.45+r()*1.3,SEA+1+r()*1.9)
  const base=point(2+r()*.88,SEA-1)
  skirt.push(east?hallRim[z-z0][7]:base)
  // Keep all six random samples per segment so the other cliffs, pines
  // and sea stacks retain their shapes. The meadow now draws this side.
  if(east&&z>z0){
    r()
    prev=[top,cut,foot,base]
    continue
  }
  if(prev){
   const [a,b,c,d]=prev
   face(a,top,cut,b,0xd1a75c,.98,.48)
   const shade=r(),cliff=shade<.22?0x5e6970:shade>.74?0xe3be8e:0xaa9983
   if(front&&x<=6){
     // A bed of softer stone recesses between two broken limestone
     // ledges. The fractures turn with the bank under the bridge.
     function courses(u,v){
       const i=u[0],ridge=.45+.34*cos(i*1.38)
       const joint=(t,dz)=>{
         const p=lerp(u,v,t)
         p[2]-=dz*Math.min(1,Math.max(0,5.8-i))
         return p
       }
       const t=.29+.066*cos(.57*i)+.032*sin(i*2.18)
       return [u,joint(t,ridge),joint(t+.029,ridge-.43),
         joint(.66+.08*sin(i*.95),.38+.4*sin(.74*i)),v]
     }
     const l=courses(b,c),h=courses(cut,foot)
     for(let j=0;j<4;j++){
       const hue=j===1?0x5e5850:sin((x+j)*.76)>.32?0x968474:0xa4967f
       const light=[.94,.6,.89,.74][j]*(.95+.15*sin(1.29*x-j))
       const q=lerp(lerp(l[j],h[j],.37),lerp(l[j+1],h[j+1],.59),.58+.12*sin(x))
       q[2]-=j===1?.035:.18+.13*cos(x*2.2+j)
       tri(l[j],h[j],q,hue,light,light,light*.87)
       tri(q,h[j],h[j+1],hue,light*.92,light,light*.76)
       tri(q,h[j+1],l[j+1],hue,light*.79,light*.75,light*.69)
       tri(q,l[j+1],l[j],hue,light*.91,light*.72,light)
     }
   }else{
     face(b,cut,foot,c,cliff,1,.48)
     tri(b,lerp(b,cut,.086),lerp(b,c,.83),0x333f41,.87)
   }
   face(c,foot,base,d,0x746960,.62,.36)
  }
  prev=[top,cut,foot,base]
 }
 // Fold the beach around the newly exposed west corner of the cape
 // until the edge of the plains dips below the waterline.
 for(let x=x0-1;prev[0][1]>SEA;x--){
   const y=ground(x,z1),top=[x,y,z1]
   const [a,b,c,d]=prev
   const cut=[x,y-.26,z1+.42],foot=[x,Math.min(y-.38,SEA+.9),z1+1.13],base=[x,SEA-1,z1+2.1]
   face(a,top,cut,b,0xd1a75c,.98,.48)
   face(b,cut,foot,c,0xaa9983,1,.48)
   face(c,foot,base,d,0x746960,.62,.36)
   skirt.push(base)
   prev=[top,cut,foot,base]
 }
 trace(skirt)
 // Return the west face to the waterline inside the inlet. Relieve the
 // base with a fractured shelf and a narrower, dark tidal band.
 let rock
 function innerWall(p){
   const [x,y,z]=p
   const rib=.47+.25*sin(z*1.7)
   const row=[p,[x+rib,-3.9+1.2*sin(z*.92),z],[x+rib*.68,-4.3+1.2*sin(z*.92),z],
      [x+rib*1.64,-11.9+.6*cos(z*1.34),z],[x+rib*2.1,SEA-1,z]]
   if(rock)for(let i=0;i<4;i++){
     const tint=[0x938470,0x514a43,0x746b61,0x435557][i],sun=.87+.09*cos(z*1.85)
     const a=rock[i],b=row[i],c=row[i+1],d=rock[i+1]
     const q=lerp(lerp(a,b,.44),lerp(d,c,.54),.51+.24*sin(z*.91))
     q[0]+=i%2?.04:.34+.28*cos(z)
     const bright=i===0?.38:sun
     tri(a,b,q,tint,bright,bright,.84*sun)
     tri(b,c,q,tint,bright,.72*sun,sun)
     tri(d,a,q,tint,.65*sun,bright,.72*sun)
     tri(c,d,q,tint,.58*sun,.68*sun,.74*sun)
   }
   rock=row
 }
 // Close the exposed end of the Water Gate ridge at the meadow.
 function headwall(row){
   const [toe,knee,mid,rim,peak,back,foot]=row
   const crest=[toe,knee,mid,rim,peak]
   for(let i=1;i<5;i++)crest.push(lerp(peak,back,i/5))
   crest.push(back)
   const z=toe[2]
   const base=crest.map((p,i)=>[i===0?p[0]:p[0]-.35*sin(i*1.36),-16,z])
   const cols=crest.map((p,i)=>{
     const at=(t,r)=>{const v=lerp(base[i],p,t);v[2]+=r;return v}
     const flake=.52+.38*cos(i*2.29+.14*z)
     const line=.72+.029*sin(i*1.64)
     return [base[i],at(.53,.17),at(line,flake*.83),at(line+.014,flake*.55),
       at(.93,flake*.65),p]
   })
   cols.push(Array(6).fill(foot))
   for(let i=1;i<cols.length;i++)for(let j=0;j<5;j++){
     const a=cols[i-1][j],b=cols[i][j],c=cols[i][j+1],d=cols[i-1][j+1]
     const tint=j===2?0x666258:[0x948675,0xa8977f,0x857a6d,0xb1a28a][(i*5+(j>2))%4]
     const k=.85*(.88+.17*sin(i*2.33+z))
     const q=lerp(lerp(a,c,.53),lerp(b,d,.36),.62)
     q[2]+=j===2?.02:.21+.15*sin(i+j)
     tri(a,b,q,tint,k*.74,k*.76,k*.95)
     tri(b,c,q,tint,k*.83,k,k*.74)
     if(i<cols.length-1)tri(c,d,q,tint,k,k*1.12,k*1.16)
     else tri(c,d,q,tint,k*.42,k,k)
     tri(d,a,q,tint,k*1.08,k*.77,k)
   }
 }
 const ridge=batch(scene,'Hall ridge',weather,true)
 const rear=hallRidge(ridge.tri)
 // The left hillside merges into stepped, broken limestone bluffs.
 let last
 for(let z=z0;z<=z1;z++){
  const x=cliffX(z),h=ground(x,Math.max(z,bankZ(x)))
  const sheer=Math.min(1,(x-x0)/3)
  const crown=Math.max(0,Math.min(1,(-z-91)/28,(z+174)/14))
  const crest=Math.max(h+5,18+4*sin(z*.085)+2*sin(z*.22)+1.45*r()+5*(sin(z*.087+2)>.36)+Math.max(0,Math.min(6,-z-42,z+81))+crown*13)
  const cut=sin(z*.38)+sin(.12*z)*2
  // Bury the foot in the ground. The two lower courses rise almost
  // vertically past the roof, so there is no shelf behind the hall.
  const shoulder=lerp([x-2-r(),h+1,z],[x-8-r()*2,crest-1,z],r()*.31)
  const foot=[x,h-1.1*sheer,z]
  const d=Math.max(0,z,-69-z)
  const tilt=Math.min(1,d*.29)
  const knee=lerp(shoulder,[x+.13*sin(1.2*z),h+3.4+1.35*sin(.6*z),z+.23*tilt*sin(z*.7)],sheer)
  const dx=r(),dy=r()
  const mid=lerp([x-6-dx*2+cut*.35,crest-3-dy*1.8,z],[x+.27*dx-.09+tilt*(.4-1.2*dy),9.1+dy*1.6+tilt*sin(z*.71)*1.7,z+tilt*(.82*sin(z*.49)+.27*dx)],sheer)
  mid[1]+=7*crown
  const ledge=x-10+8*sheer+cut*(1-.72*sheer)+crown*1.74*sin(z*.62)
  const split=z+sheer*(1.26*sin(.46*z+.33)+.76)
  const row=[foot,knee,mid,[ledge-r()*2,crest-.4,split],[ledge-1-r()*2,crest,split],[x-22-r()*6,crest+.38*r(),z],[-74,16,z]]
  // The new west walk looks back at the cliffs. Give the rear its own
  // sheer face and return the rock into the open meadow.
  row[5][0]=-40.8+1.24*sin(z*.37)+1.2*dx
  row[6]=[-46.7+.65*cos(z*.63)+dy,-16,z]
  const open=z>passN
  const setback=passN-z
  if(!open&&setback<11){
    const w=1-smooth(0,11,setback)
    for(let i=2;i<=5;i++)row[i][1]+=(Math.min(row[i][1],h+[0,0,6,8.6,9,8.1][i])-row[i][1])*w
    for(let i=2;i<=5;i++)row[i][2]-=w*(i-1)*.42
    if(!setback)headwall(row)
  }
  // Return both cliff faces into the stone collars of the two portals.
  // The tunnel is open to the sky between them, while the end panels
  // bury the rear of the piers and lap over the ends of each lintel.
  const inset=abs(z+100)-4
  if(inset>=0&&inset<6){
    const t=1-inset/6,s=Math.sign(z+100)
    const throat=-100+s*4.14
    const crestY=Math.max(14.6,crest-.82)
    const sill=[[-19.88,1.7,throat],[-19.94,6.46,throat],
       [-20.38,10.39,throat],[-21.31,crestY-.22,throat],
       [-22.18,crestY,throat],[-45.73,crestY-1.47,throat],[-45.93,-16,throat]]
    for(let i=0;i<=6;i++){
      const target=sill[i]
      target[2]+=s*inset
      if(inset)target[0]+=sin(z*1.55+i)*.34
      row[i]=lerp(row[i],target,t*t*(3-2*t))
    }
  }
  // Preserve the stepped skyline, but key the visible rock into the
  // clock wall up to its projecting eave and into the gate up to its vent.
  const clockFit=smooth(77,79,-z)*smooth(87,82,-z)
  const gateFit=z>=-96?smooth(89,92,-z):0
  if(!open&&(z<=-104||z>=-96)){
    const relief=weatherCrest(z)
    for(let i=3;i<=5;i++)row[i][1]+=relief
    if(clockFit||gateFit)for(let i=0;i<=4;i++){
      const p=row[i],fit=clockFit+(i<3?gateFit:0)
      const seam=x+.064*sin(z*1.27+i*2.3)-(i===4?1.25:0)
      p[0]+=(seam-p[0])*fit
      p[2]+=(z-p[2])*clockFit
      if(i>=3)p[1]=Math.max(p[1],clockFit*(18.25+.45*(i-3)+.36*sin(2*z)))
    }
    rear(row)
  }
  if(z===z0){
    // Close the headland with raked, uneven buttresses instead of
    // showing the underside of the ridge from the pump and promenade.
    const lip=[[-20.91,2.1,-180.14],[-21.14,6.2,-179.95],[-22.04,10.1,-179.57],
      [-25.43,crest-1.4,-178.55],[-29.88,crest-1.02,-178.71],
      [-40.3,crest-.72,-178.48],[-45.5,-16,-180.15]]
    innerWall(lip[0])
    for(let i=0;i<6;i++)face(row[i],row[i+1],lip[i+1],lip[i],i===4?0x8e8951:0x82786b,.92,.77)
    // Fan the exposed rock between a broken crown and a foot buried in
    // the masonry. Split each bay again to catch the light at the seam.
    const summit=lip.slice(0,5)
    for(let i=1;i<6;i++)summit.push(lerp(lip[4],lip[5],i/6))
    summit.push(lip[5])
    const footAt=(p,i)=>[p[0]-.48*sin(i*1.8),2.2,-180.14-.07*cos(2.7*i)]
    let low=lip[0]
    for(let i=1;i<summit.length;i++){
      const a=summit[i-1],b=summit[i],c=footAt(b,i)
      const peak=lerp(lerp(a,b,.48),lerp(low,c,.66),.41+.17*sin(1.81*i))
      peak[2]=Math.max(-180.11,peak[2]-.21-.28*cos(i*1.5))
      const stone=i%3===0?0x777b76:i%3===1?0x978778:0x786e60
      tri(a,b,peak,stone,1.17,1,.86)
      tri(b,c,peak,stone,1,.55,.68)
      tri(c,low,peak,stone,.55,.6,.7)
      tri(low,a,peak,stone,.65,1.02,1.06)
      low=c
    }
    tri(low,lip[5],lip[6],0x69665f,.71,1,.47)
    tri(low,lip[6],[-45.55,3.4,-180.16],0x62615a,.71,.42,.56)
  }
  if(z<=-165)innerWall(foot)
  if(z>-96||z<-104){
    if(z>-152&&(z%11===0||z%11===2))sprigs.push(row[4])
    if(z%23===0&&sheer<.3&&inset>=6)sprigs.push(lerp(foot,shoulder,.46))
  }
  if(z>-104&&z<=-96){last=row;continue}
  if(last){
   for(let i=0;i<6;i++){
    const c=i===0?0x877436:i===2?(r()>.3?0xb8a283:0x485a58):i>=3?0x8d8b52:r()>.47?0x968777:0x3e5355
    const tone=.72+r()*.53
    if(open){
      // Keep the downstream sequence of limestone chips unchanged.
      if(i===1&&r()<.34){r();r()}
      continue
    }
    if(i>=4)continue
    if(sheer>.2&&i<3){
     const strata=sin(z*.49)+.48*sin(z*1.65-i*.39)
     const rock=strata<-.91?0x647073:strata<.05?0x817c71:strata<.84?0x958877:0xaa9983
     const k=(tone*.58+.42)*(.87+.13*cos(z*1.4))
     const lo=k*[.31,.73,.92][i],hi=k*[.73,.92,1.26][i]
     const a=last[i],b=row[i],c=row[i+1],e=last[i+1]
     // A shallow chipped ridge divides each panel into unequal facets.
     const p=lerp(lerp(a,b,.23+dx*.45),lerp(e,c,.27+.46*dy),.25+.21*(1+sin(z*2.6+i)))
     p[0]+=.08+tilt*(i===0?.16:.57)*dx*(1-clockFit-gateFit)
     tri(a,b,p,rock,lo,lo,lo*.85)
     tri(b,c,p,rock,lo,hi,(lo+hi)*.39)
     tri(c,e,p,rock,hi,hi,hi*1.08)
     tri(e,a,p,rock,hi,lo,(lo+hi)*.57)
     if(sin(z*1.7+i)>.05){
       const crack=lerp(e,p,.045+.11*dx)
       crack[0]+=.016
       tri(e,crack,lerp(e,a,.35+.62*dy),0x373d3c,.66)
     }
    }else face(last[i],row[i],row[i+1],last[i+1],c,tone*(i===1?.6:1),tone)
    if(i===1&&r()<.34){
     const p=lerp(last[2],row[2],.08+r()*.62)
     p[0]+=.06
     const tip=lerp(last[2],last[1],.5+r()*.36)
     if(sheer<=.2)tri(last[2],p,tip,0xf3d2a4,.96)
    }
   }
  }
  last=row
 }
 ridge.finish()
 let key=374
 const twigs=()=>((key=Math.imul(key,1664525)+1013904223>>>0)/4294967296)
 for(const [x,y,z] of sprigs){
   const removed=z>passN||z===passN&&x> -29
   pine(removed?()=>{}:tri,removed?null:crowns,twigs,x,y-.15,z,1.6+twigs()*2.1,true)
 }
 finish()
}

function pine(tri,crowns,r,x,y,z,h,near=false){
  const stem=[x+h*.08,y+h,z]
  const base=[x,y,z]
  tri([x-.18,y,z],[x+.18,y,z],stem,0x253733)
  tri([x,y,z-.18],[x,y,z+.18],stem,0x253733)
  for(let i=0;i<3;i++){
   const a=i*2.5,baseY=y+h*(1-i*.16)
   const xx=stem[0]+cos(a)*i*h*.22,zz=z+sin(a)*i*h*.22
   const bud=[xx,baseY,zz],rad=h*(.49+r()*.36)
   tri(lerp(base,stem,.53),lerp(base,stem,.62),bud,0x293b33)
   // Low, wind-swept crowns. Keep the far stacks to one layer of sprays.
   if(crowns)for(let q=0;q<12;q++){
     const t=a+q*tau/12,high=q%2
     const spray=sprayQuad(bud,t,rad*(.99+.13*cos(3*t)),rad*.58,h*(high?.065:-.27),rad*.13*sin(4*t))
     crowns(spray,high?0x758b4a:0x395c44,'pineSpray')
   }
   if(near)for(let q=0;q<6;q++){
     const a=q*tau/6+1.5*i,cr=rad*(.24+r()*.27)
     const bx=xx+cos(a)*rad*.78,bz=zz+sin(a)*rad*.66,by=baseY+h*(r()-.72)*.11
     const green=r()>.48?0x7b9346:0x9ca747
     if(crowns)for(let k=0;k<6;k++){
       const angle=a+k*tau/6
       const spray=sprayQuad([bx,by,bz],angle,cr*1.16,cr*.88,cr*(k%2?.21:-.7),cr*.17*cos(angle))
       crowns(spray,k%2?green:0x45633c,'pineSpray')
     }
   }
  }
}
function outcrops(scene,r,trace,weather,reefs,crowns){
 const {tri,face,finish}=batch(scene,'Sea stacks and promontories',weather)
 function rock(x,z,rx,rz,h,n=10,plateau=false,trees=0){
  const h0=SEA+h
  const flat=plateau?.49+r()*.21:.16+r()*.37
  const peak=[x,h0,z]
  const rings=[[],[],[],[],[]]
  const seed=tau*r(),dx=(r()-.5)*(plateau?.44:.81)*rx,dz=(r()-.5)*(plateau?.37:.93)*rz
  if(!plateau){peak[0]+=dx;peak[2]+=dz}
  for(let i=0;i<n;i++){
   const a=tau*i/n+seed,c=cos(a)*rx,s=sin(a)*rz,bb=.80+r()*.33
   const point=(radial,y,off=0)=>[x+c*radial+dx*off,y,z+s*radial+dz*off]
   rings[0].push(point(bb*1.08,SEA-1.5))
   rings[1].push(point(bb*.93,SEA+h*(.03+r()*.09)))
   const top=flat*(.74+r()*.37)+r()*.08
   const alt=h0-h*(.04+r()*(plateau?.12:.29)+.16*sin(a*1.5+seed))
   rings[2].push(point(.52*top+.46*bb+.12*r(),SEA+h*(.24+r()*.39),.48))
   rings[3].push(point(top+.033,alt-h*.045,1))
   rings[4].push(point(top,alt,1))
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   const a=rings[0][i],b=rings[1][i],m=rings[2][i],c=rings[3][i],d=rings[4][i]
   const A=rings[0][j],B=rings[1][j],M=rings[2][j],C=rings[3][j],D=rings[4][j]
   const side=sin(i*2.15+seed)+.54*cos(i*tau/n+seed)+.18
   const tint=side<-.45?0x113444:side<.43?0x2d4f58:side<1?0x738782:0xd6b791
   face(a,A,B,b,0x354d55,.48,.8)
   tri(b,B,m,side>.52?0x8f8e82:tint,.57,.65,1)
   tri(m,B,M,tint,.82,.48,.7)
   tri(m,M,c,tint,.83,.9,1.16)
   tri(c,M,C,tint,1.04,.73,1.04)
   face(c,C,D,d,plateau?0x949049:tint,.88,1.1)
   tri(d,D,peak,plateau?0xb3aa4d:0xd3b98b,1,1,.86)
   // Give each fracture its own edge, clear of the cliff under it
   // even from the high gallery across the water.
   if(n>=15){
    const lift=p=>[p[0]+.095*cos(i*tau/n+seed),p[1]+.022,p[2]+.095*sin(i*tau/n+seed)]
    tri(lift(c),lift(lerp(c,C,.13+r()*.33)),lift(lerp(c,m,.2+r()*.8)),side>0?0xf6d8aa:0x9ca8a4)
   }
  }
  // Keep the actual submerged contour for the skimmer. These stacks
  // are drawn separately from the terrain grid used by walking actors.
  if(x< -100&&z< -70)reefs.push({x,z,rx:rx*1.23,rz:rz*1.23,ring:rings[0]})
  trace(rings[0])
  for(let i=0;i<trees;i++){
   const p=lerp(peak,rings[4][Math.floor(n*r())],.24+.45*r())
   pine(tri,crowns,r,p[0],p[1]-.15,p[2],2+r()*2.9)
  }
 }
 // Leave an open channel under the sun. Higher, terraced shelves sit
 // behind the stacks so the ocean still reads through the hall slit.
 for(const a of [
  [166,-138,53,56,30,37,true,3],[126,-114,37,39,23,31,true,3],[102,-89,25,26,21,31,true,2],
  [91,-74,19,19,27,19,true,1],[191,-83,54,43,21,23,true,2],
  [144,64,42,46,32,37,true,4],[130,35,28,20,17,22,true,3],[112,54,21,18,14,24,true,1],
  [143,191,32,49,28,25,true,3],4+23*9,
  4+30*9, // Retired grass island between the plains and stadium (-112,132).
  // Keep the West Cut waterfront clear, preserving the seeds downstream.
  4+40*9+10*6,4+30*9+7*6,
  [94,-213,30,30,36,23,true,4],
  [238,86,84,60,30,28,true],[184,285,59,82,26,28,true],[295,-365,32,41,29,26,true,4],
  [325,-402,43,53,45,25,true,5],
  4+16*8, // Original seed skip at the east lookout (260,-481).
  [318,-847,98,36,51,23,true,7],
  [312,-278,42,36,21,21,true,6],[472,-671,24,19,28,21],[90,-561,39,28,21,27,true,5],
  [68,-523,23,25,37,27,true,5],[31,-473,17,15,14,17,true,3],
  // The three old backdrop islands are now the open arena channel.
  4+37*9+6*6,4+29*9+2*6,4+34*9+2*6,
  [44,109,8,7,6,13],[-38,109,6,7,5,15],[-52,117,11,8,7,11],[27,102,5,5,4,12],
  [-8,100,2,3,1.8,9],[11,114,3,2,2.3,11],[-18,121,7,5,3.4,15],[73,124,7,6,4,10],
  [-2,-459,16,14,14,24,true,3],[-73,-387,37,31,31,32,true,5],[-159,-343,35,30,28,28,true,3],
  // Leave open water around both dock extensions. Keep each stack's seed.
  [-212,-129,42,35,29,33,true,4],[-252,-140,36,26,27,34,true,4],[-292,-336,38,35,36,29,true,5],
  [-226,-328,13,12,16,22,true,3],[-283,-190,25,24,27,21,true,4],[-196,-333,11,13,14,23,true,2]
 ]){
   // Preserve the shapes of later stacks without drawing retired ones
   // or tracing foam around them.
   if(typeof a==='number'){for(let i=0;i<a;i++)r()}
   else rock(...a)
 }
 // Foam at the foot of the causeway and at the edge of the tidal ring.
 for(const z of [95,102,109])trace([[-1,0,z-1],[1,0,z-1],[1,0,z+1],[-1,0,z+1]])
 for(let i=0;i<16;i++){
   const a=tau*i/16
   trace([[-3,79],[3,79],[4,104],[-4,104]].map(([x,z])=>[x*cos(a)+z*sin(a),0,224-z*cos(a)+x*sin(a)]))
 }
 for(const [x,z,w,h] of [[45,-54,4.2,8.4],[62,-81,3.5,7.1],[34,-32,2.6,4.5],[48,-13,2.8,6],[58,1,5,8],[39,16,3,5],[67,32,5,6.7],[39,54,4.5,7],[6,-78,4.3,6],[19,-103,4,5],[15,72,4,5],[90,-25,4.6,8.5]]){
  rock(x,z,w,w*.78,h,12)
  for(let i=0;i<4;i++)rock(x+(r()-.5)*15,z+(r()-.5)*13,1+r()*2,.8+r()*2.5,.48+r()*2,6)
 }
 for(const [x,z,w,h] of [[29,-88,4.8,8.6],[34,-92,2.1,4.4],[52,-132,3.3,7],[69,-159,5.9,6.8],[83,-163,3.7,4.3],[31,-149,5.4,13],[42,-164,3,6],[33,-178,5,11],[23,-184,3,5]]){
  rock(x,z,w,w*.92,h,10)
  rock(x-w*.98,z+w*.32,w*.55,w*.53,h*.28,7)
 }
 finish()
}

function pebbles(scene,r,weather){
 const {tri,face,finish}=batch(scene,'Limestone spall',weather)
 for(let i=0;i<497;i++){
  const west=i>=238&&i<306
  const z=i>=306?-75-r()*100:west?[-85,-80,-75,1.1,5.7,11,17,31,42][Math.floor((i-238)/8)]+r()*5:i<98?5+r()*42:-60+r()*108
  const foot=west&&z<20
  const x=i>=306?(i%3===0?coastEdge(z)-r()*2:-18+r()*(coastEdge(z)+18)):west?(foot?cliffX(z)-.21+r()*.48:-24.9+r()*1.65):i<98?trailX(z)+(r()<.5?-1:1)*(1.27+r()*.84):-21+r()*(coastEdge(z)+21)
  if(i>=306&&((z< -116&&z> -153&&x<11.5)||pathClearance(x,z)<2.25))continue
  if(z<=-69.6&&z>=-87.2&&x>-12.5&&x<9.2)continue
  if(!west&&x>-9&&x<6&&z<4&&z>-46||z>4&&abs(x-trailX(z))<1.28)continue
  const rad=west?(foot?.12+r()**1.4*.63:.26+r()**1.4*2.1):i<98?.024+.11*r():.09+r()**3*.54
  const h=rad*(.36+r()*(west?.79:.5)),y=ground(x,z)
  const top=[x+rad*.11,h+y,z],base=[],ring=[],sides=6
  const shade=west?r()>.44?0xa49b79:0x55696a:r()>.4?0xccae8b:0xa0937e
  for(let j=0;j<sides;j++){
   const a=tau*j/sides
   const dx=cos(a)*rad*(.79+r()*.64),dz=sin(a)*rad*(.55+r()*.43)*(west?1.6:1)
   base.push([x+dx,y-rad*(west?1.3:.51),z+dz])
   ring.push([x+dx*.69,y+h*(.47+r()*.42),z+dz*.64])
  }
  if(west&&z>passN)continue
  if(z<0&&z>-48&&pathClearance(x,z)<1.65+1.45*rad)continue
  if(x+1.5*rad<cliffX(z)||z<0&&z>-79.52&&x<(z<-42?11.5:5))continue
  // Leave the full width of the bridge clear, including the outermost
  // stone facets. Test after sampling so the rest of the beach is stable.
  if(z-rad<=-171&&abs(x-2.1)<=4+1.45*rad||z-rad<bankZ(x))continue
  for(let j=0;j<sides;j++){
   const k=(j+1)%sides,sun=.66+.4*cos(j*tau/sides)
   face(base[j],base[k],ring[k],ring[j],shade,.32,sun)
   tri(ring[j],ring[k],top,shade,.73+sun*.36,1.04,1.16)
  }
 }
 finish()
}

export function coast(scene,sky){
 let seed=61407
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const weather=weatherTexture(random)
 const {trace,texture}=shoreMap()
 const join=hillside(scene,random,weather)
 plainsLand(scene,weather,trace,join,sky.lampPower)
 // Keep the established shoreline independent of trail artwork.
 seed=1019678853
 const crowns=fabric(scene,{})
 crowns.group('Cliff pines')
 cliffs(scene,random,trace,weather,crowns.face)
 const shoulder=batch(scene,'Promenade cliffs',weather,true)
 cove.draw(shoulder.tri,trace)
 shoulder.finish()
 const rim=batch(scene,'Stadium cliffs',weather,true)
 drawBeds(rim.tri,trace)
 drawHallBeds(rim.tri,trace)
 rim.finish()
 const rock=batch(scene,'Fern Trail cliffs',weather,'fern')
 trailBeds.draw(rock.tri,trace)
 const mountain=rock.finish()
 const reefs=[]
 crowns.group('Sea stack pines')
 outcrops(scene,random,trace,weather,reefs,crowns.face)
 for(const [mesh] of crowns.finish())mesh.castShadow=false
 // Use the coast's foam atlas along the new tide line too.
 for(const [x,X,n,s] of [
   [-231,-198,-289,-286],[-218,-198,-300,-289],[-231,-198,-264,-256],
   [-198,-190,-300,-256],[-200,-190,-236,-192],
   [-231,-200,-236,-228],[-231,-200,-216,-212],[-231,-200,-200,-192]
 ])trace([[x,0,n],[X,0,n],[X,0,s],[x,0,s]],.51)
 pebbles(scene,random,weather)
 const spray=bluff(scene,batch,weather,trace)
 const waves=coastAir(scene,weather,texture,sky)
 return {reefs,rockMap:weather,weather:(t,cam)=>{
   mountain.visible=Math.hypot(cam.position.x-294,cam.position.z+610)<356
   waves(t);spray(t,cam)
 }}
}
