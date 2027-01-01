import {foreground} from './foreground.js'
import {incline} from './incline.js'
import {railZ} from './common-plan.js'

const ivory=0xeadac0,sand=0xc1ad91,red=0xb5432b,soot=0x313c3d,teal=0x3a7170,
 brass=0xb98142,ash=0x81766b,cream=0xf1cf86,slate=0x485764
const {sin,cos,PI,min,max}=Math
const deck=8.05,west=-466.7,east=-445.3,front=railZ-1.46
// A shallow butterfly roof drains to the tops of the three piers.
const lip=z=>12.63+max(0,z+4)*.254+max(0,-4-z)*.127
const piers=[-465.84,-455.63,-445.98]
const racks=[-464.44,-461.93,-459.42,-456.14,-453.63,-450.61,-448.1]
const shelves=[[-464.8,-460.4],[-456.61,-451.36]]
const tables=[[-462.1,-1.27,5.3],[-451.43,-1.24,4.25],[-448.67,-6.61,3.71,true]]
const crates=[[-465.32,-1.47,2],[-458.84,-1.11,1],[-452.94,-.27,1],[-448.62,-1.48,1],
 [-447.75,-7.92,1],[-450.74,-8.72,2],[-464.66,-8.93,1]]

export function commonMarket(solid,k,ivy){
 k?.group('plainMarket')
 function block(l,r,b,t,n,s,c,m,flags){
   solid?.(l,r,b,t,n,s,flags)
   k?.slab(l,r,b,t,n,s,c,m)
 }
 block(west,east,7.19,deck,-10.7,front,ivory,'floor',{step:true})
 // Keep the boarding edge clear. Both short ends open to the village lanes.
 for(let i=1;i<=3;i++){
   const t=deck-i*.15,run=.369
   block(west-i*run,west-(i-1)*run,7.23,t,-4.82,1.17,sand,'floor',{step:true})
   block(east+(i-1)*run,east+i*run,7.23,t,-4.82,1.17,sand,'floor',{step:true})
 }
 for(const x of piers){
   foreground(()=>block(x-.32,x+.32,deck,11.1,-4.41,-3.59,ivory,'wall'))
   solid?.(x-.34,x+.34,11.1,12.63,-4.56,-3.44)
 }
 // The raised shutter spans three glazing modules between the shelves.
 for(const [l,r] of [[-466.42,-460.168],[-457.042,-445.58]]){
   block(l,r,deck,10.01,-10.35,-10,teal,'wall')
   solid?.(l,r,10,11.16,-10.27,-10.04)
 }
 tradingHall(solid,k,ivy,block)
 solid?.(-466.42,-445.58,11.16,lip(-10),-10.27,-10.04)
 foreground(()=>{
   for(const [x,z,w,side] of tables){
     const a=side?.457:w/2,b=side?w/2:.457
     k?.slab(x-a,x+a,deck+.816,deck+.924,z-b,z+b,0xa27c51,'wall')
     solid?.(x-a,x+a,deck,deck+1.39,z-b,z+b)
   }
   for(const [x,z,n] of crates)solid?.(x-.36,x+.36,deck,deck+.48*n+.18,z-.36,z+.36)
   for(const [l,r] of shelves)solid?.(l,r,deck,10.17,-10,-9.28)
 })
 roof(solid,k,ivy)
 if(!k)return
 const {face,slab,beam}=k
 // The scuffed ochre safety line and red fascia follow the Arena platform.
 slab(west,east,7.68,7.83,front,front+.012,red,'wall')
 const pitch=(east-west)/22
 for(let i=0;i<22;i++){
   const x=west+i*pitch,z=front-.51+.014*sin(i*1.72)
   slab(x+.009,x+pitch-.009,deck+.001,deck+.012,z,z+.284,k.mul(0xe8a138,.73+.19*cos(i*6.9)),'wall')
   for(let j=0;j<4;j++){
     const a=x+.14+.19*j+.09*sin(i+j*4),b=z+.1+.08*sin(j*2+i*2.4)
     face([[a,deck+.016,b],[a+.016,deck+.016,b+.081],[a+.084,deck+.016,b]],ash,'wall')
   }
 }
 for(const side of [-1,1]){
   const p=(u,h)=>[(side<0?west:east)+side*.009,7.46+h,u]
   for(let a=-9.97;a< -6.1;a+=.79){
     const q=[p(a,0),p(a+.46,0),p(a+.84,.54),p(a+.38,.54)]
     face(side>0?q.reverse():q,a===-9.97?red:ash,'wall')
   }
 }
 foreground(()=>{
   for(const x of piers){
     slab(x-.344,x+.344,10.63,10.88,-4.428,-3.572,red,'wall')
     slab(x-.36,x+.36,deck,deck+.19,-4.48,-3.52,ash)
     for(const d of [-1,1]){
       const a=x+d*.266
       beam([a,deck+.29,-3.589],[a,deck+.71,-3.589],.033,ash)
     }
   }
 })
 stockroom(k)
 foreground(()=>{
   stallFittings(k)
   for(let i=0;i<tables.length;i++)stall(k,i,...tables[i])
   for(const [x,z,n] of crates)for(let i=0;i<n;i++){
     basket(k,x,deck+i*.48,z,.72,.72,.48,i===n-1?(n===2?1:2):null)
   }
 })
 cloth(k)
 scraps(k)
 for(const [x,z,y,s] of [[-467.2,-6.4,7.44,.55],[-467.04,-6.88,7.44,.26],[-467.27,-9.46,7.44,.52],
   [-444.97,-6.05,7.43,.56],[-444.94,-6.56,7.45,.27],[-445.11,-9.81,7.44,.63],
   [-466.03,-3.52,deck,.28],[-446.05,-4.32,deck,.29],[-463.6,-9.19,deck,.22]]){
   weeds(k,x,y,z,s)
 }
}

