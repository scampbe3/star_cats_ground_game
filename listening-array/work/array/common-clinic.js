// Night Dispensary. The long axis of the ward follows the planting beds.
// Coordinates here are local to the clinic, with +Z facing the village.
import {foreground} from './foreground.js'
import {incline,handrail} from './incline.js'
import {random} from './highland-stone.js'

const {PI,sin,cos,min,max}=Math
const X=-496,Y=7.45,Z=-22,deck=.69
const white=0xf1e2c9,ash=0xb3aa97,clay=0xbf5138,teal=0x377578,patina=0x235056,
 ink=0x1b2c31,iron=0x435354,brass=0xc48a43,bronze=0x915728,linen=0xe7ce92,
 lamp=0xffd479,cream=0xffeead,moss=0x7c9f42
const at=([x,y,z])=>[X+x,Y+y,Z+z]
const step={step:true}
const rail={cameraPass:true}

export function commonClinic(solid,k,ivy){
 k?.group('plainCommon')
 const bounds=(l,r,b,t,n,s)=>[X+l,X+r,Y+b,Y+t,Z+n,Z+s]
 const hit=(l,r,b,t,n,s,opts)=>solid?.(...bounds(l,r,b,t,n,s),opts)
 const box=(l,r,b,t,n,s,c,m='iron')=>k?.slab(...bounds(l,r,b,t,n,s),c,m)
 const block=(l,r,b,t,n,s,c,m='wall',opts)=>{
   hit(l,r,b,t,n,s,opts)
   box(l,r,b,t,n,s,c,m)
 }
 const face=(points,c,m='iron')=>k?.face(points.map(at),c,m)
 const bar=(a,b,r,c,n=6,m='iron')=>k?.beam(at(a),at(b),r,c,m,n,true)
 const line=(p,r,c,n=6)=>k?.line(p.map(at),r,c,'iron',n)
 const post=(x,z,b,t,r,c,n=8,m='iron')=>bar([x,b,z],[x,t,z],r,c,n,m)
 const rand=random(93531)
 const vine=(x,y,z,w,h,side='x',d=1)=>ivy.push([...at([x,y,z]),w,h,side,0,d,{seed:Math.floor(rand(210,9592))}])
 const tools={hit,box,bar,face,line,post,rand,vine,k}

 // The ward and greenhouse are connected by a full-height passage.
 block(-4,8.94,-.44,deck,-6.42,1.42,ash,'floor',step)
 block(-4,7.5,-.44,deck,1.42,2.84,ash,'floor',step)
 // Fill the quadrant under the panoramic window.
 const curve=[[7.5,deck,1.42]]
 for(let i=0;i<=4;i++)curve.push([7.5+1.44*sin(i*PI/8),deck,1.42+1.42*cos(i*PI/8)])
 face(curve,ash,'floor')
 hit(7.5,8.94,-.44,deck,1.42,2.84,step)
 block(-4,3.1,-.44,deck,2.84,5.35,white,'floor',step)
 block(-3.96,8.94,deck,4.43,-6.37,-6.09,white)
 block(8.66,8.94,deck,4.43,-6.11,1.42,white)
 block(-4,-3.72,deck,4.43,-6.16,-4.34,white)
 block(-4,-3.72,deck,4.43,-1.59,2.84,white)
 block(-4,-3.72,3.71,4.43,-4.34,-1.59,white)
 block(-3.79,-.83,deck,4.43,2.55,2.84,teal)
 block(1.83,3.3,deck,4.43,2.55,2.84,teal)
 block(-.83,1.83,3.61,4.43,2.55,2.84,teal)
 block(-9.52,-4,-.44,deck,-5.74,2.36,ash,'floor',step)
 // Broad masonry sills support the garden ribs on three sides.
 for(const [l,r,n,s] of [[-9.54,-4,-5.77,-5.56],[-9.54,-9.32,-5.56,2.19],[-9.54,-4,2.16,2.38]]){
   block(l,r,deck,1.1,n,s,white)
   hit(l,r,1.1,2.86,n,s)
 }
 hit(-9.54,-4,2.61,3.65,-5.72,-4.86)
 hit(-9.54,-4,3.61,4.35,-4.86,.96)
 hit(-9.54,-4,2.61,3.65,.96,2.34)
 hit(-4.27,9.19,4.4,5.45,-6.6,3.1)
 hit(-4.54,3.25,3.83,4.44,3.1,5.68)
 hit(5.14,7.63,5.44,6.68,-5.15,-3.85)
 // Keep the open approach and the centre of the ward free for Rose.
 hit(-4.43,-3.83,-.23,3.85,2.75,5.69)
 hit(1.71,3.08,deck,deck+.93,5.23,5.33,rail)
 hit(2.98,3.08,deck,deck+.93,3.28,5.28,rail)
 hit(-3.51,-1.12,deck,1.67,3.11,3.82)
 hit(-5.52,-4.18,-.28,1.16,2.37,3.18)
 hit(-7.83,-5.98,0,1.14,2.36,2.98)
 hit(-8.33,-4.27,deck,1.78,-5.56,-4.65)
 hit(-9.33,-8.44,deck,1.53,-5.48,1.97)
 hit(-8.39,-4.2,deck,1.74,.87,2.16)
 foreground(()=>{
   hit(-3.69,-2.33,deck,1.85,-1.28,1.64)
   hit(-2.1,2.82,deck,3.37,-6.09,-5.02)
   hit(2.98,7.95,deck,3.51,-6.09,-5.47)
   hit(4.46,6.86,deck,1.7,-1.48,-.38)
   hit(6.84,7,deck,3.06,-1.45,-1.29)
   hit(1.8,3.55,deck,1.72,.2,1.16)
   hit(8.02,8.66,deck,2.24,-4.86,-1.74)
 })
 // The wing curves around the ward. A separate shell on either side
 // of the glazing lets each pane light the room as well as the street.
 bayWindow(tools)
 const rise=z=>.03+(9.5-z)*(deck-.03)/4.15
 hit(-.77,1.77,-.18,deck,5.35,9.5,incline('z',Z+9.5,Z+5.35,Y+.03,Y+deck))
 for(const x of [-.77,1.77]){
   handrail(solid,at([x,deck+.93,5.35]),at([x,.96,9.5]),.046,1.08)
   for(const z of [5.35,6.71,8.07,9.43]){
     const h=rise(z)
     post(x,z,h-.1,h+.934,.032,bronze)
     post(x,z,h-.01,h+.13,.059,brass)
   }
   const end=x<0?-1:1,u=x+end*.049
   const side=[[u,-.26,9.5],[u,-.26,5.35],[u,deck,5.35],[u,.03,9.5]]
   face(x<0?side.reverse():side,ash,'wall')
   line([[x,deck+.93,5.09],[x,deck+.93,5.35],[x,.96,9.5],[x,.91,9.61],[x,.75,9.61]],.042,brass,8)
 }
 if(!k)return
 face([[-.819,.03,9.5],[1.819,.03,9.5],[1.819,deck,5.35],[-.819,deck,5.35]],white,'floor')
 box(-.82,1.82,-.24,.03,9.47,9.5,ash,'wall')
 for(let j=0;j<15;j++){
   const z=5.5+j*.274
   bar([-.708,rise(z),z],[1.708,rise(z),z],.014,j%5?ash:bronze,4)
 }
 for(const x of [-.69,1.69])bar([x,.033,9.5],[x,deck+.003,5.35],.02,brass,4)

 cap(tools)
 porch(tools)
 garden(tools)
 foreground(()=>ward(tools))
}

