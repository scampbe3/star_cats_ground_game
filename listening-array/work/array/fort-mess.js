// The bandits' command post and mess, in the west yard's local frame.
const {sin,cos,PI}=Math
const ink=0x172026,iron=0x364147,steel=0x71807d,burnt=0x432f29,oxide=0x9a5336,
 red=0xaf392b,amber=0xe1a73c,teal=0x376560,sea=0x578681,ivory=0xe1cfab,
 cast=0xad9e86,stone=0x887a68,slate=0x52555a,canvas=0xb48150,lamp=0xffd681

// Salvaged solar tarp over the forward command room.
function salvage(a){
 const {rod,box,sheet,block,k}=a
 block(-5.52,-5.32,-.21,3.34,2.39,2.59,iron,'iron')
 block(4.37,4.57,-.21,3.34,2.39,2.59,iron,'iron')
 const cloth=(u,v)=>[-5.42+9.89*u,3.18-.59*sin(u*PI)+.43*v-.13*sin(v*PI),2.49+2.94*v]
 for(let j=0;j<13;j++){
   const l=j/13,r=(j+1)/13
   for(let m=0;m<3;m++){
     const v=m/3,w=(m+1)/3
     if(m===0&&j===11)continue
     a.awning([cloth(l,v),cloth(r,v),cloth(r,w),cloth(l,w)],j%5===0?burnt:j===2||j===8?canvas:oxide)
   }
   rod(cloth(l,0),cloth(r,0),.058,iron)
   if(j===11)continue
   const flap=(u,h)=>{const [x,y,z]=cloth(u,0);return [x,y-h,z-.1*h]}
   sheet([cloth(l,0),cloth(r,0),flap(r,.22),flap(l,.26+.07*sin(2*j))],j%5===0?amber:red,'wall')
 }
 if(!k)return
 // Stolen route map, folded charts and a pair of tin mugs.
 box(-1.31,1.58,1.14,2.76,10.16,10.24,burnt)
 box(-1.27,1.54,1.18,2.72,10.12,10.16,cast,'wall')
 let prev
 for(let j=0;j<8;j++){
   const p=[-.99+.32*j,1.78+.31*sin(j*1.52)+.052*j,10.088]
   if(prev)rod(prev,p,.034,red)
   if(j%3===0)rod(p,[p[0],p[1],10.055],.08,ink,6)
   prev=p
 }
 for(const s of [-1,1]){
   const x=-1.49+s*.24
   rod([x,1.015,9.44],[x,1.28,9.44],.128,steel,8)
   rod([x,1.28,9.44],[x,1.292,9.44],.112,ink,8)
 }
 box(-2.79,-1.96,1.02,1.041,9.15,9.48,canvas)
}

