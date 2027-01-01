import {cutPlain,bayMouth,campX,campZ,span as campSpan} from './field-camp/plan.js'
import {outcrop,face} from './shore-ridge.js'
import {rim,weight,pastureEast} from './common-bend.js'
import {townX,townZ} from './plains-bend.js'
import * as T from 'three'
import {farmTurf,yard,plot,streetLights} from './common-plan.js'
import {exposure} from './plains-cliff.js'
import {downstream,survey,turnedCell,offsetX,offsetZ} from './plains-bend.js'
import {wash,arid,stubble} from './badlands-plan.js'
import {trailDistance,craterS,craterT,craterFloor,apronStart,plainStart,inBasin,inSinkhole,sinkhole} from './wastes-land.js'
import {cliffBeds,fortJoints,fortWeather} from './fort-rock.js'
import {mineRoofTiles} from './mine-plan.js'
import {dustLedges} from './badlands-dust.js'
import {limestone} from './coast-rock.js'
import {seedStoneGrain} from './seed-ledge.js'
import {rockGrain} from './coast-air.js'
import {plains} from './heights.js'
import {guardRock,insideGuardCut} from './guard-cut.js'
import {crestMargin,farX,lipX,north,south,inland,smooth,tread,plainRoad,seedTrail,seedBed,seedPorch} from './plains-plan.js'
const {sin,cos,max,min}=Math

// Contour the actual triangulation for the sea foam, including the
// smaller bays in the far headland. Each crossed edge has a shared key.
function breakers(trace,pos,ix){
 const pairs=new Map(),points=new Map()
 for(let n=0;n<ix.length;n+=3){
   let first
   for(let j=0;j<3;j++){
     const i=ix[n+j]*3,k=ix[n+(j+1)%3]*3,y=pos[i+1],h=pos[k+1]
     if((y<-14)===(h<-14)||inBasin(pos[i],pos[i+2])||inSinkhole(pos[i],pos[i+2]))continue
     const id=min(i,k)*pos.length+max(i,k),u=(-14-y)/(h-y)
     points.set(id,[pos[i]+(pos[k]-pos[i])*u,-14,pos[i+2]+(pos[k+2]-pos[i+2])*u])
     if(first===undefined){first=id;continue}
     for(const [a,b] of [[first,id],[id,first]]){
       if(!pairs.has(a))pairs.set(a,[])
       pairs.get(a).push(b)
     }
   }
 }
 for(const open of [true,false])for(const [i,q] of pairs){
   if(!points.has(i)||open&&q.length!==1)continue
   const loop=[]
   for(let j=i;j!==undefined;){
     loop.push(points.get(j));points.delete(j)
     j=pairs.get(j).find(k=>points.has(k))
   }
   if(loop.length>2)trace(loop)
 }
}

// Tie the roof into the one-metre terrain grid. The cut down to the
// gallery has its own rim vertices so its normals don't shade the trail.
function mineSurface(pos,plan,uv,colors,seams,indices,cells,W){
 const top=new Map(),lining=new Map()
 const cell=(x,z)=>cells[(z+offsetZ+1500-north)*W+x+offsetX-65-farX]
 function copy(i,y){
   const j=pos.length/3
   pos.push(pos[3*i],y,pos[3*i+2])
   plan.push(plan[2*i],plan[2*i+1])
   uv.push(uv[2*i],uv[2*i+1])
   colors.push(colors[3*i],colors[3*i+1],colors[3*i+2])
   seams.push(seams[i])
   return j
 }
 function upper(x,z,y){
   const i=cell(x,z)
   if(!top.has(i))top.set(i,Math.abs(pos[3*i+1]-y)<.001?i:copy(i,y))
   return top.get(i)
 }
 function lower(x,z){
   const i=cell(x,z),y=pos[3*i+1]
   if(y<=9)return i
   if(!lining.has(i))lining.set(i,copy(i,y))
   return lining.get(i)
 }
 mineRoofTiles((l,r,n,f,A,B,C,D)=>{
   for(let z=n;z<f;z++)for(let x=l;x<r;x++){
     const a=lower(x,z),b=lower(x,z+1),c=lower(x+1,z+1),d=lower(x+1,z)
     indices.push(a,b,c,a,c,d)
   }
   const a=upper(l,n,A),b=upper(l,f,C),c=upper(r,f,D),d=upper(r,n,B)
   if(r-l===1){indices.push(a,b,c,a,c,d);return}
   // Divide the edges of each 2 x 3 tile at the neighbouring terrain
   // samples without changing either plane on the a-c diagonal.
   const e=upper(l,n+1,(2*A+C)/3),g=upper(l,n+2,(A+2*C)/3),h=upper(l+1,f,(C+D)/2)
   const j=upper(r,f-1,(2*D+B)/3),k=upper(r,f-2,(D+2*B)/3),m=upper(l+1,n,(A+B)/2)
   indices.push(a,e,c, e,g,c, g,b,h, g,h,c, c,j,a, j,k,a, k,d,m, k,m,a)
 })
}

