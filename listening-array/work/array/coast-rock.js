// Shared by the limestone on the plains and the last outcrop by the wash.
// Site coordinates set the joints while the UVs follow the exposed face.
export const limestone=`
 vec3 limestoneSample(sampler2D rockMap,vec3 site,vec3 N,vec2 uv,bool headwall){
   vec3 stone=texture2D(rockMap,uv).rgb;
   vec2 p=texture2D(rockMap,uv*vec2(.32,.67)+stone.g*.023).rg;
   float vein=stone.r*.44+stone.g*.21+p.x*.35;
   float rim=smoothstep(.552,.58,vein)-smoothstep(.58,.607,vein);
   float plane=site.y*.32+.19*sin(site.x*.38)+.15*sin(site.z*.59)+.088*stone.r;
   float joint=1.-smoothstep(.01,.057,fract(plane));
   float light=.9+dot(N,vec3(.34,.22,.08))+.3*(p.y-.5)+.44*(stone.b-.5);
   vec3 base=mix(vec3(.137,.169,.19),vec3(.47,.407,.327),smoothstep(.19,.7,vein));
   // The dark bluff at the entrance shows through the last few metres
   // of the pale bed where it meets the grey headwall.
   if(headwall && site.x> -48. && site.z<27.){
     float grey=smoothstep(-48.,-39.,site.x+2.3*(p.y-.5));
     base=mix(base,vec3(.19,.18,.16)*(.55+.84*vein),grey);
   }
   return base*(light*(1.+.54*rim-.44*joint+.25*floor(fract(plane)+.34)));
 }
 vec3 limestoneBed(sampler2D rockMap,vec3 site,vec3 N,vec2 uv){
   return limestoneSample(rockMap,site,N,uv,true);
 }
 // Cold, fractured grey rock with a darker band at the tide line.
 vec3 sheerRock(sampler2D rockMap,vec3 P,vec3 wN){
   float across=smoothstep(.18,.82,abs(wN.z));
   float grain=mix(rockGrain(rockMap,P.zy*vec2(.125,.156)),rockGrain(rockMap,P.xy*vec2(.125,.156)),across);
   vec2 blocks=P.xz*.21+P.y*vec2(.007,-.006);
   float fault=sin(blocks.x*2.67+sin(blocks.y*1.73))+.73*cos(blocks.y*3.48+blocks.x);
   float layer=P.y*.173+.16*sin(.078*P.x-.073*P.z)+.081*fault+.046*grain;
   float cut=1.-smoothstep(.012,.05,abs(fract(layer+.5)-.5));
   float seam=1.-smoothstep(.017,.09,abs(fault+.022*P.y+.076*grain));
   float light=.88+.24*wN.x+.20*wN.y-.13*wN.z+.05*floor(fault*2.);
   vec3 base=mix(vec3(.105,.126,.137),vec3(.238,.245,.226),.5+.28*fault);
   base*=grain*light*(1.-.28*cut-.42*seam+.09*floor(fract(layer)*2.));
   base*=.51+.49*smoothstep(-13.4,-9.2,P.y+.31*grain);
   return base;
 }
`

// Drift across facet boundaries in world space. A tilted broad wash
// bends two different scales of stone grain, breaking up long repeats
// on the tall mountain walls without stretching the texture on ledges.
export const fernStone=`
  vec3 fernStone(sampler2D grain,vec3 p, vec2 uv){
    vec2 site=vec2(p.x*.0071+p.z*.0093+p.y*.0035,p.y*.0087-p.x*.0027+p.z*.0019);
    vec3 field=texture2D(grain,site).rgb;
    float split=texture2D(grain,vec2(site.x-site.y*.64,site.y+site.x*.38)*1.93).r;
    vec2 shift=vec2(field.r,split)-.5;
    vec3 coarse=texture2D(grain,uv*vec2(.27,.46)+shift*.29).rgb;
    vec2 tilted=mat2(.79,.48,-.48,.79)*uv;
    vec3 fine=texture2D(grain,tilted+shift*.61+coarse.r*.059).rgb;
    float vein=dot(coarse.rg,vec2(.41,.12))+dot(fine.rg,vec2(.23,.09))+field.r*.15;
    float seam=1.-smoothstep(.006,.032,abs(vein-.601));
    float stone=1.+.46*(fine.b-.5)+.44*(coarse.g-.5)+.35*(fine.r-.5);
    stone+=.31*seam+.21*smoothstep(.56,.68,vein)-.27*(1.-smoothstep(.32,.44,vein));
    float stain=smoothstep(.32,.7,field.r*.69+split*.31);
    return stone*mix(vec3(.74,.84,.91),vec3(1.24,1.14,1.03),stain);
  }
`