// Behind the raised shutter the exchange still weighs and bottles the
// harvest. A clear aisle doubles as a shortcut to the loading steps.
function tradingHall(solid,k,ivy,block){
 const step={step:true}
 block(west,east,7.19,deck,-16.73,-10.7,sand,'floor',step)
 block(west-.15,east+.15,12.16,12.58,-16.84,-10.69,ivory,'wall')
 for(const [a,b] of [[west,-460.2],[-456.91,east]]){
   block(a,b,deck,12.16,-16.48,-16.18,sand,'wall')
 }
 block(-460.2,-456.91,11.27,12.16,-16.48,-16.18,teal,'wall')
 for(let i=0;i<3;i++){
   block(-461,-456,7.21,7.9-.15*i,-17.12-.39*i,-16.73-.39*i,sand,'floor',step)
 }
 for(const a of [west+.22,east-.46]){
   block(a,a+.24,deck,12.16,-16.18,-10.23,teal,'wall')
 }
 const bays=[[-465.88,-461.68],[-455.2,-451.1],[-450.8,-446.38]]
 for(const [l,r] of bays)solid?.(l,r,deck,10.76,-16.18,-15.49)
 foreground(()=>{
   for(const [l,r] of [[-465,-461.9],[-454.92,-450.18]])block(l,r,deck,9.09,-13.86,-12.76,teal,'wall')
   for(const x of [-449.4,-448.21,-447.02])solid?.(x-.45,x+.45,deck,9.68,-11.74,-10.82)
 })
 if(!k)return
 const {slab,beam,face}=k
 // Double guides, folded slat shutters, copper kick plates.
 for(const z of [-10.14,-16.35]){
   for(const x of [-460.13,-457.08]){
     slab(x-.09,x+.09,deck,11.27,z-.28,z+.28,soot,'iron')
     slab(x-.116,x+.116,deck,deck+.43,z-.298,z+.298,brass,'iron')
     beam([x,8.76,z+.29],[x,9.65,z+.29],.039,cream)
   }
   for(let j=0;j<6;j++){
     const y=11.09+.158*j
     slab(-460.08,-457.13,y,y+.15,z-.27,z+.27,j?teal:red,'wall')
   }
   slab(-460.17,-457.02,deck,deck+.014,z-.35,z+.35,brass,'iron')
 }
 slab(west-.16,east+.16,12.23,12.41,-16.855,-16.83,red,'wall')
 for(const x of [-465.9,-461.1,-456.25,-451.31,-446.25]){
   slab(x-.11,x+.11,7.41,12.24,-16.74,-16.43,ivory,'wall')
   slab(x-.13,x+.13,7.44,7.88,-16.76,-16.43,ash,'wall')
   slab(x-.111,x+.111,11.91,12.16,-16.45,-10.41,soot,'iron')
 }
 // Louvred condenser panels and aged amber panes along the loading yard.
 for(const [l,r] of bays){
   slab(l,r,8.84,11.52,-16.559,-16.48,soot,'iron')
   for(let j=0;j<4;j++){
     const a=l+.09+j*(r-l-.09)/4,b=a+(r-l-.09)/4-.09
     slab(a,b,9.01,11.4,-16.58,-16.55,j===2?teal:0x967149,'wall')
     for(let i=0;i<(j===2?13:3);i++){
       const y=9.05+(j===2?.17:.76)*i
       slab(a,b,y,y+.051,-16.65,-16.55,soot,'iron')
     }
   }
   for(const x of [l+.04,r-.04,(l+r)*.5])beam([x,deck,-15.55],[x,10.78,-15.55],.064,soot)
   for(let j=0;j<4;j++){
     const y=8.18+j*.83
     slab(l,r,y-.076,y,-16.16,-15.48,ash,'wall')
     if(j===3)continue
     for(let i=0;i<5;i++){
       const x=l+.437+(r-l-.89)*i/4
       if((i+j)%3===1)basket(k,x,y,-15.85,.685,.6,.4,null)
       else for(let t=0;t<3;t++)jar(k,x+.209*(t-1),y,-15.8+.108*cos(t*4),.77+.2*sin(x+j+t),i+j)
     }
   }
 }
 foreground(()=>{
   for(const [l,r] of [[-465,-461.9],[-454.92,-450.18]]){
     slab(l-.05,r+.05,9.09,9.19,-13.91,-12.71,ivory,'wall')
     slab(l+.044,r-.044,8.12,8.26,-13.9,-12.72,soot,'iron')
     for(let x=l+.13;x<r-.63;x+=.76){
       slab(x,x+.69,8.32,8.98,-12.77,-12.73,0x48817d,'wall')
       slab(x+.17,x+.53,8.83,8.88,-12.73,-12.669,brass,'iron')
     }
     basket(k,l+.6,9.19,-13.3,.96,.71,.29,l===-465?2:1)
     for(let i=0;i<7;i++)jar(k,r-.28-.33*(i%4),9.19,-13.54+.42*(i>>2),1+.16*cos(i*4),i)
   }
   // Filter drums at the packing bench. Conduit feeds the pendant lights.
   for(const x of [-449.4,-448.21,-447.02]){
     solidDrum(k,x,-11.28)
   }
 })
 for(const z of [-14.79,-11.85]){
   beam([-466.3,11.8,z],[-445.7,11.8,z],.069,brass)
   for(const x of [-463.7,-458.6,-453.74,-448.4])pendant(k,x,z,10.98,11.83)
 }
 for(const x of [-462.7,-454.2]){
   ivy.push([x,12.56,-16.87,1.52,1.71,'x',0,-1,{seed:Math.round(-x*11)}])
 }
}
function solidDrum({beam},x,z){
 for(const [y,t,r,c] of [[deck,9.48,.45,slate],[8.19,8.28,.489,brass],[9.32,9.41,.489,brass],
    [9.48,9.57,.428,teal],[9.57,9.68,.17,soot],[9.68,10.17,.05,brass]])
   beam([x,y,z],[x,t,z],r,c,'iron',12,true)
 beam([x,10.16,z],[x,10.16,-10.3],.05,brass)
}
function jar({beam},x,y,z,s,i){
 const c=[0x91712a,0x8e3521,0x46684f,0x265257][i%4]
 for(const [a,b,r,t] of [[0,.41,.121,c],[.076,.244,.124,cream],[.116,.15,.126,i%2?teal:red],
   [.41,.45,.097,c],[.45,.53,.064,c],[.53,.58,.079,brass]]){
   beam([x,y+a*s,z],[x,y+b*s,z],r*s,t,'iron',7,true)
 }
}
function pendant({beam},x,z,y,top){
 for(const [a,b,r,c] of [[.32,top-y,.022,soot],[.28,.38,.113,brass],[.22,.29,.284,teal],[.17,.22,.356,brass],
   [-.09,.17,.19,0xffda81],[-.102,-.06,.196,brass]]){
   beam([x,y+a,z],[x,y+b,z],r,c,c===0xffda81?'lamp':'iron',12,true)
 }
 for(let i=0;i<6;i++){
   const a=x+.191*cos(PI*i/3),b=z+.191*sin(PI*i/3)
   beam([a,y-.11,b],[a,y+.18,b],.015,soot)
 }
}

