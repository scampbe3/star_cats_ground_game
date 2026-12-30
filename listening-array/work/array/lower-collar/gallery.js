import * as T from 'three'
import {toolkit} from '../crosscut/kit.js'
import {path,ledgeWidth,galleryHeight,deck,glassZ,rear,ceilingH} from './layout.js'
import {pipeRanks,strip,setback,gap,walkY} from './outer.js'

const [A,B,C,D]=path, k=Math.SQRT1_2, W=ledgeWidth
const mitre=Math.tan(Math.PI/8)

// Split the two mitres at the perpendicular ends of the inclined plate.
// A single long quad would tilt the landings and leave the feet floating.
function plates(kit){
  const strip=(d,e=0)=>[
    [A[0],A[1]-d],[B[0]+mitre*d,B[1]-d],[B[0]+k*d,B[1]-k*d],
    [C[0]+k*d,C[1]-k*d],[C[0]+d,C[1]-mitre*d],
    [D[0]+d,D[1]-1-e*mitre],[D[0]+W-1-e*mitre,D[1]-e],[D[0],D[1]-e]
  ]
  function plate(points,lo,hi,m,slope){
    const obj=kit.poly(points.map(([x,z])=>[x,-z]),lo,hi,m,0)
    const g=obj.geometry
    g.rotateX(-Math.PI/2)
    if(slope){
      const p=g.attributes.position
      for(let i=0;i<p.count;i++){
        p.setY(i,p.getY(i)+galleryHeight(p.getX(i),p.getZ(i)))
      }
      g.computeVertexNormals()
    }
  }
  function deckLayer(e,lo,hi,m){
    const [a,b,i,j,c,d,f,g]=strip(W-e,e)
    plate([A,B,i,b,a],lo,hi,m,true)
    plate([B,C,j,i],lo,hi,m,true)
    plate([C,g,f,d,c,j],lo,hi,m,true)
  }
  deckLayer(0,-.38,0,'floor')
  deckLayer(.09,-.64,-.38,'side')
  deckLayer(.19,-.72,-.64,'seal')
  function line(a,b,lo,hi,m,roof=false){
    const u=strip(a,roof?0:W-a),v=strip(b,roof?0:W-b)
    for(let i=0;i<(roof?5:7);i++)plate([u[i],u[i+1],v[i+1],v[i]],lo,hi,m,!roof)
  }
  line(W-.085,W,-.066,.009,'bronze')
  line(W-.13,W-.085,.001,.006,'seal')
  line(W-.157,W-.14,.001,.005,'copper')
  // Flat overhanging lintel. The open side admits daylight from the well.
  const rim=strip(2.55).slice(0,5)
  plate([A,B,C,[D[0],1],[D[0]+2.55,1],...rim.reverse()],5.93,6.37,'roof')
  line(2.34,2.55,5.81,5.94,'metal',true)
  line(2.49,2.56,5.84,5.884,'bronze',true)
}