function bayWindow({hit,box,face,bar,k}){
 // Straight sunbreakers over the eastern beds, turning around the corner.
 const points=Array.from({length:5},(_,i)=>[3.3+i*1.05,2.84])
 for(let j=1;j<=4;j++){
   const a=j*PI/8
   points.push([7.5+1.44*sin(a),1.42+1.42*cos(a)])
 }
 for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i]
   const w=Math.hypot(u-x,v-z),dx=(z-v)/w,dz=(u-x)/w
   const p=(t,h,d=0)=>[x+(u-x)*t+dx*d,h,z+(v-z)*t+dz*d]
   const a=p(0,0,-.23),b=p(1,0,-.23)
   hit(min(x,a[0]),max(u,b[0]),.0,4.43,min(v,b[2]),max(z,a[2]))
   if(!k)continue
   for(const [lo,hi,c,d] of [[-.12,.31,iron,-.014],[.31,1.32,white,.02],[1.32,1.45,brass,.09],
     [1.45,4,ink,0],[4,4.43,white,.02]]){
     const A=p(0,lo,d),B=p(1,lo,d),C=p(1,hi,d),D=p(0,hi,d)
     const E=p(0,lo,-.23),F=p(1,lo,-.23),G=p(1,hi,-.23),H=p(0,hi,-.23)
     face([A,B,C,D],c,'wall');face([F,E,H,G],c,'wall')
     face([A,E,F,B],c);face([D,C,G,H],c);face([B,F,G,C],c);face([E,A,D,H],c)
   }
   for(const d of [.012,-.241]){
     for(const [lo,hi,c] of [[1.53,3.16,i===3?0xffc169:0xffd482],[3.21,3.92,0xf59a4e]]){
       const q=[p(.046,lo,d),p(.954,lo,d),p(.954,hi,d),p(.046,hi,d)]
       face(d>0?q:q.reverse(),c,'window')
     }
   }
   if(i<7){
     const section=[[1.34,.024],[1.34,.17],[3.62,.65],[3.94,.62],[4.02,.48],[4.02,.02]]
     for(const t of [.88,.99]){
       const q=section.map(([h,d])=>p(t,h,d))
       face(t<.9?q:q.reverse(),t<.9?white:ash,'wall')
     }
     for(let j=1;j<section.length;j++){
       const [h,d]=section[j-1],[H,D]=section[j]
       face([p(.88,h,d),p(.99,h,d),p(.99,H,D),p(.88,H,D)],j===1?ash:white,'wall')
     }
     bar(p(.938,1.29,.16),p(.938,1.58,.22),.09,bronze)
   }
 }
 if(!k)return
 for(let i=0;i<4;i++){
   const x=3.61+1.07*i
   box(x,x+.34,.43,.92,2.859,2.89,ink)
   for(let j=0;j<3;j++)box(x,x+.34,.48+j*.14,.524+j*.14,2.89,2.953,iron)
 }
}

