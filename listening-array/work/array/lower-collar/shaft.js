import * as T from 'three'
import {weatherTexture} from '../coast-air.js'

// The same plates and folded ribs run from the upper rim to the cutting face.
// Each section is a depth and an apothem. The octagon tapers concentrically.
const sections=[
  [.48,14.50],[5.03,14.50],[11.35,14.50],
  [17.50,14.50],[17.70,14.47],[18.05,14.32],
  [22.4,12.65],[28.8,9.78],[34.6,6.70],
  [35.11,6.40],[35.42,5.66],[35.90,5.51],
  [36.07,5.25],[36.11,4.25],[36.31,4.12],[37.85,4.12]
]
const oct=Math.tan(Math.PI/8)
export function shaft(root,opening,threshold){
 const pos=[],rgb=[],coords=[],indices=[]
 const skin=(i,s,d,u,depth,shade)=>{
   const a=Math.PI*i/4,x=Math.sin(a),z=-Math.cos(a)
   const k=sections[s],l=sections[s+1]
   const r=k[1]+(l[1]-k[1])*d, y=k[0]+(l[0]-k[0])*d
   const w=(r-depth)*oct*u
   pos.push(x*(r-depth)-z*w,-y,z*(r-depth)+x*w)
   coords.push(u,i)
   rgb.push(...shade)
 }
 const face=(i,s,y1,y2,ua,ub,va,vb,c)=>{
   const j=pos.length/3
   skin(i,s,y1,ua,va,c);skin(i,s,y1,ub,vb,c)
   skin(i,s,y2,ua,va,c);skin(i,s,y2,ub,vb,c)
   indices.push(j,j+2,j+1,j+1,j+2,j+3)
 }
 const recess=[.21,.24,.31],cut=[.56,.60,.67],rim=[1.72,1.39,1.15]
 const crest=[1.38,1.29,1.25],lip=[2.16,1.62,1.19]
 const steel=[1,1,1]
 const finish=[steel,steel,steel,cut,recess,steel,steel,steel,cut,[.79,.76,.75],recess,rim,[.56,.63,.68],lip,[.28,.31,.36]]
 for(let i=0;i<8;i++){
   for(let s=0;s<sections.length-1;s++){
     // Cut the opening out of the straight shell and any seams that cross it.
     const [start,radius]=sections[s],end=sections[s+1][0]
     const cutout=i===opening.facet&&start<opening.bottom&&end>opening.top
     const gate=i===0&&start < -threshold.y&&end > -threshold.y-threshold.h
     const strip=(a,b,da,db,c)=>{
       if(gate){
         // The sloping jambs are cut into the steel itself. The one narrow
         // panel joint above the door stops at its lintel.
         const half=radius*oct
         const lo=(-threshold.y-threshold.h-start)/(end-start)
         const hi=(-threshold.y-start)/(end-start)
         if(a===-1&&b===1){
           face(i,s,0,lo,-1,1,0,0,c)
           face(i,s,hi,1,-1,1,0,0,c)
           for(const side of [-1,1]){
             const j=pos.length/3
             skin(i,s,lo,side,0,c)
             skin(i,s,lo,(threshold.x+side*threshold.head)/half,0,c)
             skin(i,s,hi,side,0,c)
             skin(i,s,hi,(threshold.x+side*threshold.foot)/half,0,c)
             indices.push(j,j+2,j+1,j+1,j+2,j+3)
           }
           return
         }
         if(Math.abs(.5*(a+b)*half-threshold.x)<threshold.head){
           face(i,s,0,lo,a,b,da,db,c)
           face(i,s,hi,1,a,b,da,db,c)
           return
         }
       }
       if(!cutout)return face(i,s,0,1,a,b,da,db,c)
       const l=opening.left/(radius*oct),r=opening.right/(radius*oct)
       const top=Math.max(0,(opening.top-start)/(end-start)),base=Math.min(1,(opening.bottom-start)/(end-start))
       const left=Math.min(a,b),right=Math.max(a,b)
       if(right<=l||left>=r)return face(i,s,0,1,a,b,da,db,c)
       const at=x=>da+(db-da)*(x-a)/(b-a)
       if(top>0)face(i,s,0,top,a,b,da,db,c)
       if(base<1)face(i,s,base,1,a,b,da,db,c)
       if(left<l)face(i,s,top,base,left,l,at(left),at(l),c)
       if(right>r)face(i,s,top,base,r,right,at(r),at(right),c)
     }
     strip(-1,1,0,0,finish[s])
     if(s<=8){
       // Folded long seams follow the corners into the shadows.
       for(const side of [-1,1]){
          const fl=(a,b,da,db,c)=>strip(a*side,b*side,da,db,c)
          fl(.80,.995,.01,.01,recess)
          fl(.832,.872,.02,.29,side===-1?rim:cut)
          fl(.872,.953,.29,.29,crest)
          fl(.953,.987,.29,.012,side===-1?cut:rim)
          fl(.872,.882,.296,.296,lip)
          fl(.357,.374,.018,.018,recess)
          fl(.374,.383,.02,.02,crest)
       }
       if(s===1||s===2||s===6||s===7){
         const rr=sections[s][1]
         const edge=(lo,hi,offset,color)=>face(i,s,lo,hi,-.83,.83,offset,offset,color)
         edge(.014,.089,.032,recess)
         edge(.022,.043,.05,cut)
         edge(.081,.098,.063,crest)
         // Paired amber indicators sit in alternate service joints.
         if((i+(s<3?s+1:s))%2===0){
            const lamp=(a,b,p,q,dep,c)=>face(i,s,p,q,a,b,dep,dep,c)
            const h=1.75/rr
            lamp(-h,h,.008,.106,.078,cut)
            lamp(-h*.89,h*.89,.017,.092,.088,recess)
            for(const side of [-1,1])lamp(side*.07*h,side*.68*h,.042,.067,.101,[8,1.8,.29])
         }
       }
     }
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('form',new T.Float32BufferAttribute(rgb,3))
 geo.setAttribute('plate',new T.Float32BufferAttribute(coords,2))
 geo.setIndex(indices)
 let seed=178
 const wear=weatherTexture(()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const metal=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{wear:{value:wear}},
  vertexShader:`
  attribute vec3 form;
  attribute vec2 plate;
  varying vec3 shape;
  varying vec2 id;
  varying vec3 p;
  void main(){
     p=position;
     id=plate;shape=form;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`
  varying vec3 shape;
  varying vec2 id;
  varying vec3 p;
  uniform sampler2D wear;
  void main(){
     float z=-p.y;
     float t=smoothstep(17.5,36.25,z);
     float u=id.x,f=id.y;
     vec2 pos=vec2(4.7*u+5.54*f,z);
     float grit=texture2D(wear,pos*vec2(.94,.44)).g;
     float stain=texture2D(wear,pos*vec2(.64,.094)).g;
     float grain=texture2D(wear,pos*vec2(4.4,.052)).r;
     float weather=.49+.44*stain+.31*grain+.36*grit;
     float reflect=exp(-abs(1.11*u-.54*cos(2.4*f))*4.2);
     float line=exp(-abs(abs(u)-.81)*26.);
     float joint=abs(fract(z*.3125+.05)-.5);
     float bevel=smoothstep(.003,.013,joint);
     float brush=.81+.19*bevel+.15*(1.-smoothstep(.0,.007,abs(joint-.017)));
     float wall=.75+.22*cos(f*.785+.69)+.11*sin(f*4.318+.31);
     float side=.56+.37*(1.-abs(u))+.26*cos(2.82*u+f*2.4);
     float key=.28+.72*exp(-3.9*pow(abs(u-.48*sin(1.74+f)),2.));
     vec3 hue=mix(vec3(.055,.029,.028),vec3(.013,.011,.022),t);
     hue*=1.-.29*smoothstep(29.,35.23,z);
     float upper=1.-smoothstep(15.8,17.60,z);
     float shade=.32+.46*smoothstep(17.56,19.24,z)+upper*(.68-.23*smoothstep(.5,15.,z));
     hue+=upper*vec3(.002,.003,.013);
     vec3 col=hue*wall*side*(.51+.74*key)*shape*weather*brush*shade;
     col+=vec3(.016,.006,.003)*reflect*shape*weather*(1.-t);
     col+=vec3(.023,.011,.006)*line*weather*shape*(1.-.8*t);
     if(shape.x>6.) col=vec3(.66,.163,.021)*(1.-.61*t);
     // Amber light grazes the plates beneath their actual joint, with a cooler
     // desaturated column of dust separating the upper gallery and cutting face.
     float odd=step(.5,mod(f,2.));
     float jointY=z<17.5?mix(5.375,11.685,odd):mix(22.76,29.11,odd);
     vec2 g=vec2(u*4.25,(z-jointY)*.57);
     col+=vec3(.088,.023,.004)*exp(-2.65*length(g))*weather;
     col+=vec3(.026,.012,.006)*exp(-abs(z-1.13)*.73)*weather*shape;
     col+=vec3(.113,.047,.021)*smoothstep(33.68,36.83,z)*(.36+.49*key)*shape*weather;
     col+=vec3(.003,.002,.0045)*smoothstep(21.,33.,z);
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
  }`
 })
 const lining=new T.Mesh(geo,metal)
 lining.name='Shaft lining'
 root.add(lining)
}