function commandRoom(a){
 const {k,block,box,rod}=a
 salvage(a)
 // A stolen, half-dismantled freight module for the command post.
 block(-5.68,4.83,-.37,.165,5.49,10.72,cast,'floor',{step:true})
 block(-5.48,-5.22,.165,3.39,5.84,10.72,slate,'shell')
 block(4.31,4.61,.165,3.39,5.84,10.72,slate,'shell')
 block(-5.22,4.31,.165,3.39,10.23,10.61,iron)
 block(-5.22,-3.19,.165,3.39,5.85,6.1,slate,'shell')
 block(1.73,4.31,.165,1.17,5.85,6.1,slate,'shell')
 block(1.73,4.31,2.33,3.39,5.85,6.1,slate,'shell')
 block(1.54,1.78,.165,3.39,5.85,6.1,iron,'iron')
 block(-5.85,4.98,3.39,3.64,5.21,10.78,stone,'floor')
 block(-5.79,4.87,3.26,3.43,5.12,5.33,oxide,'iron')
 block(-4.65,-1.02,.165,1.02,9.12,10.24,slate,'iron')
 // The patched battery bank is wired to the mast above.
 block(2.37,3.85,.165,1.41,9.17,10.2,teal,'iron')
 for(let i=0;i<3;i++){
   const x=2.49+i*.44
   box(x,x+.36,.32,1.21,9.1,9.174,iron)
   box(x+.05,x+.29,1,1.063,9.08,9.1,i===2?red:amber)
   box(x+.065,x+.305,1.41,1.49,9.48,9.68,steel)
 }
 a.wire([2.6,1.46,9.56],[2.15,2.68,10.23],.74,.037)
 a.wire([3.55,1.46,9.56],[2.3,2.68,10.23],.51,.037)
 // Old radio plant on the roof. A narrow sighting slit faces the gate.
 block(-4.2,-1.53,3.64,5.01,7.72,9.86,slate,'shell')
 block(-3.66,-2.16,5.01,5.33,8.08,9.64,iron)
 block(2.1,3.82,3.64,4.72,8.1,9.77,stone)
 if(!k)return
 // Tarnished vent caps, signal strap and a pair of old receivers.
 for(let i=0;i<6;i++)box(-3.92,-1.79,3.84+.165*i,3.93+.165*i,7.657,7.74,ink)
 for(let j=0;j<17;j++)box(-5.36+j*.58,-5.26+j*.58,3.64,3.68,5.37,10.66,steel)
 for(const i of [0,1]){
   const x=-4.08+i*1.41
   box(x-.53,x+.53,1.04,1.8,9.38,10.13,ink)
   box(x-.411,x+.25,1.25,1.673,9.353,9.38,i?0x378576:0x354849)
   for(const y of [1.19,1.35,1.51])box(x+.33,x+.442,y,y+.054,9.348,9.38,amber)
 }
 for(let j=0;j<8;j++){
   const x=2+j*.3
   rod([x,1.17,5.97],[x,2.33,5.97],.033,iron)
 }
 box(-5.54,4.61,2.87,3.09,5.68,6,red)
 for(let i=0;i<8;i++)box(-4.88+i*1.29,-4.67+i*1.29,2.88,3.08,5.654,5.68,ivory)
 for(const x of [-4.79,-3.22,1.68,4.26]){
   rod([x,.18,5.69],[x,3.37,5.69],.097,iron)
   rod([x,2.44,5.69],[x,3.35,5.11],.067,amber)
 }
 box(-2.43,.52,3.181,3.325,5.37,5.63,iron)
 box(-2.21,.31,3.156,3.181,5.41,5.56,lamp,'lamp')
 // Raised reception dish. Rings of trapezoids keep the inside concave.
 rod([-2.94,5.24,8.94],[-2.94,6.52,8.94],.133,iron,7)
 const p=(t,r)=>[-2.94+1.66*r*cos(t),6.54+1.19*r*sin(t)+.43*r*r,8.94+1.12*r*sin(t)-.42*r*r]
 for(let j=0;j<14;j++){
   const t=j*PI/7,u=t+PI/7
   a.sheet([p(t,0),p(t,.57),p(u,.57)],stone,'wall')
   a.sheet([p(t,.57),p(t,1),p(u,1),p(u,.57)],j%5?ivory:red,'wall')
   rod(p(t,1),p(u,1),.037,iron)
   if(j%4===0)rod(p(t,1),[-2.94,7.83,7.61],.039,iron)
 }
 rod([-2.94,7.75,7.69],[-2.94,8.03,7.41],.147,amber,7)
}

