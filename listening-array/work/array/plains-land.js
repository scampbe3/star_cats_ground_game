import * as T from 'three'
import {farmTurf,yard,plot} from './common-plan.js'
import {ground} from './heights.js'
import {farX,lipX,north,south,inland,smooth,tread} from './plains-plan.js'
const {sin,cos,max,min}=Math

// Contour the actual triangulation for the sea foam, including the
// smaller bays in the far headland. Each crossed edge has a shared key.
function breakers(trace,pos,ix){
 const pairs=new Map(),points=new Map()
 for(let n=0;n<ix.length;n+=3){
   let first
   for(let j=0;j<3;j++){
     const i=ix[n+j]*3,k=ix[n+(j+1)%3]*3,y=pos[i+1],h=pos[k+1]
     if((y<-14)===(h<-14))continue
     const id=min(i,k)*pos.length+max(i,k),u=(-14-y)/(h-y)
     points.set(id,[pos[i]+(pos[k]-pos[i])*u,-14,pos[i+2]+(pos[k+2]-pos[i+2])*u])
     if(first===undefined){first=id;continue}
     for(const [a,b] of [[first,id],[id,first]]){
       if(!pairs.has(a))pairs.set(a,[])
       pairs.get(a).push(b)
     }
   }
 }
 for(const [i,q] of pairs){
   if(q.length!==1)continue
   const loop=[]
   for(let j=i;j!==undefined;){
     loop.push(points.get(j));points.delete(j)
     j=pairs.get(j).find(k=>points.has(k))
   }
   if(loop.length>2)trace(loop)
 }
}

