import {foreground} from './foreground.js'
import {spall} from './spall.js'

const {sin,cos,PI,min,max}=Math
const ivory=0xebdfc2,bone=0xc2bca9,teal=0x448386,deep=0x214856,coal=0x293039,
      red=0xc64a31,brass=0xc28c4b,steel=0x80939a,sky=0x74b8b3
const floor=17.68
const roof=x=>x<=239.8?22.12+.239*(x-230):24.4622-.425*(x-239.8)

// The eastern observatory is balanced on three short outriggers. The
// south wall has lost its glass at eye level and looks down the river.
export function lookout(solid,k,ivy){
 const block=(a,b,y,Y,z,Z,c=ivory,m='shell',extra)=>{
   solid?.(a,b,y,Y,z,Z,extra)
   k?.slab(a,b,y,Y,z,Z,c,m)
 }
 k?.group('summit')
 // The old footings at the crest now carry a deep, open-sided approach.
 // Concrete ribs hold the rail across the gap to the new observation bay.
 block(230,244,16.91,floor,-523,-515.6,bone,'floor',{step:true})
 for(const x of [230.2,243.8]){
   block(x-.19,x+.19,floor,18.21,-523,-514,bone)
   block(x-.13,x+.13,18.21,18.83,-523,-514,teal,'iron',{cameraPass:true})
   foreground(()=>{
     for(const z of [-522.7,-519.5,-516.3]){
       block(x-.19,x+.19,18.83,21.63,z-.17,z+.17,ivory)
       k?.slab(x-.21,x+.21,21.03,21.19,z-.18,z+.18,red)
     }
   })
   block(x-.24,x+.24,21.61,21.96,-523,-513.97,deep)
   k?.slab(x-.16,x+.16,18.78,18.89,-523,-514,deep)
   k?.slab(x-.19,x+.19,17.14,17.39,-523,-515.6,teal)
   // A row of sun fins closes the approach on the exposed cliff side.
   for(let j=0;j<14;j++){
     const z=-522.86+j*.647
     k?.slab(x-.08,x+.08,18.83,21.61,z-.047,z+.047,deep)
   }
   solid?.(x-.08,x+.08,18.83,21.61,-522.91,-514.07,{cameraPass:'open'})
   ivy?.push([x,21.93,-522.99,1.54,2.23,'x',0,-1])
 }
 for(const x of [231.1,242.9]){
   block(x-.42,x+.42,-1,16.91,-521.4,-519.95,bone)
   k?.beam([x,12.11,-520],[x,16.7,-514],.47,teal,'wall')
 }
 for(const z of [-522.7,-519.5,-516.3]){
   block(230,244,21.96,22.27,z-.19,z+.19,bone)
   k?.slab(230.2,243.8,21.88,21.96,z-.123,z+.123,teal)
 }
 for(const x of [234.29,239.6])k?.slab(x,x+.099,floor,floor+.018,-522.96,-513.95,teal,'iron')
 block(230,244,16.91,floor,-515.6,-504.15,bone,'floor',{step:true})
 for(const x of [231.07,236.88,242.87]){
   block(x-.46,x+.46,-1,16.49,-514.6,-510.69,bone)
   if(!k)continue
   k.slab(x-.62,x+.62,16.19,16.92,-515.04,-504.5,deep)
   k.beam([x,9.47,-511.49],[x,16.44,-505.22],.68,bone,'shell')
   k.beam([x,11.31,-511],[x,16.27,-506.75],.34,teal,'wall')
   k.slab(x-.47,x+.47,12.11,12.58,-514.72,-510.62,red)
 }
 block(230,234.95,floor,22.1,-514,-513.31)
 block(239.05,244,floor,22.1,-514,-513.31)
 block(234.95,239.05,21.29,22.1,-514,-513.31)
 for(const x of [230,243.48]){
   block(x,x+.52,floor,22.29,-513.31,-511.06)
   block(x,x+.52,floor,18.62,-511.06,-505.01)
   block(x+.17,x+.35,19.22,19.29,-511.06,-505.01,deep,'iron',{cameraPass:true})
   block(x,x+.52,21.01,22.3,-511.06,-505.01)
   block(x,x+.52,floor,22.14,-505.01,-504.15)
 }
 block(230.52,243.48,floor,18.59,-504.76,-504.15)
 block(230.52,243.48,19.29,19.36,-504.44,-504.33,deep,'iron',{cameraPass:true})
 block(230.52,243.48,21.12,22.12,-504.76,-504.15)
 // Step the shot and camera volumes along the two slopes. Leave a
 // matching hole around the broken skylight above the rain gauge.
 for(const [l,r,z,Z] of [[229.66,238,-514.85,-503.63],[238,241.6,-514.85,-511.05],
    [238,241.6,-506.85,-503.63],[241.6,244.28,-514.85,-503.63]]){
   const n=Math.ceil((r-l)/.76)
   for(let i=0;i<n;i++){
     const x=l+i*(r-l)/n,X=x+(r-l)/n,h=roof((x+X)*.5)
     solid?.(x,X,h,h+.78,z,Z)
   }
 }
 foreground(()=>{
   solid?.(238.96,241,17.68,18.23,-509.76,-507.74)
   solid?.(239.37,240.59,18.23,21.48,-509.36,-508.14)
   solid?.(232.76,234.06,17.68,19.41,-506.56,-505.48)
   solid?.(231.22,232.47,17.68,18.82,-508.51,-507.53)
 })
 solid?.(230.51,231.49,17.68,19.19,-513.26,-510.78)
 if(!k)return
 const {slab,beam,profile,line,face}=k
 // Fulcrum-shaped flying roof, with a thin tile drip edge.
 for(const [l,r,z,Z] of [[229.66,238,-514.85,-503.63],[238,239.8,-514.85,-511.05],
   [238,239.8,-506.85,-503.63],[239.8,241.6,-514.85,-511.05],
   [239.8,241.6,-506.85,-503.63],[241.6,244.28,-514.85,-503.63]]){
   for(const [a,b,c] of [[0,.14,deep],[.14,.74,ivory],[.74,.82,teal]]){
     profile([[l,roof(l)+a],[r,roof(r)+a],[r,roof(r)+b],[l,roof(l)+b]],z,Z,c,'shell')
   }
 }
 for(const [z,Z] of [[-514,-513.31],[-504.76,-504.15]]){
   profile([[230,22.09],[244,22.09],[244,roof(244)+.05],[239.8,24.5],[230,22.19]],z,Z,bone)
   for(let i=0;i<22;i++){
     const x=231.84+i*.49
     slab(x,x+.32,22.24,roof(x)-.14,z-.015,Z+.015,deep)
   }
 }
 for(const x of [230,243.48])slab(x,x+.52,22.1,roof(x+.24),-514,-504.16,ivory)
 // Red retaining stripes climb the cheeks and return along the window.
 for(const s of [-1,1]){
   const x=237+6.7*s
   const band=points=>points.map(([u,h])=>[237+s*u,h])
   profile(band([[2.26,20.5],[3.52,20.5],[4.54,21.46],[7,21.46],[7,21.8],[4.39,21.8],[3.37,20.84],[2.26,20.84]]),-514.06,-513.99,red,'wall')
   slab(x-.32,x+.32,21.46,21.8,-513.98,-504.12,red)
   slab(x-.31,x+.31,18.46,18.61,-511.12,-505.02,teal)
   slab(x-.29,x+.29,18.62,21.01,-508.54,-508.32,bone)
   // Inward-sloping buttresses on the approach frame the entry.
   profile(band([[1.95,17.68],[2.69,17.68],[2.35,21.73],[1.72,21.73]]),-514.67,-513.28,ivory)
   profile(band([[2.24,18.2],[2.42,18.2],[2.16,21.37],[1.97,21.37]]),-514.7,-514.67,deep)
   for(let j=0;j<3;j++){
     const a=237+s*(5.1+j*.45)
     slab(a-.14,a+.14,18.55,20.72,-514.08,-513.99,deep)
     for(let n=0;n<6;n++)slab(a-.14,a+.14,18.65+n*.34,18.72+n*.34,-514.16,-514.07,teal)
   }
   ivy.push([x-.48*s,roof(x)+.55,-514.88,2.08,s<0?2.87:1.42,'x',0,-1])
   ivy.push([x,roof(x)+.61,-503.58,1.74,3.57,'x',0,1])
 }
 slab(234.37,239.63,21.29,21.58,-514.93,-513.29,teal)
 slab(235.04,238.96,21.11,21.31,-514.33,-513.31,coal)
 slab(230,244,17.12,17.34,-504.15,-504.1,teal)
 slab(230.33,243.67,21.46,21.8,-504.17,-504.12,red)
 for(const h of [18.5,21.09])slab(230.5,243.5,h,h+.114,-504.85,-503.99,teal)
 for(let i=0;i<=6;i++){
   const x=230.55+i*2.15
   beam([x,18.56,-504.46],[x,21.16,-504.16],.091,deep)
 }
 // Vary the missing sections from pane to pane. Thin bright edges and
 // bifurcated cracks distinguish the fragments from the darker frames.
 for(const [x,d,w,h] of [[230.55,1,1.81,1.58],[232.7,1,.44,.61],
   [241.3,-1,.51,.72],[243.45,-1,1.93,1.19],[241.3,1,.48,.43]]){
   const p=(u,v,off=0)=>[x+w*u*d,21.1-h*v,-504.16-h*v*.121+off]
   const edge=[p(0,1),p(.19,.76),p(.17,.48),p(.52,.39),p(.6,.21),p(.84,.18),p(1,0)]
   for(let j=1;j<edge.length;j++){
     const t=[p(0,0),edge[j-1],edge[j]]
     face(t,j%3?0x5d8d8e:0x709d98,'iron')
     face(t.reverse(),j%3?0x56767a:0x729392,'iron')
   }
   line(edge,.014,sky)
   for(const side of [-.014,.014]){
     line([p(.17,.48,side),p(.27,.18,side),p(.57,0,side)],.012,bone)
     beam(p(.27,.18,side),p(0,.09,side),.012,bone)
   }
 }
 for(const z of [-511.12,-506.84]){
   line([[230.4,roof(230.4)-.09,z],[239.8,24.41,z],[243.62,roof(243.62)-.07,z]],.24,deep,'wall')
   ivy.push([z< -508.6?238.26:240.84,24.39,z,1.04,1.76,'x',0,z< -508.6?1:-1])
 }
 // Three cup anemometer on a short offset weather mast.
 const mx=232.17,mz=-510.45
 beam([mx,22.93,mz],[mx,27.39,mz],.097,coal,'iron',8)
 for(const y of [23.52,24.7,26.47,27.35])beam([mx,y,mz],[mx,y+.16,mz],.177,brass,'iron',8,true)
 for(let i=0;i<3;i++){
   const a=i*PI*2/3+.38,x=mx+1.37*cos(a),z=mz+1.37*sin(a)
   beam([mx,27.33,mz],[x,27.33,z],.062,deep)
   beam([x,27.33,z],[x+.33*sin(a),27.33,z-.33*cos(a)],.28,red,'iron',8,true)
   beam([x,23.23+.32*cos(a),z],[mx,24.71,mz],.052,deep)
 }

 k.group('summitDetail')
 // A brass wind rose surrounds the six petals of the suspended gauge.
 const centre=[239.98,-508.75]
 const polar=(a,r,y)=>[centre[0]+cos(a)*r,y,centre[1]+sin(a)*r]
 const hub=(r,y,Y,c,m='iron')=>beam(polar(0,0,y),polar(0,0,Y),r,c,m,12,true)
 for(let i=0;i<24;i++){
   const a=i*PI/12
   const r=i%3?1.61:2.09
   face([polar(a-.045,1.28,17.701),polar(a,r,17.701),polar(a+.045,1.28,17.701)].reverse(),i%6?teal:red,'iron')
   beam(polar(a,1.29,17.697),polar(a+PI/12,1.29,17.697),.028,brass)
 }
 foreground(()=>{
   hub(1.17,floor,17.92,deep,'wall')
   hub(1.06,17.91,18.11,ivory,'shell')
   hub(.87,18.09,18.23,teal)
   hub(.57,18.21,18.4,brass)
   hub(.42,18.4,19.03,coal)
   hub(.61,19.02,19.16,brass)
   for(let i=0;i<6;i++){
     const a=i*PI/3,t=a+PI/3
     const q=polar(a,.46,19.84),p=polar(t,.46,19.84)
     face([polar(0,0,19.13),q,p],i%2?0x278380:0x5eb4a9,'iron')
     face([polar(0,0,20.62),p,q],i%2?0x91dcd5:0xc1ede1,'iron')
     line([polar(a,.44,19.14),polar(a,.78,19.63),polar(a,.63,20.54),polar(a,.19,21.12)],.055,brass,'iron',6)
     beam(polar(a,.167,21.11),polar(a,.059,21.3),.063,brass,'iron',6)
     beam(polar(a,.93,18.1),polar(a,.96,18.17),.074,coal,'iron',6,true)
   }
   hub(.216,21.18,21.37,deep)
   hub(.11,21.35,21.69,brass)
   // A chipped enamel field scope, still trained on the mouth of the river.
   const tx=233.41,tz=-506.02
   for(let i=0;i<3;i++){
     const a=i*PI*2/3+.46,x=tx+.7*cos(a),z=tz+.7*sin(a)
     beam([x,17.68,z],[tx,18.93,tz],.077,steel,'iron',6)
     beam([x,17.68,z],[x,17.8,z],.097,coal,'iron',6,true)
     beam([x,17.68,z],[tx+.41*cos(a),18.17,tz+.41*sin(a)],.089,teal,'iron',6)
   }
   beam([tx,18.83,tz],[tx,18.99,tz],.263,brass,'iron',10)
   beam([tx-.19,19.09,tz],[tx+.19,19.09,tz],.147,coal,'iron',10,true)
   const axis=u=>[tx-.24*u,19.19+.067*u,tz+.966*u]
   for(const [a,b,r,c] of [[-.96,-.78,.087,coal],[-.78,-.58,.105,brass],[-.58,.03,.134,teal],
     [.02,.53,.172,ivory],[.31,.44,.179,red],[.53,.82,.21,deep],[.81,.87,.22,brass],[.87,.89,.179,sky]]){
     beam(axis(a),axis(b),r,c,'iron',10,true)
   }
   line([[tx-.19,19.09,tz],[tx-.32,19.02,tz],[tx-.37,18.88,tz-.49]],.035,brass,'iron',6)
   beam([tx-.37,18.88,tz-.49],[tx-.38,18.83,tz-.62],.067,coal,'iron',6,true)
   // Torn vinyl, stripped instrument rack and a last stack of weather strips.
   for(const x of [231.41,232.25]){
     slab(x-.066,x+.066,floor,18.17,-508.43,-507.62,coal)
     beam([x,18.22,-508.34],[x,18.86,-508.51],.074,steel)
   }
   slab(231.29,232.39,18.09,18.22,-508.46,-507.59,teal)
   slab(231.36,232.32,18.22,18.34,-508.39,-507.68,0x994431,'wall')
   slab(231.44,232.23,18.32,18.87,-508.51,-508.37,0xb45839,'wall')
 })
 slab(230.51,231.47,17.68,19.03,-513.24,-510.88,teal)
 slab(230.51,231.56,19.03,19.19,-513.24,-510.86,bone)
 for(let j=0;j<3;j++){
   const z=-513.13+j*.72
   slab(231.47,231.52,17.89,18.89,z,z+.62,coal)
   for(let i=0;i<4;i++){
     const y=17.94+i*.23
     if(i+j===4)continue
     slab(231.51,231.54,y,y+.188,z+.028,z+.59,steel)
     slab(231.54,231.57,y+.055,y+.107,z+.24,z+.41,deep)
   }
 }
 for(let j=0;j<4;j++){
   const z=-512.01+j*.14
   beam([230.85,19.27,z],[231.41,19.27,z],.069,ivory,'iron',8,true)
   beam([231.11,19.27,z],[231.18,19.27,z],.078,red,'iron',8)
 }
 ivy.push([232.81,22.48,-513.23,1.6,2.85,'x',0,1])
 ivy.push([243.43,21.09,-510.46,1.44,1.94,'z',0,-1])
 spall(k,242.73,floor,-509.62,.53,1.27,15,.24)
 spall(k,231.76,floor,-510.49,.93,.58,11,.19,.15)
}