// A pair of patched sun blinds under the high concrete wings. Tie the
// lamps and fabric to the same poles, leaving the central aisle open.
function stallFittings({slab,beam,mul,face,line}){
 for(const [x,z,w] of tables.slice(0,2)){
   const left=x-w/2+.12,right=x+w/2-.12
   const tint=x< -460?0xe9a137:0x489189
   for(const a of [left,right]){
     for(const d of [-.38,.38]){
       beam([a,8.84,z+d],[a,10.93,z+d],.042,soot)
       beam([a,9.59,z+d],[a,9.68,z+d],.061,brass)
     }
     line([[a,10.75,z-.97],[a,11.24,z-.25],[a,10.8,z+.78]],.038,brass)
   }
   for(const [d,h] of [[-.97,10.75],[-.25,11.24],[.78,10.8]])
     beam([left-.31,h,z+d],[right+.31,h,z+d],.043,brass)
   for(const s of [-.278,.278]){
     pendant({beam},x+w*s,z-.25,10.2,11.23)
   }
   for(let j=0;j<17;j++){
     const c=j%4===0?ivory:mul(tint,1+.092*sin(j*1.85))
     const hem=10.55+.057*cos(j*1.8)
     const points=i=>{
       const X=left-.26+(w+.28)*i/34,t=sin(PI*i/34)
       return [[X,10.75,z-.97],[X,11.24,z-.25],[X,10.89-.123*t,z+.37],[X,10.8,z+.78],
         [X,hem-.07*(i%2),z+.84+.045*sin(i)]]
     }
     for(let i=2*j;i<2*j+2;i++){
       const a=points(i),b=points(i+1)
       for(let m=1;m<a.length;m++){
         const q=[a[m-1],b[m-1],b[m],a[m]]
         face(q,c,'wall');face(q.reverse(),c,'wall')
       }
     }
   }
   // Reused cooler cabinets still have a brass pull and an enamel tag.
   for(let i=0;i<5;i++){
     const q=left+i*(right-left)/5,r=q+(right-left)/5-.058
     slab(q,r,8.18,8.86,z-.31,z+.32,i%3?teal:0x34615d,'wall')
     slab(q+.12,r-.12,8.692,8.746,z+.32,z+.395,brass,'iron')
     for(let j=0;j<4;j++)slab(q+.11,r-.11,8.26+j*.076,8.29+j*.076,z+.32,z+.349,soot,'iron')
     slab(q+.04,q+.38,8.78,8.954,z+.461,z+.493,soot,'iron')
     slab(q+.082,q+.119,8.815,8.923,z+.49,z+.501,tint,'iron')
     for(let j=0;j<2;j++)slab(q+.15,q+.31-.04*j,8.89-.066*j,8.915-.066*j,z+.49,z+.501,ivory,'iron')
   }
 }
}

