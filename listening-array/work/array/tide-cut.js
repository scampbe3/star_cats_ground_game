import * as T from 'three'
import {skimmer} from './skimmer.js'
import {trackside} from './tide-race.js'
import {weatherTexture} from './coast-air.js'

const {PI,sin,cos,abs,max,min,sqrt}=Math
const center=224, sectors=192, dt=2*PI/sectors
const point=(a,r,y)=>[r*sin(a),y,center-r*cos(a)]
const sand=0xe6d6b9, bone=0xfff0d8, clay=0xc33620, ink=0x172433, iron=0x3f4950, rust=0x904027, amber=0xe2a039
const step={step:true}
function die(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

// Walkable terraces surrounding the ring. Leave the entire submerged
// caisson open through the middle, including below the circuit's datum.
function terraces(solid){
 const floor=(x,X,z,Z,y=2.6)=>solid(x,X,-9,y,z+center,Z+center,step)
 floor(-55,55,-55,-24,-1.8)
 floor(-55,55,24,55,-1.8)
 floor(-55,-24,-24,24,-1.8)
 floor(24,55,-24,24,-1.8)
 const extent=(r,z)=>sqrt(max(0,r*r-z*z))
 // Horizontal strips use the same sector radii as the visible geometry.
 for(let z=-61.5;z<61.5;z+=.25){
   const t=abs(z+.125)
   function strip(l,r){
     if(l===0)floor(-r,r,z,z+.25)
     else {floor(-r,-l,z,z+.25);floor(l,r,z,z+.25)}
   }
   strip(extent(54,t),extent(61.5,t))
   if(t<37)strip(t<24?24:0,extent(37,t))
 }
}

// Paired footbridges on the axis between the two gates. Even the
// deepest part of their box beams leaves more than 3.4m headroom.
function crossings(solid,k){
 k?.group('cutCrossings')
 for(const s of [-1,1]){
   const a=center+s*45.5-8.9,b=a+17.8
   solid?.(-3.5,3.5,1.83,2.6,a,b,step)
   k?.slab(-3.5,3.5,1.93,2.584,a,b,iron,'wall')
   for(let i=0;i<9;i++){
     const z=a+i*17.8/9
     k?.slab(-3.51,3.51,2.2,2.6,z,z+17.8/9-.022,i%2?sand:0xd6c9b6,'floor')
   }
   for(const q of [-1,1]){
     const x=q*3.33
     solid?.(x-.16,x+.16,2.59,3.42,a,b)
     if(!k)continue
     k.slab(x-.26,x+.26,1.82,2.88,a,b,sand)
     k.slab(x-.28,x+.28,2.11,2.39,a,b,clay)
     k.slab(x-.072,x+.072,3.39,3.49,a,b,rust,'iron')
     k.slab(x-.035,x+.035,3.14,3.18,a,b,iron,'iron')
     k.slab(x*.76-.08,x*.76+.08,2.598,2.613,a,b,clay,'wall')
     for(let j=0;j<=8;j++){
       const z=a+j*17.8/8
       k.slab(x-.071,x+.071,2.84,3.42,z-.065,z+.065,iron,'iron')
       if(j%2===0)k.slab(x-.3,x+.3,1.79,2.98,z-.19,z+.19,0x948b7b)
     }
   }
   for(const x of [-2.3,2.3])k?.slab(x-.1,x+.1,1.895,1.941,a,b,0xffd183,'lamp')
   // Two opposing pit stairs, broad enough to find from either bend.
   for(let i=0;i<17;i++){
     const x=s*(45.2+8.8*i/17),X=x+s*8.8/17,l=min(x,X),r=max(x,X),h=-1.8+4.4*(i+1)/17
     solid?.(l,r,-2,h,221.6,226.4,step)
     k?.slab(l,r,-2,h,221.6,226.4,sand,'floor')
     if(!k)continue
     k.slab(x-.024,x+.024,h-.07,h+.012,221.62,226.38,i%4?iron:amber,'iron')
   }
 }
}

function circuit(k){
 const {face,mul,group,beam}=k,rnd=die(7019)
 group('cutCourse')
 for(let j=0;j<sectors;j++){
   const a=j*dt,b=a+dt
   const band=(r,y,R,Y,c,m='shell',u=a,v=b)=>face([point(u,r,y),point(v,r,y),point(v,R,Y),point(u,R,Y)],c,m)
   const flat=(r,R,y,c,m,u,v)=>band(r,y,R,y,c,m,u,v)
   const edge=t=>point(t,24/max(abs(sin(t)),abs(cos(t))),2.6)
   // Faceted perimeter meets a square footprint without a second slab.
   face([edge(a),edge(b),point(b,37,2.6),point(a,37,2.6)],mul(0xe1cfb2,.86+.14*rnd()),'floor')
   flat(54,61.4,2.6,mul(sand,.72+.28*rnd()),'floor')
   flat(54.18,54.42,2.616,j%12<3?clay:iron,'wall')
   flat(36.48,36.89,2.616,j%12<3?clay:iron,'wall')
   flat(59.6,59.73,2.612,rust)
   // Cast track plates, paired flux guides and inlaid splice bars.
   flat(37,54,-1.8,mul(0xe1d2b9,.83+.17*rnd()),'floor')
   flat(37.25,53.77,-1.796,0x665952,'iron',a,a+.00057)
   for(const r of [40.4,45.2,50]){
     flat(r-.21,r+.21,-1.786,ink,'wall')
     for(const x of [r-.18,r+.047])flat(x,x+.128,-1.775,0x9e9484,'iron')
     if(j%2)flat(r-.046,r+.046,-1.766,amber,'iron',a+.004,b-.004)
   }
   for(const r of [37.14,53.08]){
     flat(r,r+.79,-1.782,j%8<5?0xe34625:bone,'wall')
     flat(r+.04,r+.107,-1.764,ink,'iron')
   }
   if(j%8<3){
     for(const r of [42.8,47.6]){
       const a1=a+.005
       for(const s of [-1,1]){
         const mark=[point(b-.008,r,-1.765),point(a1,r+s,-1.765),point(a1+.008,r+s,-1.765),point(b,r,-1.765)]
         face(s>0?mark.reverse():mark,clay,'wall')
       }
     }
   }
   // Continuous recessed intake running the full length of the track.
   for(const s of [1,-1]){
     const r=s===1?37:54, at=d=>r+d*s,offset=t=>s===1?b-t:a+t
     const wall=(l,d,h,e,c,m='shell',start=0,end=dt)=>{
       const g=offset(start),f=offset(end)
       band(at(d),l,at(e),h,c,m,g,f)
     }
     wall(-1.87,0,-.87,0,0x9e968a)
     wall(-.87,0,-.55,-.59,sand)
     wall(-.55,-.59,1.33,-.59,ink,'wall')
     wall(1.33,-.59,1.65,.02,iron,'wall')
     wall(1.65,.02,2.6,.02,sand)
     wall(1.92,.033,2.25,.033,j%32<8?clay:0xc7b7a0)
     for(const y of [-.42,.13,.68,1.21])wall(y,-.44,y+.072,-.44,iron,'iron')
     const u=offset(.001)
     beam(point(u,at(-.43),-.66),point(u,at(-.12),1.61),.105,iron)
     if(j%3===0){
       const p=point(u,at(.04),-.91),q=point(u,at(-.35),.1),d=point(u,at(.17),1.72)
       k.line([p,q,d],.31,sand,'shell')
       wall(-.85,.02,-.79,.02,amber,'iron')
     }
   }
 }
}

// A thin, wind-rippled lagoon has flooded the inside of the first turn.
// The salvage can be climbed, and the stepped embankment remains dry.
function shallows(scene){
 const rnd=die(8761),time={value:0},tex=weatherTexture(rnd)
 const water=new T.Mesh(new T.PlaneGeometry(38,34),new T.ShaderMaterial({
   uniforms:{time,tex:{value:tex}},transparent:true,
   vertexShader:`
     varying vec2 place;
     void main(){
       vec4 p=modelMatrix*vec4(position,1.);
       place=vec2(p.x,224.-p.z);
       gl_Position=projectionMatrix*viewMatrix*p;
     }`,
   fragmentShader:`
     varying vec2 place;
     uniform sampler2D tex;
     uniform float time;
     void main(){
       float r=length(place),a=atan(place.x,place.y);
       float depth=min(44.6-r,40.*min(a-.27,1.1-a));
       float bank=texture2D(tex,place*.16).r;
       depth+=1.25*(bank-.54)+.4*sin(a*37.)+.11*sin(73.*a);
       if(r<36.99||depth<.0)discard;
       vec2 p=place*vec2(.19,.84);
       float w=texture2D(tex,p+time*.039).r;
       float u=texture2D(tex,p*vec2(-.71,1.13)-time*.044).g;
       float h=w*.63+u*.37;
       vec2 loc=vec2(dot(place,vec2(.77757,-.62879)),dot(place,vec2(.62879,.77757))-40.65);
       float hull=length(loc*vec2(.235,.498));
       vec3 col=mix(vec3(.25,.83,.73),vec3(.008,.34,.39),.55*smoothstep(.2,5.,depth)+.32*(1.-smoothstep(37.,42.,r)));
       col*=.72+.42*h;
       col=mix(col,vec3(.53,.22,.125),.65*(1.-smoothstep(.5,1.45,hull+.35*w)));
       float wake=1.-smoothstep(.0,.16,abs(hull-.92+.13*sin(3.*time+h*15.)));
       float froth=max(wake,.78*(1.-smoothstep(.0,.43,depth)));
       col=mix(col,vec3(.90,.96,.78),smoothstep(.61,.75,h+froth*.25));
       gl_FragColor=vec4(col,.42+.45*smoothstep(0.,1.,depth));
     }`
 }))
 water.rotation.x=-PI/2;water.position.set(25,-1.56,195)
 water.name='Skimmer Cut • tidal leak'
 scene.add(water)
 return (t,cam)=>{time.value=t;water.visible=cam.position.z>93||cam.position.y>22}
}

export function cut(solid,k,ivy,scene){
 if(solid)terraces(solid)
 crossings(solid,k)
 trackside(solid,k,ivy)
 const [x,y,z]=point(.68,40.65,-2.25)
 skimmer(solid,k,ivy,x,y,z,-PI/2-.68+.115)
 if(!k)return
 circuit(k)
 return shallows(scene)
}
