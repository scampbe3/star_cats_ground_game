import * as T from 'three'
import {x0,x1,z0,z1,gridX,gridY,trailX,cliffX,cloudPath,archPath,bankZ} from './heights.js'
import {tread} from './plains-plan.js'
import {surfaces} from './surfaces.js'

export function hillside(scene,r,field){
 const pos=[],indices=[],uv=[],offsets=[],colors=[]
 const W=x1-x0+1
 for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
  const x=gridX(i,j),y=gridY(i,j)
  const a=(j-z0)*W+i-x0
  pos.push(x,y,j);uv.push(x/6.2,j/5.3)
  offsets.push(x-trailX(j),x-cloudPath(j),x-archPath(j))
  const s=.51+.18*Math.sin(.33*x+.23*j)+.11*Math.cos(.51*x-.32*j)+.18*Math.sin(.52*x+.062*j)
  const tint=new T.Color(0x605725).lerp(new T.Color(0xb39543),s)
  if(x<0&&j>25&&j<55)tint.lerp(new T.Color(0xe5bf72),.83*tread(x,j))
  if(j>66)tint.lerp(new T.Color(0xf5d4a2),T.MathUtils.smoothstep(-y,6.4,11.5))
  const ao=T.MathUtils.smoothstep(Math.max(-16-x,x-(j<-42?11:5),j,-79.52-j),-.2,1.4)
  tint.multiplyScalar((.74+.26*ao)*(.83+.22*r()))
  colors.push(tint.r,tint.g,tint.b)
  // Retain one overlapping row where the limestone cuts into the turf.
  if(i===x1||j===z1||i+2<Math.min(cliffX(j),cliffX(j+1)))continue
  const left=bankZ(i),right=bankZ(i+1)
  if(j>=left&&j>=right)indices.push(a,a+W,a+1,a+1,a+W,a+W+1)
  else if(j===left)indices.push(a,a+W,a+W+1)
  else if(j===right)indices.push(a+1,a+W,a+W+1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('offsets',new T.Float32BufferAttribute(offsets,3))
 g.setIndex(indices);g.computeVertexNormals()
 const path=surfaces().floor
 const mat=new T.MeshLambertMaterial({vertexColors:true,map:field})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.pavingMap={value:path}
  shader.vertexShader='attribute vec3 offsets; varying vec3 vOffsets; varying vec2 vGround;\n'+
    shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOffsets=offsets;vGround=position.xz;')
  shader.fragmentShader='uniform sampler2D pavingMap; varying vec3 vOffsets; varying vec2 vGround;\n'+
    shader.fragmentShader.replace('#include <color_fragment>','').replace('#include <map_fragment>',`
     #include <color_fragment>
     vec3 grit=texture2D(map,vMapUv).rgb;
     vec3 fleck=texture2D(map,vMapUv*vec2(2.3,1.8)).rgb;

     float streak=grit.r*.56+fleck.r*.44;
     diffuseColor.rgb*=.46+streak*.69+grit.g*.34;
     diffuseColor.rgb*=.698+grit.b*.335+fleck.b*.245;

     // One continuous slab grid through every fork. Only the eroded
     // shoulders follow the bends, so joints never shear or fan out.
     float x=vGround.x,z=vGround.y;
     float d=max(abs(vOffsets.x),max(-.5-z,z-55.)+1.5);
     d=min(d,max(abs(x+1.5),max(z+79.,-87.6-z)+1.5));
     d=min(d,max(abs(vOffsets.y),max(z-10.,-118.-z)+1.5));
     d=min(d,max(abs(vOffsets.z),max(z+100.,-172.-z)+1.5));
     // Let the short dead end in the old west cut dwindle into the turf.
     d=min(d,max(abs(z+100.),-17.-x+1.5)+3.5*smoothstep(-6.,-1.,x));
     if(z< -86.78 && z> -96. && x<10.4){
       vec2 a=vec2(x-5.,min(z+87.4,0.));
       d=min(d,abs((a.x<0.?length(a):-a.y)-6.5));
     }
     vec3 slab=texture2D(pavingMap,vGround/6.).rgb*vec3(.78,.67,.51);
     // Grit settles into broken joints and the exposed edges of the pour.
     vec2 seam=abs(mod(vGround+1.,2.)-1.);
     float shoulder=smoothstep(.32,1.64,d);
     float wear=smoothstep(.50,.72,grit.r*.69+fleck.g*.31);
     float fissure=min(seam.x,seam.y)*5.+.35*max(seam.x,seam.y);
     float chip=smoothstep(.59,.80,wear+.3*shoulder-fissure);
     float cut=d+(streak-.5)*2.2+(grit.g-.5)*.44+chip*.37;
     vec3 earth=vec3(.204,.149,.081)*(.38+grit.g*.76+fleck.b*.42);
     slab*=.72+streak*.28+grit.b*.21;
     slab=mix(slab,earth,.065+wear*.43+shoulder*(.29+wear*.19));
     slab=mix(slab,earth*.59,chip*.86);
     vec3 verge=mix(diffuseColor.rgb,earth,.59*(1.-smoothstep(1.32,2.17,cut)));
     diffuseColor.rgb=mix(verge,slab,1.-smoothstep(1.37,1.64,cut));
    `)
 }
 const land=new T.Mesh(g,mat)
 land.receiveShadow=true;land.name='Headlands • Windward slope'
 scene.add(land)
 return {colors,W,z0}
}
