import * as T from 'three'
import {tread} from './plains-plan.js'
import {cliffX,pathClearance} from './heights.js'
import {shoreChalk} from './hall-coast.js'
import {hallPlants} from './clock-hall/weathering.js'
import {underFallenSpan} from './clock-hall/fallen-span.js'

const {sin,cos,PI,abs,min,max}=Math
function random(seed){
 return (a=0,b=1)=>a+(b-a)*(seed=seed*16807%2147483647)/2147483647
}

// Sixteen small cutouts share one mip chain. The ink, blade highlights and
// petal folds are painted once at load, not drawn as individual objects.
function fieldAtlas(){
 const rnd=random(92741),pick=a=>a[Math.floor(rnd(0,a.length))]
 const cn=document.createElement('canvas')
 cn.width=cn.height=1024
 const c=cn.getContext('2d')
 c.lineJoin='round'
 c.lineCap='round'
 const ink='#292c23'
 function fill(color,outline=0,outlineColor=ink){
   c.fillStyle=color;c.fill()
   if(outline){c.lineWidth=outline;c.strokeStyle=outlineColor;c.stroke()}
 }
 function stroke(color,width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,PI*2);fill(color)}
 function blade(x,y,a,b,w,bend,color,hi){
   c.beginPath();c.moveTo(x-w,y)
   c.quadraticCurveTo(x+bend-w,b+8,a,b)
   c.quadraticCurveTo(x+bend+w,b+24,x+w,y)
   fill(color,1.65)
   c.beginPath();c.moveTo(x-w*.65,y-1)
   c.quadraticCurveTo(x+bend-w*.92,b+12,a,b+1)
   c.quadraticCurveTo(x+bend+w*.12,b+21,x,y-1)
   fill(hi)
 }
 function plume(x,y,size,angle){
   c.save();c.translate(x,y);c.scale(size,size);c.rotate(angle)
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(22,-66,72,-94)
   stroke('#6a3b28',7);stroke('#ffd075',4)
   for(let i=0;i<11;i++){
     for(let s=-1;s<=1;s+=2){
       const t=i/12+.018*s,x=t*(44+28*t),y=t*(-132+38*t)
       const w=(1-t*.55)*rnd(.75,1.15)
       c.save();c.translate(x,y);c.rotate(.29+.69*t+s*(.42-.30*t));c.scale(w,w)
       c.beginPath();c.moveTo(0,2);c.quadraticCurveTo(-8,-8,-1,-31)
       c.quadraticCurveTo(8,-12,0,2)
       fill(s<0?'#ffebac':'#ffbd65',1.3,'#9d4f26')
       c.beginPath();c.moveTo(-1,-4);c.lineTo(-1,-25);stroke('#fff5d4',2.8)
       c.restore()
     }
   }
   c.restore()
 }
 function grass(id){
   const green=id===6||id===7,ears=id<3,base=ears?90:28
   const colors=green?
     [['#29372b','#61723b'],['#485728','#99a339'],['#898b25','#e0c842']]:
     [['#38422d','#9c8628'],['#847128','#dfab36'],['#d08a30','#ffe478'],['#edb447','#fff09a']]
   for(let i=0;i<45;i++){
     const k=i<14?0:Math.floor(rnd(0,colors.length))
     const x=rnd(14,209),y=base+rnd(0,93)+(k===0?4:0)+abs(x-106)*.28
     const root=x*.19+.81*(53+Math.floor((x-14)/65)*64)
     const b=rnd(-24,33)+12+9*sin(id*3),tip=max(10,min(245,x+b+rnd(-8,24)))
     blade(root,254,tip,y,rnd(3.8,7.2),b*.44+(x-root)*.53,...colors[k])
   }
   if(ears){
     const count=[2,5,3][id]
     for(let j=0;j<count;j++){
       const a=34+j*(136/(count-1))+rnd(-12,19),b=rnd(94,142)+j*3
       c.beginPath();c.moveTo(a-rnd(16,27),253);c.quadraticCurveTo(a-21,b+50,a,b)
       stroke(ink,5.1);stroke('#ffc865',2.9)
       plume(a,b,rnd(.61,.91),rnd(-.23,.25))
     }
   }
   for(let j=0;j<9;j++){
     const a=rnd(24,194)
     blade(54+Math.floor((a-14)/65)*64,252,min(246,a+rnd(-23,59)),rnd(base+38,196),rnd(4,8),rnd(-8,25),...colors[1+j%(colors.length-1)])
   }
 }
 function poppy(id){
   const n=id===9?5:6
   c.translate(128,128);c.rotate(id*1.93)
   const red=id===10?'#db3419':'#f9571e'
   for(let i=0;i<n;i++){
     c.rotate(PI*2/n)
     c.save();c.scale(rnd(.92,1.04),rnd(.87,1.04))
     c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-39,-9,-76,-67,-45,-91)
     c.quadraticCurveTo(-12,-119,4,-104);c.quadraticCurveTo(45,-112,57,-76)
     c.quadraticCurveTo(70,-24,0,0)
     fill(i%2?red:'#ff7222',3.7)
     for(let j=-3;j<=3;j++){
       c.beginPath();c.moveTo(0,-16)
       c.quadraticCurveTo(j*9,-50,j*14,rnd(-69,-92))
       stroke(j%2?'#ffb342':'#b6291b',rnd(1.5,3.7))
     }
     c.beginPath();c.moveTo(-14,-14);c.lineTo(-8,-58);c.lineTo(7,-29);c.lineTo(18,-49);c.lineTo(19,-4);fill('#bc2315')
     c.restore()
   }
   dot(0,0,27,'#241e22')
   for(let i=0;i<20;i++)dot(cos(i*2.4)*rnd(13,23),sin(i*2.4)*rnd(13,23),rnd(1,4),'#efac25')
   dot(0,0,11,'#766e30');dot(-2,-3,7,'#ffca3e')
 }
 function leaf(x,y,rot,sz,k){
   c.save();c.translate(x,y);c.rotate(rot);c.scale(sz,sz)
   c.beginPath();c.moveTo(0,0)
   c.quadraticCurveTo(21,-13,22,20)
   c.lineTo(18,18);c.quadraticCurveTo(13,34,1,47)
   c.lineTo(-11,27);c.lineTo(-19,26)
   c.quadraticCurveTo(-28,-9,0,0)
   fill(['#273e2b','#657226','#b2a92b'][k],3)
   c.beginPath();c.moveTo(-2,2);c.quadraticCurveTo(-19,-3,-17,21);c.lineTo(-12,19);c.lineTo(0,43)
   fill(['#597133','#b3b72f','#efda45'][k])
   c.beginPath();c.moveTo(0,1);c.lineTo(1,31);c.moveTo(-10,8);c.lineTo(0,20);c.lineTo(12,7)
   stroke('#354727',1.6)
   c.restore()
 }
 function ivy(id){
   const count=id===12?3:id===13?2:1
   for(let j=0;j<count;j++){
     const x=128+(j===0?0:j===1?63:-63),length=j?rnd(113,186):234
     const tilt=rnd(-20,20),arc=(y)=>x+tilt*y/length+sin(y*.04+j*5)*11
     c.beginPath();c.moveTo(arc(0),2)
     for(let i=0;i<length;i+=6)c.lineTo(arc(i),i)
     stroke('#3b3620',5);stroke('#a18836',2)
     for(let i=length;i>=0;i-=rnd(11,19)){
       leaf(arc(i),max(5,i),rnd(-.4,.35)+(i%2<1?.59:-.59),rnd(.82,1.21)*(1-i*.0016),pick([0,1,2,2]))
     }
   }
 }
 for(let i=0;i<16;i++){
   c.save();c.translate((i%4)*256,(i>>2)*256)
   c.beginPath();c.rect(4,4,248,248);c.clip()
   if(i<7)grass(i)
   else if(i===7){
     // Fissured concrete and little moss patches under the indoor clusters.
     for(let m=0;m<8;m++){
       const angle=m*2.4
       c.beginPath();c.moveTo(128,128)
       for(let r=18;r<110;r+=15){
         c.lineTo(128+r*cos(angle)+rnd(-8,8),128+r*sin(angle)+rnd(-8,8))
       }
       stroke('#514435',rnd(1,3.6))
     }
     for(let j=0;j<247;j++){
       const a=rnd(0,PI*2),r=rnd(0,87)
       dot(128+r*cos(a),128+r*.58*sin(a),rnd(2,14)*(1-r/119),
         pick(['#3d3929','#393925','#706835','#818236','#4f5228']))
     }
   }
   else if(i===8){
      for(let n=0;n<55;n++)leaf(rnd(54,199),rnd(44,164),rnd(-1.9,1.9),rnd(.71,1.34),n<26?0:pick([1,2,2]))
   }else if(i<12)poppy(i)
   else if(i<15)ivy(i)
   else{
     c.fillStyle='#506027';c.fillRect(0,0,256,256)
     c.fillStyle='#91a03c';c.fillRect(127,0,134,256)
   }
   c.restore()
 }
 const map=new T.CanvasTexture(cn)
 map.colorSpace=T.SRGBColorSpace
 return map
}