export function plainsLand(scene,weather,trace,join,lampPower){
 const pos=[],uv=[],indices=[],colors=[],seams=[],plan=[],W=pastureEast-farX+1
 const straw=new T.Color(0xd6ae4e),grass=new T.Color(0x859733),shade=new T.Color(0x426b4d)
 const chalk=new T.Color(0xb7a487),slate=new T.Color(0x6f7975),path=new T.Color(0xe8c776)
 const tilth=new T.Color(0x785a42)
 const dust=new T.Color(0xd2aa7a),field=new T.Color(0xb9ac4d),ley=new T.Color(0x819b44)
 const tint=new T.Color(),temp=new T.Color()
 const cells=new Int32Array(W*(south-north+1)).fill(-1)
 const marl=new T.Color(0xb19c7a),sand=new T.Color(0xdfb578),salt=new T.Color(0xe7cca2)
 const gravel=new T.Color(0x92775b),clay=new T.Color(0xc6915b),alkali=new T.Color(0xf1dfba)
 const beds=cliffBeds(pos,plan,uv,colors,seams,indices)
 const starts=[]
 for(let Z=north;Z<=south;Z++)for(let X=farX;X<=pastureEast;X++){
   if(X===farX&&(Z-north)%192===0)starts.push(indices.length)
   const [x,z]=survey(X,Z)
   const lower=downstream(X,Z)
   if(!lower&&(X>lipX&&Z<332||Z>=684)||lower&&Z<332)continue
   const blend=weight(X,Z)
   if(!blend&&z>93&&x>=-1068)continue
   const old=inland(x,z)
   const depth=blend?rim(X,Z):old
   const m=lower?old+(depth-old)*blend:depth
   if(lower?m< -8:(!blend||depth< -9)&&(old< -7||X>lipX||z>93&&x>=-1068))continue
   const y=plains(X,Z)
   const i=cells[(Z-north)*W+X-farX]=pos.length/3
   pos.push(X,y,Z)
   // Continuous pigment and texture coordinates on the village side.
   const u=lower&&blend?x+(-112-Z-x)*blend:x,v=lower&&blend?z+(X+240-z)*blend:z
   plan.push(u,v)
   // Project a constant scale onto the terrain even at the eastern turn.
   // Modulating UVs by the survey blend would stretch the ground grain.
   uv.push((lower?-112-Z:u)/6.2,(lower?X+240:v)/5.3+y*.125*smooth(8,4,m))
   // Cooler shadows settle in hollows. Broken long ribbons of wheat
   // and warm grass run along the contours instead of a repeated tile.
   const drift=sin(x*.074+z*.174)+.67*sin(x*.15-z*.11+.83*sin(z*.26))
   const brush=sin(.32*x+.77*z+1.51*drift)+.51*sin(x*.87-z*.61)
   if(x>=-928){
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
    tint.lerp(path,.98*seedTrail(X,Z))
    tint.lerp(temp.copy(slate).lerp(chalk,.55+.31*sin(x*.42+z*.51)+.08*brush),smooth(7.6,5,m))
    // Keep the exposed strip of bedrock under the grass the same grey
    // as the outer facets. Ease it back to chalk around the far cape.
    if((X< -42&&Z<23||z>56&&x< -33&&x> -805)&&m<crestMargin){
     const rim=smooth(-333,-288,X)*smooth(crestMargin,5.5,m)
     tint.lerp(temp.setHex(0x95a5ae),.82*rim)
    }
   }

   let seam=0
   if(x< -620){
     const distance=x<=-1100?trailDistance(-x,z):Math.abs(z-wash(-x))
     temp.copy(sand).lerp(marl,smooth(4,15,distance)*(.68+.19*sin(.08*z-.14*x)+.085*brush))
     temp.lerp(salt,.48*smooth(3,0,distance+.22*brush))
     if(x< -928)tint.copy(temp)
     else tint.lerp(temp,arid(-x,z))
     // Carry the pale islands beyond the draw distance of individual tufts.
     if(x> -1100)tint.lerp(field,.42*stubble(-x,z)*smooth(3.5,6,distance)*smooth(14,8,y))
     else{
       // The tributaries carry different sediments. Broad sweeps of
       // clay, bleached silt and darker gravel banks pick out their bends.
       const bed=smooth(1100,1122,-x)*smooth(12,7,distance)
       const bend=distance+.8*drift+.39*brush
       const wash=sin(.13*x+.085*z)+.54*drift
       tint.lerp(clay,.47*bed*smooth(-1,.83,wash))
       tint.lerp(gravel,.72*bed*smooth(2.68,4,bend)*smooth(7.7,5.2,bend))
       tint.lerp(alkali,.42*bed*smooth(2.35,.18,bend)*smooth(.44,1.6,drift+.6))
       // Only traces of compacted clay survive on the crater traverse.
       if(x< -apronStart)tint.lerp(clay,.27*bed*smooth(4.5,.4,bend)*smooth(craterFloor+7,craterFloor+19,y))
       // The old shoreline is still visible in broken rings of salt.
       if(x< -apronStart&&y<craterFloor+7){
         const saltHeight=y-craterFloor-7
         const r=Math.hypot(x+craterS,z-craterT)
         const strand=sin(.51*r+1.4*drift+.55*brush)
         const pool=smooth(102,52,r+4.1*drift+1.2*brush)
         tint.lerp(gravel,.55*smooth(-1,-4,saltHeight)*smooth(58,86,r))
         tint.lerp(alkali,smooth(-1,-6,saltHeight)*(.37+.18*strand+.47*pool))
       }
       // Negative values mark wind-scoured treads in the dry reaches.
       seam=-smooth(5.6,2.4,distance+.39*brush)*smooth(1100,1118,-x)
       if(x< -apronStart)seam*=1-smooth(apronStart+12,apronStart+86,-x)*(.38+.12*drift+.06*brush)
     }
   }
   if(blend){
     // Paint all the fields with the same palette and windrows as Long Common.
     const a=townZ-Z,b=X-townX
     const pasture=smooth(142,210,Z)*blend
     const paint=temp.copy(ley).lerp(field,smooth(.25,.78,farmTurf(a,b)+brush*.11))
     paint.lerp(grass,.11+.065*drift).multiplyScalar(.99+.048*brush+.04*cos(a*.4+b*.08)+.042*sin(a*45.73+b*87.21))
     const road=plainRoad(X,Z)+.19*sin(X*1.69+Z*.48)+.14*cos(X*3-Z)
     const lot=yard(a,b)
     paint.lerp(dust,.96*lot).lerp(tilth,plot(a,b))
     paint.lerp(path,.91*smooth(2.5,.75,road)*(1-.76*lot))
     tint.lerp(paint,pasture)
     tint.lerp(slate,smooth(7.44,5,y)*smooth(16,9,depth))
     tint.lerp(chalk,smooth(6,0,y)*(.64+.18*sin(a*.42+b*.51)))
   }
   const stone=x> -1100?exposure(x,z):seam
   const bed=max(outcrop(X,Z),seedBed(X,Z)),back=face(X,Z)
   const visible=blend?stone*(1-blend)+blend*smooth(13,7,m):stone
   if(bed)tint.lerp(chalk,bed*.58)
   if(back)tint.lerp(temp.setHex(0x6e7474),back)
   seams.push(bed?max(visible,bed):visible)
   if(x>-33&&Z<=93)tint.lerp(temp.fromArray(join.colors,(z-join.z0)*join.W*3),smooth(-33,-25,x))
   colors.push(tint.r,tint.g,tint.b)
   const k=(Z-north)*W+X-farX
   const a=cells[k-W-1],b=cells[k-W],c=cells[k-1]
   if(X===farX||Z===north||a<0||b<0||c<0)continue
   if(bayMouth(X,Z))continue
   // Vertical portal faces replace these two rows of steep triangles.
   if((X===-101||X===-130)&&Z>118&&Z<=125)continue
   if(x< -1500&&x>=-1582){
     if(x===-1582&&z===-52)mineSurface(pos,plan,uv,colors,seams,indices,cells,W)
     if(x>=-1563?z> -88&&z<=-52:z> -69&&z<=-61)continue
   }
   if(z> -12&&insideGuardCut(X-.5,Z-.5)){
     if(x===-1574&&z===-7){
       guardRock(plains,(t,h,s)=>{
         const vertex=pos.length/3
         pos.push(offsetX+t,h,offsetZ+s)
         plan.push(-s,t)
         uv.push((-112-offsetZ-s)/6.2,(offsetX+t+240)/5.3)
         // Carry the track's pigment and sand edge over the pocket floor.
         const ref=cells[k+Math.round(s+x)*W+Math.round(t)-z]
         colors.push(colors[3*ref],colors[3*ref+1],colors[3*ref+2])
         seams.push(seams[ref])
         return vertex
       },(a,b,c)=>indices.push(a,b,c))
     }
     continue
   }
   if(z===-17&&x< -1569&&x>=-1634)beds(a,b,c,i,false,x===-1570,x===-1634)
   else if(z> -51&&z<=-12&&x< -1557&&x>=-1562)beds(c,a,i,b,true,z===-50,z===-12)
   else if(turnedCell(X-1,Z-1))indices.push(a,c,i,a,i,b)
   else indices.push(a,c,b,b,c,i)
 }
 starts.push(indices.length)
 cutPlain(cells,W,farX,north,pos,plan,uv,colors,seams,indices)
 breakers(trace,pos,indices)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('plan',new T.Float32BufferAttribute(plan,2))
 geo.setAttribute('seam',new T.Float32BufferAttribute(seams,1))
 const backs=new Uint8Array(2*pos.length/3)
 for(let i=0;i<pos.length/3;i++){
   const x=pos[3*i],z=pos[3*i+2]
   backs[2*i]=Math.round(255*face(x,z))
   backs[2*i+1]=Math.round(255*weight(x,z))
 }
 geo.setAttribute('backing',new T.BufferAttribute(backs,2,true))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 // Keep the ground grain sharp even at a rider's low viewing angle.
 const landMap=weather.clone()
 landMap.anisotropy=4
 const mat=new T.MeshLambertMaterial({vertexColors:true,map:landMap})
 const joints=fortJoints()
 // Project the five working streetlamps onto the track in the same draw.
 // Sharing pole positions keeps the pools fixed when the camera turns.
 const poles=streetLights.filter(p=>p[2]).map(([x,z])=>new T.Vector2(x,z))
 mat.customProgramCacheKey=()=> 'plainsLand'
 mat.onBeforeCompile=shader=>{
   shader.uniforms.fortJoints={value:joints}
   shader.uniforms.lampPower=lampPower
   shader.uniforms.poles={value:poles}
   const varyings='varying float cliff; varying float meadow; varying float chalk; varying float setback; varying vec3 turf;\n'
   shader.vertexShader='attribute vec2 plan; attribute float seam; attribute vec2 backing; '+varyings+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     turf=vec3(plan.x,position.y,plan.y); chalk=seam; cliff=backing.x; meadow=backing.y;
     // The fort's plan preserves the face before the impacts. Project
     // grain on the displaced surface, carrying depth into the shadows.
     setback=0.;
     if(plan.x < -1556. && plan.x > -1563. && plan.y < -17. && plan.y > -47.){
       setback=max(0.,position.z+plan.x-(${offsetZ.toFixed(1)}));
       turf.x-=setback;
     }
   `)
   shader.fragmentShader=rockGrain+limestone+seedStoneGrain+`uniform vec2 poles[${poles.length}]; uniform sampler2D fortJoints; uniform float lampPower; `+varyings+shader.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 grit=texture2D(map,vMapUv).rgb;
     vec3 fleck=texture2D(map,vMapUv*vec2(2.3,1.8)).rgb;
     float streak=grit.r*.56+fleck.r*.44;
     diffuseColor.rgb*=.46+streak*.69+grit.g*.34;
     diffuseColor.rgb*=.698+grit.b*.335+fleck.b*.245;
     vec2 p=vMapUv*vec2(.27,1.17);
     // Long parallel windrows belong to the pasture. Across open sand,
     // break them up with a second grain carried by the crosswind.
     float barren=smoothstep(900.,1160.,-turf.x);
     float gust=texture2D(map,p+grit.r*.052).r;
     if(barren>0.){
       vec2 crosswind=mat2(.39,.48,-.62,.47)*vMapUv;
       gust=mix(gust,texture2D(map,crosswind+grit.r*.052).r,barren);
     }
     diffuseColor.rgb*=1.+(gust-.5)*.83*smoothstep(4.1,6.,-vMapUv.x);
     vec2 village=turf.xz+vec2(80.,34.);
     if(village.x< -403. && village.x> -514.){
       vec2 p=village+vec2(450.,-9.);
       // A pair of worn wheel tracks turn out around the south edge of
       // the fountain. Soften the print with gravel and shade the coping.
       vec3 dust=texture2D(map,village*1.14).rgb;
       float lane=p.y-1.35-.95*sin(village.x*.124)-3.92*exp(-p.x*p.x*.012);
       float ruts=abs(abs(lane+grit.r*.33-.15)-.39);
       float wear=(1.-smoothstep(.032,.18,ruts))*smoothstep(.29,.71,dust.y);
       float pit=1.-smoothstep(.13,.27,dust.r);
       float age=1.-smoothstep(38.,48.,abs(p.x));
       float track=1.-smoothstep(1.,4.,abs(lane));
       float shade=1.-smoothstep(2.44,3.38,length(p)+.32*(grit.g-.5));
       diffuseColor.rgb*=1.-age*track*(.38*wear+.54*pit+.2*(.45-dust.g))-.51*shade;
       if(village.x> -426. && village.x< -412. && village.y>17. && village.y<27.5)
         diffuseColor.rgb*=.85+.22*cos((village.y-18.)*4.18879+.41*grit.b);
     }
     // Project the chalk onto vertical faces rather than stretching turf
     // UVs over the cliffs. The narrow seams follow the bedding planes.
     // Beyond the bend, metre-scale facets sit kilometres from the
     // origin. Differentiate near the camera to keep the low bits,
     // then rotate the normal back into the westbound survey.
     vec3 N;
     if(turf.x< -680.){
       vec3 world=inverseTransformDirection(cross(dFdx(vViewPosition),dFdy(vViewPosition)),viewMatrix);
       N=vec3(-world.z,world.y,world.x);
     }else N=normalize(cross(dFdx(turf),dFdy(turf)));
     float rock=1.-smoothstep(.42,.79,abs(N.y));
     float bank=smoothstep(.3,.67,chalk+.52*(1.-abs(N.y))+.76*(grit.r-.5));
     if(chalk>.01&&bank>0.){
       // Broken bands of pale limestone with grey-green recesses. Use
       // the individual facet normals to bring out the stepped courses.
       vec2 uv=(turf.xz+vec2(.32,turf.z>30. ? .55 : -.55)*turf.y)*.118;
       // Wrap the grain around the return face at the pass.
       if(turf.x> -52. && turf.z<15. && N.z<-.35)uv=vec2(turf.x,turf.y)*.118;
       vec3 base=limestoneBed(map,turf,N,uv);
       vec3 site=cameraPosition-vViewPosition*mat3(viewMatrix);
       float garden=length(site.xz-vec2(${seedPorch.x},${seedPorch.z}));
       if(garden<15.){
         vec3 normalWS=inverseTransformDirection(cross(dFdx(vViewPosition),dFdy(vViewPosition)),viewMatrix);
         base=mix(seedStone(map,turf,site,normalWS),base,smoothstep(9.,15.,garden));
       }
       diffuseColor.rgb=mix(diffuseColor.rgb,base,max(rock,bank)*smoothstep(.01,.24,chalk));
     }else if(rock>0.){
       vec2 uv=vec2(.12*(turf.x+.87*turf.z),.14*turf.y);
       vec3 stone=texture2D(map,uv).rgb;
       float joint=fract(.18*turf.y+sin(turf.x*.35)*.09+sin(turf.z*.42)*.15+stone.r*.067);
       float cut=1.-smoothstep(.01,.058,joint);
       vec3 base=mix(vec3(.18,.19,.19),vec3(.65,.53,.4),smoothstep(.14,.84,stone.r+grit.g*.31-.15));
       diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb*base*(.36+1.18*stone.b)*(1.-.43*cut),rock);
     }
     if(turf.x< -680.){
       // Project coastal grain on the broad face of each mesa, including
       // its flat cap. Let the pale bands follow the same beds throughout.
       vec3 axis=abs(N);
       // Near a diagonal, blend the competing projections. A tiny
       // change of view must never swap the entire grain pattern.
       float peak=max(axis.x,max(axis.y,axis.z));
       vec3 weights=smoothstep(vec3(peak-.06),vec3(peak),axis);
       weights/=dot(weights,vec3(1.));
       // Across the new return the two survey frames converge. Project
       // grain in metres on the rock instead of stretching it through
       // that interpolation. Keep the original samples in the wash.
       vec3 worldPoint=cameraPosition-vViewPosition*mat3(viewMatrix);
       float spur=smoothstep(76.,97.,worldPoint.x)*(1.-smoothstep(196.,222.,worldPoint.x))
                  *smoothstep(543.,561.,worldPoint.z)*(1.-smoothstep(661.,680.,worldPoint.z));
       vec3 bed=spur>0.?vec3(-worldPoint.z,worldPoint.y,worldPoint.x):turf;
       vec2 scale=vec2(.121,.17);
       float grain=0.;
       if(weights.x>0.)grain+=weights.x*rockGrain(map,bed.zy*scale);
       if(weights.y>0.)grain+=weights.y*rockGrain(map,bed.xz*scale);
       if(weights.z>0.)grain+=weights.z*rockGrain(map,bed.xy*scale);
       float y=bed.y+.63*sin(.073*bed.x+.049*bed.z)+.24*sin(.239*bed.z)+grit.r*.26;
       // Offset the bedding across the slipped blocks on the far wall.
       // Keep the same tones and grain as the rock above the wash.
       float shear=0.;
       if(turf.x < -${craterS.toFixed(1)}){
         vec2 bank=turf.xz+vec2(${craterS.toFixed(1)},${(-craterT).toFixed(1)});
         float dip=dot(bank,vec2(.033,-.061))+.26*gust;
         shear=smoothstep(0.,85.,-bank.x)*(2.35*sin(dip)+.028*bank.y+1.36*cos(turf.y*.117+dip*.66));
         y+=shear;
       }
       float line=fract(y*.227);
       float band=smoothstep(.52,.57,line)-smoothstep(.73,.78,line);
       float seam=smoothstep(.94,.98,line)+1.-smoothstep(0.,.027,line);
       float wave=.5+.36*sin(y*1.76);
       vec3 base=mix(vec3(.27,.24,.21),vec3(.48,.40,.306),wave);
       base=mix(base,vec3(.58,.5,.366),band*.3);
       base=mix(base,vec3(.80,.586,.37),smoothstep(.49,.53,fract(.069*y))*.1);
       float reach=smoothstep(1098.,1126.,-turf.x);
       float shade=.94+.27*N.x+.26*N.y;
       if(reach>0.){
         // Sandstone beds dip into the fault. Pale ledges and their
         // undercuts break up as fractures drain into the channel.
         float plane=turf.y+shear+.93*sin(turf.z*.082-turf.x*.059)+.6*gust+.12*grit.g;
         float layer=fract(.105*plane+.058*sin(plane*1.17));
         float shelf=smoothstep(.37,.45,layer)*(1.-smoothstep(.5,.56,layer));
         float notch=1.-smoothstep(.016,.091,abs(layer-.33));
         float split=abs(sin(dot(turf.xz,vec2(.73,.91))+.15*plane+grit.r*.57));
         float crack=(1.-smoothstep(.022,.109,split))*smoothstep(.35,.6,gust);
         base=mix(base,vec3(.68,.568,.409),.58*reach*shelf);
         shade*=1.-reach*(.29*notch+.36*crack+.17*(1.-axis.y));
       }
       base*=grain*shade*(1.-seam*.24-.15*fract(y*1.6));
       // Smooth spoil banks and buried roofs keep the surrounding sand grain.
       if(abs(worldPoint.z-${campZ.toFixed(1)})<10.5 && abs(worldPoint.x-${campX.toFixed(1)})<${campSpan.toFixed(1)})
         base=mix(diffuseColor.rgb*.89,base*vec3(.57,.335,.225),1.-smoothstep(.16,.72,abs(N.y)));
       float talus=smoothstep(7.8,12.3,turf.y)*.83;
       if(turf.x < -${(craterS-210).toFixed(1)})talus=max(talus,.72*smoothstep(91.,113.,length(turf.xz+vec2(${craterS.toFixed(1)},${(-craterT).toFixed(1)}))));
       float face=1.-smoothstep(.61,.97,abs(N.y));
       if(turf.x < -1110. && turf.x > -${plainStart.toFixed(1)})face=max(face,.86*smoothstep(.04,.32,1.-abs(N.y)));
       float dry=(1.-meadow)*smoothstep(680.,881.,-turf.x+11.*sin(turf.z*.15));
       float exposed=(1.-.8*max(0.,chalk))*(1.+min(0.,chalk));
       // The wash continues under the suspension span. Its sand ends
       // at the toe of the wall even where the track crosses a cliff.
       exposed=mix(exposed,1.,reach*(1.-smoothstep(.68,.87,axis.y)));
       // Wind-polished grit and small pockets of darker gravel. Use
       // centimetre-scale detail only on the sand left between ledges.
       vec3 sand=texture2D(map,turf.xz*vec2(.084,.096)+grit.g*.002).rgb;
       float gravel=smoothstep(.71,.8,sand.g+.064*fleck.g);
       diffuseColor.rgb*=1.+dry*(.41*(sand.b-.5)+.32*(grit.g-.5)-.42*gravel);
       if(reach>0.){
         // Aeolian ripples gather on the lee side of the dunes. The
         // smoother centres of the washes retain small gravel channels.
         float ripple=dot(turf.xz,vec2(7.,16.))+.9*sin(turf.x*1.54)+1.2*gust+2.1*grit.r;
         float wind=(1.-smoothstep(.55,3.,fwidth(ripple)))*smoothstep(.38,.66,gust);
         float bank=1.-smoothstep(.04,.39,abs(chalk+.36+.72*(gust-.5)));
         diffuseColor.rgb*=1.+reach*(.16*sin(ripple)*wind-bank*(.086+.4*gravel));
       }
       // Discontinuous mineral lines at the old high-water marks.
       if(turf.x < -${(craterS-200).toFixed(1)} && turf.y < ${(craterFloor+7).toFixed(1)}){
         vec2 bed=turf.xz+vec2(${craterS.toFixed(1)},${(-craterT).toFixed(1)});
         float radius=length(bed)*.456;
         float shore=radius+1.9*sin(.23*bed.x+.16*bed.y)+3.5*gust+1.6*sand.g+.6*grit.g;
         float salt=1.-smoothstep(.18,1.8,abs(shore-40.));
         salt+=.6*(1.-smoothstep(.18,1.,abs(shore-34.5)));
         diffuseColor.rgb+=vec3(.33,.33,.29)*salt*smoothstep(.33,.61,fleck.r+.15*grit.g);
         diffuseColor.rgb*=.89+.18*gust+.13*(1.-smoothstep(18.,34.,radius));
         // Broken mud polygons in the lowest part of the playa. The
         // gap between the nearest two cell centres gives the fissure.
         if(radius<49.){
           vec2 loc=bed*.62+.11*(grit.rg-.5)+.48*(sand.r-.5);
           vec2 cell=floor(loc),f=fract(loc);
           vec2 nearest=vec2(8.);
           for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
             vec2 k=vec2(float(i),float(j)),id=cell+k;
             vec3 h=fract(id.xyx*vec3(.1031,.1030,.0973));
             h+=dot(h,h.yzx+33.33);
             vec2 v=k-f+.15+.7*fract((h.xx+h.yz)*h.zy);
             float d=dot(v,v);
             nearest=vec2(min(nearest.x,d),min(nearest.y,max(nearest.x,d)));
           }
           float gap=nearest.y-nearest.x;
           float mud=(1.-smoothstep(36.,49.,radius))*smoothstep(.27,.57,gust);
           float line=1.-smoothstep(.012,.033+fwidth(gap),gap);
           diffuseColor.rgb*=1.+mud*(.096-.62*line)*(1.-smoothstep(.11,.34,fwidth(gap)));
         }
       }
       float shoulder=spur*smoothstep(9.5,15.5,turf.y+2.*(grain-.8));
       diffuseColor.rgb=mix(diffuseColor.rgb,base,max(max(talus,face)*dry*exposed,shoulder));
       // Carry the field limestone over the shoulder. Its eastern tip
       // (left from the trail) grades back into the next sandstone mesa.
       if(shoulder>0.){
         float edge=worldPoint.x+.17*(worldPoint.z-572.)+.14*(worldPoint.y-18.)
                    +1.85*sin(.23*worldPoint.z+.27*worldPoint.y)+2.5*(grain-1.);
         float cover=shoulder*(1.-smoothstep(165.,194.,edge));
         // Wrap the same chalk around the buttresses and cap. Use the
         // mesa's projection weights to avoid stretched streaks on turns.
         vec3 pale=vec3(0.);
         if(weights.x>0.)pale+=weights.x*limestoneBed(map,bed,N,bed.zy*.118);
         if(weights.y>0.)pale+=weights.y*limestoneBed(map,bed,N,bed.xz*.118);
         if(weights.z>0.)pale+=weights.z*limestoneBed(map,bed,N,bed.xy*.118);
         diffuseColor.rgb=mix(diffuseColor.rgb,pale+vec3(.051,.048,.042),.97*cover);
       }
       ${dustLedges}
       ${fortWeather}
       // Shade under the stone canopy, even with sun shadows disabled.
       if(abs(worldPoint.z-1001.)<10. && abs(worldPoint.x-212.)<10.){
         vec2 p=worldPoint.xz-vec2(212.,1001.);
         vec2 alcove=mat2(.8725,.4886,-.4886,.8725)*p;
         float depth=max(abs(alcove.x)*.83,abs(alcove.y+1.));
         diffuseColor.rgb*=mix(.36,1.,smoothstep(2.,5.4,depth+.28*gust));
       }
       // Daylight falls away inside the shaft, across the same
       // sandstone beds as the ravine. Keep the lip sunlit.
       if(turf.y<6.5 && distance(worldPoint.xz,vec2(${sinkhole.x.toFixed(1)},${sinkhole.z.toFixed(1)}))<${sinkhole.radius}){
         float light=smoothstep(-8.,6.5,turf.y+.42*(grain-1.));
         diffuseColor.rgb*=mix(vec3(.008,.009,.014),vec3(1.),light*light);
       }
     }
     if(cliff>.001){
       // A cold broken face below the upper beds. Use planar projections
       // in world space so the courses run around the inside of the bay
       // and across the ends of the canyon without stretching.
       vec3 wN=inverseTransformDirection(cross(dFdx(vViewPosition),dFdy(vViewPosition)),viewMatrix);
       vec3 P=cameraPosition-vViewPosition*mat3(viewMatrix);
       vec3 base=sheerRock(map,P,wN);
       diffuseColor.rgb=mix(diffuseColor.rgb,base,smoothstep(.02,.84,cliff));
     }
   `).replace('#include <opaque_fragment>',`
     if(lampPower>0. && village.x< -403. && village.x> -514. && abs(village.y)<24.){
       float pool=0.;
       for(int i=0;i<${poles.length};i++){
         vec2 delta=village-poles[i];
         float falloff=max(0.,1.-dot(delta,delta)/42.);
         pool+=falloff*falloff*falloff;
       }
       outgoingLight+=lampPower*pool*vec3(.96,.49,.15)*(diffuseColor.rgb+.015);
     }
     #include <opaque_fragment>
   `)
 }
 // Keep one set of normals and GPU buffers across the whole island.
 // Cull in stretches so a camera at the coast doesn't draw the crater.
 for(let i=0;i<starts.length;i++){
   const start=starts[i],end=starts[i+1]??indices.length
   if(end<=start)continue
   const segment=new T.BufferGeometry()
   for(const [name,attr] of Object.entries(geo.attributes))segment.setAttribute(name,attr)
   segment.setIndex(geo.index)
   segment.setDrawRange(start,end-start)
   const box=new T.Box3(),v=new T.Vector3()
   for(let k=start;k<end;k++)box.expandByPoint(v.fromArray(pos,indices[k]*3))
   segment.boundingBox=box
   segment.boundingSphere=box.getBoundingSphere(new T.Sphere())
   const land=new T.Mesh(segment,mat)
   land.name=i?'Plains · reach '+i:'Rolling Plains · Sweetgrass'
   land.receiveShadow=true
   scene.add(land)
 }
 horizon(scene,weather,trace)
}

// Low islands across the western channel keep the line of the hills
// visible between the last few pines. The notch between them faces sunset.
function horizon(scene,weather,trace){
 const pos=[],rgb=[],ix=[],uv=[]
 for(const [cx,cz,rx,rz,H] of [[-636,264,66,124,32],[-671,557,82,132,37],[-831,431,91,272,45]]){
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