function stockroom(k){
 const {slab,face,beam,mul}=k
 const w=20.84/5
 for(let i=0;i<5;i++){
   const l=-466.42+i*w,r=l+w
   slab(l,r,12.57,12.93,-10.34,-9.95,sand,'wall')
   slab(l,r,12.63,12.84,-10.356,-10.31,red,'wall')
   const J=i===2?l+w/4:l
   slab(J,i===1?l+w/2:r,9.88,10.03,-10.39,-9.89,soot,'iron')
   slab(l,r,11.12,11.19,-10.21,-10.01,soot,'iron')
   slab(l-.076,l+.076,i===2?11.16:deck,12.68,-10.41,-9.89,soot,'iron')
   for(let j=0;j<4;j++){
     const a=l+w*j/4,b=a+w/4
     const pass=i===1&&j>=2||i===2&&j===0
     if(j)slab(a-.029,a+.029,i===1&&j===3?11.16:10,12.62,-10.23,-10.05,soot,'iron')
     if(!pass)slab(a,a+.07,deck+.04,9.89,-10.386,-9.964,0x264345,'iron')
     for(let row=pass?1:0;row<2;row++){
       const y=row?11.16:10,Y=row?12.6:11.16
       const id=i*8+j*2+row
       const glass=mul(0x3f6472,.7+.29*cos(id*1.71))
       function shard(q,c){
         const p=q.map(([x,h])=>[x,h,-10.13])
         face(p,c,'iron');face(p.reverse(),mul(c,1.26),'iron')
       }
       if([3,11,12,13,25,27,37].includes(id)){
         // Leave real holes, including a few teeth at the top rail.
         const cuts=[[a,.63],[a+.21,.17],[a+.44,.39],[a+.55,.09],[b,.46]]
         for(let s=1;s<cuts.length;s++){
           const [x,t]=cuts[s-1],[X,u]=cuts[s]
           const A=y+t*.68,B=y+u*.68
           shard([[x,y],[X,y],[X,B],[x,A]],glass)
           shard([[x,A],[X,B],[X,B+.021],[x,A+.021]],0x9fb5a8)
         }
         shard([[a,Y],[b-.27,Y-.29-.14*sin(id)],[b,Y]],glass)
         shard([[b,Y-.49],[b,Y],[b-.22,Y]],0x678189)
       }else{
         const h=y+.72+.11*sin(id)
         shard([[a,y],[b,y],[b,h-.22],[a,h]],glass)
         shard([[a,h],[b,h-.22],[b,h-.139],[a,h+.081]],0x627f87)
         shard([[a,h+.081],[b,h-.139],[b,Y],[a,Y]],mul(glass,.54))
       }
     }
   }
   if(i===0||i===2||i===4){
     const n=[4,0,13,0,7][i]
     for(let j=0;j<n;j++){
       const h=12.58-j*.186
       slab(J+.085,r-.085,h-.183,h,-10,-9.935,j%3===1?0x3f5855:0x526862,'wall')
     }
     const h=12.58-n*.186
     slab(J+.09,r-.09,h-.107,h,-10.03,-9.9,i===2?red:ash,'iron')
   }
   if(i===1||i===4){
     for(let j=0;j<7;j++){
       const x=l+.29+j*.14
       slab(x,x+.081,8.36,9.56,-10.444,-10.33,soot,'iron')
     }
   }
 }
 slab(-445.665,-445.5,deck,12.8,-10.42,-9.87,soot,'iron')
 foreground(()=>{
   for(const [l,r] of shelves){
     for(const y of [8.17,9.09,10.17]){
       slab(l,r,y-.072,y,-10,-9.28,0x735442,'wall')
       if(y>10)continue
       for(let x=l+.06;x<r-.7;x+=.81){
         const h=y+.47+.16*sin(x*21)
         slab(x,x+.73,y,h,-9.86,-9.35,cos(x*6)>.35?teal:0xb18a56,'wall')
         slab(x+.25,x+.48,h-.133,h-.058,-9.36,-9.332,soot,'iron')
       }
     }
     for(const x of [l+.04,r-.04,(l+r)/2])beam([x,deck,-9.36],[x,10.23,-9.36],.068,soot)
   }
 })
}

