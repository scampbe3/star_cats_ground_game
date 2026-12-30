import {pits,pitEnd,pitBed,pitDepth,pitHalfWidth,rearLimit,deckLeft,deckRight,deckEnd,shoes} from './plan.js'
export function floor({T,scene,add,box,beam,cyl,glow,armor,matte}){
 const {hull:plate,iron:edge,plate:steel,dark:shadow,bronze,trim:brass,white:lamp}=armor
 const shape=new T.Shape()
 shape.moveTo(deckLeft,-deckEnd);shape.lineTo(deckRight,-deckEnd);shape.lineTo(deckRight,-rearLimit);shape.lineTo(deckLeft,-rearLimit);shape.closePath()
 for(const points of pits){
 const path=new T.Path()
 for(let i=0;i<points.length;i++){
 const [x,z]=points[i],[a,b]=points[(i+1)%points.length]
 if(!i)path.moveTo(x,-z);else path.lineTo(x,-z)
 const len=Math.hypot(a-x,b-z),u=(a-x)/len,v=(b-z)/len
 // Reflection reverses the winding. Keep pipework and lamps inside each pit.
 const dir=Math.sign(points[0][0]*points[0][1]),nx=-dir*v,nz=dir*u
 const pt=(t,s,y)=>[x+u*t+nx*s,y,z+v*t+nz*s]
 function bar(y,h,d,m,t=len/2,s=0,w=len+.046){
  const p=pt(t,s,y),o=box(...p,w,h,d,m)
  o.rotation.y=-Math.atan2(b-z,a-x);return o
 }
 bar(-pitDepth/2,pitDepth+.01,.16,shadow);bar(-.26,.51,.22,plate)
 bar(-.56,.12,.28,steel);bar(-.022,.08,.27,edge);bar(.02,.009,.067,brass)
 bar(-.079,.034,.288,bronze)
 if(i>=6&&i<15){
   bar(.009,.008,.105,armor.joint,len/2,-.27)
   if([6,8,10,12,14].includes(i)){
     bar(.012,.024,.19,armor.seal,len/2,-.295,.96)
     for(let j=-1;j<=1;j++)bar(.028,.011,.073,armor.light,len/2+j*.236,-.295,.205)
     glow(...pt(len/2,-.295,.074),0xff8b17,1.16,.38)
   }
 }
 // Continue the structural grid past the light from the rim.
 for(const level of [-3.43,-7.6,-11.77])bar(level,.34,.45,plate)
 const count=Math.max(1,Math.round(len/1.7))
 for(let j=0;j<count;j++){
  const t=len*j/count+.1
  bar(-pitDepth/2,pitDepth-.1,.3,plate,t,.16,.29)
  bar(-pitDepth/2,pitDepth-.4,.09,steel,t,.325,.104)
  beam(pt(t,.52,-.5),pt(t,.18,-1.55),.18,.23,steel)
 }
 if([0,1,3,5,7,9,11,13,15].includes(i)&&len>2.2){
  for(const fraction of i===15?[.25,.75]:[.47]){
   const at=(Math.floor(count*fraction)+.5)*len/count+.1
   bar(-.57,.65,.33,shadow,at,.2,1.54)
   bar(-.54,.44,.15,bronze,at,.38,1.21)
   bar(-.53,.28,.08,plate,at,.45,1.15)
   for(let j=-1;j<=1;j++)bar(-.53,.128,.03,lamp,at+j*.29,.505,.212)
   glow(...pt(at,.56,-.53),0xff7807,2.5,.74)
  }
 }
 if(i===15||i===1||i===7){
  const t=i===15?len*.42:len*.49, w=i===15?len*.42:len*.86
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
 box(0,-pitDepth-.15,0,2*pitHalfWidth,.3,2*pitBed,shadow)
 const g=new T.ShapeGeometry(shape)
 const deckMat=matte.mantle.clone()
 deckMat.customProgramCacheKey=()=>'dry-dock-matte-deck'
 deckMat.onBeforeCompile=s=>{
   matte.mantle.onBeforeCompile(s)
   s.fragmentShader=s.fragmentShader.replace('#include <alphamap_fragment>',`
    #include <alphamap_fragment>
    // Preserve the original panel grid in dock-local coordinates.
    vec2 tile=p.xz+vec2(1.9,-13.7);
    tile.y+=clamp(abs(p.x)-2.,0.,18.)*.26;
    vec2 size=vec2(3.8,2.65), cell=floor(tile/size);
    vec2 edgeDist=min(mod(tile,size),size-mod(tile,size));
    // Average the joint and its worn lip over a screen pixel. Long
    // oblique seams fade out gradually as they become subpixel.
    vec2 pixel=max(fwidth(tile), vec2(.0001));
    vec2 lo=edgeDist-.5*pixel, hi=edgeDist+.5*pixel;
    vec2 joint=max(vec2(0.),min(hi,vec2(.016))-max(lo,vec2(-.016)))/pixel;
    vec2 lip=max(vec2(0.),min(hi,vec2(.039))-max(lo,vec2(-.039)))/pixel;
    float seam=max(joint.x,joint.y);
    float variety=fract(dot(cell,vec2(.751,.416)));
    diffuseColor.rgb*=mix(.87,1.11,variety)*(1.-.76*seam);
    diffuseColor.rgb+=vec3(.042,.026,.014)*(max(lip.x,lip.y)-seam);
   `)
 }
 const deck=add(g,deckMat);deck.rotation.x=-Math.PI/2;deck.castShadow=false
 function track([x,z],[a,b],w,d,m){
 const o=box((x+a)/2,.012,(z+b)/2,Math.hypot(a-x,b-z),w,d,m)
 o.rotation.y=-Math.atan2(b-z,a-x)
 }
 // The deck inlays skirt both banks without spanning the openings.
 for(const side of [-1,1]){
  const band=[[deckLeft,2.8],[-8.1,2.2],[-3.7,.84],[2.8,.84],[8.1,2.2],[deckRight,2.8]]
    .map(([x,d])=>[x,side*(pitEnd+d)])
  for(let i=1;i<band.length;i++){
   const p=band[i-1],q=band[i]
   track(p,q,.009,.36,matte.dark);track(p,q,.016,.30,matte.plate)
   track(p,q,.023,.043,matte.bronze)
  }
  for(const sign of [-1,1])for(let i=0;i<3;i++){
   track([sign*(i*6+1.8),side*(pitEnd+2.6)],[sign*(i*6+20),side*(pitEnd+27)],.009,.072,matte.hull)
  }
  for(let z=pitEnd+5.3;z<deckEnd;z+=5.3){
   if(side*z>rearLimit)track([deckLeft,side*z],[deckRight,side*z],.011,.076,matte.dark)
  }
 }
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
  for(const spec of shoes)shoe(...spec)
}
