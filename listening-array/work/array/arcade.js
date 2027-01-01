import {turned} from './court-props.js'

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
 const spin=turned(k)
 function festoon(p,n){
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
   rod(x,z,4,t,.074,iron,'iron',8)
   for(const y of [4.03,6.46,t-.18]){
     rod(x,z,y,y+.146,.096,rust,'iron',8)
     rod(x,z,y+.05,y+.103,.099,bamboo,'iron',8)
   }
   box(x,4,z,.24,.058,.24,coal,'iron')
   rod(x,z,t-.035,t+.044,.1,bamboo,'iron',8)
 }
 // The lip of each scallop follows the roof pleats. Back the front
 // with a darker facing and run a narrow woven binding down both edges.
 const fringe=(v,d)=>{
   const [x,y,z]=roof(0,v)
   return [x-.081*d-.034*sin(d*PI)+.028*sin(v*PI*30)*d,y-d*(.45-.073*cos(v*PI*10)),z]
 }
 const tones=Array.from({length:15},()=>Array.from({length:4},()=>.88+.19*rnd()))
 for(let j=0;j<45;j++){
   const a=j/45,b=(j+1)/45,stripe=j>=6&&j<9||j>=36&&j<39
   const fade=tones[Math.floor(j/3)]
   for(let i=0;i<8;i++){
     const u=i/8,U=u+.125
     const c=stripe?oat:i>=4&&i<6&&j>=21&&j<30?wood:j%9>=3&&j%9<6?0xdf562e:red
     cloth([roof(u,a),roof(U,a),roof(U,b),roof(u,b)],mul(c,fade[i>>1]),'iron')
   }
   for(const [t,T,c] of [[0,.1,rust],[.1,.72,0xa6341e],[.72,.8,bamboo],[.8,.94,0xa6341e],[.94,1,0x60321f]]){
     cloth([fringe(a,t),fringe(a,T),fringe(b,T),fringe(b,t)],stripe&&T<1?oat:c,'iron')
   }
   if(j%9===0||j===44){
     const v=j===44?1:a
     line(Array.from({length:9},(_,i)=>roof(i/8,v)),.017,0x89351b)
     beam(fringe(v,0),fringe(v,1),.018,wood)
   }
 }
 // Bamboo crossbar, a row of clipped order slips and a dark indigo
 // split curtain. A pair of bleached chevrons is sewn into each panel.
 beam([18.24,6.64,-210.87],[18.24,6.64,-205.7],.055,wood,'iron',8)
 for(let j=0;j<5;j++){
   const z=-207.71+.352*j,drop=.725+.067*sin(j*2)
   const tab=(s,h)=>[18.26+.034*sin(PI*h)+.023*sin(PI*2*s),6.65-h*drop,z+s*.334+h*.04]
   for(let i=0;i<4;i++){
     const a=i/4,b=(i+1)/4
     const seam=(s,t)=>tab(s,t===1||!t?t:t-.135*Math.abs(.5-s))
     for(const [u,v,c] of [[0,.741,0x225462],[.741,.787,oat],[.787,.845,sea],[.845,.888,bamboo],[.888,1,0x20505a]]){
       cloth([seam(a,u),seam(b,u),seam(b,v),seam(a,v)],c,'iron')
     }
   }
   for(const s of [.19,.81])beam(tab(s,.034),[18.225,6.728,z+s*.334],.023,red)
 }
 for(let i=0;i<4;i++){
   const z=-209.96+i*.218,h=6.29-.18*sin(i*1.15)
   cloth([[18.228,6.63,z],[18.228,6.63,z+.16],[18.22,h,z+.20],[18.22,h,z+.04]],i===2?bamboo:oat,'iron')
   box(18.207,6.572,z+.073,.036,.118,.04,iron,'iron')
   for(let n=0;n<2;n++)box(18.208,h+.052+n*.055,z+.12,.01,.022,n?.064:.093,rust,'iron')
 }
 for(const [z,Z,y,Y,sag,n] of [[-219.17,-205.06,10.82,9.1,1.67,12],[-205.06,-191.84,9.1,10.33,1.5,10]])
   festoon(u=>[18.04,y+(Y-y)*u-4*sag*u*(1-u),z+(Z-z)*u],n)
 for(const z of [-219.17,-205.06,-191.84])beam([18.03,z<-210?10.82:z<-200?9.1:10.33,z],[18.56,z<-210?10.82:z<-200?9.1:10.33,z],.057,iron)
 // Bow over the laundry, from the window sill to a short drop bracket
 // under the gallery, offset along the deck from the clothesline post.
 const sill=[1.48,14.26,-239.43],hook=[18.16,12.78,-221.47]
 beam([sill[0],sill[1],-239.72],sill,.057,iron)
 rod(hook[0],hook[2],hook[1]-.04,13.3,.05,iron)
 rod(hook[0],hook[2],13.18,13.28,.11,rust)
 festoon(t=>{
   // Space the sockets more closely in parameter space at the steeper end.
   const u=t+.12*sin(PI*t),bow=sin(PI*u)
   return [sill[0]+(hook[0]-sill[0])*u,sill[1]+(hook[1]-sill[1])*u-1.99*bow,
     sill[2]+(hook[2]-sill[2])*u-3.93*bow]
 },20)
 for(const z of [-210.87,-205.7]){
   beam([18.22,6.52,z],[19.17,7.26,z],.048,bamboo)
   beam([18.22,7.18,z],[23.29,8.11,z],.067,rust)
 }
 // A laminated counter with a scarred brass edge and steel corner guards.
 box(18.95,4,-208.45,.73,.94,3.69,0x284448,'iron')
 for(let i=0;i<9;i++)box(18.58,4.09,-210.09+i*.41,.076,.78,.388,i%3?0x347b79:0x396163,'iron')
 for(let j=0;j<2;j++){
   box(19.322,4.165,-207.56-1.77*j,.033,.606,1.7,sea,'iron')
   box(19.354,4.61,-208.25-.41*j,.055,.061,.283,wood,'iron')
 }
 box(18.95,4.913,-208.45,.93,.064,3.88,0x684027,'iron')
 for(let j=0;j<4;j++)box(18.599+j*.234,4.974,-208.45,.23,.052,3.877,j%2?0xc4894b:0xd6a464,'iron')
 for(const y of [4.082,4.78,4.884])box(18.52,y,-208.45,.079,.077,3.79,iron,'iron')
 box(18.48,4.951,-208.45,.026,.033,3.81,bamboo,'iron')
 for(const z of [-210.23,-206.7]){
   box(18.51,4.071,z,.095,.846,.084,0x664b2d,'iron')
   box(18.467,4.912,z,.06,.124,.176,iron,'iron')
   for(const y of [4.13,4.818,4.982])beam([18.47,y,z],[18.429,y,z],.031,bamboo,'iron',6,true)
 }
 // Salvaged vent, inset drawer pulls and a copper foot rail.
 box(18.48,4.17,-208.47,.11,.5,1.48,coal,'iron')
 for(let i=0;i<4;i++)box(18.4,4.21+i*.112,-208.47,.075,.048,1.35,iron,'iron')
 for(const z of [-209.172,-207.77])box(18.4,4.18,z,.094,.463,.042,0x586464,'iron')
 for(const z of [-209.46,-207.204]){
   box(18.526,4.535,z,.055,.181,.338,0x215154,'iron')
   box(18.479,4.595,z,.062,.04,.212,bamboo,'iron')
 }
 for(const z of [-209.69,-207.27])beam([18.535,4.25,z],[18.18,4.21,z],.032,iron)
 beam([18.18,4.21,-209.78],[18.18,4.21,-207.18],.035,0x996442,'iron',8,true)
 // The cotton towel bends around the edge of the top under the dishes.
 const towel=(j,v)=>[v[0]+.015*sin(j*1.5)*v[2],v[1]+v[2]*.029*cos(j*1.36),-210.19+.051*j]
 const hem=[[19.24,5.035,0],[18.51,5.036,0],[18.417,4.994,.15],[18.391,4.887,.5],[18.386,4.32,1]]
 for(let j=0;j<12;j++){
   for(let i=1;i<hem.length;i++){
     const p=(a,b)=>towel(j+a,hem[i-1+b])
     cloth([p(0,0),p(1,0),p(1,1),p(0,1)],j===1||j===10?red:oat,'iron')
   }
   const p=towel(j,hem.at(-1))
   beam(p,[p[0]-.01,p[1]-.058,p[2]],.009,bamboo)
 }
 for(const z of [-207.15,-209.05]){
   const x=z<-208?17.56:17.63
   spin(x,4.39,z,.303,.14,[[.86,0],[1,.22],[1,.39],[.98,.82],[.88,1]],[coal,wood,0x943022,red,0xc14b2c],14)
   for(const s of [-1,1]){
     const a=x+.166*s
     for(const d of [-1,1]){
       beam([a,4,z+d*.187],[a,4.415,z-d*.187],.046,d>0?iron:wood,'iron',5)
       rod(a,z+d*.181,4,4.06,.06,coal)
     }
     beam([x-.166,4.09,z+.11*s],[x+.166,4.09,z+.11*s],.026,iron)
     beam([a,4.2,z],[x+.216*s,4.2,z],.039,bamboo,'iron',8,true)
   }
 }
 // Wheel-thrown serving bowls, glazed rims and a bamboo chopstick jar.
 function bowl(x,y,z,r,c){
   spin(x,y,z,r,r*.77,[[.43,0],[.48,.17],[.74,.36],[.97,.8],[1,1],[.9,1],[.77,.62]],
     [iron,c,c,oat,sea,oat,0x71381d],12)
 }
 for(const [x,z,c] of [[18.87,-207.16,oat],[18.98,-209.06,red]]){
   bowl(x,5.026,z,.221,c)
   for(const d of [-.023,.023])beam([x-.225,5.205,z-.163+d],[x+.24,5.217,z+.12+d],.012,bamboo,'iron',5)
 }
 for(let j=0;j<3;j++)bowl(18.81,5.036+j*.084,-209.91,.183,sea)
 spin(19.16,5.026,-208.69,.11,.238,[[.82,0],[1,.76],[1,1]],[rust,bamboo,coal])
 for(let j=0;j<9;j++){
   const a=j*2.4
   beam([19.16,5.12,-208.69],[19.16+.113*sin(a),5.47+.082*cos(a),-208.69+.115*cos(a)],.013,j%4?bamboo:red)
 }
 for(let i=0;i<2;i++){
   const z=-207.69-i*.208
   spin(19.16,5.026,z,.09,.263+i*.13,[[.84,0],[1,.09],[1,.34],[1,.6],[.54,.74],[.54,1]],
     [coal,0x613225,oat,0x613225,iron,i?red:gold])
 }
 // Two bamboo steamers with a slatted lid and a bent handle.
 for(let i=0;i<2;i++)spin(18.84,5.026+i*.13,-208.246,.207,.134,
   [[.97,0],[1,.14],[1,.84],[.96,1]],[wood,0xe4b564,wood,bamboo],12)
 for(let j=-2;j<=2;j++){
   const a=j*.067,b=Math.sqrt(.18*.18-a*a)
   beam([18.84-b,5.295,-208.246+a],[18.84+b,5.295,-208.246+a],.008,wood)
 }
 line([[18.84,5.29,-208.31],[18.84,5.356,-208.29],[18.84,5.356,-208.2],[18.84,5.29,-208.18]],.016,rust)
 box(22.98,4,-208.08,.41,2.64,3.56,0x28373c,'iron')
 for(let j=0;j<4;j++){
   const y=4.11+j*.628
   box(22.87,y,-208.08,.64,.082,3.58,wood,'iron')
   box(22.54,y+.013,-208.08,.042,.031,3.61,bamboo,'iron')
   for(let m=0;m<7;m++){
     if(rnd()<.29)continue
     const z=-209.47+m*.46,h=.183+rnd()*.3,c=[oat,sea,rust,gold][m%4]
     spin(22.694,y+.082,z,.149,h,[[.84,0],[1,.12],[1,.36],[1,.64],[.96,.8],[.8,.89],[.84,1]],
       [iron,c,m%3?oat:wood,c,c,iron,coal],8)
   }
 }
 box(22.63,6.39,-208.08,.13,.11,3.52,light,'lamp')
 for(const z of [-209.79,-206.37]){
   box(22.63,4,z,.11,2.62,.11,iron,'iron')
   for(const y of [4.22,5.46,6.12])beam([22.62,y,z],[22.62,y+.291,z+.286*Math.sign(-208-z)],.035,rust)
 }
 // Ribbed paper light and copper end caps.
 line([[18.26,7.26,-210.85],[18.67,7.02,-210.37],[18.67,6.31,-210.37]],.034,rust)
 // Form paper and hoops from a single profile so the ribs cannot clip
 // through the lamp as it lights up at dusk.
 for(let i=0;i<9;i++){
   const ring=(j,t)=>{
     const a=PI*j/6,r=.234-.101*(2*t-1)**2
     return [18.67+r*cos(a),5.69+t*.61,-210.37+r*sin(a)]
   }
   for(let j=0;j<12;j++){
     for(const [v,V,c,m] of [[0,.79,light,'lamp'],[.79,1,i%4?bamboo:rust,'iron']]){
       const a=(i+v)/9,b=(i+V)/9
       face([ring(j,a),ring(j,b),ring(j+1,b),ring(j+1,a)],c,m)
     }
   }
 }
 for(const y of [5.61,6.295])rod(18.67,-210.37,y,y+.081,.131,iron,'iron',10)
 beam([18.67,5.61,-210.37],[18.67,5.44,-210.37],.024,red)
 // A soot-darkened drum stove with a kettle and a loose stovepipe.
 spin(21.44,4,-206.1,.442,.86,[[.9,0],[1,.07],[.95,.14],[.95,.8],[1,.85],[1,.92],[.88,1]],
   [coal,iron,0x3b4747,rust,wood,iron,coal],14,'shell')
 box(21.06,4.19,-206.1,.103,.373,.54,coal,'iron')
 for(const h of [4.28,4.37,4.46])box(21.01,h,-206.1,.06,.04,.38,gold,'lit')
 spin(21.44,4.86,-206.1,.33,.38,[[.68,0],[.97,.18],[1,.46],[.91,.72],[.63,.92],[.7,1]],
   [coal,red,0xce4223,red,iron,0x9b331b],14)
 rod(21.44,-206.1,5.22,5.31,.067,coal,'iron',8)
 line([[21.44,5.13,-206.36],[21.44,5.426,-206.35],[21.44,5.518,-206.243],[21.44,5.518,-205.96],[21.44,5.426,-205.85],[21.44,5.13,-205.84]],.036,coal,'iron',6)
 line([[21.28,5,-206.29],[21.24,5.114,-206.481],[21.227,5.248,-206.555]],.079,red,'iron',8)
 line([[21.74,4.68,-205.97],[21.89,5.23,-205.8],[21.89,6.81,-205.8],
   [21.89,6.971,-205.746],[21.89,7.073,-205.623],[21.89,7.2,-205.03]],.125,iron,'iron',8)
 for(const y of [5.22,6.734])rod(21.89,-205.8,y,y+.105,.147,0x865034,'iron',8)
 // Two curved aluminum leaves salvaged from a transfer pod form a
 // hood over the sleeping berth. Sweep a folded metal section over
 // the arch so its standing seams and turned edges meet at the eave.
 {
   const section=[[-222.24,-.081,iron],[-222.24,.05,0x789490],[-222.18,.085,iron],[-222.09,0,sea],
     [-221.3,0,0x446b78],[-220.63,0,sea],[-219.9,0,iron],[-219.86,.064,0x789490],
     [-219.76,.064,iron],[-219.72,0,sea],[-218.99,0,0x446b78],[-218.32,0,sea],
     [-217.53,0,iron],[-217.44,.085,0x789490],[-217.38,.05,iron],[-217.38,-.081,0x28575b]]
   const hood=(i,j)=>{
     const [z,h]=section[j],u=i/16
     return [34.54-2.85*u,7.08+sin(PI*u)*.75-.17*u+h,z]
   }
   for(let j=0;j<section.length;j++){
     const l=(j+1)%section.length
     for(let i=0;i<16;i++)face([hood(i,j),hood(i+1,j),hood(i+1,l),hood(i,l)],section[j][2])
     if(l){
       const edge=(i,a)=>[hood(i,a)[0],hood(i,a)[1]-section[a][1]-.081,section[a][0]]
       if(section[j][0]!==section[l][0]){
         face([hood(0,j),hood(0,l),edge(0,l),edge(0,j)],iron)
         face([hood(16,l),hood(16,j),edge(16,j),edge(16,l)],sea)
       }
     }
   }
   beam([31.66,6.9,-222.26],[31.66,6.9,-217.36],.101,bamboo,'iron',10,true)
   for(const z of [-222.17,-219.81,-217.43]){
     beam([31.66,6.9,z-.063],[31.66,6.9,z+.063],.115,iron,'iron',10,true)
     if(z===-219.81)continue
     rod(31.69,z,4,6.88,.083,iron,'iron',10)
     rod(31.69,z,4.01,4.21,.123,coal,'iron',8)
     for(const y of [4.19,6.35,6.75])rod(31.69,z,y,y+.074,.104,bamboo,'iron',8)
     beam([31.69,6.39,z],[32.36,7.38,z],.047,iron,'iron',6)
   }
   // A low chest supports the mattress. The drawer pulls are bent
   // from scraps of strap iron, with one hidden beneath the throw.
   box(33.41,4,-219.83,1.87,.4,4.29,0x493c32)
   box(33.41,4.37,-219.83,1.95,.09,4.36,wood)
   for(let i=0;i<4;i++){
     const z=-221.42+1.06*i
     box(32.48,4.066,z,.08,.264,1.01,i%2?0x8c5934:0x966c44)
     line([[32.46,4.245,z-.13],[32.383,4.213,z-.1],[32.383,4.213,z+.1],[32.46,4.245,z+.13]],.024,bamboo)
   }
   // Rounded fabric corners with a pinched welt around each cushion.
   function cushion(x,y,z,w,h,d,c){
     const corner=t=>Math.sign(t)*Math.pow(Math.abs(t),.41)
     let prev
     for(const [r,v,shade] of [[.88,0,0],[.986,.35,.77],[1,.45,1.12],[.989,.54,.93],[.92,.87,1],[.68,1,1.04]]){
       const ring=Array.from({length:16},(_,i)=>{
         const t=i*PI/8
         return [x+w*r*corner(cos(t)),y+h*v,z+d*r*corner(sin(t))]
       })
       if(prev)for(let i=0;i<16;i++){
         const j=(i+1)%16
         face([prev[i],ring[i],ring[j],prev[j]],mul(c,shade),'iron')
       }
       prev=ring
     }
     face(prev.reverse(),c,'iron')
   }
   cushion(33.18,4.46,-219.94,.68,.281,1.5,oat)
   cushion(33.2,4.72,-220.97,.56,.242,.324,0xeee2ce)
   // A striped throw rolls over the outer rail. Carry the same ripples
   // through its turned hem and the short lengths of unravelling yarn.
   const drop=[[33.78,4.65],[33.69,4.76],[33.39,4.793],[32.99,4.78],[32.68,4.783],[32.5,4.739],
     [32.433,4.63],[32.361,4.37],[32.334,4.237],[32.329,4.211],[32.331,4.16]]
   const quilt=(i,j)=>{
     const [x,y]=drop[i],w=i/10
     return [x+w*.035*sin(j*1.84),y+.018*cos(j*1.89+i*.3)+w*w*.041*sin(j*.83),-220.39+.101*j+.025*sin(i*1.1)]
   }
   for(let j=0;j<19;j++){
     const c=j===2||j===16?oat:j===4||j===14?bamboo:j<2||j>16?0x9f3923:0xc35b34
     for(let i=0;i<drop.length-1;i++){
       const panel=i<5?face:cloth
       panel([quilt(i,j),quilt(i+1,j),quilt(i+1,j+1),quilt(i,j+1)],i===8?bamboo:c,'iron')
     }
     const [x,y,z]=quilt(10,j)
     beam([x,y,z],[x-.016,y-.07+.024*sin(j*2),z+.016],.013,oat,'iron',3)
   }
   // Gather the curtain around the post. Its two woven bands and the
   // tie follow the pleats, including the flared fabric below the tie.
   beam([31.77,6.838,-222.185],[31.77,6.838,-220.878],.056,iron,'iron',8,true)
   const folds=[[6.84,1.23,0],[6.7,1.24,.015],[6.64,1.24,.016],[6.02,.89,.06],[5.42,.36,.119],
     [5.25,.236,.128],[5.15,.249,.125],[4.59,.52,.08],[4.39,.591,.075],[4.33,.6,.07],[4.25,.62,.069]]
   const drape=(i,j)=>{
     const [y,w,s]=folds[i],u=j/18
     return [31.77+(i===0?.041:.032+.061*w)*cos(j*1.82+i*.093)+.038*sin(i*.83),
       y-(i>6?.037:.022)*sin(u*PI)-.012*sin(j*1.82),-222.17+s+u*w]
   }
   for(let j=0;j<18;j++)for(let i=0;i<folds.length-1;i++){
     const c=i===5?rust:i===1||i===8?oat:j===17?0xaf5825:j%3?0xdc913f:bamboo
     cloth([drape(i,j),drape(i+1,j),drape(i+1,j+1),drape(i,j+1)],c,'iron')
   }
   line([[31.69,5.24,-222.17],[31.643,5.207,-221.98],[31.676,5.213,-221.78],[31.814,5.23,-221.78],[31.69,5.24,-222.17]],.033,rust)
   for(const d of [-1,1])beam([31.643,5.207,-221.98],[31.62,4.89+d*.029,-221.98+d*.05],.019,bamboo)
   for(const z of [-220.43,-217.84]){
     rod(31.72,z,6.47,6.9,.019,coal)
     spin(31.72,6.04,z,.187,.48,[[.53,0],[.88,.19],[1,.4],[.97,.64],[.8,.83],[.42,1]],
       [gold,light,0xffdf9d,light,gold,gold],12,'lamp')
     for(const [b,w] of [[6.02,.107],[6.25,.195],[6.49,.118]])rod(31.72,z,b,b+.032,w,wood,'iron',10)
   }
   // The photographer's contact prints hang from the insulation rail.
   // Cut the skyline, sea and sun into each print in its own tilted frame.
   box(34.42,4.46,-219.83,.11,2.68,4.36,0x344745)
   for(let i=0;i<8;i++)box(34.35,4.58,-221.7+i*.535,.046,2.4,.505,i%2?0x687468:0x5f736e,'iron')
   const wire=i=>[34.17,6.37+.37*((i-3.5)/3.5)**2,-221.93+i*.6]
   for(let i=0;i<7;i++)beam(wire(i),wire(i+1),.019,coal)
   for(const i of [0,7]){
     const [x,y,z]=wire(i)
     beam([34.38,y,z],[x-.035,y,z],.039,bamboo,'iron',6,true)
   }
   for(let i=1;i<=6;i++){
     const [x,y,z]=wire(i),a=.14*sin(i*4)
     const p=(u,v,t=.021)=>[x-t,y+v*cos(a)-u*sin(a),z+u*cos(a)+v*sin(a)]
     const patch=(u,v,U,V,c,t)=>face([p(u,v,t),p(U,v,t),p(U,V,t),p(u,V,t)],c,'iron')
     cloth([p(-.191,-.47),p(.191,-.47),p(.191,-.02),p(-.191,-.02)],0xffeac4,'iron')
     patch(-.163,-.38,.163,-.05,[0xc86945,0x649aad,0xbd9665][i%3],.03)
     face(Array.from({length:8},(_,j)=>p(.087*cos(i*4)+.038*cos(j*PI/4),-.137+.038*sin(j*PI/4),.038)),oat,'iron')
     for(const s of [-1,1])face([p(-.163,-.337,s*.005+.05),p(.163,-.337,s*.005+.05),
       p(.102*s,-.205+.059*cos(i+s),s*.005+.05)],s<0?0x344753:0x3c605c,'iron')
     patch(-.163,-.38,.163,-.31,0x26404a,.064)
     patch(-.124,-.347,.071,-.335,0x709396,.072)
     box(x-.038,y-.072,z,.08,.111,.041,i%2?bamboo:wood,'iron')
   }
   // Beside the plant, a folding camera sits on two clothbound albums.
   box(33.13,4.46,-217.97,1.19,.45,.545,0x885836)
   box(33.13,4.89,-217.97,1.25,.103,.574,bamboo)
   box(32.523,4.548,-217.97,.041,.255,.46,wood)
   beam([32.507,4.674,-217.97],[32.445,4.674,-217.97],.049,iron,'iron',8,true)
   for(let i=0;i<2;i++){
     const y=4.993+.077*i
     box(32.848,y,-217.97,.44,.077,.481,i?sea:rust,'iron')
     box(32.843,y+.016,-217.983,.451,.046,.442,oat,'iron')
   }
   box(32.82,5.147,-217.97,.21,.215,.414,coal,'iron')
   box(32.82,5.334,-217.97,.225,.049,.423,0xb8bcac,'iron')
   box(32.818,5.379,-217.97,.142,.052,.145,iron,'iron')
   box(32.708,5.28,-217.824,.025,.061,.071,0xa6d5df,'iron')
   for(const [x,r,c] of [[32.636,.111,iron],[32.613,.094,oat],[32.6,.076,coal],[32.59,.052,0x448090]]){
     beam([32.731,5.253,-217.987],[x,5.253,-217.987],r,c,'iron',12,true)
   }
   spin(33.391,4.993,-217.97,.186,.216,[[.67,0],[.86,.72],[1,.74],[1,1]],[red,bamboo,red,0x513324],10)
   leaves(33.391,5.2,-217.97,.221,.36)
 }
 // Rain collector, supply hose and filter beside the disused shutter.
 spin(33.48,4,-223.71,.83,2.38,[[.79,0],[1,.12],[1,.86],[.73,1]],[iron,0x607f87,sea,iron],10,'wall')
 for(const h of [4.35,5.93,6.03])rod(33.48,-223.71,h,h+.078,.864,h>6?gold:iron,'iron',10)
 line([[34.55,10.51,-224.36],[34.06,10.17,-224.36],[34.06,6.83,-224.36],[33.51,6.58,-223.71],[33.51,6.23,-223.71]],.148,rust,'iron',6)
 box(32.64,4.69,-223.71,.18,.89,.45,iron)
 box(32.54,5.03,-223.71,.06,.34,.12,0x92c6cc,'lit')
 line([[32.63,4.81,-223.71],[32.42,4.31,-223.71],[32.37,4.071,-223.39],[32.48,4.072,-222.64],[34.4,4.07,-222.54]],.068,coal,'iron',5)
 // The nursery uses two old chiller cabinets as raised beds. Keep the
 // original leaf sequence so the rest of the courtyard stays put.
 function rosette(x,y,z,w,h,count){
   for(let j=0;j<count;j++){
     const a=j*2.39+z,r=w*(.28+.76*rnd()),v=h*(.35+.65*rnd())
     const p=(u,t,d=0)=>[x+u*r*cos(a)-w*d*sin(a),y+v*t,z+u*r*sin(a)+w*d*cos(a)]
     const tip=p(1,.39+.55*rnd()),base=p(0,0),mid=p(.54,.81)
     const c=[0x90b83f,0x48783a,0x78a33b,0xbcc541,0x417049][j%5]
     for(const s of [-1,1]){
       const e=p(.52,.685,s*.124)
       cloth([base,mid,e],mul(c,s<0?.56:.87),'iron')
       cloth([mid,tip,e],mul(c,s<0?.77:1.12),'iron')
     }
   }
 }
 function pot(x,y,z,r,h,c){
   spin(x,y,z,r,h,[[.59,0],[.66,.08],[.88,.72],[.89,.8],[1,.82],[1,.99],[.88,1],[.853,.922]],
     [rust,c,oat,rust,c,0xeaad67,rust,0x432d22],12)
 }
 for(const z of [-203.68,-199.4]){
   box(33.75,4,z,1.22,1.05,3.93,0x29565b,'iron')
   box(33.75,5,z,1.35,.14,4.01,bamboo,'iron')
   box(33.75,5.14,z,1.18,.036,3.78,0x422b20,'iron')
   for(const y of [4.04,4.927])box(33.1,y,z,.096,.079,3.97,iron,'iron')
   for(const y of [5.74,6.26])beam([33.84,y,z-1.85],[33.84,y,z+1.85],.029,wood)
   for(const s of [-1,1]){
     const a=z+s*1.83
     rod(33.34,a,4,7.48,.063,iron,'iron',7)
     rod(33.84,a,5.15,6.43,.037,rust,'iron',6)
     line([[33.34,7.42,a],[32.28,7.42,a],[34.59,8.39,a]],.067,iron)
     beam([33.34,6.97,a],[32.77,7.42,a],.044,wood)
     for(const y of [5.14,7.31])rod(33.34,a,y,y+.114,.087,bamboo)
     box(33.08,4.03,a+s*.079,.16,1.03,.102,wood,'iron')
   }
   for(let j=0;j<7;j++){
     const a=z+j*.53-1.59
     box(33.114,4.15,a,.085,.718,.493,j%2?0x346c70:0x428185,'iron')
     box(33.061,4.227,a,.031,.448,.387,0x316269,'iron')
     if(j%2===0){
       for(let i=0;i<3;i++)box(33.036,4.344+i*.085,a,.026,.039,.284,iron,'iron')
     }else{
       box(33.048,4.727,a,.048,.083,.32,bamboo,'iron')
       box(33.02,4.748,a,.035,.047,.205,iron,'iron')
     }
     rosette(33.56+.19*sin(j*3),5.16,a,.47,.36+.84*rnd(),9)
     if(j%2===0){
       const h=5.96+.48*rnd()
       rod(33.84,a,5.13,6.47+.13*sin(a),.022,bamboo,'iron',5)
       beam([33.84,5.74,a],[33.67,5.74,a],.024,oat)
       rod(33.69,a,5.11,h,.028,0x627335,'iron',4)
       rosette(33.69,h-.22,a,.4,.36,5)
       // Trusses of fruit lean over the foliage toward the light.
       const tip=[33.23,h-.084,a+.03]
       beam([33.69,h-.03,a],tip,.023,0x698239)
       for(let f=0;f<3;f++){
         const x=33.17+.078*cos(f*2.1),u=a+.16*sin(f*2.1),v=h-.261-.062*f
         beam(tip,[x,v+.173,u],.022,0x798435)
         const top=[x,v+.195,u]
         cloth([top,[x-.105,v+.143,u],[x-.145,v+.139,u-.066],[x-.04,v+.183,u-.06]],0x648130,'iron')
         const c=[0xdd4b22,0xf08528,0xb3311a][(j+f)%3]
         spin(x,v,u,.103,.183,[[.5,0],[.94,.22],[1,.68],[.61,.98]],[mul(c,.61),c,c,0x728830],7)
       }
     }else{
       const tag=(u,h,d=0)=>[33.25-.28*h-d,5.12+h,a+u+.2*h]
       beam(tag(0,0),tag(0,.48),.016,wood)
       cloth([tag(-.106,.36,.02),tag(.106,.36,.02),tag(.106,.5,.02),tag(-.106,.5,.02)],oat,'iron')
       for(let i=0;i<2;i++)beam(tag(-.071,.4+i*.047,.03),tag(i?.078:.005,.4+i*.047,.03),.012,i?sea:rust)
     }
   }
   // Framed glass slats and the wiring beneath the angled shade panels.
   const panel=(t,u)=>[32.24+t*2.21,7.47+t*.92,z-1.93+u*3.86]
   for(let i=0;i<4;i++)for(let j=0;j<6;j++){
     if(i===0&&j===2||i===2&&j===5)continue
     const a=i/4,b=j/6
     cloth([panel(a,b),panel(a+.244,b),panel(a+.244,b+.163),panel(a,b+.163)],rnd()<.3?0x566f7e:0x294351,'iron')
   }
   for(let i=0;i<=4;i++)beam(panel(i/4,0),panel(i/4,1),i%2?.026:.071,iron)
   for(let i=0;i<=6;i++)beam(panel(0,i/6),panel(1,i/6),i%6?.021:.069,i%6?0x728788:iron)
   box(32.24,7.34,z,.155,.083,3.92,iron,'iron')
   for(const d of [-1,1]){
     const a=z+d*1.21,y=6.46+d*.091
     for(let j=0;j<3;j++){
       const t=2*PI*j/3
       beam([32.24,7.428,a],[32.41+.265*cos(t),y+.31,a+.265*sin(t)],.017,bamboo)
     }
     pot(32.41,y,a,.29,.35,0xc86b39)
     rosette(32.41,y+.32,a,.46,.47,8)
     for(let i=0;i<3;i++){
       const bud=[32.279-.077*i,y+.51+.117*cos(i*3+a),a+.173*(i-1)]
       beam([32.41,y+.31,a],bud,.018,0x59742a)
       const petal=(j,r)=>[bud[0]-.03,bud[1]+r*cos(j*PI/5),bud[2]+r*sin(j*PI/5)]
       for(let j=0;j<10;j+=2)cloth([bud,petal(j,.052),petal(j+1,.103),petal(j+2,.052)],i?0xf6b02d:0xf9d389,'iron')
       beam(bud,[bud[0]-.05,bud[1],bud[2]],.039,rust,'iron',6,true)
     }
     for(let i=0;i<2;i++){
       const stem=t=>[32.38-.32*sin(t*PI*.73),y+.36-.63*t*t,a+(i?1:-1)*.264*t]
       for(let l=0;l<5;l++){
         const p=stem(l/5),q=stem((l+1)/5)
         beam(p,q,.013,0x647f2a)
         cloth([p,[q[0]-.079,q[1],q[2]+(l%2?.12:-.12)],[q[0]-.08,q[1]-.09,q[2]],q],l%2?0xb3b833:0x73933b,'iron')
       }
     }
   }
   // Drip manifold, service union and shutoff at the end of the bed.
   const a=z+1.62
   line([[33.21,5.42,a],[33,5.42,a],[33,4.713,a],[33,4.713,a-.6],[33,4.16,a-.6]],.043,0xa76235,'iron',6)
   for(const u of [a-.36,a-.51])beam([33,4.713,u],[33,4.713,u+.063],.065,bamboo,'iron',7)
   beam([33,4.71,a],[32.87,4.71,a],.08,red,'iron',9,true)
   box(32.86,4.68,a,.054,.055,.291,red,'iron')
 }
 for(const [x,z] of [[31.95,-204.23],[32.18,-198.45]]){
   pot(x,4,z,.51,1.07,0xaf532c)
   rod(x,z,4.03,4.094,.354,wood,'iron',12)
   rosette(x,5.02,z,.926,1.31,19)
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
 for(const a of [[2.1,-237,.88,1.02],[3.4,-235.3,1.05,.84],[13,-235.8,1.12,1.07],
   [14.12,-233.71,1.27,.729],[10,-238.8,2.02,.957],
   [18.93,-208.45,.64,2.38],[17.63,-207.15,.37,.41],[17.56,-209.05,.36,.43],
   [22.98,-208.08,.63,2.28],[21.44,-206.1,.73,.68],[33.41,-219.83,1.24,2.53],
   [33.47,-223.71,1.12,.95],[31.95,-204.23,.58,.58],[32.18,-198.45,.58,.6],
   [33.75,-201.53,.86,4.89],[19.01,-219.35,1.27,1.46],[33.45,-193.22,1.25,1.81],
   [23.93,-205.12,1.24,1.31],[18.92,-205.02,1.2,1.28],[seatX,seatZ,seatWidth/2+.45,.64]])stain(...a)
}