function stall(k,index,x,z,w,side=false){
 const {slab,beam}=k
 const pt=(u,y,v)=>side?[x+v,y,z+u]:[x+u,y,z+v]
 const top=deck+.924
 for(const d of [-1,1]){
   const u=(w*.5-.18)*d
   for(const v of [-.325,.325])beam(pt(u,deck,v),pt(u,top,v),.083,soot)
   beam(pt(u,deck+.21,-.34),pt(u,deck+.21,.34),.083,soot)
   beam(pt(-w/2,top-.09,.45*d),pt(w/2,top-.09,.45*d),.056,index?teal:brass)
 }
 beam(pt(-w/2+.19,deck+.21,0),pt(w/2-.19,deck+.21,0),.09,ash)
 const n=side?3:index?4:5
 for(let j=0;j<n;j++){
   const u=(j-(n-1)*.5)*w/n, [a,,b]=pt(u,top,0)
   if(!index&&j===n-1){
     // A dial scale with a pan made from an old reflector housing.
     slab(a-.25,a+.25,top,top+.188,b-.26,b+.26,teal,'wall')
     beam([a,top+.29,b],[a,top+.29,b+.24],.235,soot,'iron',12,true)
     beam([a,top+.29,b+.238],[a,top+.29,b+.261],.191,cream,'iron',12,true)
     beam([a,top+.29,b+.27],[a+.122,top+.38,b+.27],.018,red)
     beam([a,top+.49,b],[a,top+.55,b],.355,ash,'iron',10,true)
   }else if(side&&j===1){
     for(let t=0;t<2;t++)for(let d=0;d<4;d++){
       const X=a-.148+t*.31,Z=b-.399+d*.26,h=top+.405+.09*sin(d*6+t*4)
       beam([X,top,Z],[X,h,Z],.121,d%2?0x657946:0x924125,'iron',7,true)
       beam([X,h,Z],[X,h+.037,Z],.13,brass,'iron',7,true)
       beam([X,top+.11,Z],[X,top+.2,Z],.125,cream,'iron',7)
     }
   }else basket(k,a,top,b,side?.691:w/n-.068,side?w/n-.08:.684,.264,(j+index)%4)
 }
}