export function plainsLand(scene,weather,trace,join){
 const pos=[],uv=[],indices=[],colors=[],W=lipX-farX+1
 const straw=new T.Color(0xd6ae4e),grass=new T.Color(0x859733),shade=new T.Color(0x426b4d)
 const chalk=new T.Color(0xb7a487),slate=new T.Color(0x6f7975),path=new T.Color(0xe8c776)
 const tilth=new T.Color(0x785a42)
 const dust=new T.Color(0xd2aa7a),field=new T.Color(0xb9ac4d),ley=new T.Color(0x819b44)
 const tint=new T.Color(),temp=new T.Color()
 for(let z=north;z<=south;z++)for(let x=farX;x<=lipX;x++){
   const i=pos.length/3
   const y=ground(x,z),m=inland(x,z)
   pos.push(x,y,z)
   uv.push(x/6.2,z/5.3+y*.125*smooth(8,4,m))
   // Cooler shadows settle in hollows. Broken long ribbons of wheat
   // and warm grass run along the contours instead of a repeated tile.
   const drift=sin(x*.074+z*.174)+.67*sin(x*.15-z*.11+.83*sin(z*.26))
   const brush=sin(.32*x+.77*z+1.51*drift)+.51*sin(x*.87-z*.61)
   const gold=smooth(-.94,1.3,drift*.81+y*.13-.62+brush*.24)
   tint.copy(grass).lerp(straw,gold).lerp(shade,.83*smooth(6,0,y+.82*drift))
   if(x< -302){
     temp.copy(ley).lerp(field,smooth(.25,.78,farmTurf(x,z)+brush*.11))
     tint.lerp(temp,.8*smooth(302,388,-x))
     tint.lerp(dust,.96*yard(x,z))
     tint.lerp(tilth,plot(x,z))
   }
   tint.multiplyScalar(1+.045*brush+.066*cos(x*.4+z*.08)+.049*sin(x*45.73+z*87.21))
   tint.lerp(path,.83*tread(x,z)*(1-.76*yard(x,z)))
   tint.lerp(temp.copy(slate).lerp(chalk,.55+.31*sin(x*.42+z*.51)+.08*brush),smooth(7.6,5,m))
   if(x>-33)tint.lerp(temp.fromArray(join.colors,(z-join.z0)*join.W*3),smooth(-33,-25,x))
   colors.push(tint.r,tint.g,tint.b)
   if(x<lipX&&z<south&&m> -5)indices.push(i,i+W,i+1,i+1,i+W,i+W+1)
 }
 breakers(trace,pos,indices)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({vertexColors:true,map:weather})
 mat.customProgramCacheKey=()=> 'plainsLand'
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 turf;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n turf=position;')
   shader.fragmentShader='varying vec3 turf;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     vec3 grit=texture2D(map,vMapUv).rgb;
     vec3 fleck=texture2D(map,vMapUv*vec2(2.3,1.8)).rgb;
     float streak=grit.r*.56+fleck.r*.44;
     diffuseColor.rgb*=.46+streak*.69+grit.g*.34;
     diffuseColor.rgb*=.698+grit.b*.335+fleck.b*.245;
     vec2 p=vMapUv*vec2(.27,1.17);
     float gust=texture2D(map,p+grit.r*.052).r;
     diffuseColor.rgb*=1.+(gust-.5)*.83*smoothstep(4.1,6.,-vMapUv.x);
     if(turf.x< -403. && turf.x> -514.){
       vec2 p=turf.xz+vec2(450.,-9.);
       // A pair of worn wheel tracks turn out around the south edge of
       // the fountain. Soften the print with gravel and shade the coping.
       vec3 dust=texture2D(map,turf.xz*1.14).rgb;
       float lane=p.y-1.35-.95*sin(turf.x*.124)-3.92*exp(-p.x*p.x*.012);
       float ruts=abs(abs(lane+grit.r*.33-.15)-.39);
       float wear=(1.-smoothstep(.032,.18,ruts))*smoothstep(.29,.71,dust.y);
       float pit=1.-smoothstep(.13,.27,dust.r);
       float age=1.-smoothstep(38.,48.,abs(p.x));
       float track=1.-smoothstep(1.,4.,abs(lane));
       float shade=1.-smoothstep(2.44,3.38,length(p)+.32*(grit.g-.5));
       diffuseColor.rgb*=1.-age*track*(.38*wear+.54*pit+.2*(.45-dust.g))-.51*shade;
       if(turf.x> -426. && turf.x< -412. && turf.z>17. && turf.z<27.5)
         diffuseColor.rgb*=.85+.22*cos((turf.z-18.)*4.18879+.41*grit.b);
     }
     // Project the chalk onto vertical faces rather than stretching turf
     // UVs over the cliffs. The narrow seams follow the bedding planes.
     vec3 N=normalize(cross(dFdx(turf),dFdy(turf)));
     float rock=1.-smoothstep(.42,.79,abs(N.y));
     if(rock>0.){
       vec2 uv=vec2(.12*(turf.x+.87*turf.z),.14*turf.y);
       vec3 stone=texture2D(map,uv).rgb;
       float joint=fract(.18*turf.y+sin(turf.x*.35)*.09+sin(turf.z*.42)*.15+stone.r*.067);
       float cut=1.-smoothstep(.01,.058,joint);
       vec3 base=mix(vec3(.18,.19,.19),vec3(.65,.53,.4),smoothstep(.14,.84,stone.r+grit.g*.31-.15));
       diffuseColor.rgb=mix(diffuseColor.rgb,base*(.36+1.18*stone.b)*(1.-.43*cut),rock);
     }
   `)
 }
 const land=new T.Mesh(geo,mat)
 land.name='Rolling Plains · Sweetgrass'
 land.receiveShadow=true
 scene.add(land)
 horizon(scene,weather,trace)
}

// Low islands across the western channel keep the line of the hills
// visible between the last few pines. The notch between them faces sunset.
function horizon(scene,weather,trace){
 const pos=[],rgb=[],ix=[],uv=[]
 for(const [cx,cz,rx,rz,H] of [[-726,63,80,128,32],[-731,-172,75,86,37],[-845,-65,69,266,45]]){
   const steps=100,skirt=[]
   for(let j=0;j<=10;j++){
     const f=j/10
     for(let i=0;i<steps;i++){
       const a=i*2*Math.PI/steps
       const radius=(1-f)*(1+.095*sin(5*a+cz)+.06*sin(13*a+.2*cz)+.038*sin(23*a))
       const x=cx+rx*radius*cos(a),z=cz+rz*radius*sin(a)
       const wave=.21*sin(x*.061+z*.039)+.137*cos(.052*x-.071*z)+.086*sin(.128*z+.084*x)+.028*cos(x*.44+z*.38)+.022*sin(z*.96)
       const hill=H*(.89+wave)*(.49+.51*sin(f*1.58))*(.63+.37*smooth(0,62,Math.abs(z+93)))
       const k=pos.length/3
       const y=j?hill-14:-19
       pos.push(x,y,z);uv.push(x/11+z/12,z/16-x/35+y/12)
       if(!j)skirt.push([x,y,z])
       const c=new T.Color(j===0?0x354457:j===1?0x8d8786:0x85916e)
       c.multiplyScalar(.87+.21*sin(.15*x-.086*z)+wave*.22+.24*cos(4.96*i+j))
       rgb.push(c.r,c.g,c.b)
       const next=i+1===steps?k-i:k+1
       if(j<10)ix.push(k,k+steps,next,next,k+steps,next+steps)
     }
   }
   trace(skirt)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(ix)
 const flat=g.toNonIndexed()
 flat.computeVertexNormals()
 const m=new T.Mesh(flat,new T.MeshLambertMaterial({side:T.DoubleSide,map:weather,vertexColors:true}))
 m.name='Rolling Plains · Across the sound'
 scene.add(m)
}