function cap({box,bar,post,line,face,vine,k}){
 // Cast shell with the same vermilion band as the village houses.
 const ring=(h,r)=>{
   const q=[]
   for(const [x,z,start] of [[7.5,1.42,0],[7.5,-5.1,PI*.5],[-3,-5.1,PI],[-3,1.42,1.5*PI]]){
     for(let j=0;j<7;j++){
       const a=start+j*PI/12
       q.push([x+r*sin(a),h,z+r*cos(a)])
     }
   }
   return q
 }
 let before=ring(4.39,1.67)
 face(before.slice().reverse(),ash,'wall')
 for(const [h,r,c] of [[4.47,1.72,bronze],[4.71,1.72,white],[4.965,1.72,clay],
    [5.17,1.7,white],[5.335,1.63,white],[5.43,1.52,white],[5.45,1.36,white]]){
   const next=ring(h,r)
   before.forEach((a,i)=>{
     const j=(i+1)%before.length
     face([a,before[j],next[j],next[i]],c,'wall')
   })
   before=next
 }
 face(before,ash,'floor')
 // A short handrail protects the service end of the roof.
 line([[4.59,6.18,-.43],[7.86,6.18,-.43],[8.3,6.18,-.9],[8.3,6.18,-4.68],[7.85,6.18,-5.25],[4.59,6.18,-5.25]],.038,brass)
 for(const x of [4.59,6.3,7.85])for(const z of [-.43,-5.25])post(x,z,5.43,6.2,.038,iron)
 for(const z of [-.9,-2.7,-4.68])post(8.3,z,5.43,6.2,.038,iron)
 box(5.14,7.63,5.44,6.68,-5.15,-3.85,patina,'wall')
 box(5.06,7.71,6.57,6.72,-5.22,-3.75,ash,'wall')
 box(5.29,7.48,5.55,6.45,-3.86,-3.78,ink)
 for(let j=0;j<6;j++)box(5.31,7.46,5.61+.131*j,5.66+.131*j,-3.81,-3.7,teal)
 for(const [x,z] of [[-1.2,-4.64],[-.57,-4.18]]){
   line([[5.18,5.89,z],[x+.4,5.89,z],[x,6.21,z],[x,6.55,z]],.127,bronze,8)
   post(x,z,6.49,6.8,.186,teal)
   post(x,z,6.77,6.86,.28,ash)
 }
 for(const x of [1.06,3.04])box(x,x+.11,5.42,5.9,-4.72,-4.1,iron)
 for(let i=0;i<3;i++){
   const z=-4.65+i*2.15
   box(8.93,8.99,1.88,3.64,z,z+1.74,patina)
   for(let j=0;j<3;j++){
     const s=z+j*.55+.07
     box(8.99,9.01,1.99,3.54,s,s+.49,0xe5a45b,'window')
     box(8.99,9.16,1.79,1.9,s,s+.51,ash,'wall')
   }
 }
 for(let i=0;i<7;i++){
   const x=-3.43+i*1.69
   box(x,x+1.28,2.98,3.98,-6.436,-6.36,patina)
   box(x+.06,x+1.22,3.08,3.88,-6.45,-6.432,i%3?lamp:0xfaab56,'window')
   for(const h of [3.36,3.64])box(x,x+1.28,h,h+.043,-6.58,-6.448,iron)
 }
 for(const x of [-3.38,-2.7]){
   line([[x,5.55,-4.5],[x,5.55,-6.85],[x,5.39,-7.01],[x,.12,-7.01]],.096,bronze,8)
   for(const y of [.5,1.93,4.01])box(x-.127,x+.127,y,y+.113,-7.13,-6.33,iron)
 }
 vine(-.5,5.37,3.06,1.56,1.32)
 vine(.57,5.37,3.09,1.18,1.02)
 vine(7.03,5.4,3.05,1.03,.8)
 vine(9.13,5.38,-.51,1.9,2.14,'z')
 vine(.4,5.42,-6.71,2.56,2.3,'x',-1)
 vine(6.3,5.42,-6.71,1.71,1.7,'x',-1)
}

