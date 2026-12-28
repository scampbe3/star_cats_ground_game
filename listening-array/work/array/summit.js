import {foreground} from './foreground.js'
import {bankGrove} from './headwaters.js'
import {patch} from './botany.js'
import {handrail} from './incline.js'
const {hypot,sin,cos,PI}=Math
const ivory=0xecdfc4,limestone=0xc2beae,green=0x48888a,deep=0x224652,ink=0x222e36,
      red=0xc54229,amber=0xf2ab4c,sky=0x92bdba
const step={step:true},rail={cameraPass:true}
const deck=17.56
// Risers feed high runs above the stairwell. Each drops into its own
// brass gland on the wall box. Use the same route for mesh and contact.
function conduits(solid,k,block){
 for(const [wall,d] of [[201.56,1],[208.44,-1]]){
   block(wall-.14,wall+.14,16.47,17.79,-535.46,-534.11,deep,'iron')
   block(wall-.15,wall+.15,17.79,17.92,-535.48,-534.08,green,'iron')
   for(let i=0;i<3;i++){
     const x=wall+d*(.25+i*.155),z=-535.13+i*.345,r=.068
     const top=17.86+.235*i,h=16.93+.245*i
     const path=[[x,9.37,-546.34],[x,top-.5,-546.34],[x,top,-545.84],
       [x,top,z-.34],[x,top-.34,z],[x,h,z],[wall,h,z]]
     k?.beam([wall,h,z],[wall+.192*d,h,z],.111,amber,'iron',8,true)
     for(let j=1;j<path.length;j++){
       const [a,b,c]=path[j-1],[A,B,C]=path[j]
       if(k){
         // Socket the ends into adjoining runs to close the outside of each elbow.
         const t=(j===path.length-1?r:r*.52)/hypot(A-a,B-b,C-c)
         const at=u=>[a+(A-a)*u,b+(B-b)*u,c+(C-c)*u]
         k.beam(at(-t),at(1+t),r,i===1?red:deep,'iron',8,true)
       }
       if(!solid)continue
       // Subdivide the diagonal elbows without blocking the void beneath.
       const n=b!==B&&c!==C?4:1
       for(let m=0;m<n;m++){
         const y=b+(B-b)*m/n,Y=b+(B-b)*(m+1)/n
         solid(Math.min(a,A)-r,Math.max(a,A)+r,Math.min(y,Y)-r,Math.max(y,Y)+r,
           c+(C-c)*m/n-r,c+(C-c)*(m+1)/n+r)
       }
     }
   }
 }
}
export function summit(solid,k,ivy,scene){
 const block=(l,r,b,t,z,Z,c=ivory,m='shell',extra)=>{
   solid?.(l,r,b,t,z,Z,extra)
   k?.slab(l,r,b,t,z,Z,c,m)
 }
 const pave=(l,r,z,Z,y=deck,depth=.63)=>block(l,r,y-depth,y,z,Z,limestone,'floor',step)
 // A pair of open races directly under the deck. Intake steps at
 // either edge allow a walker to return from the water on both sides.
 k?.group('summit')
 pave(180,230,-531,-523)
 for(const [a,b] of [[189,200.6],[209.4,221]]){
   // The inspection room spans the undersides of the two intake channels.
   block(a,b,9.4,16.1,-551,-523,deep,'wall',step)
   block(a,b,-14,9.4,-551,-534,deep,'wall')
   if(a<205)block(a,196.9,-14,9.4,-534,-523,deep,'wall')
   else block(213.1,b,-14,9.4,-534,-523,deep,'wall')
   solid?.(a,b,16.1,54,-551,-545.65)
   for(let i=0;i<5;i++){
     const h=16.1+(i+1)*.292
     for(const [x,X] of [[a,a+2.1-i*.41],[b-2.1+i*.41,b]]){
       block(x,X,16.02,h,-541.68,-531,limestone,'wall',step)
     }
   }
 }
 for(const [a,b] of [[180,189],[221,230]]){
   pave(a,b,-545,-531,deck,35.2)
   solid?.(a,b,deck,42,-548,-542)
 }
 // Rear access descends between the two intakes in a switchback.
 // The lower flight returns towards daylight at the observation slit.
 for(const [l,r] of [[200.6,201.56],[208.44,209.4]]){
   block(l,r,-17,18.52,-549,-534,limestone,'wall')
   block(l,r,9.4,18.52,-534,-531,limestone,'wall')
   block(l,r,9.4,16.95,-531,-523,limestone,'wall')
 }
 const edge=205.24
 block(201.56,204.76,9.4,16.94,-534,-531,deep,'wall')
 block(201.55,208.45,-16,24,-549.4,-546.6,green,'wall')
 block(201.55,208.45,-16,9.44,-546.6,-542.96,limestone,'floor',step)
 block(201.56,edge,-15,3.12,-542.96,-534,deep,'wall')
 for(let j=0;j<26;j++){
   const s=-531-j*(11.96/26),y=deck-(j+1)*8.12/26
   // The return flight meets the vertical cheek of the upper stair.
   // Close the last half metre beside the doorway only above its lintel.
   const n=s-11.96/26
   if(s> -534)block(204.76,208.44,9.4,y,Math.max(n,-534),s,limestone,'wall',step)
   if(n< -534)block(edge,208.44,-15,y,n,Math.min(s,-534),limestone,'wall',step)
   k?.slab(edge+.05,208.39,y-.065,y,n-.014,n,sky)
 }
 for(let j=0;j<20;j++){
   const n=-542.96+.448*j,y=9.44-6.32*(j+1)/20
   block(201.56,edge,3.01,y,n,n+.448,limestone,'wall',step)
   k?.slab(201.61,edge-.05,y-.065,y,n+.448,n+.458,sky)
 }
 // First three metres of left flight are the roof of the lower door.
 pave(201.53,204.76,-534,-531)
 block(201.56,204.76,17.55,18.5,-534,-533.64,limestone,'wall')
 for(const [u,y,z,Y,Z] of [[edge+.10,18.56,-531,10.44,-542.96],[202,4.05,-534,10.37,-542.96]]){
   handrail(solid,[u,y+.08,z],[u,Y+.08,Z],.12,1.55)
   for(let j=0;j<=24;j++){
     const t=j/24,h=y+(Y-y)*t,s=z+(Z-z)*t
     if(j%3===0)k?.beam([u,h-1.37,s],[u,h,s],.064,deep)
   }
   k?.beam([u,y,z],[u,Y,Z],.086,red,'iron',7,true)
 }
 foreground(()=>conduits(solid,k,block))
 // A broken line of concrete stanchions with paired metal handrails.
 function balustrade(a,b,z){
   const count=Math.ceil((b-a)/2.68)
   solid?.(a,b,deck,18.61,z-.14,z+.14,rail)
   if(!k)return
   for(let i=0;i<=count;i++){
     const x=a+i*(b-a)/count
     k.slab(x-.125,x+.125,deck,18.57,z-.18,z+.18,ivory)
     k.slab(x-.13,x+.13,18.37,18.47,z-.19,z+.19,red)
   }
   for(const y of [17.97,18.57])k.beam([a-.12,y,z],[b+.12,y,z],.077,y===17.97?deep:green,'iron',7)
 }
 balustrade(189.37,220.77,-523.22)
 balustrade(189.18,200.79,-530.79)
 balustrade(209.23,220.83,-530.79)
 // Stone returns between retaining wall, path and dam.
 block(229,230,0,deck,-523,-517,limestone,'floor',step)
 block(179.32,180,-17,19.2,-523,-517,limestone)
 block(179.32,180,-17,21,-542,-533,limestone)
 block(221.11,230,deck,18.42,-517.28,-517,limestone)
 // The turbine room occupies the western abutment.
 turbine(block,pave,k,ivy,solid)
 const grove=bankGrove(solid,k,ivy,scene)
 if(!k)return
 const {slab,beam,line,profile}=k
 k.group('summit')
 const garden=patch()
 // A mossy coping and old air intake on the cliff end of the stair shaft.
 slab(201.23,208.77,23.56,24.22,-549.48,-546.21,limestone,'wall')
 slab(201.29,208.71,24.21,24.31,-549.44,-546.29,0x68783c,'wall')
 slab(202.36,207.64,20.16,22.82,-546.6,-546.47,deep)
 for(let j=0;j<7;j++)slab(202.48,207.52,20.31+j*.348,20.44+j*.348,-546.47,-546.3,green,'iron')
 for(const [x,w,h] of [[202.68,2.65,3.88],[204.93,1.71,1.47],[207.26,2.13,5.41]])
   ivy.push([x,24.32,-546.16,w,h,'x',0,1])
 for(let i=0;i<60;i++)garden.tuft(201.53+i*.116,24.29,-546.79+.32*sin(i),.91,.64+.29*cos(2*i),i,6,1.2)
 for(const x of [188.87,220.88]){
   for(const s of [-531.1,-523.04]){
     slab(x-.42,x+.42,16.97,19.06,s-.34,s+.34,ivory)
     slab(x-.36,x+.36,19.05,19.17,s-.29,s+.29,green)
     ivy.push([x,19.04,s+.36,1.04,1.82,'x',0,1])
   }
 }
 for(const x of [188.94,209.37]){
   // Oxidised compression rings and fender grilles above the water.
   for(let j=0;j<5;j++){
     const X=x+2.37*j
     slab(X,X+.38,16.11,16.99,-531.24,-523,deep)
     slab(X-.07,X+.47,16.83,16.97,-531.32,-522.85,green)
   }
 }
 for(const z of [-524.42,-529.78]){
   slab(180,230,deck,17.584,z,z+.106,green,'wall')
   for(let j=0;j<13;j++){
     const a=180+j*3.94
     if(j===6||j===7)continue
     slab(a,a+2.06,deck,17.581,z+.14,z+.24,red,'wall')
   }
 }
 for(const x of [201.45,208.55]){
   const s=x>205?1:-1
   profile([[x-.34,17.54],[x+.34,17.54],[x+.34+s*.54,21.43],[x-.34+s*.54,21.78]],-531.62,-530.73,ivory)
   slab(x-.09,x+.09,17.58,20.02,-530.79,-530.63,deep)
   slab(x-.09,x+.09,19.6,19.91,-530.66,-530.61,amber)
   ivy.push([x+.41*s,21.61,-530.71,1.08,1.84,'x',0,1])
 }
 // The remaining mark is painted on the lower landing wall.
 {
   const x=205,y=12.33,z=-546.49
   slab(x-1.05,x+1.05,y-1.09,y+1.15,z-.15,z,ink)
   profile([[x,y+.94],[x+.6,y-.12],[x+.42,y-.59],[x,y-.76],[x-.42,y-.59],[x-.6,y-.12]],z,z+.063,sky,'iron')
   line([[x-.34,y-.17,z+.09],[x,y-.44,z+.09],[x+.34,y-.17,z+.09]],.061,deep)
 }
 for(const x of [200.92,209.08]){
   const d=x<205?1:-1
   ivy.push([x+d*.65,18.62,-543,4.17,5.6,'z',0,d])
   slab(x-.28,x+.28,18.51,18.63,-546.35,-531,green,'wall')
   for(let j=0;j<164;j++){
     const a=j*2.4,z=-533-j*.079
     garden.tuft(x+.17*sin(a),18.55,z,.91,.52+.33*cos(a),a,j%3?6:8,1.12)
   }
 }
 k.group('summitDetail')
 for(const [x,z,r] of [[183,-534,2.84],[187,-538,2.02],[222.5,-539,2.4],[226,-533.7,2.8],[227,-518,1.6]]){
   for(let j=0;j<155;j++){
     const a=j*2.39,t=r*Math.sqrt(j/155)
     garden.tuft(x+cos(a)*t,17.52,z+sin(a)*t*.65,1.68,.87+.57*cos(j*3.2),a,j%2?6:8,1.29)
   }
 }
 const ferns=garden.finish(scene,'Headwaters · sluice banks')
 return (t,cam)=>{grove(t,cam);ferns.visible=hypot(cam.position.x-205,cam.position.z+528)<94}
}