// Place local +Z facing into the well, with the wall on Rose's right.
function bay(root,x,z,angle){
  const q=new T.Group()
  q.position.set(x,0,z)
  q.rotation.y=angle
  root.add(q)
  return q
}
function walls(root,mat,lamp,vine){
  for(let i=0;i<3;i++){
    const [x,z]=path[i+1],length=Math.hypot(x-path[i][0],z-path[i][1])
    const group=bay(root,x,z,Math.PI-i*Math.PI/4)
    const {poly}=toolkit(group,mat)
    const height=u=>i===0?deck:i===1?u*deck/length:0
    const panel=(a,b,y,h,lo,hi,m)=>poly([[a,y],[b,y],[b,h],[a,h]],lo,hi,m,0)
    function base(a,b,y,h,lo,hi,m){
      poly([[a,height(a)+y],[b,height(b)+y],[b,height(b)+h],[a,height(a)+h]],lo,hi,m,0)
    }
    if(i<2){
      panel(0,length,-51,13,-.32,0,'wall')
      base(0,length,-.02,.68,-.03,.061,'side')
      base(0,length,.60,.64,.055,.086,'edge')
      base(0,length,.01,.08,.06,.10,'seal')
    }else{
      panel(-7.1,length,-51,-.05,-.3,-.01,'side')
      panel(-7.1,length,9.98,13,-.3,-.01,'wall')
      for(const [l,r] of [[4.6,length],[-7,.22]]){
        base(l,r,-.02,.68,-.03,.061,'side')
        base(l,r,.60,.64,.055,.086,'edge')
      }
    }
    panel(0,length,5.22,5.32,0,.11,'seal')
    panel(0,length,5.32,5.96,-.03,.28,'metal')
    panel(0,length,5.36,5.41,.27,.30,'bronze')
    const stops=[[1.38],[1.5,4.82,8.33,11.69,15.12],[5.47,9.33]][i]
    for(const u of stops){
      lamp(group,u,height(u)+.34,.066,.84,false)
      const wash=toolkit(group,mat).flare(u,height(u)+.019,.65,2.3,1.54,0xff8b2b,.33,true)
      if(i===1)wash.rotation.z=Math.atan(deck/length)
    }
    function fork(u){
      const h=height(u)
      const rib=(pts,lo,hi,m)=>poly(pts.map(([a,b])=>[u+a,h+(5.37-h)*b]),lo,hi,m,.009)
      rib([[-.15,0],[-1.49,1],[1.49,1],[.15,0]],-.01,.115,'seal')
      rib([[0,.47],[-.69,1],[.69,1]],.11,.142,'wine')
      for(const s of [-1,1]){
        rib([[.018*s,0],[.18*s,0],[1.41*s,1],[.79*s,1],[.067*s,.39]],.128,.202,'metal')
        rib([[.096*s,.44],[.79*s,1],[.83*s,1]],.2,.216,'edge')
      }
    }
    if(i===1){
      fork(2.76)
      fork(14.14)
      const u=10.86,y=height(u)
      panel(u-1.64,u+1.64,y+1.05,y+1.95,0,.078,'seal')
      for(let j=0;j<4;j++){
        const lip=poly([[-1.6,0],[1.6,0],[1.6,.058],[-1.6,.058]],0,.155,'side',.012)
        lip.rotation.x=.5
        lip.position.set(u,y+1.19+j*.187,.08)
      }
      const brow=poly([[-1.78,0],[1.78,0],[1.69,.30],[-1.69,.30]],0,.09,'metal',.016)
      brow.rotation.x=-.5
      brow.position.set(u,y+1.88,.15)
    }
    if(i===2)fork(7.53)

    const trail=(p,w=.30)=>vine(group,p,w,.32)
    if(i===1){
      trail([[7.58,5.36],[6.9,4.98],[6.8,4.05],[6.36,3.63],[6.45,2.9]],.36)
      trail([[7.57,5.35],[8.5,5.17],[8.87,4.76],[9.6,4.37],[9.52,3.76]])
      trail([[6.86,4.52],[6.27,4.44],[5.9,4.18],[5.94,3.59]],.25)
      trail([[.22,5.38],[.65,5.05],[1.19,4.98],[1.21,4.1]])
    }
    if(i===2){
      trail([[.24,5.42],[.58,4.73],[.36,4.08],[.54,3.46],[.42,2.93]],.34)
      trail([[.52,4.76],[1.53,4.53],[1.91,4.1],[2.64,3.95]])
    }
  }
}