function porch({box,bar,post,line,face,vine,k}){
 // Continuous rolled edge over the seat, with a backlit enamel lantern.
 const points=[[-4.43,-.23],[-4.43,3.33],[-4.4,3.71],[-4.29,4.04],[-4.02,4.31],[-3.62,4.44],
   [2.92,4.44],[3.23,4.36],[3.39,4.16],[3.44,3.83],[-3.45,3.83],[-3.69,3.75],[-3.83,3.51],[-3.83,-.23]]
 k.profile(points.map(([x,y])=>[X+x,Y+y]),Z+2.75,Z+5.69,white,'wall')
 // Fins and pockets for the two halves of the sliding door.
 for(const [l,r] of [[-3.77,-.86],[1.84,3.24]])for(let x=l;x<r;x+=.134)box(x,x+.05,deck,3.82,2.83,2.9,patina)
 for(const [l,r] of [[-1.73,-.83],[1.83,2.73]]){
   box(l,r,deck,3.63,2.92,3.06,ink)
   box(l+.045,r-.045,deck+.06,3.56,3.057,3.098,teal,'wall')
   for(let i=1;i<6;i++){
     const x=l+i*.144
     box(x,x+.02,deck+.17,3.41,3.097,3.132,patina)
   }
   const u=l<0?r-.13:l+.13
   box(u-.066,u+.066,1.71,2.17,3.12,3.18,brass)
   bar([u,1.78,3.24],[u,2.1,3.24],.03,ink)
   for(const h of [1.78,2.1])bar([u,h,3.16],[u,h,3.24],.033,brass)
 }
 box(-1.74,2.74,3.55,3.73,2.81,3.144,bronze)
 box(-.726,1.726,3.571,3.645,3.14,3.16,lamp,'lamp')
 box(-.83,1.83,deck,deck+.024,2.52,2.89,brass)
 box(-.83,1.83,deck+.024,deck+.031,2.59,2.8,ink)
 const x=-2.68,z=4.48,h=3.05
 post(x,z,h+.38,3.84,.041,bronze)
 post(x,z,3.69,3.83,.18,brass,10)
 const radius=[.13,.33,.39,.375,.29,.13]
 const sphere=(i,j)=>[x+radius[j]*cos(i*PI/8),h-.361+j*.144,z+radius[j]*sin(i*PI/8)]
 for(let i=0;i<16;i++){
   for(let j=0;j<5;j++){
     face([sphere(i,j),sphere(i,j+1),sphere(i+1,j+1),sphere(i+1,j)],j===0?lamp:j===4?0xffb44e:cream,'lamp')
   }
   if(i%4===0)line(radius.map((r,j)=>sphere(i,j)),.021,bronze)
   bar(sphere(i,2),sphere(i+1,2),.022,brass)
 }
 post(x,z,h+.34,h+.401,.183,brass,10)
 post(x,z,h-.421,h-.349,.141,bronze,10)
 // Painted metal slats worn through to the primer.
 for(let i=0;i<4;i++){
   box(-3.44,-1.19,deck+.422,deck+.482,3.17+i*.137,3.293+i*.137,i===3?0x589389:teal,'wall')
   box(-3.44,-1.19,deck+.515+i*.141,deck+.639+i*.141,3.147,3.201,i===1?teal:0x52958e,'wall')
 }
 for(const u of [-3.51,-1.12]){
   for(const v of [3.19,3.68])post(u,v,deck,deck+.678,.04,iron)
   line([[u,deck+.94,3.15],[u,deck+.69,3.24],[u,deck+.69,3.69],[u,deck+.44,3.72]],.039,brass)
   bar([u,deck+.42,3.11],[u,deck+.42,3.74],.044,iron)
   bar([u,deck+.42,3.37],[u+(u< -2?.44:-.44),deck+.42,3.37],.044,iron)
 }
 for(const u of [-2.96,-1.66])post(u,3.13,deck+.38,deck+1.06,.053,iron)
 // An overnight case, left on the bench under the light.
 box(-3.18,-2.58,1.172,1.52,3.27,3.63,0x8a482b,'wall')
 box(-3.2,-2.56,1.49,1.59,3.25,3.65,clay,'wall')
 for(const u of [-3.073,-2.73])box(u,u+.044,1.4,1.555,3.625,3.67,brass)
 line([[-3.004,1.59,3.45],[-3.004,1.68,3.45],[-2.75,1.68,3.45],[-2.75,1.59,3.45]],.02,bronze)
 for(let i=0;i<3;i++)box(-3.79,-3.751,1.51+i*.126,1.569+i*.126,4.09,4.89,i?brass:lamp,i?'iron':'lit')
 box(-3.851,-3.789,1.45,1.89,4.036,4.94,patina)
 for(const x of [-.63,1.63])box(x-.055,x+.055,.331,.492,5.349,5.38,lamp,'lamp')
 // Close the ramp-side edge of the porch.
 for(const u of [1.77,3.03])post(u,5.28,deck,deck+.93,.043,iron)
 post(3.03,3.33,deck,deck+.93,.043,iron)
 line([[1.77,deck+.93,5.28],[3.03,deck+.93,5.28],[3.03,deck+.93,3.33]],.043,brass)
 vine(-3.67,4.28,5.59,1.35,2.15)
}