function basket(k,x,y,z,w,d,h,type){
 const {slab,face,beam,mul}=k
 const l=x-w/2,r=x+w/2,n=z-d/2,s=z+d/2,t=y+h
 const c=type===0?teal:type===3?0x986441:0xca995a
 slab(l+.025,r-.025,y+.01,t-.039,n+.025,s-.025,mul(c,.54),'wall')
 for(const v of [y+.043,t-.048]){
   slab(l,r,v-.04,v+.04,n,n+.056,c,'wall')
   slab(l,r,v-.04,v+.04,s-.056,s,c,'wall')
   slab(l,l+.055,v-.04,v+.04,n+.056,s-.056,c,'wall')
   slab(r-.055,r,v-.04,v+.04,n+.056,s-.056,c,'wall')
 }
 for(let i=0;i<=4;i++)for(const a of [-1,1]){
   const u=l+.047+(w-.094)*i/4,v=z+(d/2-.008)*a
   beam([u,y,v],[u,t,v],.043,c)
   if(i!==2&&h<.4)continue
   const U=x+(w/2-.008)*a,V=n+.047+(d-.094)*i/4
   beam([U,y,V],[U,t,V],.043,c)
 }
 if(type===null)return
 const colour=[0xe9481b,0xfaae26,0x91b332,0xae2825][type]
 // Pack the fruit in offset rows with a short, irregular crown.
 for(let i=0;i<10;i++){
   const a=x+((i%3)-1)*w*.268+.028*sin(x*3+i),b=z+((i/3|0)-1)*d*.25+.02*cos(i*4)
   const u=i===9?x-.048:a,v=i===9?z+.076:b
   const Y=t+.022+(i===9?.163:.045*cos(x*7+i)),size=.121+.011*sin(i*2.4+z)
   const c=mul(colour,.84+.24*sin(i*3.93+x))
   const point=(j,r,h)=>[u+size*r*cos(j*PI/3+i),Y+h*size,v+size*r*sin(j*PI/3+i)]
   if(type===2){
     // Folded leaves around a pale heart of cabbage.
     for(let j=0;j<7;j++){
       const q=[point(j,.57,-.75),point(j-.96,1,.26),point(j,1.16,.99),point(j+.92,.91,.25)]
       face(q,j%2?c:0x629134,'iron');face(q.reverse(),0xa9c645,'iron')
     }
     beam([u,Y,v],[u,Y+size*.74,v],size*.62,0xbec954,'iron',6,true)
     continue
   }
   for(let j=0;j<6;j++){
     const p=point(j,.97,.14),q=point(j+1,.97,.14),h=point(j,.51,.85),g=point(j+1,.51,.85)
     const shade=j%2?c:mul(c,.89)
     face([p,q,[u,Y-size,v]],shade,'iron')
     face([p,h,g,q],shade,'iron')
     face([h,[u,Y+size*.79,v],g],shade,'iron')
   }
   const apex=[u,Y+size*.73,v]
   beam(apex,[u+.039,Y+.17,v],.017,0x795131)
   if(i%2){
     const leaf=[apex,[u+.118,Y+.17,v+.046],[u+.066,Y+.168,v-.05]]
     face(leaf,0x628326,'iron');face(leaf.reverse(),0x728f28,'iron')
   }
 }
}

function cloth({beam,face,mul}){
 // The hems blow out from the beam. Each cloth folds over the line
 // independently, so a glance through the aisle shows the space behind.
 const start=-465.84,end=-455.63
 const point=x=>[x,11.83-.49*sin(PI*(x-start)/(end-start)),-3.59]
 let last=point(start)
 for(let i=1;i<=15;i++){
   const p=point(start+(end-start)*i/15)
   beam(last,p,.026,soot);last=p
 }
 for(const [x,w,h,c] of [[-464.48,1.26,1.36,0xeed9ba],[-462.92,1.29,1.46,red],[-461.17,1.62,1.27,0xf7edcf],
   [-459.22,1.37,1.09,0xe6a544],[-457.65,.85,1.29,0x557d80]]){
   let a,b
   for(let i=0;i<=8;i++){
     const u=i/8,p=point(x+u*w),sag=sin(PI*u),fold=sin(i*2.31+x)
     p[1]-=.084*sag
     p[2]+=.066*fold*sag
     const q=[p[0]+.14*fold,p[1]-h+.079*fold,p[2]+.21+.112*fold]
     if(i){
       const tint=mul(c,.946+.24*sin(i*2.43+x))
       face([a,b,q,p],tint,'wall');face([p,q,b,a],tint,'wall')
     }
     if(i===0||i===8)beam([p[0],p[1]-.114,p[2]+.022],[p[0],p[1]+.061,p[2]-.013],.036,brass)
     a=p;b=q
   }
 }
}