// Keep the three original jump surfaces. Each is now a different
// component of the old cooling plant, cannibalised for the radio roof.
function roofRoute({k,box,block,rod,sheet}){
 const landing=(x,z,h,colour)=>{
   block(x-.91,x+.91,h-.16,h,z-1.03,z+1.03,colour,'iron')
   box(x-.935,x+.935,h-.12,h-.051,z-1.05,z+1.05,ink)
   for(const v of [z-.82,z+.77])box(x-.9,x+.89,h,h+.009,v,v+.056,amber)
 }
 // A skid of spare track sleepers, strapped into a first step.
 landing(-10.91,6.86,.94,stone)
 block(-11.75,-10.07,0,.77,5.89,7.85,burnt,'iron')
 for(let i=0;i<4;i++){
   const y=.02+.19*i
   box(-11.79,-10.01,y,y+.159,5.865-.05*sin(i),7.88, i%2?0x714637:0x905e3d,'wall')
 }
 for(const x of [-11.54,-10.43])box(x,x+.102,0,.79,5.78,7.91,iron)
 // A bolted air intake with a fan behind its bent, half-missing grille.
 landing(-8.87,7.22,1.88,steel)
 block(-9.74,-8.02,0,1.72,6.27,8.21,teal,'iron')
 const hub=(z,r,angle=0)=>[-8.87+r*cos(angle),.87+r*sin(angle),z]
 rod(hub(6.29,0),hub(6.18,0),.755,steel,12)
 rod(hub(6.18,0),hub(6.16,0),.65,ink,12)
 for(let i=0;i<5;i++){
   const t=i*PI*.4
   sheet([hub(6.13,.12,t),hub(6.14,.63,t+.22),hub(6.12,.56,t+.81),hub(6.1,.13,t+.64)],0x865542)
 }
 rod(hub(6.17,0),hub(6.06,0),.183,amber,7)
 for(const y of [.31,1.45])box(-9.5,-8.24,y-.029,y+.029,6.078,6.205,iron)
 for(const j of [-3,-2,-1,2,3]){
   const x=-8.87+.157*j
   rod([x,.31,6.094],[x+(j===-1?-.19:0),1.45,6.098],.021,steel)
 }
 // Filtering tower. Its fins, pipes and service hatch face the courtyard.
 landing(-6.91,7.08,2.82,oxide)
 block(-7.76,-6.07,0,2.66,6.13,8.05,slate,'iron')
 box(-7.6,-6.22,.34,2.4,6.04,6.14,ink)
 for(let j=0;j<9;j++)box(-7.55,-6.28,.43+j*.219,.51+j*.219,6,6.12,steel)
 for(const x of [-7.63,-6.29]){
   rod([x,.17,5.94],[x,2.7,5.94],.082,oxide,7)
   rod([x,.17,5.917],[x,.17,6.15],.094,oxide,7)
   for(const h of [.24,2.4])rod([x,h,5.94],[x,h+.09,5.94],.113,iron,7)
 }
 if(!k)return
 box(-7.81,-7.74,.38,2.4,6.3,7.92,iron)
 box(-7.82,-7.79,.49,2.3,6.43,7.8,0x60716f)
 for(const y of [1.81,1.99])box(-7.83,-7.82,y,y+.075,6.42,7.79,ivory)
}

// Water is too valuable to dump. A split condenser jacket and a hose
// still feed a covered jar behind the beds.
function waterStill({block,box,rod,wire,solid,bounds}){
 for(const x of [-11.56,-10.11]){
   block(x-.11,x+.11,0,.88,1,2.18,burnt,'iron')
   rod([x,.64,1.02],[x,1.38,1.36],.057,iron)
   rod([x,.64,2.16],[x,1.38,1.89],.057,iron)
 }
 solid?.(...bounds(-11.94,-9.73,.82,1.98,1,2.17))
 const tube=(l,r,s,c)=>rod([l,1.41,1.59],[r,1.41,1.59],s,c,12)
 tube(-11.91,-9.75,.57,sea)
 for(const x of [-11.81,-11.2,-10.22,-9.91])tube(x,x+.08,.593,iron)
 tube(-9.76,-9.66,.466,steel)
 tube(-9.68,-9.57,.31,oxide)
 tube(-9.59,-9.51,.127,iron)
 rod([-10.56,1.91,1.59],[-10.56,2.24,1.59],.145,oxide,7)
 rod([-10.56,2.23,1.59],[-10.56,2.28,1.59],.204,steel,8)
 wire([-9.57,1.41,1.59],[-8.65,.82,1.72],.29,.046)
 const jar=(b,h,r,c)=>rod([-8.65,b,1.72],[-8.65,h,1.72],r,c,8)
 solid?.(...bounds(-8.99,-8.31,0,.84,1.39,2.05))
 jar(0,.64,.36,0xb87447)
 jar(.52,.6,.37,ivory)
 jar(.64,.72,.3,oxide)
 jar(.72,.85,.14,burnt)
 box(-10.67,-10.32,1.3,1.49,.995,1.05,ivory)
}