function herb({face,bar,rand},x,y,z,s,tint){
 const leafColor=rand()<.55?moss:0xa4b548
 for(let i=0;i<7;i++){
   const a=i*2.4+x,v=s*rand(.22,.4),h=s*rand(.27,.58)
   const p=(u,b,r)=>[x+v*(u*cos(a)-r*sin(a)),y+b*h,z+v*(u*sin(a)+r*cos(a))]
   const q=[p(0,0,0),p(.48,.69,.31),p(1,1,0),p(.58,.51,-.32)]
   face(q,i%2?leafColor:0x506d39);face(q.reverse(),i%2?0x6a873b:leafColor)
 }
 for(let i=0;i<3;i++){
   const a=i*2.095+z,u=x+.17*s*cos(a),v=z+.17*s*sin(a),h=y+rand(.53,.82)*s
   bar([x,y,z],[u,h,v],.013*s,moss,4)
   for(let j=0;j<5;j++){
     const a=j*2.4
     const q=[[u,h-.13*s,v],[u+s*.039*cos(a)-s*.05*sin(a),h,v+s*.039*sin(a)+s*.05*cos(a)],
       [u+s*.08*cos(a),h+.08*s,v+s*.08*sin(a)],
       [u+s*.039*cos(a)+s*.05*sin(a),h,v+s*.039*sin(a)-s*.05*cos(a)]]
     face(q,tint);face(q.reverse(),tint)
   }
 }
}