function weeds({face},x,y,z,s){
 for(let i=0;i<14;i++){
   const a=i*2.398,r=s*(.26+.22*sin(i+z)),u=cos(a),v=sin(a)
   const X=x+r*u,Z=z+r*v,h=s*(.74+.27*sin(i*4+x)),w=s*.103
   const p=[X-v*w,y,Z+u*w],q=[X+v*w,y,Z-u*w],t=[X+u*h*.48,y+h,Z+v*h*.48]
   const c=[0x829531,0xa49d35,0xc7a339,0x587029][i%4]
   face([p,q,t],c,'iron');face([q,p,t],c,'iron')
 }
}

// Old wrapping paper gathers against the shelf feet and in the lee of
// the end piers. Keep the centre of each working aisle swept clean.
function scraps({face}){
 let seed=131
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 for(const [x,z,n] of [[-465.8,-9.23,4],[-446.41,-9.11,3],[-457.57,-9.26,3],
   [-465.76,-2.9,2],[-446.32,-3.27,2],[-450.17,-8.97,2]]){
   for(let i=0;i<19;i++){
     const a=rnd()*2*PI,c=cos(a),s=sin(a),d=.24+rnd()*.51
     const X=x+c*d,Z=z+s*d,w=i<n?.14+.164*rnd():.025+.078*rnd()
     const p=(u,v,h=0)=>[X+w*(c*u-s*v),deck+.009+h,Z+w*(s*u+c*v)]
     if(i<n){
       const tint=[0xe0cdae,0xa68861,0xe5dec3,0x986851][i]
       const a=p(-.51,-.34),b=p(-.51,.34),f=p(.26,.34,.003),g=p(.31,-.34,.003)
       face([a,b,f,g],tint,'wall')
       face([g,f,p(.47,.32,.046),p(.51,-.33,.015)],tint,'wall')
       if(i===0)face([p(-.36,-.32,.006),p(-.36,.32,.006),p(-.22,.32,.006),p(-.22,-.32,.006)],red,'iron')
     }else{
       const chip=[p(-.56,-.21),p(-.32,.24,.008),p(.48,.21,.021),p(.34,-.29)]
       face(chip,[0x74634b,0x51493e,0x9c7955,0x847b3c][i%4],'iron')
     }
   }
 }
}

