// Shelters in the lee of the gallery. Keep the north span and the aisle
// between the columns and the shuttered bays open all the way to the sea.
const {sin,cos,PI}=Math
const coal=0x192529,iron=0x394649,rust=0x83442c,wood=0xa77242,bamboo=0xd8a95e
const oat=0xe9d5ab,red=0xc54526,sea=0x2e767c,gold=0xee9b32,light=0xffd17c
// Centre the seat between the gallery columns, leaving a quarter metre
// free at each end. Its luggage and floor stain move with the seat.
const seatX=(19.5+23.47)/2,seatZ=-191.34,seatWidth=3.47

export function arcade(solid,k,ivy){
 if(solid){
   const prop=(x,z,w,d,h,b=4)=>solid(x-w/2,x+w/2,b,b+h,z-d/2,z+d/2)
   // Counter, service rack, stove and salvaged seats.
   prop(18.95,-208.45,.89,3.88,1)
   prop(22.98,-208.08,.7,3.63,2.75)
   prop(21.44,-206.1,1.42,.84,1.4)
   prop(17.63,-207.15,.47,.47,.51)
   prop(17.56,-209.05,.47,.47,.51)
   for(const z of [-210.87,-205.7])for(const x of [18.22,23.29])prop(x,z,.11,.11,3.64)
   for(let j=0;j<4;j++)prop(18.86+j*1.267,-208.28,1.267,5.17,.35,6.92+.213*j)
   prop(33.41,-219.83,1.95,4.36,1)
   prop(33.15,-219.8,2.88,4.82,.84,6.93)
   prop(31.77,-221.54,.12,1.26,2.89)
   for(const z of [-222.17,-217.43])prop(31.69,z,.12,.12,3.16)
   prop(33.47,-223.71,1.63,1.74,2.33)
   prop(33.76,-201.53,1.35,8.3,1.12)
   prop(33.36,-201.53,2.13,8.1,.68,7.53)
   prop(31.95,-204.23,.93,.93,1.14)
   prop(32.18,-198.45,.95,.95,1.05)
   prop(33.65,-193.22,1.66,2.76,1.31)
   prop(seatX,seatZ,seatWidth,.87,.577)
   prop(seatX-1.14,seatZ-.04,.73,.56,.57,4.577)
   prop(seatX-.225,seatZ-.04,.75,.4,.4,4.577)
   return
 }
 const {slab,beam,line,face,mul,group}=k
 group('cableCamp')
 let state=1968
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const cloth=(p,color,m='shell')=>{face(p,color,m);face(p.slice().reverse(),color,m)}
 const box=(x,y,z,w,h,d,c,m='wall')=>slab(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2,c,m)
 const rod=(x,z,b,t,r,c=iron,m='iron',n=6)=>beam([x,b,z],[x,t,z],r,c,m,n,r>=.097)
 // Faceted spun shapes for enamelware, flower pots, lanterns and sacks.
 function spin(x,y,z,r,h,shape,colors,n=7,m='iron'){
   let prev
   for(const [i,[w,v,lean=0]] of shape.entries()){
     const ring=Array.from({length:n},(_,j)=>{
       const a=j*2*PI/n
       return [x+r*(w*cos(a)+lean),y+h*v,z+r*w*sin(a)]
     })
     if(prev)for(let j=0;j<n;j++){
       const l=(j+1)%n
       const p=[prev[j],ring[j],ring[l],prev[l]]
       face(p,colors[i-1],m)
     }
     prev=ring
   }
   face(prev.reverse(),colors[colors.length-1],m)
 }
 function festoon(x,z,Z,y,Y,sag,n){
   const p=(u,d=0)=>[x,y+(Y-y)*u-4*sag*u*(1-u)+d,z+(Z-z)*u]
   for(let i=0;i<n;i++){
     const u=(i+.45)/n,[a,b,c]=p(u)
     line([p(i/n),p(u),p((i+1)/n)],.024,coal)
     rod(a,c,b-.15,b,.045,iron,'iron',4)
     if(i===2||i===7)continue
     rod(a,c,b-.28,b-.14,.082,light,'lamp',5)
     rod(a,c,b-.32,b-.28,.059,rust,'iron',4)
   }
 }
 function leaves(x,y,z,w,h,count=12){
   for(let j=0;j<count;j++){
     const a=j*2.39,f=w*(.28+.76*rnd()),v=h*(.35+.65*rnd())
     const p=(r,t,u)=>[x+f*(r*cos(a)-u*sin(a)),y+v*t,z+f*(r*sin(a)+u*cos(a))]
     const c=[0x9cb32f,0x53782b,0x73872a,0xbbbd36,0x3c602c][j%5]
     const tip=p(1,.53+.49*rnd(),0),base=p(0,0,0)
     cloth([base,p(.51,.77,.14),tip],c,'iron')
     cloth([base,tip,p(.57,.81,-.17)],mul(c,.68),'iron')
   }
 }
 // The corner kitchen has a tarred canvas fly with two repair seams.
 // Curled edges gather at the tie points, the faded hem doubles as a
 // sun screen, and the storage shelves are open from both sides.
 const roof=(u,v)=>[18.22+u*5.07,7.24+u*.94+.09*cos(v*PI*10)-.35*sin(v*PI)-.25*sin(u*PI),-210.87+5.17*v]
 for(const z of [-210.87,-205.7])for(const x of [18.22,23.29]){
   const t=x<20?7.37:8.29
   rod(x,z,4,t,.075,iron,'iron',5)
   for(const y of [4.1,t-.17])rod(x,z,y,y+.21,.098,bamboo,'iron',5)
 }
 for(let j=0;j<15;j++){
   const a=j/15,b=(j+1)/15
   for(let i=0;i<4;i++){
     const u=i/4,U=u+.25
     const c=j===2||j===12?oat:i===2&&j>=7&&j<10?wood:j%3===1?0xdb542b:red
     cloth([roof(u,a),roof(U,a),roof(U,b),roof(u,b)],mul(c,.89+.19*rnd()))
   }
   const fringe=(u,d)=>{
     const [x,y,z]=roof(0,u)
     return [x-d*.085,y-d*(.49+.11*sin(u*PI*6)),z]
   }
   for(const [t,T] of [[0,.73],[.73,.82],[.82,1]]){
     cloth([fringe(a,t),fringe(a,T),fringe(b,T),fringe(b,t)],t===.73?bamboo:j===2||j===12?oat:0x982e1b)
   }
 }
 festoon(18.04,-219.17,-205.06,10.82,9.1,1.67,12)
 festoon(18.04,-205.06,-191.84,9.1,10.33,1.5,10)
 for(const z of [-219.17,-205.06,-191.84])beam([18.03,z<-210?10.82:z<-200?9.1:10.33,z],[18.56,z<-210?10.82:z<-200?9.1:10.33,z],.057,iron)
 for(const z of [-210.87,-205.7]){
   beam([18.22,6.52,z],[19.17,7.26,z],.048,bamboo)
   beam([18.22,7.18,z],[23.29,8.11,z],.067,rust)
 }
 box(18.95,4,-208.45,.73,.94,3.69,sea)
 for(let i=0;i<9;i++)box(18.58,4.09,-210.09+i*.41,.076,.78,.37,i%3?0x2b616a:0x335758)
 box(18.95,4.91,-208.45,.93,.116,3.88,bamboo)
 for(const y of [4.082,4.78])box(18.52,y,-208.45,.079,.077,3.79,0x344246,'iron')
 for(const z of [-210.23,-206.7])box(18.51,4.071,z,.095,.846,.084,0x664b2d,'iron')
 // The front of a retired induction grille is a footrest. A tea towel
 // hangs over its left side, held down by a stack of used bowls.
 box(18.48,4.17,-208.47,.11,.5,1.48,coal)
 for(let i=0;i<4;i++)box(18.4,4.21+i*.112,-208.47,.075,.048,1.35,iron,'iron')
 for(let j=0;j<8;j++){
   const z=-210.21+j*.08,c=j===1||j===6?0xb03826:oat
   const fold=(u,v)=>[18.46+.019*sin((j+u)*2)-v*.055,5.043-v*(.718+.06*cos((j+u)*1.29)),z+.08*u]
   cloth([fold(0,0),fold(1,0),fold(1,1),fold(0,1)],c,'iron')
   cloth([fold(0,0),fold(1,0),[19.24,5.045,z+.08],[19.24,5.045,z]],c,'iron')
 }
 for(const z of [-207.15,-209.05]){
   const x=z<-208?17.56:17.63
   rod(x,z,4.41,4.52,.31,red)
   for(const d of [-1,1])beam([x-.17,4,z+d*.17],[x+.17,4.44,z-d*.17],.048,d>0?iron:rust)
   for(const d of [-1,1])beam([x+.17,4,z+d*.17],[x-.17,4.44,z-d*.17],.048,wood)
 }
 function bowl(x,z,c){
   spin(x,5.027,z,.23,.17,[[.47,0],[.92,.77],[1,1]],[c,oat,0x814b25])
   beam([x-.19,5.22,z-.15],[x+.19,5.22,z+.12],.018,bamboo)
 }
 bowl(18.89,-207.19,oat);bowl(18.98,-209.06,red)
 for(let j=0;j<3;j++)spin(18.81,5.048+j*.081,-209.91,.176,.125,[[.43,0],[.94,.78],[1,1]],[sea,oat,iron])
 for(const z of [-207.7,-208.68,-209.94]){
   rod(19.15,z,5.03,5.27,.104,0xa9c5c2)
   rod(19.15,z,5.26,5.29,.118,coal)
 }
 box(22.98,4,-208.08,.41,2.64,3.56,0x28373c)
 for(let j=0;j<4;j++){
   const y=4.11+j*.628
   box(22.87,y,-208.08,.64,.082,3.58,wood)
   for(let m=0;m<7;m++){
     if(rnd()<.29)continue
     const z=-209.47+m*.46,h=.18+rnd()*.32
     rod(22.7,z,y+.08,y+h,.147,[oat,sea,rust,gold][m%4],'iron',5)
     rod(22.7,z,y+h,y+h+.054,.153,iron,'iron',5)
   }
 }
 box(22.63,6.39,-208.08,.13,.11,3.52,light,'lamp')
 for(const z of [-209.79,-206.37])box(22.63,4,z,.11,2.62,.11,iron,'iron')
 // Perforated kitchen lamp, suspended with a short red lead.
 line([[18.26,7.26,-210.85],[18.67,7.02,-210.37],[18.67,6.31,-210.37]],.034,rust)
 spin(18.67,5.69,-210.37,.235,.61,[[.6,0],[1,.3],[.95,.74],[.45,1]],[light,light,light,gold],8,'lamp')
 for(const [h,w] of [[5.67,.162],[5.88,.249],[6.15,.236],[6.27,.163]])rod(18.67,-210.37,h,h+.039,w,rust,'iron',8)
 // A soot-darkened drum stove with a kettle and a loose stovepipe.
 rod(21.44,-206.1,4,4.85,.43,iron,'wall',9)
 rod(21.44,-206.1,4.69,4.77,.45,rust)
 box(21.06,4.21,-206.1,.06,.32,.5,coal)
 for(const h of [4.28,4.37,4.46])box(21.01,h,-206.1,.06,.04,.38,gold,'lit')
 spin(21.44,4.85,-206.1,.33,.38,[[.76,0],[1,.38],[.78,.9],[.38,1]],[red,red,iron,coal])
 line([[21.44,5.16,-206.35],[21.44,5.48,-206.3],[21.44,5.48,-205.9],[21.44,5.16,-205.85]],.038,coal)
 line([[21.74,4.68,-205.97],[21.89,5.23,-205.8],[21.89,6.92,-205.8],[21.89,7.2,-205.03]],.125,iron,'iron',6)
 // Two curved aluminum leaves salvaged from a transfer pod form a
 // hood over the sleeping berth. A draw curtain hangs off one end.
 const hood=(u,v)=>[34.54-2.85*u,7.08+sin(PI*u)*.75-.17*u,-222.24+v*4.86]
 for(let i=0;i<7;i++){
   const a=i/7,b=(i+1)/7
   for(let j=0;j<5;j++){
     const u=j*.2,U=u+.2
     cloth([hood(a,u),hood(b,u),hood(b,U),hood(a,U)],j===1||j===3?0x426570:sea)
     if(i===6)beam(hood(b,u),hood(b,U),.091,bamboo)
   }
   for(const v of [0,.5,1])beam(hood(a,v),hood(b,v),.08,iron)
 }
 for(const z of [-222.17,-217.43])rod(31.69,z,4,7.05,.086,iron)
 box(33.41,4,-219.83,1.95,.46,4.36,0x6b5946)
 box(33.18,4.46,-219.89,1.26,.28,2.71,oat,'iron')
 box(33.23,4.74,-220.89,1.08,.18,.52,0xe8dfc9,'iron')
 for(let j=0;j<10;j++){
   const z=-220.18+j*.19,c=j===1||j===7?oat:0xb4502b
   const p=(x,y,d)=>[x+.041*sin((j+d)*2.5),y+.027*cos((j+d)*2.2),z+d*.19]
   cloth([p(32.43,4.78,0),p(33.83,4.78,0),p(33.83,4.78,1),p(32.43,4.78,1)],c,'iron')
   cloth([p(32.43,4.78,0),p(32.37,4.24,0),p(32.37,4.24,1),p(32.43,4.78,1)],c,'iron')
   beam(p(32.37,4.24,0),p(32.35,4.17,0),.014,oat)
 }
 for(let j=0;j<15;j++){
   const fold=(s,v)=>[31.73+sin(s*2.6)*.083+.11*v,6.89-v*2.64,-222.17+.085*s+.18*sin(PI*v)]
   cloth([fold(j,0),fold(j,1),fold(j+1,1),fold(j+1,0)],j%2?0xd38134:bamboo)
 }
 for(const z of [-220.43,-217.84]){
   rod(31.72,z,6.47,6.93,.021,coal)
   spin(31.72,6.04,z,.187,.48,[[.53,0],[1,.38],[.94,.69],[.42,1]],[light,light,light,gold],7,'lamp')
   for(const [b,w] of [[6.02,.107],[6.24,.19],[6.49,.118]])rod(31.72,z,b,b+.031,w,wood)
 }
 // Folded foil insulation clipped behind the cot and a few snapshots.
 box(34.42,4.48,-219.88,.11,2.52,4.44,0x45554d)
 for(let i=0;i<7;i++)box(34.35,4.58,-221.59+i*.56,.045,2.29,.48,i%2?0x687468:0x5f736e,'iron')
 line([[34.17,6.75,-221.99],[34.17,6.38,-220.37],[34.17,6.39,-219.51],[34.17,6.75,-217.72]],.021,coal)
 for(let i=0;i<6;i++){
   const z=-221.29+i*.53,y=6.38+.22*Math.max(0,Math.abs(z+219.91)-.37)
   box(34.14,y-.4,z,.023,.41,.31,oat,'iron')
   box(34.12,y-.31,z,.019,.29,.265,[rust,0x548ba7,0x657132][i%3],'iron')
   const snapshot=(u,v)=>[34.091,y+v,z+u]
   face([snapshot(-.13,-.31),snapshot(.13,-.31),snapshot(.13,-.24),
     snapshot(.018*cos(i*4),-.11),snapshot(-.13,-.27)],0x243337,'iron')
   box(34.09,y-.113,z-.061,.02,.043,.043,oat,'iron')
   box(34.1,y-.05,z,.049,.11,.052,wood)
 }
 box(33.05,4.46,-217.97,.59,.47,.51,0xa86736)
 box(33.05,4.88,-217.97,.62,.12,.53,bamboo)
 rod(33.05,-217.97,5,5.16,.152,red)
 leaves(33.05,5.16,-217.97,.221,.36)
 // Rain collector, supply hose and filter beside the disused shutter.
 spin(33.48,4,-223.71,.83,2.38,[[.79,0],[1,.12],[1,.86],[.73,1]],[iron,0x607f87,sea,iron],10,'wall')
 for(const h of [4.35,5.93,6.03])rod(33.48,-223.71,h,h+.078,.864,h>6?gold:iron,'iron',10)
 line([[34.55,10.51,-224.36],[34.06,10.17,-224.36],[34.06,6.83,-224.36],[33.51,6.58,-223.71],[33.51,6.23,-223.71]],.148,rust,'iron',6)
 box(32.64,4.69,-223.71,.18,.89,.45,iron)
 box(32.54,5.03,-223.71,.06,.34,.12,0x92c6cc,'lit')
 line([[32.63,4.81,-223.71],[32.42,4.31,-223.71],[32.37,4.071,-223.39],[32.48,4.072,-222.64],[34.4,4.07,-222.54]],.068,coal,'iron',5)
 // A split nursery bench around a suspended salvage trellis.
 for(const z of [-203.68,-199.4]){
   box(33.75,4,z,1.22,1.05,3.93,sea)
   box(33.75,5,z,1.35,.14,4.01,bamboo)
   box(33.75,5.14,z,1.18,.036,3.78,0x422b20)
   for(const s of [-1,1]){
     const a=z+s*1.83
     rod(33.34,a,4,7.48,.063,iron,'iron',5)
     line([[33.34,7.42,a],[32.28,7.42,a],[34.59,8.39,a]],.067,iron)
   }
   for(let j=0;j<7;j++){
     const a=z+j*.53-1.59
     box(33.12,4.18,a,.04,.62,.413,j%2?0x325962:0x508189)
     leaves(33.56+.19*sin(j*3),5.16,a,.47,.36+.84*rnd(),9)
     if(j%2===0){
       const h=5.92+.32*rnd()
       rod(33.69,a,5.11,h,.028,0x627335,'iron',4)
       leaves(33.69,h-.22,a,.4,.36,5)
       for(let f=0;f<3;f++){
         const x=33.58+.082*cos(f*2.1)
         rod(x,a+.14*sin(f*2.1),h-.23,h-.068,.102,f===1?red:0xef681f,'iron',6)
       }
     }
   }
   const panel=(t,u)=>[32.24+t*2.21,7.47+t*.92,z-1.93+u*3.86]
   for(let i=0;i<4;i++)for(let j=0;j<6;j++){
     if(i===0&&j===2||i===2&&j===5)continue
     const a=i/4,b=j/6
     cloth([panel(a,b),panel(a+.244,b),panel(a+.244,b+.163),panel(a,b+.163)],rnd()<.3?0x566f7e:0x294351,'iron')
   }
   for(const i of [0,.5,1])beam(panel(i,0),panel(i,1),.077,iron)
   for(const i of [0,1])beam(panel(0,i),panel(1,i),.069,iron)
   for(const d of [-1,1]){
     const a=z+d*1.21
     rod(32.41,a,6.74,7.57,.022,rust)
     spin(32.41,6.47,a,.28,.34,[[.52,0],[1,1]],[0xc96b3d,wood])
     leaves(32.41,6.8,a,.39,.42,8)
   }
 }
 for(const [x,z] of [[31.95,-204.23],[32.18,-198.45]]){
   spin(x,4,z,.51,1.04,[[.68,0],[.94,.92],[1,1]],[0xa24c31,bamboo,0x574332],9,'wall')
   leaves(x,5,z,.92,1.18,19)
 }
 // A quiet bench looking across the strait, with a disused pack and a
 // belted blanket. Keep the walking lane clear around its outer edges.
 for(const dx of [-1.39,1.39])box(seatX+dx,4,seatZ,.27,.48,.82,iron)
 for(let i=0;i<4;i++)box(seatX,4.48,seatZ-.336+i*.224,seatWidth,.097,.201,i%2?0xb17946:wood)
 const bagX=seatX-1.14,bagZ=seatZ-.04
 box(bagX,4.577,bagZ,.69,.52,.44,0x626437)
 box(bagX,4.92,bagZ,.73,.2,.51,0x89834e)
 for(const x of [bagX-.22,bagX+.22])box(x,4.66,bagZ,.054,.49,.563,rust)
 beam([seatX-.6,4.77,bagZ],[seatX+.15,4.77,bagZ],.196,sea,'iron',8)
 for(const x of [seatX-.49,seatX-.01])beam([x,4.77,bagZ],[x+.064,4.77,bagZ],.209,bamboo,'iron',8)
 // Refuse carried by the wind collects at the piers. The soft items
 // are all ankle-height except for the large stack behind the bins.
 function rubbish(x,z,big){
   for(let j=0;j<(big?6:3);j++){
     const a=2.4*j,r=big?.46:.24,w=(big?.27:.16)+.13*rnd()
     const h=j>3?.51:0
     spin(x+sin(a)*(h?.19:r),4+h,z+cos(a)*(h?.19:r),w,w*1.83,
       [[.57,0],[1,.24],[.79,.67,.12],[.21,.85,-.15],[.37,1,.07]],
       [iron,0x384549,0x273437,0x5a6863,coal],6,'wall')
   }
   for(let j=0;j<16;j++){
     const a=rnd()*2*PI,d=.48+1.23*rnd(),u=x-cos(a)*d,v=z+sin(a)*d
     if(j%5===0){
       beam([u,4.07,v],[u+.14,4.07,v+.071],.081,j%2?rust:iron,'iron',6,true)
       beam([u+.112,4.07,v+.057],[u+.128,4.07,v+.065],.089,oat,'iron',6)
       continue
     }
     const t=rnd()*PI,f=.063+rnd()*.14
     const p=(l,m,h)=>[u+f*(l*cos(t)+m*sin(t)),4.019+f*h,v+f*(l*sin(t)-m*cos(t))]
     face([p(-.83,-.66,0),p(.88,-.73,.07),p(1,.57,.47),p(-.68,.7,.09)],j%2?0xb19064:0xd3cdbd,'wall')
   }
 }
 for(const [x,z] of [[19.21,-220.09],[24.96,-205.34],[32.88,-224.69],[33.02,-193.61],[13.57,-234.53],[23.78,-192.82]]){
   rubbish(x,z,x===33.02)
 }
 for(let i=0;i<2;i++){
   const z=-193.88+1.43*i
   box(33.96,4,z,1.21,1.28,1.29,i?0x33473b:0x315560)
   box(33.96,5.21,z,1.31,.134,1.35,iron)
   box(33.33,4.89,z,.08,.145,.82,bamboo)
 }
 for(const [x,z,w,d] of [[18.7,-219.47,1.4,.81],[19.31,-205.1,2.48,1.29],[23.83,-218.5,1.05,.98],[18.8,-192.18,1,.67],[33.8,-223.32,1.3,.39],[30.4,-213,1.44,.82],[33.34,-195,1,.68],[4.13,-233.74,1,.37]]){
   for(let i=0;i<8;i++){
     const u=rnd()*2-1
     leaves(x+w*u,3.973,z+d*(rnd()-.5),.27+rnd()*.39,.22+.68*rnd()*(1-u*u),5)
   }
 }
 for(const [x,y,z,w,h] of [[17.94,13.55,-218.85,3.8,5.4],[17.96,13.63,-204.8,2.71,3.86],[18.03,13.53,-195.6,3,6.44],
     [23.56,11.46,-219.15,1,4.67],[32.72,10.58,-226.05,1.82,3.76],
     [34.36,12.24,-224.13,3.5,4.41],[34.39,12.21,-205.3,4.31,5.02],
     [34.36,12.23,-194.83,1.81,6.3],[32.25,7.52,-202.97,1.21,1.18],[32.23,7.49,-199.28,1.19,1.43]]){
   ivy.push([x,y,z,w,h,'z',0,-1])
 }
 // Reuse the court paving batch for dry dirt and contact shading. Thin
 // concentric bands let the actual joints show through the darkening.
 group('cablePlaza')
 function stain(x,z,w,d){
   function point(i,s,h){
     const t=i*PI/4
     const edge=a=>Math.sign(a)*Math.sqrt(Math.abs(a))
     return [x+edge(cos(t))*w*s,h,z-edge(sin(t))*d*s]
   }
   for(let j=0;j<3;j++){
     const c=[0x90816a,0xb6a58f,0xd4c6af][j]
     const h=4.009-.001*j
     for(let i=0;i<8;i++){
       const p=(a,b)=>point(i+a,.7+.15*(j+b),h)
       face([p(0,0),p(0,1),p(1,1),p(1,0)],c,'floor')
     }
   }
   face(Array.from({length:8},(_,i)=>point(i,.7,4.009)),0x776b58,'floor')
 }
 for(const a of [[18.93,-208.45,.64,2.38],[17.63,-207.15,.37,.41],[17.56,-209.05,.36,.43],
   [22.98,-208.08,.63,2.28],[21.44,-206.1,.73,.68],[33.41,-219.83,1.24,2.53],
   [33.47,-223.71,1.12,.95],[31.95,-204.23,.58,.58],[32.18,-198.45,.58,.6],
   [33.75,-201.53,.86,4.89],[19.01,-219.35,1.27,1.46],[33.45,-193.22,1.25,1.81],
   [23.93,-205.12,1.24,1.31],[18.92,-205.02,1.2,1.28],[seatX,seatZ,seatWidth/2+.45,.64]])stain(...a)
}