// Quilts made from faded dispatch flags. Three scraps of cloth
// are airing from a line above the foot of the first cot.
function bunks(a,shade){
 const {k,box,block,wire,rod,sheet}=a
 shade(a,-11.94,-5.83,-4.82,2.71,3.61,canvas)
 waterStill(a)
 for(const [z,end,c] of [[-3.57,-10.73,oxide],[-.83,-10.16,teal]]){
   block(-11.56,-9.38,.22,.408,z,z+1.02,iron,'iron')
   for(const u of [-11.44,-9.64])box(u,u+.13,-.01,.22,z+.045,z+.975,burnt)
   box(-11.51,-9.45,.4,.49,z+.025,z+.995,cast,'wall')
   rod([-11.21,.615,z+.114],[-11.21,.615,z+.91],.15,c===teal?stone:canvas,7)
   const edge=(x,t)=>[x,.519+.017*cos(12*x)-.28*t,z+1.011+.048*t]
   for(let j=0;j<6;j++){
     const x=end+(-9.44-end)*j/6,u=end+(-9.44-end)*(j+1)/6,tint=j===4?ivory:c
     sheet([[x,.498,z+.02],[u,.498,z+.02],edge(u,0),edge(x,0)],tint,'wall')
     sheet([[x,.498,z+.02],[x,.47,z+.02],[u,.47,z+.02],[u,.498,z+.02]],tint,'wall')
     if(!j)sheet([[x,.498,z+.02],edge(x,0),edge(x,.14),[x,.47,z+.02]],c,'wall')
     sheet([edge(x,0),edge(u,0),edge(u,.86+.12*sin(j+1)),edge(x,.86+.12*sin(j))],tint,'wall')
   }
 }
 if(!k)return
 // The west sail doubles as a washing line.
 const line=wire([-11.94,3.3,-4.82],[-5.83,3.3,-4.82],.47)
 for(const [t,span,len,c] of [[.068,.14,.96,sea],[.242,.09,.62,ivory],[.363,.12,.78,oxide]]){
   const hem=(i,d)=>{
     const [x,y,z]=line(t+span*i/5)
     return [x+d*.172,y-d*len*(1+.04*cos(i)),z+d*(.25+.046*sin(3*i))+.035*(i%2)]
   }
   for(let i=0;i<5;i++){
     for(const [u,v] of [[0,.81],[.81,.88],[.88,1]])
       sheet([hem(i,u),hem(i+1,u),hem(i+1,v),hem(i,v)],u===.81?canvas:c,'wall')
   }
   for(const i of [0,5])rod(hem(i,-.06),hem(i,.12),.028,burnt)
 }
 for(const z of [-4.82,2.71]){
   const h=z<0?3.61:3.96
   for(const y of [h-.14,h-.07,h])rod([-5.83,y,z],[-5.83,y+.053,z],.114,canvas,7)
 }
}

