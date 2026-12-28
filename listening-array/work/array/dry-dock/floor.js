import {pits} from './plan.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
export function floor({T,scene,add,box,beam,cyl,tex,glow,armor,origin,playable}){
 const {hull:plate,iron:edge,plate:steel,dark:shadow,bronze,trim:brass,white:lamp}=armor
 const shape=new T.Shape()
 shape.moveTo(-31,-38);shape.lineTo(34,-38);shape.lineTo(34,17);shape.lineTo(-31,17);shape.closePath()
 for(const points of pits){
 const path=new T.Path()
 for(let i=0;i<points.length;i++){
 const [x,z]=points[i],[a,b]=points[(i+1)%points.length]
 if(!i)path.moveTo(x,-z);else path.lineTo(x,-z)
 const len=Math.hypot(a-x,b-z),u=(a-x)/len,v=(b-z)/len
 const dir=Math.sign(points[0][0]),nx=-dir*v,nz=dir*u
 const pt=(t,s,y)=>[x+u*t+nx*s,y,z+v*t+nz*s]
 function bar(y,h,d,m,t=len/2,s=0,w=len+.046){
  const p=pt(t,s,y),o=box(...p,w,h,d,m)
  o.rotation.y=-Math.atan2(b-z,a-x);return o
 }
 bar(-4.06,8.08,.16,shadow);bar(-.26,.51,.22,plate)
 bar(-.56,.12,.28,steel);bar(-.022,.08,.27,edge);bar(.02,.009,.067,brass)
 bar(-.079,.034,.288,bronze)
 if(i>=3&&i<=7){
   bar(.009,.008,.105,armor.joint,len/2,-.27)
   if(i===4||i===6||i===7){
     bar(.012,.024,.19,armor.seal,len/2,-.295,.96)
     for(let j=-1;j<=1;j++)bar(.028,.011,.073,armor.light,len/2+j*.236,-.295,.205)
     glow(...pt(len/2,-.295,.074),0xff8b17,1.16,.38)
   }
 }
 bar(-3.43,.34,.45,plate)
 const count=Math.max(1,Math.round(len/1.7))
 for(let j=0;j<count;j++){
  const t=len*j/count+.1
  bar(-3.6,7.1,.3,plate,t,.16,.29)
  bar(-3.2,6,.09,steel,t,.325,.104)
  beam(pt(t,.52,-.5),pt(t,.18,-1.55),.18,.23,steel)
 }
 if((i===0||i===1||i===3||i===5||i===9)&&len>1.75){
   const at=i===9?len*.74:len*.47
   bar(-.57,.65,.33,shadow,at,.2,1.54)
   bar(-.54,.44,.15,bronze,at,.38,1.21)
   bar(-.53,.28,.08,plate,at,.45,1.15)
   for(let j=-1;j<=1;j++)bar(-.53,.128,.03,lamp,at+j*.29,.505,.212)
   glow(...pt(at,.56,-.53),0xff7807,2.5,.74)
 }
 if(i===9||i===1||i===4){
  const t=i===9?len*.42:len*.49, w=i===9?len*.42:len*.86
  bar(-1.66,1.3,.33,plate,t,.17,w+.24)
  const pipe=(start,end,r,m)=>cyl(pt(start,.48,-1.67),pt(end,.48,-1.67),r,m,12)
  pipe(t-w*.5,t+w*.5,.37,steel)
  for(let j=0;j<4;j++){
   const q=t+w*(j/3-.5)
   pipe(q-.067,q+.067,.426,j===1||j===2?edge:plate)
  }
 }
 }
 path.closePath();shape.holes.push(path)
 }
 box(0,-7.9,6,40,.3,23,shadow)
 const g=new T.ShapeGeometry(shape),uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/10,uv.getY(i)/10)
 const deckMat=armor.mantle.clone()
 deckMat.customProgramCacheKey=()=>'dry-dock-armored-deck'
 deckMat.onBeforeCompile=s=>{
   armor.mantle.onBeforeCompile(s)
   s.fragmentShader=s.fragmentShader.replace('#include <alphamap_fragment>',`
    #include <alphamap_fragment>
    vec2 tile=p.xz+vec2(1.9,1.3);
    tile.y+=clamp(abs(p.x)-2.,0.,18.)*.26;
    vec2 size=vec2(3.8,2.65), cell=floor(tile/size);
    vec2 edgeDist=min(mod(tile,size),size-mod(tile,size));
    float rim=min(edgeDist.x,edgeDist.y);
    float seam=smoothstep(.005,.022,rim);
    float variety=fract(dot(cell,vec2(.751,.416)));
    diffuseColor.rgb*=mix(.84,1.14,variety)*mix(.26,1.,seam);
    diffuseColor.rgb+=vec3(.081,.047,.022)*(1.-smoothstep(.019,.043,rim))*seam;
   `)
 }
 const deck=add(g,deckMat);deck.rotation.x=-Math.PI/2;deck.castShadow=false
 const shader={...Reflector.ReflectorShader, uniforms:{...Reflector.ReflectorShader.uniforms,grain:{value:tex}},vertexShader:
 'varying vec2 deckuv;\n'+Reflector.ReflectorShader.vertexShader.replace('vUv =','deckuv = position.xy;vUv ='),
 fragmentShader:`
 uniform sampler2D tDiffuse;
 uniform sampler2D grain;
 varying vec4 vUv;
 varying vec2 deckuv;
 void main(){
 vec2 p=vUv.xy/vUv.w;
 vec2 a=deckuv*.17;
 float n=texture2D(grain,a).r-.845;
 float h=texture2D(grain,a*.45).r-.845;
 float k=texture2D(grain,a*.21).r-.845;
 vec2 d=vec2(.007*h+.009*n,.03*n+.061*h+.045*k);
 vec3 c=vec3(0.);
 for(int i=-4;i<=4;i++){
 float shift=float(i);
 c+=texture2D(tDiffuse,p+d+vec2(shift*.0009,shift*.004)).rgb*(5.-abs(shift))*.04;
 }
 vec3 light=c*vec3(.96,.81,.8);
 vec2 pos=deckuv*vec2(1.,-1.);
 vec2 eye=cameraPosition.xz-vec2(${origin.x.toFixed(1)},${origin.z.toFixed(1)});
 vec2 delta=pos-eye;
 float shine=0.;
 for (int i=0;i<6;i++){
  vec2 source=i==0?vec2(-.34,-5.6):i==1?vec2(22.,.8):i==2?vec2(-5.28,1.):i==3?vec2(3.35,1.7):i==4?vec2(18.3,3.):vec2(-14.,-3.);
  vec2 ray=normalize(source-eye);
  float crossDist=abs(dot(delta,vec2(ray.y,-ray.x))+.77*n+.68*k+.42*h);
  float spread=dot(source-pos,ray);
  float radius=i<2?.69:.48;
  float gloss=exp(-crossDist*2.1/radius)+.2*exp(-crossDist*.82/radius);
  shine+=gloss*exp(-abs(spread)*(i<2?.071:.137))*smoothstep(-2.,.15,spread);
 }
 light+=vec3(1.55,.53,.092)*shine*clamp(1.+n*6.+h*6.,.16,2.7);
 gl_FragColor=vec4(light,clamp(.42+2.*h+.7*n,.2,.72));
 #include <colorspace_fragment>
 }`}
 const reflected=new Reflector(g,{textureWidth:playable?512:1024,textureHeight:playable?288:576,multisample:0,clipBias:.0004,shader})
 reflected.rotation.x=-Math.PI/2;reflected.position.y=.006;reflected.material.transparent=true
 reflected.renderOrder=-2;reflected.material.depthWrite=false;scene.add(reflected)
 function track([x,z],[a,b],w,d,m){
 const o=box((x+a)/2,.012,(z+b)/2,Math.hypot(a-x,b-z),w,d,m)
 o.rotation.y=-Math.atan2(b-z,a-x)
 }
 const rim=[[[-20,17.05],[-8.1,17.45],[-3.7,16.08],[2.8,16.61],[14,18.24]]]
 for(const band of rim)for(let i=1;i<band.length;i++){
 const p=band[i-1],q=band[i]
 track(p,q,.009,.36,shadow);track(p,q,.016,.30,steel)
 track(p,q,.023,.043,bronze)
 }
 for(let s of [-1,1]){
  for(let i=0;i<3;i++)track([s*(i*6+1.8),17.04],[s*(i*6+14.2),34],.009,.072,plate)
 }
 for(let z of [20.65,25.8,31.7])track([-30,z],[30,z],.011,.076,shadow)
 // Low armored shoulders on the threshold into the chamber.
 function shoe(x,z,w,h,yaw){
   const group=new T.Group()
   group.position.set(x,0,z);group.rotation.y=yaw;scene.add(group)
   if(x<0)group.scale.x=-1
   function panel(coords,depth,face,m){
    const s=new T.Shape(coords.map(([a,b])=>new T.Vector2(a,b)))
    const g=new T.ExtrudeGeometry(s,{depth,bevelThickness:.033,bevelSize:.03,bevelSegments:1})
    const o=new T.Mesh(g,m);o.position.z=face-depth;o.receiveShadow=true
    group.add(o)
   }
   panel([[0,-.06],[.65,h],[w,h],[w,-.06]],.84,0,plate)
   panel([[.12,0],[.73,h-.1],[w,h-.1],[w,0]],.21,.11,shadow)
   panel([[.28,0],[.82,h-.26],[w,h-.26],[w,0]],.12,.175,armor.wine)
   panel([[0,0],[.12,.14],[w,.14],[w,0]],1.17,.27,edge)
  }
  shoe(11.18,16.45,4.1,.91,-.19)
  shoe(11.68,18.03,4,1.83,-.19)
  shoe(-12.52,15.74,4.5,1.07,.09)
}