const foliage=new WeakMap()
function material(scene){
 if(foliage.has(scene))return foliage.get(scene)
 // Colour is already painted into the atlas. A single shadow lookup at
 // each vertex gives the meadow the long blue blade shadows at low cost.
 const mat=new T.ShaderMaterial({
   side:T.DoubleSide,lights:true,fog:true,
   uniforms:{...T.UniformsUtils.merge([T.UniformsLib.fog,T.UniformsLib.lights]),
     sheet:{value:fieldAtlas()},clock:{value:0}},
   vertexShader:`
    #include <common>
    #include <packing>
    #include <lights_pars_begin>
    #include <fog_pars_vertex>
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
     uniform sampler2D directionalShadowMap[NUM_DIR_LIGHT_SHADOWS];
     uniform mat4 directionalShadowMatrix[NUM_DIR_LIGHT_SHADOWS];
     // Interpolate depth comparisons rather than the packed depths.
     float grassLight(sampler2D tex,vec4 sun){
       vec3 q=sun.xyz/sun.w;
       if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return 1.;
       vec2 size=vec2(textureSize(tex,0));
       vec2 f=fract(q.xy*size-.5),uv=q.xy-f/size;
       vec2 d=1./size;
       float z=q.z-.0003;
       return mix(
         mix(step(z,unpackRGBAToDepth(texture2D(tex,uv))),
             step(z,unpackRGBAToDepth(texture2D(tex,uv+vec2(d.x,0.)))),f.x),
         mix(step(z,unpackRGBAToDepth(texture2D(tex,uv+vec2(0.,d.y)))),
             step(z,unpackRGBAToDepth(texture2D(tex,uv+d))),f.x),f.y);
     }
    #endif
    uniform float clock,direct;
    uniform vec3 fieldLight;
    attribute vec3 habit;
    attribute float fieldEnd;
    varying vec3 tint;
    varying vec2 tex;
    void main(){
      vec3 p=position;
      float wind=sin(1.56*clock+dot(p.xz,vec2(-.53,.68)))+.47*sin(2.47*clock-1.39*p.x+.81*p.z);
      p.xz+=vec2(1.,-.21)*wind*habit.x;
      float light=1.;
      #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
        if(direct>0.){
          vec4 root=vec4(position+vec3(0.,.096,0.),1.);
          float shade=grassLight(directionalShadowMap[0],directionalShadowMatrix[0]*root);
          #if NUM_DIR_LIGHT_SHADOWS > 1
            // Both solar samples have the same colour. Their relative
            // intensities give the same blend as the surrounding ground.
            float a=directionalLights[0].color.r,b=directionalLights[1].color.r;
            if(b>0.)shade=mix(shade,grassLight(directionalShadowMap[1],directionalShadowMatrix[1]*root),b/(a+b));
          #endif
          light=mix(1.,shade,direct);
        }
      #endif
      tex=uv;
      tint=fieldLight*habit.y*mix(vec3(.27,.37,.53),vec3(1.07,1.,.94),light);
      if(p.x< -24. && p.z> -73. && p.z<92. && habit.z>0.){
        float e=smoothstep(24.,45.,-p.x);
        float gust=sin(.66*clock+.16*p.x+.47*p.z+1.68*sin(.168*p.x-.074*p.z));
        float low=1.-smoothstep(.6,6.8,p.y);
        float swale=.43+.39*sin(.048*p.x+.207*p.z+1.7*sin(.074*p.x))+.18*sin(p.z*.57-p.x*.19);
        tint*=mix(vec3(1.),vec3(.41,.73,.84),e*clamp(.24*swale+.8*low,0.,1.));
        p.z+=e*(.77+.68*gust)*habit.x;
        tint*=mix(vec3(1.),vec3(1.08,1.05,.93)*(.9+.25*smoothstep(-.4,.91,gust)),e);
      }
      float d=length(cameraPosition-p);
      // The fields thin out in overlapping bands. Keep the original fade
      // on other ground cover, and the same close-camera clearance everywhere.
      float retreat=fieldEnd>0.?smoothstep(.65*fieldEnd,fieldEnd,d):smoothstep(48.,94.,d);
      p.y-=habit.z*1.14*(retreat+1.-smoothstep(.91,1.95,d));
      vec4 mvPosition=modelViewMatrix*vec4(p,1.);
      #if NUM_SPOT_LIGHTS > 0
       // These blades use a painted shader. Sample the same dipped beam
       // as the terrain so tall grass doesn't cover up the lit track.
       if(spotLights[0].color.r>0.){
         IncidentLight beam;
         getSpotLightInfo(spotLights[0],mvPosition.xyz,beam);
         tint+=habit.y*.044*beam.color;
       }
      #endif
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,
   fragmentShader:`
    #include <common>
    #include <fog_pars_fragment>
    uniform sampler2D sheet;
    varying vec2 tex;
    varying vec3 tint;
    void main(){
      vec4 brush=texture2D(sheet,tex,-.42);
      if(brush.a<.37||gl_FragCoord.w>1.75)discard;
      gl_FragColor=vec4(tint*brush.rgb,1.);
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`
 })
 // Three's depth pass looks up these standard properties, independent
 // of the colour shader. Keep the shadow silhouette thin in the distance.
 mat.map=mat.uniforms.sheet.value
 mat.alphaTest=.76
 mat.defaultAttributeValues.fieldEnd=[0]
 foliage.set(scene,mat)
 return mat
}

// Quads are baked directly to one indexed mesh per region. A shared origin
// keeps wind coherent across boundaries and avoids per-plant scene objects.
export function patch(plains=false){
 const p=[],uv=[],habit=[],ix=[]
 function vertex(a,tile,u,v,flutter,light,lod=0){
   p.push(...a)
   uv.push(((tile%4)+.016+u*.968)/4,1-((tile>>2)+.016+v*.968)/4)
   habit.push(flutter,light,lod)
 }
 function card(a,b,c,d,tile,flutter,brightness,lod=0){
   const n=p.length/3
   vertex(a,tile,0,1,0,brightness*(lod?.55:.89))
   vertex(b,tile,1,1,0,brightness*(lod?.55:.89))
   vertex(c,tile,1,0,flutter,brightness,lod)
   vertex(d,tile,0,0,flutter,brightness,lod)
   ix.push(n,n+1,n+2,n,n+2,n+3)
 }
 function tuft(x,y,z,w,h,r,tex,light,ground){
   if(ground&&!plains&&z> -268&&x<cliffX(z)+.06)return
   if(!plains&&ground&&x<0&&z>25&&z<55)h*=1-.88*tread(x,z)
   const dx=cos(r)*w*.5,dz=sin(r)*w*.5
   const a=ground?ground(x-dx,z-dz)-.07:y,b=ground?ground(x+dx,z+dz)-.07:y
   // Reject a whole tuft if either of its roots would be below the cut.
   if(ground&&z< -166&&z> -188&&min(a,b)<-12)return
   const tilt=.17+.32*sin(r*4)
   card([x-dx,a,z-dz],[x+dx,b,z+dz],
     [x+dx+h*.23,b+h,z+dz-h*tilt],[x-dx+h*.23,a+h,z-dz-h*tilt],
     tex===7?6:tex,h*.105,light,ground?h:0)
 }
 function flower(x,y,z,h,rnd){
   const lean=rnd(-.07,.18)*h,s=rnd(.137,.178)*h,a=rnd(-1.85,1.85),tilt=rnd(.3,1.06)
   const id=Math.floor(rnd(9,12))
   if(!plains&&z> -268&&x<cliffX(z)+.06||z< -166&&z> -188&&y<-12)return
   const X=x+lean,Y=y+h,Z=z+(.075*h),w=h*.0094
   // Each cup has a lower centre and four differently inclined petals.
   for(const [dx,dz] of [[w,0],[0,w]]){
     card([x-dx,y,z-dz],[x+dx,y,z+dz],[X+dx,Y,Z+dz],[X-dx,Y,Z-dz],15,.046,h*.22+.87)
   }
   const n=p.length/3
   vertex([X,Y,Z],id,.5,.5,.046,.81)
   for(const [i,j] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
     vertex([X+s*(cos(a)*i-sin(a)*cos(tilt)*j),Y+s*(.48+sin(tilt)*j),
       Z-s*(sin(a)*i+cos(a)*cos(tilt)*j)],id,(i+1)/2,(1-j)/2,.046,1.21)
   }
   ix.push(n,n+1,n+2,n,n+2,n+3,n,n+3,n+4,n,n+4,n+1)
   // Folded leaves break up the foot of each flower at close range.
   for(let i=0;i<3;i++){
     const q=a+i*2.4,dx=cos(q)*h,dz=sin(q)*h
     card([x,y,z],[x+dx*.14+dz*.051,y+h*.23,z+dz*.14-dx*.051],
       [x+dx*.35,y+h*(.31+.22*cos(q)),z+dz*.35],
       [x+dx*.15-dz*.038,y+h*.22,z+dz*.15+dx*.038],15,.02,1.29)
   }
 }
 function poppies(x,y,z,size,rnd,ground){
   const count=Math.floor(rnd(3,7))
   for(let j=0;j<count;j++){
     const a=j*2.4,r=j?rnd(.2,.55)*size:0
     const X=x+r*cos(a),Z=z+r*sin(a),Y=ground?ground(X,Z):y
     flower(X,Y-.045,Z,size*rnd(.63,.92),rnd)
     tuft(X,Y-.055,Z,.51*size,rnd(.31,.51)*size,a,6+j%2,.89,ground)
   }
 }
 function finish(scene,name){
   if(!ix.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('habit',new T.Float32BufferAttribute(habit,3))
   g.setIndex(ix)
   g.computeBoundingSphere();g.boundingSphere.radius+=.25
   g.computeBoundingBox();g.boundingBox.expandByScalar(.24)
   const mesh=new T.Mesh(g,material(scene));mesh.name=name
   mesh.castShadow=mesh.receiveShadow=true;mesh.renderOrder=2
   mesh.matrixAutoUpdate=false
   scene.add(mesh)
   return mesh
 }
 return {card,tuft,poppies,finish,get count(){return ix.length}}
}

export function botany(scene,ground,trailX,coastEdge){
 const rnd=random(176924),regions=[]
 const place=(x,z)=>{
   if(z>52&&(abs(x)<3.88||ground(x,z)<-9.5))return 0
   if(x<-14.97&&abs(z+100)<4.08)return 0
   if(x>coastEdge(z)+.25||x<-24)return 0
   if(z<-170.65&&abs(x-2.1)<4.22)return 0
   if(z> -79.8&&z<.25&&x> -22.2&&x<(z< -41.8?11.3:5.3))return 0
   if((z< -79&&z> -87.4||z>0&&z<=4)&&abs(x-trailX(z))<2.08)return 0
   if(z< -132.9&&z> -152&&x<9.4){
     if(z< -134&&z> -151&&x> -2.5&&x<6.7)return max(0,(abs(x-2.1)-3.2)*.55)
     return 0
   }
   if(z< -117.8&&z>= -127&&x< -1.65&&x> -10.4)return 0
   const space=pathClearance(x,z)
   if(space<2.13)return min(1,max(0,(space-1.19)/.94))
   if(z>4){
     const side=abs(x-trailX(z))
     return min(1,max(0,(side-1.18)/.87))
   }
   return 1
 }
 function region(x0,x1,z0,z1){
   const pack=patch()
   const gap=.51
   for(let i=z0;i<z1;i+=gap){
     for(let j=x0;j<x1;j+=gap){
       const x=j+rnd(0,gap),z=i+rnd(0,gap),fit=place(x,z)
       if(!fit)continue
       const field=sin(.71*x+.65*z)+cos(1.24*x-.6*z)+sin(1.1*z)
       const ear=field+rnd(-1.9,1.9)>.74
       const tile=ear?Math.floor(rnd(0,3)):Math.floor(rnd(3,field<-1.29?8:6))
       const scale=(.46+.54*fit)*rnd(.84,1.13)
       const h=scale*(ear?.81:.6)*(1+.057*field)
       const width=scale*rnd(1.02,1.44)
       const angle=rnd(-PI*.65,PI*.65)
       const light=(1.19+.07*field)*rnd(.88,1.14)
       // Consume the same plant samples outside the damaged span.
       if(z> -62&&z< -52&&underFallenSpan(x,z))continue
       if(x>9&&shoreChalk(coastEdge(z)+.75-x,z)>.43+.093*field)continue
       pack.tuft(x,0,z,width,h,angle,tile,light,ground)
     }
   }
   // Set short ground cover first in the index stream. A fully distant
   // region can skip all of these triangles with one draw-range change.
   const farStart=pack.count
   if(z0===54||z0===72){
     for(let j=0;j<62;j++){
       const z=z0+rnd(0,1)*(z1-z0)
       const x=(j%2?1:-1)*(4.56+2.48*rnd(0,1)**2)
       if(place(x,z)>.9)pack.poppies(x,0,z,rnd(1.01,1.47),rnd,ground)
     }
   }
   for(let i=0;i<(x1-x0)*(z1-z0)*.012;i++){
     const x=rnd(x0,x1),z=rnd(z0,z1)
     if(place(x,z)>.89)pack.poppies(x,0,z,rnd(.89,1.23),rnd,ground)
   }
   for(let z=5.8;z<54;z+=2.1+rnd(0,1.7)){
     if(z<z0||z>=z1)continue
     const x=trailX(z)+(rnd()<.5?-1:1)*rnd(1.89,2.83)
     if(x>=x0&&x<x1)pack.poppies(x,0,z,rnd(.97,1.18),rnd,ground)
   }
   for(const [x,z,s] of [[3.2,20.3,1.14],[9.3,22.6,1.29],[9.86,23.2,1.15],[12.5,25.8,1.22],
     [1.21,24.1,1.12],[14.46,27.1,1.16],[2.54,26.7,1.21],[17.14,25.9,1.13],[6.72,28.4,1.04],
     [2.27,7.2,1.18],[-3.7,5.8,1.18],[-3.9,6.25,1.06],[4.87,12.7,1.13]]){
     if(z>=z0&&z<z1&&x>=x0&&x<x1&&place(x,z)>.59)pack.poppies(x,0,z,s,rnd,ground)
   }
   const mesh=pack.finish(scene,'Array · wind meadow')
   if(mesh){
     mesh.frustumCulled=false
     regions.push({x0,x1,z0,z1,mesh,farStart})
   }
 }
 for(const [a,b] of [[-44,-43],[-43,-22],[-22,0],[0,18],[18,36],[36,54]]){
   if(a>=-43&&b<=0){region(-24,-8,a,b);region(5,29,a,b)}
   else region(-24,29,a,b)
 }
 region(-24,32,-90,-70)
 region(11.8,34,-70,-44)
 for(const [a,b] of [[-176,-151],[-151,-129],[-129,-110],[-110,-90]])region(-24,30,a,b)
 region(-24,27,54,72)
 region(-24,27,72,85)
 const mat=material(scene),frustum=new T.Frustum(),pv=new T.Matrix4()
 let first=true
 return function breeze(t,camera){
   mat.uniforms.clock.value=t
   if(!camera)return
   // Include all meadow regions while warming the first frame.
   if(first){first=false;return}
   const {x,y,z}=camera.position
   camera.updateWorldMatrix(true,false)
   frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   for(const {x0,x1,z0,z1,mesh,farStart} of regions){
     const d=max(x0-x,x-x1,z0-z,z-z1)
     mesh.visible=d<154&&frustum.intersectsBox(mesh.geometry.boundingBox)
     if(mesh.visible)mesh.geometry.setDrawRange(d>95?farStart:0,Infinity)
   }
 }
}

export function vines(scene,groups,flowers=[]){
 const garden=random(1143),sway=random(8251),pack=patch(),city=patch()
 hallPlants(pack,random(27453))
 for(const [x,y,z,width,drop,axis,rise,facing,site] of groups){
   const patchForWall=z< -89?city:pack
   const shade=site?.shade??1
   // Independently seeded colonies leave adjoining facades unchanged.
   const rnd=site?random(site.seed):garden,spray=site?random(site.seed+7108):sway
   const front=axis==='x'
   const slope=rise??(front&&y>8.4?.319:0)
   const direction=facing??(front?(z<-42?-1:1):(x>3&&x<4?-1:1))
   const point=(s,h,d)=>front?[x+s,y+h+s*slope,z+d*direction]:[x+d*direction,y+h,z+s]
   const count=max(1,Math.ceil(width/.27)),peak=Math.floor(rnd(0,count))
   if(site?.creep){
     // Growth spreads along a mortar joint and branches into a vertical
     // crack. Layer flat leaf clusters under the free-hanging stems.
     const nodes=random(site.seed+43),branch=nodes()>.5?1:-1
     for(const sign of [-1,1]){
       const reach=width*nodes(.42,.98),rise=nodes(.6,2.4)
       for(let i=0;i<13;i++){
         const t=i/13,s=sign*t*reach+nodes(-.22,.22)
         const a=nodes(-.28,.13)+.17*sin(7*t)
         const split=i%3===0&&sign===branch
         const h=split?rise*t+a:a,r=nodes(.37,.71)*(1.2-.63*t)
         const u=split?width*.18*sign+.24*sin(5*t):s,d=nodes(.062,.13)
         patchForWall.card(point(u-r,h-.68*r,d),point(u+r,h-.92*r,d+.057),
           point(u+r*.82,h+.65*r,d),point(u-r*.65,h+r,d+.03),8,.008,shade*nodes(.52,.91))
       }
     }
   }
   for(let j=0;j<count;j++){
     const s=width*((j+rnd(.27,.73))/count-.5)
     const length=drop*(j===peak?1:rnd(.2,.92)*(1-abs(j-peak)*.6/count))
     const steps=max(1,Math.ceil(length/1.05)),d=rnd(.045,.16)
     let a=s,depth=d
     for(let i=0;i<steps;i++){
       const h=-i*length/steps,l=h-length/steps
       const b=a+rnd(-.138,.138),w=rnd(.31,.49)*(1-.39*i/steps)
       const out=d+.13*sin((i+1)*2.53/steps)+spray(.02,.103)
       const overlap=i===0?.068:.18
       patchForWall.card(point(b-.011,l+.045,out),point(b+.011,l+.045,out),
         point(a+.011,h+.04,depth),point(a-.011,h+.04,depth),15,.007,.65)
       patchForWall.card(point(b-w,l,out+.02),point(b+w,l,out),point(a+w,h+overlap,depth+.01),
         point(a-w,h+overlap,depth),i===0?12:rnd()<.57?13:14,.012,shade*rnd(.82,1.08))
       // Cross the hanging sprays at an angle so a side view still
       // shows leaves and the growing tips bow away from the facade.
       if(j===peak||spray()<.54){
         const t=spray(-.19,.19),u=spray(.16,.29)
         patchForWall.card(point(b-t,l-.05,out-u),point(b+t,l-.05,out+u),
           point(a+t,h+.08,depth+u),point(a-t,h+.08,depth-u),i?14:13,.018,shade*spray(.69,.99))
       }
       a=b;depth=out
     }
     const r=rnd(.29,.55),offset=rnd(.13,.32),crown=rnd(.12,.53)
     patchForWall.card(point(s-r,-.31,offset),point(s+r,-.31,offset+.04),
       point(s+r,crown,0),point(s-r,crown,-.062),8,.014,shade*rnd(.93,1.15))
     patchForWall.card(point(s-.11,-.24,.37),point(s+.16,-.24,-.22),
       point(s+.19,crown+.14,-.37),point(s-.08,crown,.31),8,.023,shade*spray(.81,1.06))
   }
 }
 const rnd=garden
 for(const [x,y,z,size=1] of flowers){
   const sill=y>2.4&&y<2.5&&x>3.72&&x<4.1
   const root=sill?4.16:x
   if(y>1){
     const level=sill?2.485:1.408,r=size*.78,w=size*1.04
     pack.card([root-r,level,z+w],[root+r,level,z+w],
       [root+r,level,z-w],[root-r,level,z-w],7,0,.77)
   }
   pack.poppies(root,y,z,size,rnd)
 }
 // Wind-blown seeds catch in the joints and at the foot of the broken
 // ramp. Keep the middle of the plaza open. Reuse the ivy atlas and draw.
 for(const [x,z,w,d,h,y=4] of [
   [-12,-239,3,1,.48],[-7.7,-247,3.3,1.1,.7],[-25,-240,2.8,.9,.6],
   [-25,-224,2,.38,.39],[-16.8,-191.2,1.7,.72,.58],[-16.9,-205.55,1.24,.68,.45],
   [-29,-188.8,4,.35,.62],[-40,-181,3,.42,.85],[.14,-230,2.2,1.8,.47],
   [23,-206,1.3,.53,.56],[1,-239.8,1.8,.28,.45],[25.6,-239.77,2,.23,.64],
   [-150,-208,2.4,.52,.74],[-185,-207.8,3,.45,.77],[-147,-235.23,1.45,.41,.59],
   [-46.7,-109.91,.51,.61,.47],[-46.75,-161,.57,2.1,.55],[-64.55,-112.23,.69,.89,.4,3.89],
   [-64.04,-147.75,.45,2,.64],[-51,-95.09,2.2,.41,.63],[-46.69,-171,.47,2,.61],
   [-38.14,-103.38,1.69,.34,.44],[-28.29,-96.68,1.8,.34,.56]
 ]){
   for(let i=0;i<49;i++){
     const u=rnd(-1,1),v=rnd(-1,1)*(1-u*u)
     pack.tuft(x+u*w,y-.03,z+v*d,rnd(.32,.77),h*rnd(.28,1.05)*(1-.62*u*u),rnd(0,6.28),i%4?6:8,rnd(.73,1.15))
   }
 }
 return [pack.finish(scene,'Array · wild ivy and flowers'),city.finish(scene,'Court · hanging ivy')]
}
