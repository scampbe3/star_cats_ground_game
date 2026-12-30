import * as T from 'three'
import {weatherTexture} from '../coast-air.js'

// The pipe casings take their colour from the light well's two skylights
// and the haze beneath the galleries, independently of the central drill.
const wellLight=`
  vec3 face=normalize(cross(dFdx(p),dFdy(p)));
  vec3 a=vec3(31.,13.,-24.)-p, b=vec3(34.,13.,-1.25)-p;
  float sky=max(max(dot(face,normalize(a)),0.)/(1.+.008*dot(a,a)),
                max(dot(face,normalize(b)),0.)/(1.+.008*dot(b,b)));
  float depth=smoothstep(0.,30.,-p.y);
  float mist=smoothstep(5.,48.,distance(p,cameraPosition));
  outgoingLight=diffuseColor.rgb*(vec3(.35,.28,.36)+sky*vec3(1.23,.70,.39));
  vec3 haze=mix(vec3(.039,.024,.045),vec3(.083,.05,.086),depth);
  outgoingLight=mix(outgoingLight,haze,.28*mist+.61*depth);
  outgoingLight*=1.-.92*smoothstep(24.,50.,-p.y);
  #include <opaque_fragment>
`
// The copper picks up long reflections from the two sides of the well.
// Project onto the horizontal plane so a glint travels around the barrel
// as Rose walks, even when the nearest real lamp is a gallery away.
const riserLight=`
  vec3 N=inverseTransformDirection(normal,viewMatrix);
  vec3 V=normalize(cameraPosition-p);
  vec2 R=reflect(-V,N).xz;
  R/=max(.15,length(R));
  vec2 axis=normalize(p.xz);
  vec2 light=mat2(.8,.6,-.6,.8)*axis;
  float shine=min(1.,abs(dot(R,light)));
  float face=clamp(dot(N,V),0.,1.);
  float sky=.21+.27*smoothstep(-26.,-10.,p.y)+.52*smoothstep(-10.,7.,p.y);
  float broad=pow(shine,5.);
  // Soften the narrow highlight on distant pipes and chamfered rims.
  float blur=smoothstep(.18,.86,length(fwidth(R)));
  float glint=pow(shine,mix(64.,14.,blur))*(1.-.62*blur);
  vec3 metal=diffuseColor.rgb;
  outgoingLight=outgoingLight*.46+metal*(.16+.35*face+.56*broad)*sky;
  outgoingLight+=sqrt(metal)*vec3(1.,.83,.59)*(.86*glint+.13*broad)*sky;
  outgoingLight+=vec3(.075,.047,.056)*pow(1.-face,3.);
  float mist=smoothstep(5.,48.,distance(p,cameraPosition));
  outgoingLight=mix(outgoingLight,vec3(.057,.032,.055),.27*mist+.44*smoothstep(1.,30.,-p.y));
  #include <opaque_fragment>
`
export function palette(){
 let seed=385
 const field=weatherTexture(()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const mat={}
 const tones={deck:0x514657,floor:0x4c424f,side:0x342a36,wall:0x433b49,edge:0x63515a,metal:0x564756,blade:0x514456,seal:0x211d29,deep:0x15121f,black:0x090816,bronze:0xbd855b,copper:0x875137,wine:0x671f24,red:0x802c20,roof:0x382e41}
 tones.wellRib=tones.wall
 tones.wellRecess=tones.seal
 tones.wellCap=0x655363
 tones.riser=0xffffff
 for(const [id,value] of Object.entries(tones)){
   const floor=id=='floor',trim=id=='bronze'||id=='copper'
   const well=id.startsWith('well'),riser=id==='riser'
   const m=well?new T.MeshBasicMaterial({color:value,side:T.DoubleSide}):
     new T.MeshPhongMaterial({color:value,specular:trim?0xdbc6ac:floor?0x6d5457:0x413143,shininess:trim?26:floor?15:27,side:T.DoubleSide,flatShading:!riser,vertexColors:riser})
   if(trim)m.emissive.setHex(id=='bronze'?0x884520:0x553021)
   if(id==='roof'||id==='blade')m.specular.setHex(0x141217)
   m.onBeforeCompile=o=>{
     o.uniforms.weather={value:field}
     o.vertexShader='varying vec3 pMetal;\n'+o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npMetal=(modelMatrix*vec4(position,1.)).xyz;')
     o.fragmentShader='uniform sampler2D weather; varying vec3 pMetal;\n'+o.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 p=pMetal;
       vec3 n=abs(normalize(cross(dFdx(p),dFdy(p))));
       vec2 plane=vec2(p.x+.39*p.z-.09*p.y,p.y+.72*p.z-.16*p.x);
       vec2 uv=(n.z>.67?p.xy:(n.y>.7?p.xz:p.zy));
       vec3 ox=texture2D(weather,uv*vec2(.123,.135)).rgb;
       vec3 grain=texture2D(weather,plane*.52).rgb;
       vec3 fine=texture2D(weather,uv*vec2(1.4,.7)).rgb;
       float patina=.47*grain.g+.4*ox.r+.13*fine.g;
       float salt=smoothstep(.60,.662,patina+.035*(grain.b-.5));
       float tint=.63+.61*ox.r+.39*(grain.g-.4)+.46*(fine.r-.49);
       diffuseColor.rgb*=tint*mix(vec3(.73,.82,1.08),vec3(1.16,1.03,.89),ox.r);
       diffuseColor.rgb+=vec3(.031,.016,.009)*salt;
       ${floor?`
       if(n.y>.8){
          vec2 t=uv*mat2(.964,.266,-.266,.964);
          vec2 cell=t/vec2(2.25,3.6);
          vec2 dd=abs(fract(cell+.5)-.5)*vec2(2.25,3.6);
          float d=min(dd.x,dd.y);
          float aa=length(fwidth(uv))*.5+.001;
          diffuseColor.rgb*=.926+.096*fract(sin(dot(floor(cell),vec2(18.,7.52)))*584.7);
          diffuseColor.rgb*=1.-.54*(1.-smoothstep(.007-aa,.009+aa,d));
          diffuseColor.rgb+=vec3(.016,.012,.01)*(1.-smoothstep(.003-aa,.005+aa,abs(d-.015)));
          diffuseColor.rgb*=1.-.08*smoothstep(5.,17.,length(p.xz));
       }else diffuseColor.rgb*=.49;`:`
       diffuseColor.rgb*= .64+.36*smoothstep(-9.,1.,p.y);`}
     `).replace('#include <opaque_fragment>',well?wellLight:riser?riserLight:`
       
       float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),4.);
       outgoingLight+=vec3(.032,.015,.009)*edge+diffuseColor.rgb*.047;
       
       if(p.y<-.55){
          float depth=-p.y;
          vec2 q=abs(p.xz);
          float a=max(max(q.x,q.y),(q.x+q.y)*.7071068);
          if(a>14.10 && a<14.65 && depth<17.52){
            float d=smoothstep(.6,17.5,depth);
            float panel=abs(fract((depth-1.4)/4.02)-.5);
            float aa=fwidth(depth)/4.02;
            float w=1.-smoothstep(.003-aa,.006+aa,panel);
            float h=1.-smoothstep(.003-aa,.007+aa,abs(panel-.012));
            float side=dot(p.xz,vec2(.72,-.513));
            float streak=.38*texture2D(weather,p.xz*.119+p.y*.018).g+.29*texture2D(weather,uv*vec2(.122,.09)).r+.33*ox.g;
            outgoingLight*=.84+.24*streak-.49*w+.21*h;
            outgoingLight+=vec3(.018,.010,.012)*(.89+.32*sin(.55*side))*streak*(.63+.31*d);
            outgoingLight+=vec3(.013,.006,.003)*exp(-abs(depth-12.45)*.52)*(.3+.7*streak);
            outgoingLight+=vec3(.026,.012,.006)*exp(-abs(depth-1.24)*.73)*(.3+.7*streak);
            outgoingLight*=mix(vec3(1.03,.99,1.),vec3(.79,.82,1.09),d);
          }
       }
       float fade=smoothstep(-36.,-11.45,pMetal.y)*.79+.21;
       outgoingLight*=vec3(fade,fade,fade+.026*(1.-fade));
       #include <opaque_fragment>
     `)
   }
   m.customProgramCacheKey=()=>well?'collarWell':riser?'collarRiser':floor?'collarDeck':'collarShell'
   mat[id]=m
 }
 for(const [id,c] of Object.entries({light:0xff9b22,white:0xffe09a,ember:0xc6601a})) mat[id]=new T.MeshBasicMaterial({color:c,side:T.DoubleSide})
 return mat
}