function roof(solid,k,ivy){
 const l=-466.74,r=-444.66
 // The two wings share an actual crease. Slice the collision envelopes
 // along the grade, so the canopy is solid on both sides.
 for(const [a,b] of [[-10.73,-4],[-4,2.45]]){
   const flags=incline('z',a,b,lip(a),lip(b))
   for(let i=0;i<6;i++){
     const n=a+(b-a)*i/6,s=a+(b-a)*(i+1)/6
     solid?.(l,r,min(lip(n),lip(s))-.6,max(lip(n),lip(s)),n,s,flags)
   }
 }
 const high=15.83,low=14.29,north=-.08,south=1.98
 if(solid)for(const x of racks){
   solid(x-1.15,x+1.15,lip(north),high,north,south,incline('z',north,south,high,low))
 }
 if(!k)return
 const {face,slab,beam,line}=k
 // Extrude a strip along x. Each station carries a soffit height so
 // the flares of the load bearing ribs can grow into the same roof.
 function strip(a,b,[z,y,h],[Z,Y,H],c){
   const p=[a,y,z],q=[a,h,z],u=[a,Y,Z],v=[a,H,Z]
   const e=[b,y,z],f=[b,h,z],g=[b,Y,Z],j=[b,H,Z]
   face([e,f,j,g],c,'wall');face([p,u,v,q],c,'wall')
   face([q,v,j,f],c,'wall');face([p,e,g,u],sand,'wall')
 }
 const edge=[[-10.73,.54,0],[-4,.63,0],[2.1,.62,0],[2.31,.54,.062],[2.45,.39,.193]]
   .map(([z,b,h])=>[z,lip(z)-b,lip(z)-h])
 for(let i=1;i<edge.length;i++)strip(l,r,edge[i-1],edge[i],ivory)
 for(const [z,y,h] of [edge[0],edge.at(-1)]){
   const f=[[l,y,z],[r,y,z],[r,h,z],[l,h,z]]
   face(z<0?f.reverse():f,ivory,'wall')
 }
 for(const x of piers){
   const shape=[[-10.22,12.86],[-7.2,12.39],[-6.2,12.17],[-5.42,11.94],[-4.9,11.69],
     [-4.61,11.4],[-4.41,11.1],[-3.59,11.1],[-3.42,11.41],[-3.1,11.75],
     [-2.52,12.08],[-1.6,12.48],[-.26,12.89],[1.95,13.47]].map(([z,y])=>[z,y,lip(z)-.46])
   for(let i=1;i<shape.length;i++)strip(x-.32,x+.32,shape[i-1],shape[i],ivory)
   for(const [z,y,h] of [shape[0],shape.at(-1)]){
     const f=[[x-.32,y,z],[x+.32,y,z],[x+.32,h,z],[x-.32,h,z]]
     face(z<0?f.reverse():f,sand)
   }
 }
 // Painted stripe wraps around both returns, with weathered gaps.
 for(const x of [l-.012,r+.012]){
   for(const [n,s] of [[-9.92,-6.7],[-6.66,-4],[-4,-2.4],[-2.36,1.7]]){
     const p=(z,d)=>[x,lip(z)-d,z]
     const q=[p(n,.307),p(n,.08),p(s,.08),p(s,.307)]
     face(x<l?q.reverse():q,red,'wall')
     for(let i=1;i<=6;i++){
       const z=n+(s-n)*i/7,h=i%2?.312:.074
       const chip=[[x+.009*Math.sign(x-l),lip(z)-h,z],[x+.009*Math.sign(x-l),lip(z)-h,z+.13],
         [x+.009*Math.sign(x-l),lip(z)-h+(i%2?.052:-.077),z+.043]]
       face(chip,ivory);face([...chip].reverse(),ivory)
     }
   }
 }
 for(const [x,X] of [[-465.88,-457.8],[-457.59,-452.85],[-452.76,-445.36]]){
   slab(x,X,lip(2.45)-.379,lip(2.45)-.203,2.44,2.465,red,'wall')
 }
 for(const x of [-463.94,-457.72,-451.49,-447.99]){
   for(const z of [-7.65,-1.28]){
     const a=[x,lip(z)-.705,z],b=[x,lip(z+2.13)-.705,z+2.13]
     beam(a,b,.165,soot,'iron',4,true)
     if(x!==-457.72||z> -6){
       beam([x,a[1]-.124,z+.08],[x,b[1]-.124,z+2.05],.088,0xffc56a,'lamp',6,true)
     }
   }
 }
 for(const x of racks){
   const p=(u,t,h=0)=>[x+u,high+(low-high)*t+h,north+(south-north)*t]
   for(const d of [-.92,.92]){
     line([[x+d,lip(north),north],p(d,0),p(d,1),[x+d,lip(south),south]],.071,soot)
     beam([x+d,lip(north),north],p(d,.53,-.043),.042,ash)
   }
   face([p(-1.15,0),p(-1.15,1),p(1.15,1),p(1.15,0)],x===-459.42?slate:0x364e71,'wall')
   face([p(-1.15,0),p(1.15,0),p(1.15,1),p(-1.15,1)],soot,'iron')
   for(let j=0;j<=4;j++){
     const u=j*.575-1.15,t=j*.25,edge=j===0||j===4
     beam(p(u,0,.014),p(u,1,.014),edge?.057:.016,edge?brass:sand)
     beam(p(-1.15,t,.014),p(1.15,t,.014),edge?.057:.016,edge?brass:sand)
   }
 }
 for(const [x,z,w,h,axis,slope,dir] of [[-464.32,2.47,2.11,1.24,'x',0,1],
  [-450.1,2.46,1.23,1.36,'x',0,1],[-446.18,2.46,1.7,1.33,'x',0,1],
  [r,-3.89,1.22,2.23,'z',0,1],[r,-8.98,1.85,1.57,'z',-.127,1],
  [l,-.72,1.44,1.74,'z',.254,-1],[-452.2,-16.86,2.09,2.37,'x',0,-1]]){
   ivy?.push([x,z< -14?12.44:lip(z)-.13,z,w,h,axis,slope,dir,{seed:Math.abs(Math.round(x*213+z*53))}])
 }
 for(let i=0;i<24;i++){
   const x=-465.94+i*.883,z=1.96+.13*sin(i)
   weeds(k,x,lip(z)-.035,z,.22+.13*sin(i*1.54))
 }
}