// The crew keeps the impeller from a mine dust collector on a spindle.
// The canvas roof is cut from a single sail and tethered to the radio van.
function filterShop(a){
 const {k,solid,bounds,box,block,rod,sheet,wire}=a
 const top=(u,v)=>[6.58+5.36*u,3.77-.45*u-.41*sin(PI*u)-.37*sin(PI*v)+v*.36,2.41+7.26*v]
 for(const u of [0,1])for(const v of [0,1]){
   const [x,y,z]=top(u,v)
   block(x-.06,x+.06,-.14,y+.19,z-.06,z+.06,iron,'iron')
   for(let i=0;i<3;i++)rod([x,y-.052*i,z],[x,y+.045-.052*i,z],.103,i===1?burnt:canvas,7)
   if(!u)wire([x,y,z],[4.65,3.46,v?9.93:5.23],.2,.034)
   rod([x,.07,z],[x,.24,z],.136,oxide,7)
 }
 for(let i=0;i<5;i++)for(let j=0;j<8;j++){
   const u=i/5,U=(i+1)/5,v=j/8,V=(j+1)/8
   const p=top(u,v),q=top(U,v),r=top(U,V),s=top(u,V)
   a.awning([p,s,r,q],j===1?red:j===2?0xe0b973:i===1&&j===5?0x875d3a:0x854833,.025)
   if(j===0||j===7)rod(j?s:p,j?r:q,.038,iron)
   if(i===0||i===4)rod(i?q:p,i?r:s,.034,burnt)
 }
 // The upper half of an ore cart carries the collector and a filter tray.
 block(7.26,10.53,.12,.96,8.14,9.15,0x614737,'iron')
 block(7.19,10.6,.96,1.04,8.05,9.23,steel,'iron')
 for(const x of [7.38,10.35])box(x-.08,x+.08,0,.96,8.08,9.2,iron)
 solid?.(...bounds(7.48,9.35,1.04,2.94,8.13,8.94))
 // A couple of removed cartridges, one bare and one still in its sleeve.
 solid?.(...bounds(10.6,11.55,0,1.3,3.55,4.56))
 if(!k)return
 for(const x of [7.68,8.25,8.82])box(x,x+.29,.38,.67,8.099,8.145,oxide)
 const hub=(r,t,z)=>[8.4+r*cos(t),2.036+r*sin(t),z]
 const spool=(s,e,r,c,n=12)=>rod(hub(0,0,s),hub(0,0,e),r,c,n)
 for(const x of [7.66,9.14])rod([x,1.04,8.72],hub(0,0,8.72),.087,iron)
 spool(8.76,8.23,.24,iron)
 spool(8.24,8.065,.177,amber,8)
 spool(8.064,8.02,.102,burnt,6)
 for(let i=0;i<16;i++){
   const t=i*PI/8,T=t+PI/8
   rod(hub(.892,t,8.37),hub(.892,T,8.37),.063,i%4?oxide:steel)
   if(i%2||i===6)continue
   sheet([hub(.186,t,8.21),hub(.871,t+.14,8.41),hub(.861,t+.53,8.3),hub(.31,t+.41,8.166)],i===12?canvas:sea)
   rod(hub(.26,t+.3,8.24),hub(.86,t+.4,8.348),.029,steel)
 }
 // Two dust masks hang off a line over the tray, each with a cloth hood,
 // dark eye shield, twin filters and leather straps.
 const line=wire([9.4,2.68,8.98],[11.94,3.3,9.67],.21,.022)
 rod([9.4,1.04,8.98],line(0),.049,iron)
 for(const u of [.18,.48]){
   const [x,Y,z]=line(u),y=Y-(u<.3?.69:.47)
   for(const side of [-1,1]){
     const X=x+side*.154
     rod([X,y+.12,z],line(u),.025,burnt)
     rod([X,y-.19,z-.047],[X,y-.19,z-.246],.111,iron,7)
     rod([X,y-.19,z-.247],[X,y-.19,z-.288],.087,canvas,7)
   }
   rod([x,y-.242,z],[x,y+.18,z],.219,u<.3?teal:oxide,7)
   box(x-.182,x+.182,y-.047,y+.103,z-.245,z-.123,ink)
   box(x-.127,x+.014,y+.053,y+.069,z-.25,z-.231,steel)
 }
 for(const [x,y,z,h,r,c] of [[11.08,0,4,1.3,.47,oxide],[9.92,1.04,8.32,.519,.217,teal]]){
   const can=(a,b,R,C)=>rod([x,y+a*h,z],[x,y+b*h,z],R*r,C,12)
   can(.02,.99,.88,stone)
   for(let j=0;j<12;j++){
     const t=j*PI/6,X=x+.87*r*cos(t),Z=z+.87*r*sin(t)
     rod([X,y+.07*h,Z],[X,y+h*.93,Z],r*.084,c)
   }
   for(const t of [0,.9])can(t,t+.1,1,c)
   can(1,1.006,.7,ink)
 }
}