// A decommissioned runner, still coupled to the feed pipe on the
// mountainside. The roof is split over the shaft to admit a strip of sky.
function turbine(block,pave,k,ivy,solid){
 const y=20.55,z=-526.85
 pave(166,180,-533.6,-520,deck,34)
 block(166,167,deck,25,-533.6,-520)
 block(167,180,deck,25,-533.6,-533.02,limestone)
 for(const [a,b] of [[-533.6,-529.12],[-524.66,-520]])block(179.32,180,deck,23.85,a,b)
 block(179.32,180,22.04,24.55,-529.12,-524.66)
 for(const [a,b] of [[167,168.4],[172,172.8],[177.68,179.4]])block(a,b,deck,24.55,-520.76,-520)
 block(167,179.4,deck,18.6,-520.76,-520,limestone)
 block(167,179.4,22.5,24.8,-520.76,-520,ivory)
 block(165.87,173.46,24.45,25.23,-533.87,-519.63)
 block(175.42,180.82,24.45,25.23,-533.87,-519.63)
 // Match each diameter separately so the low rear drum blocks the player
 // but the narrower exposed shaft still has room to walk underneath.
 block(166,174.62,19.88,21.22,-527.53,-526.17,deep,'wall')
 const drums=[[167,170,1.66,green],[169.85,170.3,1.86,deep],[171,171.22,1.04,amber],
   [172.3,172.7,1.32,green],[173.28,174.96,2.29,ink],[174.81,175.56,1.04,red],[175.55,176.19,.81,deep],[176.18,176.33,.4,amber]]
 if(solid)for(const [a,b,r] of [...drums,[175.12,175.42,2.58]]){
   const n=Math.ceil(r/.19)
   for(let i=0;i<n;i++){
     const h=r*cos(i*PI/(2*n)),w=r*sin((i+1)*PI/(2*n))
     solid(a,b,y-h,y+h,z-w,z+w)
   }
 }
 block(173.67,175.52,deck,18.21,-529.38,-524.32,limestone,'wall')
 block(167,168.18,deck,18.97,-531.84,-522.84,green,'wall')
 for(const X of [169.81,174.11,176.17])block(X,X+.11,18.6,22.5,-520.44,-520.3,green)
 const pipeRadius=.158,feeds=Array.from({length:5},(_,j)=>{
   const a=168.73+j*.53
   return [[a,17.57,-532.38],[a,22.69,-532.38],[a+.89,23.5,-532.38],[178,23.5,-532.38],[179.29,23.5,-531.07]]
 })
 if(solid){
   // Each riser has a short elbow into the same overhead run.
   const segment=([x,y,z],[X,Y,Z],n=1)=>{
     const dx=(X-x)/n,dy=(Y-y)/n,dz=(Z-z)/n,r=pipeRadius
     for(let m=0;m<n;m++)solid(x+dx*m-r,x+dx*(m+1)+r,y+dy*m-r,y+dy*(m+1)+r,z+dz*m-r,z+dz*(m+1)+r)
   }
   for(const [foot,bend,top] of feeds){
     const a=foot[0]
     solid(a-.22,a+.22,19.27,19.59,-532.62,-532.18)
     segment(foot,bend)
     segment(bend,top,5)
   }
   segment(feeds[0][2],feeds[0][3])
   segment(feeds[0][3],feeds[0][4],7)
   for(let j=0;j<7;j++){
     const u=-531.75+j*1.24
     solid(168.17,168.28,17.73,18.88,u,u+1)
   }
 }
 if(!k)return
 const {slab,beam,profile,line}=k
 // The folded hood of the entry frames the turbine like a lens.
 for(const [a,b] of [[-533.64,-529.12],[-524.66,-520]]){
   slab(179.94,180.14,23.44,23.79,a,b,red)
   slab(179.95,180.09,18.01,18.18,a,b,green)
 }
 for(const dir of [-1,1]){
   const u=z+dir*2.27
   slab(179.92,180.59,deck,21.56,u-.26,u+.26,green)
   slab(180.48,180.65,18,21.07,u-.09,u+.09,ink)
   line([[180.35,20.88,u],[180.35,22.18,u-dir*.69],[180.35,22.18,z]],.27,deep,'shell')
   line([[180.66,20.88,u],[180.66,22.18,u-dir*.69],[180.66,22.18,z]],.077,sky,'iron')
   for(let i=0;i<8;i++){
     const a=dir*(2.84+i*.34)+z
     slab(180,180.11,20.25,21.82,a,a+.18,ink,'wall')
   }
   ivy.push([180.9,25.37,u+dir*1.46,2.75,3.7+dir,'z',0,1])
 }
 profile([[179.7,22.44],[181.73,23.14],[181.98,23.71],[179.7,23.16]],-529.78,-523.82,ivory)
 slab(179.81,180.88,24.43,24.78,-533.95,-519.55,red)
 for(let j=0;j<6;j++){
   const Z=-532.93+j*2.42
   slab(167,179.32,24.02,24.48,Z,Z+.21,deep)
   beam([173.2,25.1,Z],[174.44,26.72,Z],.163,green)
   beam([174.44,26.72,Z],[175.7,25.1,Z],.163,green)
 }
 slab(174.31,174.59,26.51,26.81,-533.6,-520,red)
 for(const X of [172.51,176.76])ivy.push([X,24.43,-520.91,2.14,3.71,'x',0,-1])
 k.group('summitDetail')
 const point=(X,r,a)=>[X,y+r*sin(a),z+r*cos(a)]
 const rim=(X,R,S,c)=>{
   for(let i=0;i<36;i++){
     const a=PI*i/18,b=a+PI/18
     k.face([point(X,S,a),point(X,S,b),point(X,R,b),point(X,R,a)],c,'iron')
     k.face([point(X,R,a),point(X,R,b),point(X-.26,R,b),point(X-.26,R,a)],green,'iron')
   }
 }
 for(const [a,b,r,c] of drums){
    beam([a,y,z],[b,y,z],r,c,'iron',24)
 }
 for(const [X,r,R,c] of [[175.38,2.58,2.31,ivory],[175.42,2.36,2.29,red],[175.58,1.08,.85,amber],[176.22,.82,.76,sky]])rim(X,r,R,c)
 for(let j=0;j<18;j++){
   const a=j*PI/9
   beam(point(175.35,2.47,a),point(175.54,2.47,a),.078,ink,'iron',6,true)
   if(j===3||j===11||j===12)continue
   const v=[point(175.42,1,a),point(175.44,1,a+.33),point(175.01,2.31,a+.54),point(175.38,2.31,a+.31)]
   k.face(v,j%3?green:sky,'iron')
   k.face(v.slice().reverse(),deep,'iron')
   beam(v[1],v[2],.055,limestone)
 }
 for(const [j,pipe] of feeds.entries()){
   const a=pipe[0][0]
   line(pipe,pipeRadius,j===1?red:deep,'iron',7)
   beam([a,19.27,-532.4],[a,19.59,-532.4],.22,green,'iron',9)
 }
 for(let j=0;j<7;j++){
   const u=-531.75+j*1.24
   slab(168.17,168.23,17.73,18.88,u,u+1,deep,'iron')
   for(let m=0;m<4;m++)slab(168.23,168.28,18.35+m*.103,18.41+m*.103,u+.13,u+.87,ink)
 }
}
