// Each long common prefab has a folded enamel skin and a roll-over
// concrete weather cap. Local +Z is the front, +Y starts at the lawn.
import {random} from './highland-stone.js'
const {min,max}=Math
const Y=7.45,ink=0x17262a,iron=0x394344,bronze=0x995536,brass=0xe2a549,
      chalk=0xe3d8c3,stone=0xaca290,red=0xb74c37,step={step:true}
const directions={N:[0,-1],S:[0,1],E:[1,0],W:[-1,0]}

export function commonHome(solid,k,ivy,x,z,face,condition,seed){
 const [fx,fz]=directions[face],rnd=random(Math.imul(seed+53,7919))
 const ruin=condition==='ruin',lit=condition==='occupied'
 const hand=rnd()<.5?-1:1,door=hand*rnd(.54,1.24),air=-hand*rnd(1.45,2.53)
 const roof=ruin?'broken':lit?'garden':['solar','aerial','plain'][seed%11%3]
 const rack=1.37*hand,solarHeight=v=>4.36-.46*v
 const enamel=[0x386867,0x3c7075,0x4b7870,0x587875][Math.floor(rnd(0,4))]
 const coat=lit?chalk:rnd()<.5?0xc1b6a5:0xd1c2a9
 const at=([u,h,v])=>[x+fz*u+fx*v,Y+h,z-fx*u+fz*v]
 // Bounds and vertices use one basis, including the broken wall pieces.
 function bounds(a,b){
   const [l,y,n]=at(a),[r,t,s]=at(b)
   return [min(l,r),max(l,r),y,t,min(n,s),max(n,s)]
 }
 function chunk(l,r,b,t,n,s,c,m='wall',opts){
   const box=bounds([l,b,n],[r,t,s])
   if(solid)solid(...box,opts)
   else k.slab(...box,c,m)
 }
 const B=(l,r,b,t,n,s,c,m='iron')=>k.slab(...bounds([l,b,n],[r,t,s]),c,m)
 const F=(pts,c,m='iron')=>k.face(pts.map(at),c,m)
 const L=(a,b,r,c,n=4,m='iron')=>k.beam(at(a),at(b),r,c,m,n,true)
 function vine(u,h,v,w,length,du=0,dv=1){
   const dx=fz*du+fx*dv,dz=fz*dv-fx*du
   ivy.push([...at([u,h,v]),w,length,dx?'z':'x',0,dx||dz,{seed:seed*83+ivy.length}])
 }
 if(k)k.group('plainHomes')
 chunk(-3.92,3.92,-.68,.16,-3.08,3.18,stone,'floor',step)
 chunk(door-1.36,door+1.36,-.57,.14,3.16,3.95,coat,'floor',step)
 if(ruin){
   // Keep a walkable breach all the way into the exposed room.
   chunk(-3.78,-3.5,.16,2.93,-2.96,2.96,enamel)
   chunk(-3.5,-1.49,.16,2.93,2.68,2.96,enamel)
   chunk(-3.5,.33,.16,2.93,-2.96,-2.68,enamel)
   chunk(.33,1.26,.16,2.27,-2.96,-2.68,coat)
   chunk(1.26,3.78,.16,1.35,-2.96,-2.68,enamel)
   chunk(3.49,3.78,.16,1.03,-2.68,-.51,coat)
   chunk(3.49,3.78,.16,.52,-.51,2.96,stone)
   chunk(2.03,3.49,.16,.78,2.68,2.96,enamel)
   chunk(-3.48,-2.68,.17,.84,-2.57,-.39,iron)
   chunk(-3.49,-2.65,.84,.94,-2.6,-.36,stone)
   // Lowest end of a fallen roofing section rests on the tiled floor.
   const y=u=>.53+.33*(3.46-u)
   if(solid)solid(...bounds([.46,.16,-2.6],[3.46,y(.46),.12]),{
     incline:(a,b)=>Y+y((a-x)*fz-(b-z)*fx),noClimb:true,step:true})
   if(k){
     B(.53,1.24,.16,1.14,-2.54,-.13,iron,'wall')
     B(.58,1.21,.16,1.09,-.13,-.09,enamel,'wall')
     for(let j=0;j<3;j++)B(.69,1.08,.26+j*.23,.305+j*.23,-.09,-.02,bronze)
     const panel=(u,v,b=0)=>[u,y(u)+b,v]
     const top=[panel(.46,.12),panel(3.46,.12),panel(3.46,-2.6),panel(.46,-2.6)]
     F(top,coat,'wall')
     const bottom=top.map(([u,h,v])=>[u,h-.38,v])
     F(bottom.slice().reverse(),stone,'wall')
     top.forEach((p,i)=>{const j=(i+1)%4;F([bottom[i],bottom[j],top[j],p],stone,'wall')})
     F([panel(.46,-.22,.016),panel(3.46,-.22,.016),panel(3.46,-.46,.016),panel(.46,-.46,.016)],red,'wall')
   }
 }else{
   // Occupied facades are drawn around the glazing in skin(). They
   // retain the same closed building volume for movement and aim.
   if(!lit||solid)chunk(-3.78,3.78,.16,2.94,-2.96,2.96,enamel)
   chunk(air-.7,air+.7,3.76,4.56,-.88,.3,coat)
   if(roof==='garden')chunk(rack-1.48,rack+1.48,3.77,4.07,1.6,2.53,enamel)
   if(roof==='solar'&&solid)solid(...bounds([rack-1.59,3.78,-.73],[rack+1.59,solarHeight(-.73),.91]),{
     step:true,incline:(a,b)=>Y+solarHeight(fx*(a-x)+fz*(b-z))})
 }
 // A low utility bay abuts the end wall. Shorten it on damaged units.
 const bayHeight=ruin?1.04:rnd(1.63,2.18)
 chunk(-4.67,-3.75,-.54,bayHeight,-1.47,1.55,coat)
 const edge=ruin?-1.17:4
 if(solid){
   solid(...bounds([-3.98,2.93,-3.19],[edge,3.77,3.19]),{noClimb:true})
   if(lit)solid(...bounds([-hand*2.06-.66,.16,2.97],[-hand*2.06+.66,.72,3.53]))
   return
 }
 // Rounded corners in plan. Decrease the radius up through the roof
 // courses so the red waist follows the same profile around the ends.
 function ring(h,inset){
   const l=-4+inset,r=ruin?edge:4-inset,d=3.23-inset
   const a=.58-inset,b=ruin?0:a
   return [[l+a,h,d],[r-b,h,d],...(ruin?[]:[[r-b*.31,h,d-b*.31],[r,h,d-b],[r,h,-d+b],[r-b*.31,h,-d+b*.31]]),
     [r-b,h,-d],[l+a,h,-d],[l+a*.31,h,-d+a*.31],[l,h,-d+a],[l,h,d-a],[l+a*.31,h,d-a*.31]]
 }
 let lower=ring(2.91,.08)
 F(lower.slice().reverse(),0x756e62,'wall')
 for(const [h,inset,c] of [[2.99,0,iron],[3.16,0,red],[3.38,.025,coat],[3.58,.11,coat],[3.72,.26,coat],[3.78,.47,coat]]){
   const upper=ring(h,inset)
   lower.forEach((p,i)=>{
     const j=(i+1)%lower.length
     F([p,lower[j],upper[j],upper[i]],ruin&&i===1?stone:c,'wall')
   })
   lower=upper
 }
 F(lower,coat,'wall')
 // A worn identification stripe on the shoulder of the moulding.
 for(let i=0;i<12;i++){
   const u=-3.12+.52*i
   if((ruin&&u>edge-.5)||(!lit&&rnd()<.31))continue
   const r=u+rnd(.34,.515)
   F([[u,3.39,3.221],[r,3.39,3.221],[r+.085,3.54,3.157],[u+.085,3.54,3.157]],i%4===2?iron:red,'wall')
 }
 B(-4.69,-3.74,bayHeight-.1,bayHeight+.028,-1.49,1.57,stone,'wall')
 B(-4.7,-4.66,.36,bayHeight-.27,-1.12,1.08,ink)
 for(let h=.41;h<bayHeight-.26;h+=.135)B(-4.75,-4.69,h,h+.064,-1.08,1.04,enamel)
 // Solid trim around an open rectangle. A dark plate behind the glass
 // would compete with the lit face at field distances.
 function frame(box,a,b,lo,hi){
   return (l,r,y,h,...style)=>{
     box(l,a,y,h,...style);box(b,r,y,h,...style)
     box(a,b,y,lo,...style);box(a,b,hi,h,...style)
   }
 }
 // Build each facade in its own tangent plane. Shards remain in their
 // individual frames, over the nearly black shadow of an empty room.
 function skin(dx,dz,l,r,d,windows){
   const point=(a,y,t)=>[a*dz+(d+t)*dx,y,(d+t)*dz-a*dx]
   const panel=(pts,t,c,m)=>F(pts.map(([a,y])=>point(a,y,t)),c,m)
   const rect=(a,b,y,h,t,c,m)=>panel([[a,y],[b,y],[b,h],[a,h]],t,c,m)
   const bar=(a,b,y,h,n,s,c,m)=>k.slab(...bounds(point(a,y,n),point(b,h,s)),c,m||'iron')
   const cuts=[]
   if(lit){
     for(const [a,b] of windows)cuts.push([a,b,1.1,2.34])
     if(dz===1)cuts.push([door-.39,door+.39,1.24,2.29])
     cuts.sort(([a],[b])=>a-b)
     let start=dx?-2.96:l
     for(const [a,b,y,h] of cuts){
       rect(start,a,.16,2.94,0,enamel,'wall')
       rect(a,b,.16,y,0,enamel,'wall');rect(a,b,h,2.94,0,enamel,'wall')
       start=b
     }
     rect(start,dx?2.96:r,.16,2.94,0,enamel,'wall')
   }
   for(let u=l+.09;u<r-.06;u+=.205){
     const lo=!lit&&rnd()<.14?rnd(.3,1.6):.18
     const hi=!lit&&rnd()<.12?rnd(1.79,2.8):2.91
     const color=k.mul(enamel,rnd(.29,.62)),cut=cuts.find(([a,b])=>u<b&&u+.037>a)
     if(cut){
       rect(u,u+.037,lo,cut[2],.017,color);rect(u,u+.037,cut[3],hi,.017,color)
     }else rect(u,u+.037,lo,hi,.017,color)
     if(!lit&&rnd()<.23){
       const y=rnd(.26,2.48)
       panel([[u+.04,y],[u+.154,y+.13],[u+.17,y+.32],[u+.06,y+.25]],.022,
         rnd()<.5?bronze:stone,'wall')
     }
   }
   bar(l,r,.21,.39,-.01,.05,iron,'wall')
   for(const a of [l+.07,r-.07])bar(a-.06,a+.06,.2,2.92,-.016,.056,iron)
   for(const [a,b] of windows){
     if(lit)frame(bar,a,b,1.1,2.34)(a-.09,b+.09,1.02,2.42,0,.115,ink)
     else bar(a-.09,b+.09,1.02,2.42,.021,.105,ink)
     bar(a-.16,b+.16,.94,1.05,-.026,.215,coat,'wall')
     const count=Math.ceil((b-a)/.64),w=(b-a)/count
     for(let i=0;i<count;i++){
       const p=a+i*w+.022,q=p+w-.046
       const color=lit?[0xffbd69,0xffda8a,0xf3a75c][i%3]:rnd()<.5?0x486162:0x3a4c57
       if(lit){
         rect(i?p-.046:a,p,1.1,2.34,.115,ink)
         rect(p,q,1.1,1.91,.115,color,'window')
         rect(p,q,1.96,2.34,.115,color,'window')
         if(i===count-1)rect(q,b,1.1,2.34,.115,ink)
       }else if(rnd()>.78){
         rect(p,q,1.1,2.34,.115,color)
       }else{
         panel([[p+.28*w,2.18],[q,rnd(1.77,2.29)],[q,2.34],[p,2.34],[p,rnd(1.44,2.04)]],.116,color)
         panel([[p+.36*w,1.17],[p,rnd(1.3,1.6)],[p,1.1],[q,1.1],[q,rnd(1.17,1.43)]],.12,color)
       }
     }
     bar(a,b,1.91,1.96,.105,.133,iron)
     if(!lit){
       const slant=rnd(-.36,.36)
       for(const h of [1.24,1.65]){
         if(rnd()<.19)continue
         L(point(a-.19,h,.214),point(b+.12,h+slant,.214),.116,rnd()<.52?bronze:iron,4,'wall')
       }
     }
   }
 }
 skin(0,1,-3.78,ruin?-1.49:3.78,2.96,ruin?[]:[hand>0?[-3.18,-1.02]:[1.02,3.18]])
 skin(0,-1,ruin?-.33:-3.78,3.78,2.96,ruin?[[.46,2.86]]:[[-2.99,-.67],[.76,2.95]])
 skin(-1,0,-2.9,2.9,3.78,[])
 if(!ruin)skin(1,0,-2.9,2.9,3.78,[[-1.89,1.32]])

 if(ruin){
   vine(-2.81,3.68,3.08,1.18,rnd(1.7,3.16))
   vine(-2.44,3.62,-3.1,1.73,2.5,0,-1)
   vine(-1.2,3.77,.13,2.47,rnd(1.02,2.7),1,0)
   // Snapped rods protrude from the fracture. A loose side wall frame
   // leans outward but keeps the route through the front clear.
   for(let j=0;j<7;j++){
     const v=-2.46+.79*j
     L([-1.22,3.28,v],[-rnd(.24,.83),rnd(2.96,3.43),v+.14],.035,bronze)
   }
   for(const v of [-.49,1.2,2.87]){
     const h=rnd(1.41,2.87)
     L([3.62,.28,v],[3.75,h,v+.08],.087,iron)
   }
   L([3.62,1.93,-.51],[3.83,.7,2.9],.093,bronze)
   for(let i=0;i<12;i++){
     const u=rnd(1.78,3.54),v=rnd(.36,2.74)
     L([u,.177,v],[u-.42,rnd(.18,.32),v+.13],rnd(.085,.188),i%4?stone:enamel,4,'wall')
   }
   return
 }
 // Recessed two-tone vestibule, vent, and an enamel wall lamp.
 const vestibule=lit?frame(B,door-.39,door+.39,1.24,2.29):B
 vestibule(door-.91,door+.91,.16,2.83,2.947,3.086,coat,'wall')
 vestibule(door-.74,door+.74,.16,2.63,3.084,3.12,ink)
 vestibule(door-.63,door+.63,.16,2.57,3.121,3.151,k.mul(enamel,lit?1.15:.68),'wall')
 vestibule(door-.44,door+.44,1.19,2.34,3.15,3.18,ink)
 if(lit){
   for(const [y,h] of [[1.24,1.56],[1.6,1.98],[2.02,2.29]])
     F([[door-.39,y,3.18],[door+.39,y,3.18],[door+.39,h,3.18],[door-.39,h,3.18]],0xffce7a,'window')
 }else B(door-.39,door+.39,1.24,2.29,3.18,3.2,0x324449)
 for(const y of [1.56,1.98])B(door-.44,door+.44,y,y+.04,3.18,3.21,iron)
 B(door-.58,door-.48,.91,1.22,3.15,3.25,lit?brass:stone)
 const a=door-hand*1.23
 const lamp=lit?frame(B,a-.111,a+.111,1.73,2.09):B
 lamp(a-.148,a+.148,1.67,2.16,2.96,3.18,iron)
 B(a-.111,a+.111,1.73,2.09,3.17,3.22,lit?0xffde91:0x807968,lit?'lamp':'iron')
 B(a-.187,a+.187,2.09,2.16,3,3.25,lit?brass:bronze)
 const v=hand*2.92
 B(v-.43,v+.43,2.12,2.76,2.97,3.05,ink)
 for(let j=0;j<5;j++)B(v-.4,v+.4,2.16+j*.115,2.223+j*.115,3.05,3.102,enamel)

 // Roof fan, intake grille, and bent return line.
 B(air-.74,air+.74,4.53,4.62,-.93,.35,iron)
 B(air-.49,air+.49,3.89,4.44,.297,.36,ink)
 for(let j=0;j<4;j++)B(air-.48,air+.48,3.94+j*.125,4+j*.125,.36,.41,enamel)
 const line=[[air,4.17,-.78],[air,4.17,-1.68],[air,3.977,-1.89],[air,3.977,-3.21],[air,3.73,-3.46],[air,.16,-3.46]]
 k.line(line.map(at),.078,lit?brass:bronze,'iron',7)
 for(const h of [.56,2.37])B(air-.09,air+.09,h,h+.096,-3.56,-2.94,iron)
 vine(-hand*2.62,3.62,3.101,lit?.83:1.29,lit?1.14:rnd(1.79,3.14))
 vine(hand*2.45,3.62,-3.101,rnd(1,1.96),rnd(1.42,3),0,-1)
 vine(-3.88,3.62,-.48,rnd(1.2,2),1.86,-1,0)
 if(roof==='garden'){
   // Old cooling trays now grow herbs and scarlet poppies.
   B(rack-1.52,rack+1.52,4.035,4.12,1.55,2.58,iron)
   B(rack-1.44,rack+1.44,4.12,4.13,1.62,2.51,0x614737)
   for(let i=0;i<14;i++){
     const u=rack+rnd(-1.29,1.29),v=rnd(1.72,2.41),h=rnd(4.36,4.71)
     for(const s of [-1,1]){
       const leaf=[[u-.125,4.11,v],[u+.125,4.11,v+.13],[u+s*.28,h,v+s*.19]]
       const c=rnd()<.5?0x87943a:0xc3b848
       F(leaf,c);F(leaf.reverse(),c)
     }
     if(i%3===0){
       L([u,4.12,v],[u+.12,h+.16,v],.015,0x677329)
       L([u+.12,h+.1,v],[u+.12,h+.22,v],.11,0xf25b24,5)
     }
   }
   vine(rack+.21,3.64,3.08,.94,1.15)
 }else if(roof==='solar'){
   // Glazed cells on pitched tubular racks, facing the lane.
   const p=(u,v,h=0)=>[rack+u,solarHeight(v)+h,v]
   for(const u of [-1.37,1.37])for(const v of [-.58,.77])L([rack+u,3.77,v],p(u,v),.063,iron)
   for(const a of [-1.59,.04]){
     const b=a+1.55
     const sheet=[p(a,.91),p(b,.91),p(b,-.73),p(a,-.73)]
     F(sheet,0x849ba0);F(sheet.reverse(),iron)
     for(let j=0;j<4;j++)for(let i=0;i<4;i++){
       const u=a+.046+j*.374,v=.859-i*.391
       F([p(u,v,.015),p(u+.353,v,.015),p(u+.353,v-.368,.015),p(u,v-.368,.015)],
         rnd()<.21?0x415774:0x273d56)
     }
     for(const u of [a,b])L(p(u,.91),p(u,-.73),.044,brass)
     for(const v of [-.73,.91])L(p(a,v),p(b,v),.044,iron)
   }
 }else if(roof==='aerial'){
   const u=rack*1.44,v=-1.28
   B(u-.24,u+.24,3.76,4.18,v-.26,v+.26,iron)
   L([u,4,v],[u,5.95,v],.051,bronze)
   L([u-1.08,5.84,v],[u+1.08,5.84,v],.034,iron)
   for(let i=0;i<5;i++){
     const a=u-.98+i*.48,b=.72-.107*i
     L([a,5.84,v-b],[a,5.84,v+b],.026,stone)
   }
   k.line([[u,5.15,v],[u*.64,4.26,v],[u*.22,4.05,v],[air,4.34,-.78]].map(at),.024,ink)
 }
 if(!lit){
   vine(3.88,3.62,1.24,1.31,rnd(1.8,3.06),1,0)
   if(seed%2){
     // Jammed roll shutters leave an uneven band of glazing exposed.
     const n=5+seed%6
     for(let i=0;i<n;i++){
       const h=2.73-i*.156
       B(door-.79,door+.79,h-.14,h,3.22,3.285,i===n-1?bronze:0x546163,'wall')
     }
     B(door-.94,door+.94,2.64,2.83,3.14,3.41,iron)
   }else{
     L([door-.91,.63,3.34],[door+.92,1.76,3.34],.132,bronze,4,'wall')
     L([door-.95,1.55,3.43],[door+.94,1.36,3.43],.084,iron)
   }
   for(const s of [-1,1])L([door+s*1.19,2.89,3.06],[door+s*1.24,rnd(1.84,2.72),rnd(3.5,4.1)],.04,iron)
   return
 }
 // Sun-bleached canvas on a lightly sagging frame.
 const shade=seed%7<4?0xf0ad43:0xe5bd6d
 const corner=(s,t)=>[door+s*1.29,2.985-.61*t-.37*t*(1-t),3.19+1.72*t]
 for(let i=0;i<5;i++){
   const t=i/5,u=t+.2,cloth=[corner(-1,t),corner(-1,u),corner(1,u),corner(1,t)]
   F(cloth,shade,'wall')
   F(cloth.reverse(),0xc88936,'wall')
 }
 for(const s of [-1,1]){
   L(corner(s,0),[door+s*1.29,2.35,3.02],.04,bronze)
   L([door+s*1.29,2.35,3.02],corner(s,1),.035,brass)
 }
 L(corner(-1,1),corner(1,1),.052,bronze)
 // Reused tins and an herb box beneath the kitchen window.
 const u=-hand*2.06
 B(u-.61,u+.61,.16,.68,2.99,3.51,enamel,'wall')
 B(u-.66,u+.66,.64,.72,2.97,3.53,iron)
 for(let i=0;i<14;i++){
   const p=u+rnd(-.56,.56),v=rnd(3.1,3.43)
   const leaf=[[p-.095,.67,v],[p+.093,.68,v+.053],[p+rnd(-.32,.32),rnd(.89,1.29),v+rnd(-.16,.35)]]
   const c=i%3?0x87943a:0xc3b848
   F(leaf,c);F(leaf.reverse(),c)
 }
 for(let i=0;i<2;i++){
   const b=hand*(2.44+i*.55),h=.69-.18*i
   L([b,.055,3.34],[b,h,3.34],.252,i?red:coat,8,'wall')
   L([b,h,3.34],[b,h+.059,3.34],.274,iron,8)
 }
}