function garden(tools){
 const {box,bar,post,line,face,vine,k}=tools
 // Salvaged panes over arched ribs. The lower vents are open, so the
 // herbs remain visible from the road and sunlight reaches the beds.
 const profile=[[2.29,1.1],[2.29,2.61],[2.2,3.12],[1.96,3.6],[1.59,3.99],[1.13,4.24],[.62,4.34],
    [-3.98,4.34],[-4.51,4.24],[-5,3.97],[-5.36,3.57],[-5.58,3.1],[-5.66,2.61],[-5.66,1.1]]
 const rib=x=>profile.map(([z,y])=>[x,y,z])
 for(let i=0;i<=6;i++){
   const x=-9.43+i*.912
   const pts=rib(x)
   line(pts,.058,i%3?iron:bronze,6)
   for(const j of [0,1,3,6,7,11,12])bar([x-.058,pts[j][1],pts[j][2]],[x+.058,pts[j][1],pts[j][2]],.077,brass)
   if(i===6)break
   const right=rib(x+.912)
   for(let j=0;j<profile.length-1;j++){
     if(j===0||i===1&&j===2||i===5&&j===5)continue
     const pane=[pts[j],right[j],right[j+1],pts[j+1]]
     const shade= j===12?(i===1?0xffcf7a:0xeaa362):j===6?0x65a1a3:[0x72969a,0xbdd0c2,0x648587,0x8abbab,0x789b9c][(j+i*3)%5]
     face(pane,shade,j===12?'window':'iron')
     face(pane.reverse(),j===12?0xe69754:0x7d9994,j===12?'window':'iron')
     if(j>0&&j<5&&(i===1||i===4)){
       const [a,h,b]=pts[j],[u,y,z]=pts[j+1]
       face([[a+.075,h,b+.016],[a+.175,h,b+.016],[u+.33,y,z+.016],[u+.226,y,z+.016]],0xc0ded2)
     }
   }
 }
 for(const [z,y] of profile)bar([-9.46,y,z],[-3.95,y,z],.042,iron)
 for(const h of [1.45,2.18])bar([-9.48,h,2.295],[-4,h,2.295],.029,brass)
 for(let i=0;i<=6;i++){
   const z=-5.65+i*1.32
   post(-9.43,z,1.08,i===0||i===6?2.61:i===1||i===5?4.23:4.34,.05,iron)
 }
 for(const h of [1.45,2.17,2.61])bar([-9.43,h,-5.68],[-9.43,h,2.29],.04,brass)
 for(const x of [-8.54,-6.71,-4.9]){
   post(x,-2.1,3.46,4.34,.025,bronze)
   bar([x,3.44,-3.36],[x,3.44,-.64],.096,iron)
   bar([x,3.385,-3.32],[x,3.385,-.68],.076,cream,6,'lamp')
 }
 // Three benches surround a clear garden aisle.
 for(const [l,r,z,v] of [[-8.33,-4.27,-5.56,-4.65],[-9.33,-8.44,-5.48,1.97],[-8.39,-4.2,.87,2.16]]){
   box(l,r,deck+.12,1.43,z,v,teal,'wall')
   box(l-.057,r+.057,1.38,1.52,z-.049,v+.049,brass)
   box(l+.06,r-.06,1.52,1.54,z+.046,v-.046,0x523f30)
   for(const x of [l+.09,r-.09])for(const d of [z+.1,v-.1])post(x,d,deck,1.38,.074,iron)
   const n=Math.round(max(r-l,v-z)*2.1)
   for(let i=0;i<n;i++){
     const t=(i+.5)/n,x=l+(r-l)*(n>11?.5:t),u=z+(v-z)*(n>11?t:.5)
     herb(tools,x,1.52,u,1.13+.44*sin(i*3.9),[0xffc036,0xbf8fdb,0xf7dbdb,0xc45f39][i%4])
   }
 }
 // Outdoor scrub sink and separate water heater, with a fill pail.
 box(-7.83,-5.98,.84,1.02,2.35,2.98,white,'wall')
 box(-7.71,-6.12,1.016,1.034,2.46,2.88,ink)
 box(-7.66,-6.18,1.033,1.051,2.48,2.87,0x537b80)
 for(const x of [-7.65,-6.15])for(const z of [2.45,2.9])post(x,z,-.17,.85,.054,iron)
 line([[-6.92,.95,2.42],[-6.92,1.4,2.42],[-6.92,1.51,2.54],[-6.92,1.51,2.7],[-6.92,1.4,2.7]],.042,brass)
 for(const x of [-7.39,-6.5]){
   post(x,2.42,1.02,1.23,.035,brass)
   bar([x-.12,1.23,2.42],[x+.12,1.23,2.42],.033,clay)
 }
 line([[-6.89,.84,2.62],[-6.89,.34,2.62],[-6.89,.25,2.52],[-6.89,.25,2.28]],.071,bronze)
 box(-7.64,-7.28,1.026,1.056,2.45,3.024,linen)
 box(-7.64,-7.28,.53,1.045,2.99,3.026,linen)
 for(const y of [.62,.71])box(-7.64,-7.28,y,y+.035,3.022,3.034,clay)
 post(-6.2,3.23,-.055,.38,.234,ash,10)
 post(-6.2,3.23,.35,.416,.256,iron,10)
 post(-6.2,3.23,.412,.422,.216,patina,10)
 box(-5.52,-4.18,-.16,1.16,2.37,3.18,patina,'wall')
 box(-5.46,-4.24,.09,1.08,3.17,3.224,teal,'wall')
 for(let y=.2;y<.73;y+=.13)box(-5.33,-4.91,y,y+.036,3.22,3.27,ink)
 box(-4.77,-4.36,.78,.949,3.22,3.26,ink)
 box(-4.72,-4.57,.81,.91,3.26,3.27,lamp,'lit')
 line([[-4.68,1.16,2.77],[-4.68,2.06,2.77],[-4.59,2.16,2.77],[-3.96,2.16,2.77]],.066,brass)
 for(const [x,z] of [[-5.62,3.48],[-8.77,2.8],[2.29,4.24]]){
   const y=x<0?0:deck
   post(x,z,y,y+.437,.267,clay,9,'wall')
   post(x,z,y+.42,y+.492,.29,bronze,9)
   herb(tools,x,y+.48,z,1.18,0xf3d282)
 }
 vine(-4.4,3.69,1.96,.81,1.36)
 vine(-8.93,3.42,2.03,1.22,1.46)
 vine(-9.36,4.2,-2.89,1.27,1.79,'z',-1)
}

