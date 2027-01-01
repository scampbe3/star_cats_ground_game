import * as T from 'three'
import {x0,x1,z0,z1,gridX,gridY,trailX,courtTurnX,cliffX,cloudPath,archPath,bankZ} from './heights.js'
import {tread} from './plains-plan.js'
import {surfaces} from './surfaces.js'
import {hallRim,shoreChalk} from './hall-coast.js'
import {rockGrain} from './coast-air.js'
import {limestone} from './coast-rock.js'

export function hillside(scene,r,field){
 const pos=[],indices=[],uv=[],offsets=[],colors=[],beds=[]
 const W=x1-x0+1
 for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
  const x=gridX(i,j),y=gridY(i,j)
  const a=(j-z0)*W+i-x0
  pos.push(x,y,j);uv.push(x/6.2,j/5.3)
  beds.push(shoreChalk(gridX(x1,j)-x,j),0)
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
 // Connect to the last vertex of every meadow row. Use exactly the
 // triangle diagonal indexed by bedField for footing and slope checks.
 const n=hallRim[0].length-1
 const depth=[0,0,0,.27,.18,1,.66,1,1]
 for(const [i,row] of hallRim.entries()){
   const lip=(i+1)*W-1
   for(let j=1;j<=n;j++){
     const [x,y,z]=row[j],v=pos.length/3
     pos.push(x,y,z);uv.push(x/6.2,z/5.3)
     offsets.push(100,100,100)
     colors.push(colors[3*lip],colors[3*lip+1],colors[3*lip+2])
     beds.push(1,depth[j])
     if(!i)continue
     const a=j===1?lip-W:v-n-1,b=j===1?lip:v-1
     indices.push(a,b,v,v,v-n,a)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('offsets',new T.Float32BufferAttribute(offsets,3))
 g.setAttribute('beds',new T.Float32BufferAttribute(beds,2))
 g.setIndex(indices);g.computeVertexNormals()
 const path=surfaces().floor
 const mat=new T.MeshLambertMaterial({vertexColors:true,map:field})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.pavingMap={value:path}
  const vary='varying vec3 vOffsets,coastSite; varying vec2 vBeds;\n'
  shader.vertexShader='attribute vec3 offsets; attribute vec2 beds; '+vary+
    shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOffsets=offsets;coastSite=position;vBeds=beds;')
  shader.fragmentShader=rockGrain+limestone+'uniform sampler2D pavingMap; '+vary+
    shader.fragmentShader.replace('#include <color_fragment>','').replace('#include <map_fragment>',`
     #include <color_fragment>
     vec3 grit=texture2D(map,vMapUv).rgb;
     vec3 fleck=texture2D(map,vMapUv*vec2(2.3,1.8)).rgb;

     float streak=grit.r*.56+fleck.r*.44;
     diffuseColor.rgb*=.46+streak*.69+grit.g*.34;
     diffuseColor.rgb*=.698+grit.b*.335+fleck.b*.245;

     // One continuous slab grid through every fork. Only the eroded
     // shoulders follow the bends, so joints never shear or fan out.
     vec2 vGround=coastSite.xz;
     float x=vGround.x,z=vGround.y;
     float d=max(abs(vOffsets.x),max(-.5-z,z-55.)+1.5);
     d=min(d,max(abs(vOffsets.x),max(z+79.,-87.6-z)+1.5));
     d=min(d,max(abs(vOffsets.y),max(z-10.,-118.-z)+1.5));
     d=min(d,max(abs(vOffsets.z),max(z+100.,-172.-z)+1.5));
     // Let the short dead end in the old west cut dwindle into the turf.
     d=min(d,max(abs(z+100.),-17.-x+1.5)+3.5*smoothstep(-6.,-1.,x));
     if(z< -86.78 && z> -96. && x<10.4){
       vec2 a=vec2(x-${courtTurnX.toFixed(3)},min(z+87.4,0.));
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

     // The same weathered chalk and cool wet stone as the Plains,
     // projected in world units so the grain survives the steep scarps.
     if(vBeds.x>.01){
       vec3 N=normalize(cross(dFdx(coastSite),dFdy(coastSite)));
       vec2 bedUV=abs(N.y)>.64 ? coastSite.xz+vec2(.32,.55)*coastSite.y :
         abs(N.x)>abs(N.z)?coastSite.zy:coastSite.xy;
       vec3 chalk=limestoneSample(map,coastSite,N,bedUV*.118,false);
       float exposed=smoothstep(.25,.71,vBeds.x+.83*(grit.r-.5)+.33*(1.-abs(N.y)));
       float cliff=smoothstep(.1,.93,vBeds.y+.31*(fleck.g-.5));
       vec3 bed=mix(chalk*(1.+.29*(1.-abs(N.y))),sheerRock(map,coastSite,N),cliff);
       diffuseColor.rgb=mix(diffuseColor.rgb,bed,exposed);
     }
    `)
 }
 const land=new T.Mesh(g,mat)
 land.receiveShadow=true;land.name='Headlands • Windward slope'
 scene.add(land)
 return {colors,W,z0}
}