// Turn the barrel, ferrules and bronze lips as one continuous profile.
// Each half-collar ends in a short occluded strip against the copper.
export function riser(radius,stations,halfWidth,segments){
  const points=[],colours=[]
  function ring(y,r,tint){
    points.push(new T.Vector2(radius*r,y))
    colours.push(new T.Color(tint))
  }
  const shoulder=[
    [0,1.26,0x504355],[.12,1.15,0xdf9a57],[.32,1.15,0xc38049],
    [.39,1,0x35252a],[.58,1,0x80422a],[1.48,1,0xb96b41]
  ]
  for(const [i,h] of stations.entries()){
    if(i>0)for(const [d,r,c] of [...shoulder].reverse())ring(h-halfWidth-d*radius,r,c)
    if(!i||i===stations.length-1)ring(h,1.26,0x504355)
    if(i<stations.length-1)for(const [d,r,c] of shoulder)ring(h+halfWidth+d*radius,r,c)
  }
  const geo=new T.LatheGeometry(points,segments),rgb=[]
  for(let i=0;i<=segments;i++){
    // Little light reaches the gaps between the three tubes.
    const exposure=.43+.57*Math.abs(Math.cos(i*2*Math.PI/segments))
    for(const c of colours)rgb.push(c.r*exposure,c.g*exposure,c.b*exposure)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  return geo
}

function chasm(root,mat){
  const kit=toolkit(root,mat)
  const rib=mat.wellRib,shadow=mat.wellRecess,cap=mat.wellCap
  // Both faces share the same coupling levels. The long runs end in
  // sockets above the lower haze and a few metres short of the roof.
  const stations=[-17,-8.5,0,8.5,17]
  const supply=riser(.236,stations,.142,20)
  const service=riser(.117,stations,.201,16)
  // Close the back of the booth above and below the portal wall.
  const end=bay(root,A[0],A[1],Math.PI/2)
  const {poly}=toolkit(end,mat),w=A[1]-glassZ+rear
  function closeEdge(l,r,y,h){
    poly([[l,y],[r,y],[r,h],[l,h]],-.18,0,'side',0)
  }
  closeEdge(0,w,-51,deck-.05)
  closeEdge(0,w,deck+ceilingH-.02,13)
  const outer=strip(setback),corner=strip(gap)[0]
  closeEdge(w,A[1]-outer[3][1],-51,13)
  // Keep the ranks of pipes where they were. The wall, ceiling and
  // bottom of the well now wrap around the far side of the columns.
  const outline=[A,...outer.reverse(),corner,[D[0],5],C,B].map(([x,z])=>[x,-z])
  kit.poly(outline,13,13.4,shadow,0).rotation.x=-Math.PI/2
  kit.poly(outline,-51.2,-51,shadow,0).rotation.x=-Math.PI/2
  kit.poly([[D[0],-51],[corner[0],-51],[corner[0],13],[D[0],13]],5,5.4,shadow,0)
  for(const {x,z,nx,nz,columns,freestanding} of pipeRanks){
    const wall=bay(root,x,z,Math.atan2(nx,nz))
    for(const [n,{offset,base,projection}] of columns.entries()){
      const {poly,mesh}=toolkit(bay(wall,0,projection,0),mat)
      const face=(pts,a,b,m)=>poly(pts.map(([u,v])=>[u+offset,v]),a,b,m,0)
      face([[-2.5,-51],[2.5,-51],[2.07,13],[-2.07,13]],-projection,2.2,rib)
      const centre=walkY-.94+.35*(base+4.5)
      const foot=centre+stations[0]+.015,head=centre+stations.at(-1)-.015
      // Mirror the splayed armour around the rear pair, scaled to
      // their smaller channel and the shallow return of the pier.
      function surround(origin,depth,width){
        const skin=(pts,a,b,m)=>face(pts.map(([u,v])=>[u*width,v]),origin+a*depth,origin+b*depth,m)
        skin([[-1.53,-51],[1.53,-51],[1.53,13],[-1.53,13]],-.05,.22,shadow)
        for(const s of [-1,1]){
          skin([[s*1.27,13],[s*2.36,13],[s*2.88,foot-1],[s*1.28,foot-3]],-.08,.74,rib)
          skin([[s*1.53,-51],[s*2.1,-51],[s*2.6,foot-1],[s*1.53,foot-3]],-.07,.21,rib)
        }
        // A dark reveal follows each sloping edge. Keep the splay the
        // same length even where the crowns are staggered in height.
        for(const [tip,stop,sign] of [[foot,-51,-1],[head,13,1]]){
          const shoulder=tip+sign*2.48
          const endPlate=lip=>{
            const a=(depth<0?.94:1.17)+lip,b=2.03+lip
            return [[-a,tip],[a,tip],[b,shoulder],[b,stop],[-b,stop],[-b,shoulder]]
          }
          skin(endPlate(.125),.06,.79,shadow)
          skin(endPlate(0),.77,.92,cap)
        }
      }
      surround(2.2,1,1)
      if(freestanding){
        const d=-projection
        surround(d,-.41,.74)
        for(const s of [-1,1]){
          const px=offset+.34*s
          mesh(service,'riser').position.set(px,centre,d-.18)
        }
        for(const h of stations.slice(1,-1)){
          const y=centre+h
          face([[-.81,y-.16],[.81,y-.16],[.68,y+.16],[-.68,y+.16]],d-.35,d-.03,cap)
        }
        for(const u of [-.137,.022]){
          face([[u,centre],[u+.115,centre],[u+.115,centre+.049],[u,centre+.049]],d-.369,d-.341,'light')
        }
      }
      for(const j of [-1,0,1]){
        const x=offset+.63*j
        mesh(supply,'riser').position.set(x,centre,2.7)
      }
      for(const h of [base-4,base-14]){
        const a=n%2?2.22:-2.38
        for(const u of [a,a+.2])face([[u,h],[u+.11,h],[u+.11,h+.07],[u,h+.07]],2.94,2.98,'light')
      }
    }
  }
}

// The sun in the main chamber comes through a separate aperture. For
// the ledge, softly feather the rim of each shaft in view space. Give
// the dust and its light the same paths between the slot and the deck.
export function sunlight(root,mat,slots){
  const glow=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec3 view,axisNormal;
      varying float h;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        view=-eye.xyz;
        axisNormal=normalMatrix*normal;
        h=uv.y;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec3 view,axisNormal;
      varying float h;
      void main(){
        float facing=dot(normalize(axisNormal),normalize(view));
        float side=smoothstep(0.,.9,facing);
        float end=smoothstep(0.,.38,h)*smoothstep(.3,2.,length(view));
        #ifdef FAR_WALK
          float alpha=pow(max(facing,0.),3.2)*end*(.035+.18*h*h);
        #else
          float alpha=side*end*(.052+.38*h*h);
        #endif
        gl_FragColor=vec4(1.,.445,.151,alpha);
      }`
  })
  const dust=[],up=new T.Vector3(0,1,0)
  let seed=5643
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const {flare,mesh,poly}=toolkit(root,mat)
  const shaftLight=glow.clone()
  shaftLight.defines={FAR_WALK:1}
  function ray(start,foot,angle,lower=false){
    // Run the lower shafts through the deck so their ends never draw
    // a hard ellipse at Rose's feet.
    const toe=lower?foot.clone().lerp(start,-.073):foot
    const dir=start.clone().sub(toe)
    const bore=new T.CylinderGeometry(.31,lower ? .95 : .67,dir.length(),24,1,true)
    const shaft=mesh(bore,lower?shaftLight:glow)
    shaft.castShadow=shaft.receiveShadow=false
    shaft.position.copy(start).lerp(toe,.5)
    shaft.quaternion.setFromUnitVectors(up,dir.normalize())
    const slit=poly([[-.32,-1.1],[.32,-1.1],[.32,1.1],[-.32,1.1]],0,.04,'white',0)
    slit.position.copy(start)
    slit.rotation.order='YXZ'
    slit.rotation.set(-Math.PI/2,angle,0)
    flare(start.x,start.y-.03,start.z,3.25,3.25,0xffb971,.65,true)
    for(let n=0;n<(lower?103:61);n++){
      const p=start.clone().lerp(foot,lower ? .98*(1-rand()**1.5) : rand())
      dust.push(p.x+rand()-.5,p.y,p.z+rand()-.5)
    }
  }
  for(let j=-1;j<=1;j++){
    ray(new T.Vector3(31+1.38*j,12.95,-24-1.38*j),new T.Vector3(21.15+1.13*j,.28,-15.1-1.13*j),Math.PI/4)
    ray(new T.Vector3(34+1.48*j,12.95,-1.25),new T.Vector3(23.8+1.24*j,.05,-5.3),0)
  }
  for(const {start,foot,angle} of slots)ray(start,foot,angle,true)
  const specks=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(dust,3))
  const motes=new T.Points(specks,new T.PointsMaterial({size:.012,color:0xffd4a1,transparent:true,opacity:.28,depthWrite:false,blending:T.AdditiveBlending}))
  root.add(motes)
  const clock={value:0}
  motes.material.onBeforeCompile=shader=>{
    shader.uniforms.driftTime=clock
    shader.vertexShader='uniform float driftTime; varying float visibility;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float phase=dot(position,vec3(15.7,4.9,21.1));
      float t=driftTime*(.45+.21*sin(phase));
      transformed+=vec3(.15*sin(t+phase),.27*cos(t*.53-phase),.13*sin(t*.79+phase));
      visibility=1.-.9*smoothstep(6.,36.,distance(cameraPosition,transformed));
    `)
    shader.fragmentShader='varying float visibility;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
      'diffuseColor.a*=visibility;\n#include <opaque_fragment>')
  }
  return time=>{clock.value=time}
}

export function gallery(arch,mat,lamp,vine){
  plates(toolkit(arch,mat))
  walls(arch,mat,lamp,vine)
  chasm(arch,mat)
}
