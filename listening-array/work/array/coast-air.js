import * as T from 'three'
import {basin,sinkhole} from './wastes-land.js'

// A single small repeatable noise map. The red and green channels hold
// different scales of turbulence, blue carries fine screenprint grain.
export function weatherTexture(random){
 const N=256,values=new Float32Array(N*N)
 const bytes=new Uint8Array(N*N*4)
 for(let i=0;i<values.length;i++)values[i]=random()
 for(let i=0;i<values.length;i++){
  const x=i%N,y=i>>8
  let sum=0,small=0
  for(let shift=5;shift>=0;shift--){
   const step=1<<shift,mask=step-1
   const xa=x&~mask,xb=(xa+step)&255,ya=(y&~mask)<<8,yb=(((y&~mask)+step)&255)<<8
   let u=(x&mask)/step,v=(y&mask)/step
   u=u*u*(3-2*u);v=v*v*(3-2*v)
   const value=(values[xa+ya]*(1-u)+values[xb+ya]*u)*(1-v)+(values[xa+yb]*(1-u)+values[xb+yb]*u)*v
   sum+=value*[.04,.06,.1,.15,.25,.4][shift]
   if(shift<3)small+=value*[.2,.3,.5][shift]
  }
  bytes[4*i]=sum*255;bytes[4*i+1]=small*255;bytes[4*i+2]=values[i]*255;bytes[4*i+3]=255
 }
 const t=new T.DataTexture(bytes,N,N)
 t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter
 t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true
 return t
}
// Shared by the coastal cliffs, the dry wash and its freestanding stone.
// Project in metres at each site, keeping the same veins and printed grain.
export const rockGrain=`
  float rockGrain(sampler2D grain,vec2 stoneUV){
    vec3 g=texture2D(grain,stoneUV).rgb;
    vec2 cut=texture2D(grain,stoneUV*vec2(.32,.61)+g.y*.023).rg;
    float vein=g.r*.44+g.g*.21+cut.x*.35;
    float rim=smoothstep(.552,.58,vein)-smoothstep(.58,.607,vein);
    float value=.73+.47*g.b+.43*(cut.y-.5)+rim*.52;
    value+=.34*smoothstep(.592,.66,vein)-.38*(1.-smoothstep(.31,.41,vein));
    return value;
  }
`
export const SEA=-14,shoreOffset=820
export function coastAir(scene,noise,shore,{sunDir,dusk,night}){
 const time={value:0},field={value:noise}
 const sky=new T.Mesh(new T.BoxGeometry(2,2,2),new T.ShaderMaterial({
  uniforms:{field,dusk,night,sunDir},side:T.BackSide,depthWrite:false,
  vertexShader:`
   varying vec3 D;
   void main(){
    D=position;
    gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*D,1.)).xyww;
   }`,
  fragmentShader:`
   varying vec3 D;
   uniform sampler2D field;
   uniform float dusk;
   uniform vec3 sunDir;
   uniform float night;
   // Wrap the footprint too. Adjacent fragments can straddle the atan
   // cut and would otherwise request the coarsest mip along one column.
   float cloud(vec2 uv){
     vec2 dx=dFdx(uv),dy=dFdy(uv);
     dx.x-=round(dx.x);
     dy.x-=round(dy.x);
     return textureGrad(field,uv,dx,dy).r;
   }
   // Stereographic projection has no seam at either the pole or horizon.
   float stars(vec3 dir){
     vec2 p=dir.xz*(59./(1.+max(0.,dir.y)));
     vec3 id=fract(floor(p).xyx*vec3(.1031,.1030,.0973));
     id+=dot(id,id.yzx+33.33);
     vec3 seed=fract((id.xxy+id.yzz)*id.zyx);
     vec2 delta=fract(p)-(.16+.68*seed.xy);
     float px=clamp(length(fwidth(p))*.56,.025,.17);
     float size=px*(.66+1.16*pow(seed.z,32.));
     return smoothstep(.926,1.,seed.z)*(1.-smoothstep(.0,size,length(delta)));
   }
   void main(){
    vec3 dir=normalize(D);
    float h=max(0.,dir.y);
    vec3 col=mix(vec3(1.,.949,.756),vec3(.538,.846,.756),smoothstep(-.034,.26,h));
    col=mix(col,vec3(.194,.586,.653),smoothstep(.14,.95,h));
    // Each octave must complete an integer number of turns in longitude.
    float turn=atan(dir.x,-dir.z+.000001)/6.28318530718;
    float w=cloud(vec2(5.*turn,dir.y*3.5))*.66+cloud(vec2(12.*turn,dir.y*8.4))*.34;
    float veil=smoothstep(.609,.646,w)*smoothstep(.015,.16,h)*(1.-smoothstep(.46,.76,h));
    col=mix(col,vec3(1.,.951,.783),veil);
    vec3 evening=mix(vec3(1.,.64,.4),vec3(.78,.48,.69),smoothstep(.0,.14,h));
    evening=mix(evening,vec3(.22,.24,.55),smoothstep(.10,.41,h));
    float plume=cloud(vec2(4.*turn,dir.y*7.)+w*.14);
    float streak=smoothstep(.535,.605,plume)*max(0.,.76-h);
    evening+=streak*vec3(.16,.13,.08);
    evening=mix(evening,vec3(1.,.76,.53),veil*.86);
    col=mix(col,evening,dusk);
    vec3 dark=mix(vec3(.235,.28,.438),vec3(.065,.105,.239),smoothstep(-.025,.39,h));
    dark=mix(dark,vec3(.027,.044,.124),smoothstep(.22,.96,h));
    dark+=streak*vec3(.055,.07,.105);
    dark+=stars(dir)*smoothstep(.04,.35,h)*vec3(.88,.92,1.);
    dark=mix(dark,vec3(.19,.245,.40),veil*.83);
    col=mix(col,dark,night);

    // Angular distances keep both discs fixed in the sky during turns,
    // zoom and travel. The two horizons fade through the same haze.
    float r=length(dir-sunDir),m=length(dir+sunDir);
    float sun=smoothstep(-.08,.025,sunDir.y)*smoothstep(-.035,.012,dir.y);
    float moon=smoothstep(.0,.18,-sunDir.y);
    col+=mix(vec3(.12,.046,.012),vec3(.44,.18,.055),dusk)*sun*exp(-5.8*r);
    col=mix(col,mix(vec3(1.,.8,.46),vec3(1.,.96,.74),dusk),sun*(1.-smoothstep(.048,.050,r)));
    col+=vec3(.24,.34,.47)*moon*exp(-10.*m);
    vec3 lunar=vec3(.87,.94,1.)-.105*smoothstep(.56,.59,plume)-.065*veil;
    col=mix(col,lunar,moon*(1.-smoothstep(.034,.036,m)));
    col+=(texture2D(field,gl_FragCoord.xy/256.).b-.5)*mix(.038,.021,night);
    gl_FragColor=vec4(col,1.);
   }`
 }))
 sky.name='Headlands • Paper sun'
 sky.frustumCulled=false;sky.renderOrder=900;scene.add(sky)
 // The distance-to-shore mask includes each rock skirt. All surf, foam
 // and sunlight share the water draw. This pass needs no reflection map.
 // The sea lies in local XY, rotated onto XZ below. Cut away the
 // water beneath the salt pan and the sinkhole inside their solid rims.
 const ocean=new T.Shape()
 ocean.moveTo(-1700,-2750)
 ocean.lineTo(-1700,2750)
 ocean.lineTo(1700,2750)
 ocean.lineTo(1700,-2750)
 ocean.closePath()
 for(const {x,z,radius} of [basin,sinkhole]){
   const dry=new T.Path()
   dry.absarc(x,500-z,radius,0,Math.PI*2)
   ocean.holes.push(dry)
 }
 // Cut out the flooded receiving bed so only that small rectangle of
 // sheltered water needs alpha blending. Its surface shares the sea clock.
 const slip=new T.Path()
 slip.moveTo(-230,786);slip.lineTo(-230,764)
 slip.lineTo(-198,764);slip.lineTo(-198,786);slip.closePath()
 ocean.holes.push(slip)
 const sea=new T.Mesh(new T.ShapeGeometry(ocean,24),new T.ShaderMaterial({
  uniforms:{field,sunDir,night,shore:{value:shore},time,dusk},
  vertexShader:`
   varying vec3 P;
   void main(){
    P=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
  fragmentShader:`
   uniform sampler2D field,shore;
   uniform float dusk;
   uniform vec3 sunDir;
   uniform float night;
   uniform float time;
   varying vec3 P;
   void main(){
    vec3 d=P-cameraPosition;
    float r=length(d);
    vec2 V=normalize(d.xz);
    vec2 p=P.xz;
    float t=time*.015;
    vec3 swell=texture2D(field,p*.015+vec2(t*.26,-t*.2)).rgb;
    vec3 wave=texture2D(field,p*vec2(.033,.126)+vec2(t*.48,t)-swell.r*.094).rgb;
    vec3 chip=texture2D(field,p*vec2(.135,.235)-vec2(t,t*.82)).rgb;
    vec2 size=vec2(${shore.image.width}.,${shore.image.height}.);
    vec2 uv=(p+vec2(768.,${shoreOffset}.))/size;
    float coast=texture2D(shore,uv+(wave.rg-.5)*vec2(4.35,3.48)/size).r;
    vec2 edge=abs(uv-.5);
    coast*=1.-smoothstep(.48,.499,max(edge.x,edge.y));
    float foam=coast*.45+swell.g*.13+wave.g*.42+chip.r*.35;
    vec3 col=mix(vec3(.042,.505,.513),vec3(.097,.73,.69),clamp(swell.r*1.5-.42+coast*.92,0.,1.));
    col+=.115*(wave.r-.43);
    vec2 shine=normalize(sunDir.xz);
    float sunPath=length(V-shine),moonPath=length(V+shine);
    float visibleSun=smoothstep(-.08,.025,sunDir.y);
    float glint=(1.-smoothstep(.0,.32,sunPath))*visibleSun;
    float farLight=smoothstep(68.,270.,r);
    float spark=wave.r*.62+wave.g*.21+chip.r*.17+.103*glint+.074*farLight;
    col=mix(col,vec3(.45,.79,.75),smoothstep(105.,412.,r));
    col=mix(col,vec3(.96,.955,.775),smoothstep(.636,.676,spark)*(.84+.16*glint));
    float south=smoothstep(54.,85.,p.y);
    // Keep a white wash at the limestone feet along the outer bank,
    // while the water under the grandstand stays sheltered.
    float bank=max(smoothstep(340.,395.,p.y),max(smoothstep(112.,139.,-p.x),smoothstep(30.,56.,-p.x)*(1.-smoothstep(96.,120.,p.y))));
    foam+=south*(.31*(chip.g-.5)-.17*coast*(1.-bank));
    col=mix(col,vec3(.97,.991,.838),smoothstep(.68,.751,foam));
    col=mix(col,vec3(.981,.953,.769),smoothstep(340.,650.,r));
    vec3 tide=mix(vec3(.074,.19,.39),vec3(.91,.55,.49),smoothstep(24.,431.,r));
    tide+=vec3(.09,.14,.2)*(wave.r+swell.g-.86);
    tide+=vec3(.85,.48,.2)*visibleSun*exp(-sunPath*4.)*smoothstep(.44,.73,spark);
    tide=mix(tide,vec3(.77,.79,1.),smoothstep(.64,.79,foam));
    col=mix(col,tide,dusk);
    vec3 midnight=mix(vec3(.027,.085,.164),vec3(.19,.251,.411),smoothstep(40.,480.,r));
    midnight+=vec3(.06,.105,.15)*(wave.r+swell.g-.87);
    float silver=exp(-moonPath*6.)*smoothstep(.49,.69,spark)*smoothstep(.02,.23,-sunDir.y);
    midnight+=silver*vec3(.52,.62,.77);
    midnight=mix(midnight,vec3(.38,.54,.68),smoothstep(.68,.78,foam));
    #ifdef RECEIVING_BED
     // Blend to open sea where the view ray runs beyond the end
     // of the deeper slab. At grazing angles it can miss the bed.
     float floorX=p.x+.78*min(d.x,0.)/max(-d.y,.001);
     float shallows=smoothstep(-230.,-226.,floorX);
     col=mix(col,vec3(.048,.44,.48)+vec3(.1,.22,.19)*(wave.r+chip.g-.96),.52*shallows);
     gl_FragColor=vec4(mix(col,midnight,night),mix(1.,.53+.17*wave.r+.23*smoothstep(.56,.78,foam),shallows));
    #else
     gl_FragColor=vec4(mix(col,midnight,night),1.);
    #endif
   }`
 }))
 sea.rotation.x=-Math.PI/2;sea.position.set(0,SEA,500);sea.name='Headlands • Turquoise reach'
 // Render between opaque geometry and the transparent details.
 sea.renderOrder=899;sea.frustumCulled=false;scene.add(sea)
 const {vertexShader,fragmentShader,uniforms}=sea.material
 const pool=new T.Mesh(new T.PlaneGeometry(32,22),new T.ShaderMaterial({
   vertexShader,fragmentShader,uniforms,defines:{RECEIVING_BED:1},transparent:true,depthWrite:false
 }))
 pool.rotation.x=-Math.PI/2;pool.position.set(-214,SEA,-275)
 pool.name='Ruined Quay • Flooded cradle'
 scene.add(pool)
 return seconds=>{time.value=seconds}
}