function ward({box,bar,line,post,face,rand}){
 // Recessed dispensary shelves, amber glass bottles and folded towels.
 const bottle=(x,y,z,r,h,c)=>{
   post(x,z,y,y+h,r,c,6)
   post(x,z,y+h,y+h+.052,r*.59,brass,6)
   post(x,z,y+.045,y+.13,r*1.02,linen,6)
 }
 box(-2.1,2.82,deck,3.37,-6.09,-5.31,patina,'wall')
 box(-2.03,2.75,1.6,3.25,-5.32,-5.294,ink)
 for(let i=0;i<4;i++){
   const x=-2.025+i*1.189
   for(let j=0;j<3;j++){
     const y=deck+.065+j*.271
     box(x,x+1.154,y,y+.245,-5.314,-5.26,teal,'wall')
     box(x+.45,x+.73,y+.121,y+.159,-5.26,-5.206,brass)
   }
   box(x,x+.045,1.6,3.22,-5.308,-5.08,teal)
   for(let j=0;j<3;j++){
     const y=1.615+j*.514
     box(x,x+1.167,y,y+.066,-5.32,-5.02,i%2?ash:white,'wall')
     if((i+j)%4===0){
       for(let u=0;u<3;u++)box(x+.23,x+.94,y+.069+u*.111,y+.177+u*.111,-5.286,-4.975,u===1?teal:white)
     }else for(let u=0;u<4;u++){
       if(rand()<.16)continue
       bottle(x+.19+.258*u,y+.067,-5.125,.08,rand(.181,.31),[0xde9042,0x55aa99,0xece7ce,0xa55539][u])
     }
   }
 }
 box(-2.04,2.74,3.155,3.198,-5.29,-5.04,lamp,'lamp')
 // Examination table, adjustable head end, drip stand and wall scope.
 for(const x of [4.66,6.66])for(const z of [-1.31,-.56]){
   post(x,z,deck+.07,1.35,.056,iron)
   bar([x-.066,deck+.106,z],[x+.066,deck+.106,z],.105,ink,8)
 }
 box(4.46,6.86,1.33,1.48,-1.48,-.38,teal,'wall')
 box(4.51,6.79,1.48,1.648,-1.43,-.43,white,'wall')
 box(4.55,5.31,1.636,1.7,-1.433,-.423,0x869f9f)
 box(6.21,6.73,1.648,1.79,-1.32,-.54,linen)
 for(const x of [4.48,6.84]){
   post(x,-1.45,1.34,1.94,.041,iron)
   post(x,-.42,1.34,1.94,.041,iron)
   bar([x,1.94,-1.45],[x,1.94,-.42],.044,brass)
 }
 post(6.92,-1.37,deck,3.03,.028,iron)
 bar([6.59,3.03,-1.37],[7.14,3.03,-1.37],.029,brass)
 box(6.52,6.74,2.63,3.01,-1.455,-1.289,white)
 box(6.54,6.72,2.68,2.849,-1.293,-1.28,teal)
 line([[6.63,2.63,-1.37],[6.61,2.3,-1.36],[6.22,1.63,-1.24]],.014,ink)
 box(3,7.95,deck,1.68,-6.1,-5.47,teal,'wall')
 box(2.969,7.98,1.68,1.788,-6.112,-5.425,white,'wall')
 for(let i=0;i<7;i++){
   const x=3.13+i*.683
   box(x,x+.627,.776,1.597,-5.51,-5.44,ash,'wall')
   box(x+.23,x+.408,1.432,1.476,-5.44,-5.38,iron)
 }
 box(3.08,7.87,1.79,3.59,-6.1,-5.97,patina)
 for(let i=0;i<5;i++){
   const x=3.17+i*.89
   box(x,x+.789,1.92,3.46,-5.98,-5.94,0xe5b77f,'lit')
   // Old diagnostic films retained along the light box.
   const d=x+.391
   const tilt=sin(i*1.87)*.044
   bar([d+tilt,2.28,-5.921],[d,3.21,-5.921],.044,teal)
   for(let j=0;j<6;j++){
     const w=.25-.004*(j-2)**2,y=3.17-j*.147,u=d+tilt*j/6
     line([[u-w,y-.092,-5.916],[u-w*.68,y,-5.916],[u+w*.68,y,-5.916],[u+w,y-.092,-5.916]],.017,patina,4)
   }
   for(let j=0;j<=i;j++)box(x+.051+.086*j,x+.113+.086*j,1.969,2.066,-5.957,-5.924,patina)
 }
 box(8.02,8.66,deck,2.23,-4.86,-1.74,iron,'wall')
 for(const d of [-4.62,-3.7,-2.78]){
   box(7.973,8.02,.772,2.14,d,d+.822,teal)
   box(7.95,7.973,1.87,2.04,d+.17,d+.636,linen)
   box(7.914,7.979,1.19,1.54,d+.1,d+.185,brass)
 }
 // Reception desk and pulse display. The doorway and line to the herbs stay clear.
 box(1.88,3.47,deck,1.62,.26,1.09,teal,'wall')
 box(1.8,3.55,1.62,1.718,.2,1.16,white,'wall')
 box(1.94,3.41,.92,1.01,1.09,1.117,brass)
 box(2.17,2.77,1.718,1.754,.67,1.03,linen)
 post(3.21,.5,1.71,2.05,.04,iron)
 box(2.9,3.46,1.97,2.33,.49,.568,iron)
 box(2.951,3.409,2.01,2.298,.564,.582,0x62cabe,'lit')
 line([[2.957,2.121,.593],[3.111,2.121,.593],[3.155,2.252,.593],[3.211,2.066,.593],[3.263,2.121,.593],[3.393,2.121,.593]],.017,cream,4)
 box(-3.69,-2.41,deck,1.76,-1.28,1.64,teal,'wall')
 box(-3.73,-2.33,1.76,1.85,-1.33,1.7,white,'wall')
 for(let j=0;j<6;j++)bottle(-3.34,1.85,-1+.438*j,.131,.274,j%2?clay:teal)
 for(const x of [-2.15,1.52,5.47]){
   const z=x>4?-1.6:-2.98
   box(x-.26,x+.26,4.24,4.393,z-1.19,z+1.19,iron)
   box(x-.17,x+.17,4.194,4.245,z-1.11,z+1.11,cream,'lamp')
 }
}
