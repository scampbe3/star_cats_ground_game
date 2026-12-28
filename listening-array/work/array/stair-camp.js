// A bed in the lee of the eastern switchback. All the fixtures here
// share the arcade's visibility group and the concrete court datum.
const {sin,cos,PI,abs}=Math
const soot=0x21252a,rust=0x904532,iron=0x455256,wood=0x966443,
      taupe=0xbab08d,olive=0x8d9158,mulberry=0x8a485c,warm=0xffe6a1
const heaps=[[24.39,-237.8,.54,4],[24.43,-235.15,.43,3],[31.73,-237.86,.5,4],
 [31.77,-231.88,.41,3],[32.03,-230.02,.29,2],[29.55,-234.32,.27,2]]
export function stairCamp(solid,k){
 // The ribs of the roof follow the crooked poles and sag in patches.
 const pin=(s,u,t)=>{
   const fold=sin(PI*u)*(.15+.066*sin(t*17+u*3))
   return [27.9-.44*t+s*(2.72*u+fold),6.97-.26*t-2.72*u
     -.35*sin(t*PI)*(1-.72*u)-fold+.089*u*sin(t*39+3*u),
     -235.32-4.27*t+.31*u+.082*sin(u*20+t*5)*u]
 }
 if(solid){
   for(const side of [-1,1])for(let j=0;j<4;j++)for(let i=0;i<8;i++){
     const u=i/8,t=(j+.5)/4,[x,h,z]=pin(side,u,t),[X,H]=pin(side,u+.125,t)
     solid(Math.min(x,X),Math.max(x,X),H-.04,h+.04,z-.535,z+.535)
   }
   for(const [a,b,h,z,Z] of [[25.23,26.97,2.18,-235.47,-235.02],[28.88,30.46,1.96,-235.48,-235.02],
     [26.42,28.76,.38,-239.41,-236.27],[26.57,28.62,2.58,-239.59,-239.31],
     [30.45,32.66,1.83,-236.38,-235.65],[29.95,31.01,1.04,-235.74,-234.68],
     [25.13,25.91,.84,-234.82,-234.04],[29.97,30.69,.65,-233.9,-233.18],
     [24.04,24.49,2.47,-235.26,-234.81],[25.13,25.58,2.28,-234.61,-234.37]])
     solid(a,b,4,4+h,z,Z)
   for(const [x,z,r,n] of heaps)solid(x-r*1.31,x+r*1.31,4,4+r*(n>3?2.85:1.68),z-r*1.35,z+r*1.35)
   return
 }
 k.group('cableCamp')
 const {face,slab,beam,line,mul}=k
 let seed=221
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const cloth=(pts,c,m='iron')=>{face(pts,c,m);face([...pts].reverse(),mul(c,.72),m)}
 const tint=(p,c)=>cloth(p,mul(c,.78+.37*rnd()))
 function grime(x,z,w,d,y=4.012){
   const f=Array.from({length:16},(_,j)=>.78+rnd()*.32)
   for(let j=0;j<3;j++)face(f.map((r,l)=>{
     const a=l*PI/8,b=(1.13-j*.24)*r
     return [x+w*cos(a)*b,y+.003*j,z-d*sin(a)*b]
   }),[0xada28a,0x82735b,0x605141][j],'floor')
 }
 grime(27.82,-236.94,4,3.66)
 grime(31.65,-235.8,1.69,2.41,4.023)
 // Damp tide marks climbing the concrete behind the bed.
 for(let j=0;j<32;j++){
   const x=23.63+.28*j,v=.18+.92*rnd()
   face([[x,4,-239.987],[x+.29,4,-239.987],[x+.29,4+v,-239.987],
     [x+.08,4+v+.49*rnd(),-239.987]],j%3?0x937861:0x7c6856)
 }
 // Two salvaged flysheets, with a split along the lower hem and cord
 // showing through the missing pieces. Roughly cut flaps hang in front.
 for(const s of [-1,1]){
   const pt=(i,j)=>pin(s,i/11,j/15)
   for(let i=0;i<11;i++)for(let j=0;j<15;j++){
     const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1)
     const tear=(i>7&&j%5===1)||(i===4&&j===6)||(i===1&&j===13)
     const tone=(j===4||j===12)&&i<8?taupe:j>8?0x655c50:
       i>8?0x444535:s<0||j<2?olive:mulberry
     if(!tear)tint([a,b,c],tone)
     if(!tear||i<10)tint([c,d,a],tone)
     if(tear&&i<9)cloth([a,c,[b[0],b[1]-.47,b[2]-.03]],tone)
   }
   for(const j of [0,8,15])line(Array.from({length:12},(_,i)=>pt(i,j)),.038,j===0?soot:wood)
   for(const u of [0,.28,.69,1]){
     line(Array.from({length:16},(_,j)=>pin(s,u,j/15)),u===0?.048:.02,u===0?iron:taupe)
   }
   const flap=(u,v)=>{
     const x=27.9+s*(u*2.62+.82*(1-u)*sin(v*PI*.72))
     return [x,6.88-2.65*(u+v-u*v)+.06*cos(u*36+v)-.23*v+.16*v*sin(u*15+s),
         -235.29+u*.28+.15*sin(PI*v)+.072*cos(u*33+v*3)]
   }
   for(let i=0;i<13;i++)for(let j=0;j<6;j++){
     const u=i/13,v=j/6,U=(i+1)/13,V=(j+1)/6
     const col=i===0||i===7?taupe:s<0?olive:mulberry
     const corner=flap(U,V)
     if(i===4&&j===2||i===9&&j===4||i===8&&j===5||i===2&&j===5&&s===-1){
       corner[0]+=.074*s;corner[1]-=.14;corner[2]+=.14
       cloth([flap(u,v),flap(U,v),corner],mul(col,.82))
     }else tint([flap(u,v),flap(U,v),corner,flap(u,V)],col)
   }
   line([pin(s,.02,0),[27.9+s*1.29,4.01,-235.48]],.047,iron)
   line([pin(s,.62,0),[27.9+s*2.74,4.1,-234.73]],.021,taupe)
   cloth([pin(s,0,1),pin(s,1,1),[27.44,4,-239.58]],0x302c2c)
 }
 // A bright scrap of warning paint, nailed across a rip in the canvas.
 for(let j=0;j<3;j++){
   const q=(i,v)=>{const p=pin(-1,.29+.075*j+i,.13+v);p[0]-=.04;p[1]+=.04;return p}
   cloth([q(0,0),q(.044,.022),q(.044,.105),q(0,.083)],0xebe2bf)
 }
 // Bedding on a packing skid, foiled insulation and a threadbare throw.
 for(let i=0;i<9;i++){
   const z=-239.41+i*.354
   slab(26.42,28.76,4.03,4.17,z,z+.317,i%2?0x674737:wood,'wall')
 }
 slab(26.86,28.2,4.17,4.38,-239.18,-236.49,0xcab593,'iron')
 slab(27.12,28.09,4.38,4.56,-239.13,-238.68,taupe,'iron')
 const throwPt=(i,j)=>[26.69+i*.244,4.41+.058*cos(i*2.57+j*1.4)-.19*(j===8),-238.37+j*.252+.052*cos(i*2)]
 for(let i=0;i<7;i++)for(let j=0;j<8;j++)
   tint([throwPt(i,j),throwPt(i+1,j),throwPt(i+1,j+1),throwPt(i,j+1)],j===6||j===4?taupe:0x754054)
 // Short lengths of rusty corrugated roofing propped against the wall.
 for(let i=0;i<16;i++){
   const x=30.51+i*.132,h=i<7?1.87:1.54
   const p=(a,t)=>[x+a*.132,4+h*t,-235.77-.56*t+.057*((i+a)%2)]
   cloth([p(0,0),p(1,0),p(1,1),p(0,1)],i<7?0x655345:0x616463,'wall')
 }
 for(const [a,b] of [[30.56,31.48],[31.48,32.6]])beam([a,4.33,-235.78],[b,5.47,-236.12],.072,wood)
 // Only one lamp still works on the spliced cable.
 const lead=[[24.1,6.47,-234.87],[25.16,6.06,-234.43],[26.11,6.31,-234.72],
   [27.9,7.03,-235.3],[29.23,6.58,-235.11],[30.72,6.41,-235.5],[32.72,7.15,-236.28]]
 slab(32.6,32.71,7.02,7.28,-236.41,-236.15,iron,'iron')
 line(lead,.027,soot)
 beam([24.47,4,-235.2],lead[0],.056,rust)
 beam([25.52,4,-234.55],[25.15,6.28,-234.43],.047,wood)
 for(const id of [2,4,5]){
   const [x,y,z]=lead[id]
   const rod=(v,w,r,c,m='iron')=>beam([x,y-v,z],[x,y-w,z],r,c,m,7,true)
   rod(0,.22,.026,soot);rod(.21,.33,.08,iron)
   if(id===4)continue
   rod(.32,.43,.19,iron);rod(.43,.65,.112,id===2?warm:0x7e7264,id===2?'lamp':'iron');rod(.65,.69,.133,soot)
 }
 // Slumped black sacks, drawn tight with a plastic tie.
 for(const [x,z,r,n] of heaps){
   grime(x,z,2.5*r,2.9*r,4.022+r*.04)
   for(let i=0;i<n;i++){
     const a=i*2.14+r,X=x+(i===3?0:r*.82*cos(a)),Z=z+(i===3?0:r*.82*sin(a))
     let prev
     const w=r*(.66+.35*rnd()),y=i===3?4+r*1.08:4
     for(const [l,h,b] of [[.79,0,0],[1.09,.5,0],[.86,1.26,.15],[.08,1.57,-.24],[.31,1.8,-.34],[0,1.79,-.33]]){
       const ring=Array.from({length:8},(_,j)=>{
         const t=a+j*PI/4
         return [X+w*(l*cos(t)+b),y+w*(h+.16*l*rnd()),Z+w*l*sin(t)]
       })
       if(prev)for(let j=0;j<8;j++){
         const m=(j+1)%8
         face([prev[j],ring[j],ring[m],prev[m]],mul(i===2?0x444643:0x2e373d,.63+.83*rnd()),'iron')
       }
       prev=ring
     }
     beam([X-w*.2,y+1.53*w,Z],[X-w*.25,y+1.61*w,Z],w*.16,i===1?rust:taupe,'iron',6)
   }
 }
 // Squashed cartons with splayed flaps. The exposed paper and tins get
 // sparser across the channel from the stairs to the living space.
 for(const [x,z,w,h] of [[30.48,-235.21,.53,.9],[25.52,-234.4,.39,.76],[30.33,-233.54,.36,.54]]){
   slab(x-w,x+w,4,h+4,z-w,z+w,0x9f7448,'wall')
   slab(x-.06,x+.06,4.03,h+3.95,z+w,z+w+.012,0xc79d66,'iron')
   slab(x-w+.04,x+w-.04,4+h,4+h+.016,z-w+.04,z+w-.04,0x3b2b22,'iron')
   for(const s of [-1,1]){
     const p=(t,d)=>[x+w*s*(1+t*.36),4+h+t*(.19+.16*d),z+d*w]
     cloth([p(0,-1),p(1,-1),p(1,1),p(0,1)],0xad8557,'wall')
   }
 }
 for(let i=0;i<154;i++){
   const x=23.89+8.45*rnd(),z=-235.1+rnd()**2*7.42
   if(rnd()>.34&&abs(x-27.8)<2.38)continue
   const a=rnd()*2*PI,w=.053+.194*rnd(),p=(u,d,h)=>[x+w*(cos(a)*u+sin(a)*d),4.038+w*h,z+w*(sin(a)*u-cos(a)*d)]
   if(i%4===0){
     beam(p(-.92,0,.39),p(.84,0,.39),w*.47,i%3?rust:iron,'iron',7,true)
     beam(p(-.05,0,.39),p(.42,0,.39),w*.49,0xc5b99f,'iron',7)
   }else{
     const c=[taupe,wood,0xddcdb3,soot,0x78775c][i%5]
     cloth([p(-1,-.61,0),p(.89,-.56,0),p(1,.19,.27),p(-.91,.23,.49)],c)
     cloth([p(-.91,.23,.49),p(1,.19,.27),p(.89,.59,.08),p(-.94,.66,0)],mul(c,.76))
   }
 }
}