// A camp kettle on an old turbine shroud. A bent lift bench and the
// driver's chair from an ore hauler face it, leaving the yard side open.
function kettle({k,rod,box,block,sheet,solid,bounds}){
 const x=-1.86,z=-.81
 solid?.(...bounds(x-.79,x+.79,0,1.54,z-.79,z+.79))
 block(-3.48,-1.1,.398,.533,1.12,1.68,0x7f4d34,'iron')
 for(const u of [-3.29,-1.36]){
   block(u-.103,u+.103,0,.4,1.19,1.63,iron,'iron')
   rod([u,.31,1.5],[u,1.097,1.76],.066,oxide)
 }
 for(const y of [.76,.97])box(-3.54,-1,y-.071,y+.089,1.69,1.765,0x82664e,'wall')
 box(-3.32,-2.37,.537,.602,1.08,1.68,teal,'wall')
 for(const u of [-3.22,-3.134])box(u,u+.057,.602,.609,1.08,1.68,ivory)
 box(-3.316,-2.37,.282,.594,1.064,1.1,teal,'wall')
 // Bucket seat shell, bolted to a turned-over wheel.
 solid?.(...bounds(-4.58,-3.67,0,.53,-1.66,-.56))
 solid?.(...bounds(-4.67,-4.33,.53,1.32,-1.64,-.58))
 if(!k)return
 const p=(t,h,r=.736)=>[x+r*cos(t),h,z+r*sin(t)]
 const ring=(lo,hi,r,c,m)=>rod([x,lo,z],[x,hi,z],r,c,12,m)
 ring(0,.51,.76,ink)
 ring(.49,.59,.8,oxide)
 ring(.56,.61,.648,0xe97328,'lit')
 for(let i=0;i<12;i++){
   const t=i*PI/6,T=t+PI/6
   rod(p(t,.633),p(T,.633),.099,i%3?burnt:stone)
   rod(p(t,.084,.771),p(t+.21,.47,.771),.047,steel)
   const r=.21+.18*sin(i*2.86)
   rod(p(t,.574,r),p(T,.68+.084*cos(i*1.13),r),.114,i%4?burnt:amber,5)
 }
 for(let i=0;i<3;i++)rod(p(i*2*PI/3,.01,.974),[x,2.35,z],.053,iron,6)
 ring(2.18,2.29,.128,oxide)
 ring(1.838,2.17,.029,ink)
 // The bail drops into the two ears on the pot.
 for(const s of [-1,1]){
   rod([x+.33*s,1.37,z],[x+.3*s,1.71,z],.031,steel)
   rod([x+.3*s,1.71,z],[x,1.87,z],.031,steel)
 }
 ring(.94,1.36,.366,0x366364)
 ring(.966,1.01,.381,iron)
 ring(1.28,1.327,.37,ivory)
 ring(1.36,1.42,.381,steel)
 ring(1.42,1.48,.107,burnt)
 rod([x+.289,1.106,z],[x+.592,1.24,z],.096,teal,7)
 rod([x+.592,1.24,z],[x+.645,1.44,z],.07,teal,7)
 rod([x+.645,1.408,z],[x+.667,1.466,z],.076,steel,7)
 rod([-4.12,0,-1.11],[-4.12,.32,-1.11],.492,ink,10)
 rod([-4.12,.311,-1.11],[-4.12,.409,-1.11],.36,steel,10)
 box(-4.55,-3.646,.4,.538,-1.67,-.55,0x975a35,'wall')
 for(const u of [-1.63,-.594]){
   rod([-4.44,.36,u],[-4.69,1.35,u],.066,iron)
   rod([-4.53,.76,u],[-3.82,.76,u],.053,steel)
   rod([-3.82,.76,u],[-3.82,.393,u],.04,burnt)
 }
 for(let i=0;i<5;i++){
   const pt=(u,h)=>[-4.43-.248*h+.047*sin(u*.7),.482+.875*h,-1.62+.203*u]
   sheet([pt(i,0),pt(i,1),pt(i+1,1),pt(i+1,0)],i===3?canvas:0x96543a,'wall')
 }
 // An enamel bowl and spoon left on the bench.
 rod([-1.64,.535,1.41],[-1.64,.692,1.41],.164,ivory,9)
 rod([-1.64,.69,1.41],[-1.64,.697,1.41],.144,burnt,9)
 rod([-1.69,.68,1.41],[-1.88,.811,1.39],.016,steel)
}

export function mess(a,shade){
 commandRoom(a)
 roofRoute(a)
 bunks(a,shade)
 filterShop(a)
 kettle(a)
}
