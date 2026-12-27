import {site} from './badlands-sites.js'
import {stripCollider} from './badlands.js'

// Lower fort. Work in the terrace frame so the approach past the fallen
// roof, the return stair and both tracks to the pump yard stay clear.
const {cos,sin,PI,min,max}=Math
const iron=0x374249,ink=0x21282a,rust=0xa55330,oxide=0x693628,
  steel=0x89928b,cream=0xe8d4a8,teal=0x427774,ochre=0xd29b47,red=0xad4630
const low={step:true,loose:true,cameraPass:true}
const rail={cameraPass:true}

// Build the tank on a diagonal pad. Rotate its footings, ground shadows
// and collision strips about the same centre as the steelwork.
function tankPad(yard,x,z){
 const turn=PI/4,c=cos(turn),s=sin(turn)
 const point=([u,h,v])=>[x+u*c-v*s,h,z+u*s+v*c]
 const rim=(l,r,y,n,f)=>[[l,y,n],[r,y,n],[r,y,f],[l,y,f]].map(point)
 const solid=yard.solid&&((l,r,b,h,n,f,flags)=>{
   const corners=rim(l,r,b,n,f).map(yard.point)
   stripCollider(yard.solid,corners,yard.Y+b,yard.Y+h,.18,flags)
 })
 const k=yard.k&&{
   mul:yard.k.mul,group:yard.k.group,
   beam:(p,q,r,col,mat,count)=>yard.rod(point(p),point(q),r,col,count,mat),
   face:(ps,col,mat)=>yard.face(ps.map(point),col,mat),
   slab(l,r,b,h,n,f,col,mat){
     const lo=rim(l,r,b,n,f),hi=rim(l,r,h,n,f)
     for(let i=0;i<4;i++){
       const j=(i+1)%4
       yard.face([lo[i],hi[i],hi[j],lo[j]],col,mat)
     }
     yard.face(lo,col,mat)
     yard.face(hi.reverse(),col,mat)
   }
 }
 const a=site(solid,k,0,0,0)
 a.shadow=(u,v,w,d)=>{
   const [X,,Z]=point([u,0,v])
   yard.yardShadows.push([X,Z,w,d,turn])
 }
 return a
}

// The cliff riser and the inlet share a centreline in the yard frame.
// Only the torn lips flare out, even though the tank pad turns 45 degrees.
function brokenFeed({rod,face,box}){
 const y=6.21,z=39.7
 const tear=[.24,-.11,.08,-.18,.16,.05,-.15,.27,-.09,.12,-.17,.03]
 function breakEnd(start,end){
   const dir=Math.sign(end-start)
   const at=(i,r,torn)=>{
     const angle=(i+.5)*2*PI/tear.length
     const dx=torn?tear[i]:0
     const radius=r+max(0,dir*dx)*.42
     return [torn?end+dx:start,y+radius*cos(angle),z+radius*sin(angle)]
   }
   const panel=(ps,col)=>face(dir>0?ps:ps.reverse(),col)
   for(let i=0;i<tear.length;i++){
     const j=(i+1)%tear.length
     const a=at(i,.247,true),b=at(j,.247,true)
     const d=at(i,.197,true),e=at(j,.197,true)
     panel([at(i,.247,false),at(j,.247,false),b,a],rust)
     panel([a,b,e,d],i%3?0xd88a51:steel)
     panel([d,e,at(j,.197,false),at(i,.197,false)],0x37221c)
   }
   tube(start,start+dir*.09,.204,0x141819)
 }
 const tube=(a,b,r,c)=>rod([a,y,z],[b,y,z],r,c,12)
 tube(-23.92,-19.32,.25,rust)
 tube(-23.77,-23.42,.324,oxide)
 for(const x of [-22.34,-19.34]){
   tube(x-.114,x+.114,.317,iron)
   box(x-.085,x+.085,y-.41,y-.275,36.9,z+.36,iron)
   rod([x,y-1.34,36.9],[x,y-.4,z+.16],.085,oxide)
 }
 breakEnd(-19.34,-18.28)
 breakEnd(-16.35,-17.04)
 tube(-16.39,-15.65,.25,rust)
 tube(-16.46,-16.27,.29,oxide)
 tube(-16.05,-15.6,.396,iron)
 tube(-15.63,-15.585,.198,0x141819)
 for(let i=0;i<6;i++){
   const h=y+.322*cos(i*PI/3),v=z+.322*sin(i*PI/3)
   rod([-16.1,h,v],[-16.04,h,v],.046,steel,6)
 }
}

// The third tank lost a panel on the yard side. Keep the back wall
// visible through the opening and bend both free ends of the hoop out.
function splitTank(a){
 const {block,box,rod,sheet,face,k,solid,bounds,wire}=a
 const deck=2.86
 a.k?.group('plainFortPosts')
 a.shadow(0,0,3.26,2.93)
 for(const u of [-1.66,1.66])for(const v of [-1.61,1.61]){
   a.shadow(u,v,.53,.54)
   block(u-.16,u+.16,-.62,deck,v-.16,v+.16,iron,'iron')
   box(u-.28,u+.28,-.1,.24,v-.29,v+.29,0x736452,'wall')
   rod([u,.29,v],[-u,deck-.12,v],.132,rust)
   if(u<0||v>0)rod([u,.29,v],[u,deck-.12,-v],.12,iron)
   else{
     rod([u,.32,v],[u+.2,1.05,v+1.23],.117,rust)
     rod([u+.2,1.05,v+1.23],[u+.5,.62,v+1.56],.117,rust)
   }
 }
 a.k?.group('plainFort')
 for(const v of [-1.65,1.65])box(-2.43,2.43,deck-.22,deck+.02,v-.12,v+.12,iron)
 block(-2.38,2.38,deck,deck+.31,-2.33,2.33,0x8a7961,'floor')
 const base=deck+.31
 // A heel of silt covers the bottom. Short contact sections follow
 // the jagged edge so the low side stays open above the torn plate.
 for(const [l,r,d] of [[-2.02,-1.35,1.38],[-1.35,1.35,1.96],[1.35,2.02,1.38]])
   solid?.(...bounds(l,r,base,base+.76,-d,d))
 const rim=[1.04,.84,1.24,2.24,1.57,2.87,2.33,3.94,4.14,4.27,4.12,
    4.25,4.23,4.16,4.01,3.35,3.78,2.08,2.69,1.13]
 const n=rim.length
 function wall(i,h,r=2.07){
   const t=i*PI*2/n-.68
   const crush=max(0,h-1.6)*(.057*cos(t*3)-.043)
   return [-.115*h+(r+crush)*cos(t),base+h+.08*h*sin(t),.054*h+(r+crush)*sin(t)]
 }
 const band=(i,h,H,r,c)=>sheet([wall(i,h,r),wall(i,H,r),wall(i+1,H,r),wall(i+1,h,r)],c)
 for(let i=0;i<n;i++){
   const j=(i+1)%n,L=rim[i],R=rim[j]
   const b=wall(i,.74),e=wall(i+1,.74),p=wall(i,L),q=wall(i+1,R)
   const m=wall(i+.5,.74)
   solid?.(...bounds(min(b[0],e[0],m[0])-.06,max(b[0],e[0],m[0])+.06,
     base+.67,max(p[1],q[1]),min(b[2],e[2],m[2])-.06,max(b[2],e[2],m[2])+.06))
   if(!k)continue
   const paint=i===5||i===17?oxide:k.mul(0x437678,.82+.16*cos(i*2))
   band(i,0,.74,2.07,paint)
   // Raw steel on the ragged edge and dark oxidised metal inside.
   face([b,p,q,e],paint)
   face([e,q,p,b],i%4===0?0x503428:0x342e28)
   const seam=wall(i,.74,2.083)
   if(i%3===1)rod(seam,p,.023,oxide)
   rod(p,q,.048,i>6&&i<14?steel:rust)
   for(const h of [.12,.59,2.87,3.87])if(min(L,R)>h+.1)band(i,h,h+.11,2.127,ink)
   if(min(L,R)>1.88)band(i,1.49,1.85,2.105,cream)
   if(i>6&&i<14){
     sheet([p,[-.4,base+4.02,.96],q],iron)
     rod(p,[-.4,base+4.02,.96],.043,iron)
   }
 }
 a.drum(-1.03,0,.15,oxide,.41,.91)
 a.trunk(-.21,0,.76,.93,teal)
 for(const v of [-1.61,1.61])solid?.(...bounds(-1.66,1.66,.19,deck,v-.11,v+.11),rail)
 solid?.(...bounds(-1.78,-1.56,.19,deck,-1.61,1.61),rail)
 solid?.(...bounds(1.56,1.78,.19,deck,-1.61,1.61),rail)
 if(!k)return
 rod([0,base+.015,0],[0,base+.76,0],1.86,oxide,20)
 rod([0,base+.761,0],[0,base+.787,0],1.85,0x493e34,20)
 const loop=[wall(7,2.93,2.12),wall(6,2.84,2.12),[.72,base+2.67,2.12],
   [1.48,base+2.25,1.86],[2.08,base+1.28,.98]]
 for(let i=1;i<loop.length;i++)rod(loop[i-1],loop[i],.092,iron)
 // Split sheet curled away from the seam.
 const p=wall(18,2.69),q=wall(18,.99),r=[1.37,base+1.04,-2.67]
 const tip=[1.29,base+2.23,-2.71]
 sheet([p,q,r,tip],0x904831)
 sheet([wall(18,1.49,2.09),wall(18,1.85,2.09),[1.41,base+1.65,-2.68],
   [1.43,base+1.38,-2.66]],0xd5ad77)
 rod(p,tip,.044,rust)
 rod(tip,[1.64,base+1.8,-2.77],.046,rust)
 // The end of a lower strap hangs free of the torn seam.
 const strip=[wall(4,1.46,2.1),[2.15,base+1.13,.86],[2.41,base+.88,.36],[2.46,base+.06,.52]]
 for(let i=1;i<strip.length;i++)rod(strip[i-1],strip[i],.067,oxide)
 for(const i of [8,10,12])rod(wall(i,.8,1.99),wall(i,3.92,1.92),.055,oxide)
 // Scrap left where the lower wall peeled off.
 sheet([[2.28,base+.01,-1.41],[2.39,base+.13,-.56],
   [2.63,base-.3,-.42],[2.53,base-.57,-1.21]],0x6c3828)
 rod([-.63,base+4.08,.85],[-.63,base+4.32,.85],.61,ink,12)
 wire([-1.69,deck,1.59],[1.76,deck,1.59],1.46,.039)
 wire([1.72,deck,-1.62],[1.72,deck-1.72,-.77],.65,.029)
 // One rung still attached where the ladder broke away.
 for(const u of [-.35,.35])rod([2.27,deck+.19,u],[2.69,1.68+u*.73,u],.06,steel)
 rod([2.43,deck-.31,-.35],[2.43,deck-.31,.35],.06,rust)
}

// A groundsheet, quilted sack with pinched seams and a turned-back
// lining. Each cross section is measured from the head towards the feet.
function bed(a,x,z,yaw,c,lining,seed){
 const {k,rod,face,sheet,solid,bounds}=a
 a.yardShadows.push([x,z,.85,1.66,-yaw])
 const u=cos(yaw),v=sin(yaw)
 const p=(w,h,d)=>[x+u*w+v*d,h,z-v*w+u*d]
 // Small overlapping contacts follow the cloth, including diagonal bags.
 for(let i=-2;i<=2;i++){
   const [X,,Z]=p(0,0,i*.414),r=i===2?.29:.356
   solid?.(...bounds(X-r,X+r,-.015,i===-2?.179:.15,Z-r,Z+r),low)
 }
 if(!k)return
 const mat=[[-.51,-1.14],[.34,-1.25],[.56,-.94],[.54,.41],[.47,1.11],
   [-.32,1.23],[-.52,.91],[-.59,.37]].map(([w,d])=>p(w,.021+.016*(1+sin(3*w+6*d+seed)),d))
 face(mat.reverse(),0x514c40,'wall')
 const span=[[-1.1,.22,.13],[-1.01,.39,.18],[-.88,.43,.225],[-.69,.46,.18],
    [-.57,.47,.145],[-.51,.5,.254],[-.36,.5,.219],[-.32,.48,.182],
    [-.18,.49,.223],[-.03,.47,.178],[.12,.47,.23],[.27,.45,.17],
    [.43,.435,.224],[.56,.4,.167],[.72,.405,.205],[.83,.373,.169],
    [.96,.338,.192],[1.058,.29,.132],[1.105,.193,.074]]
 const row=span.map(([d,w,h],j)=>{
   const skew=.053*sin(seed+d*3)
   return [[-.92,.012],[-1,h*.55],[-.79,h*.89],[-.37,h],[.11,h*.85],
     [.54,h*1.02],[.88,h*.85],[1,h*.49],[.9,.012]].map(([l,H],i)=>
     p(w*l+skew,.037+H+.012*cos(3*j+i*1.7+seed),d+.038*sin(i*.62+j*.4+seed)))
 })
 for(let j=1;j<row.length;j++){
   const last=row[j-1],next=row[j],shade=j<5?lining:j===5||j===6?cream:j===15||j===17?k.mul(c,.67):c
   for(let i=0;i<8;i++){
     const tint=i===0||i===7?k.mul(c,.65):k.mul(shade,.91+.09*cos(1.5*i+j*2))
     face([last[i],next[i],next[i+1],last[i+1]],tint,'wall')
   }
   rod(last[7],next[7],.018,ink)
   if(j>6&&j<17&&j%2)for(let i=2;i<6;i++)rod(next[i],next[i+1],.008,k.mul(c,.6))
 }
 for(const j of [0,row.length-1])sheet(row[j],c,'wall')
 // A folded corner, contrasting repair patch and brass zipper pull.
 const last=row[5],flap=p(.28,.298,-.15)
 sheet([last[3],last[6],flap],lining,'wall')
 rod(last[3],flap,.016,cream)
 rod(last[6],p(.48,.12,-.22),.022,ochre)
 const patch=(i,j)=>row[j][i].map((v,a)=>a===1?v+.009:v)
 sheet([patch(2,9),patch(2,10),patch(3,10),patch(3,9)],0xc7aa76,'wall')
 if(seed%2===0){
   rod(p(-.395,.267,-.96),p(.38,.267,-.96),.162,lining,9,'wall')
   for(const t of [-.26,.21])rod(p(t,.267,-.96),p(t+.054,.267,-.96),.174,0x574536,9)
 }
}

// A cold wash-drum stove. The spit is a length of pipe resting in
// mismatched trestles. The lid has fallen off the blackened stockpot.
function fire(a,x,z){
 const {rod,face,k,solid,bounds}=a
 const p=(u,h,v)=>[x+u,h,z+v]
 const pillar=(u,v,r,b,t,col,n=12)=>rod(p(u,b,v),p(u,t,v),r,col,n)
 solid?.(...bounds(x-.68,x+.64,0,.56,z-.68,z+.68),rail)
 for(const s of [-1,1])
   solid?.(...bounds(x-.18,x+.18,0,1.62,z+s*1.15-.072,z+s*1.15+.072),rail)
 solid?.(...bounds(x-.32,x+.32,.61,1.22,z-.47,z+.32),rail)
 solid?.(...bounds(x-.07,x+.07,1.44,1.57,z-1.29,z+1.33),rail)
 if(!k)return
 // Ash fans out past the broken ring of stones.
 const ring=(i,r,h)=>p(r*cos(i*.314159),h,r*sin(i*.314159))
 for(let i=0;i<20;i++){
   const d=t=>ring(t,1.17+.14*sin(1.48*t)+.15*cos(4.18*t),.016)
   face([p(0,.016,0),d((i+1)%20),d(i)],i%4===1?0x695345:0x5e4c42,'floor')
   const [u,,v]=ring(i,1.25+.24*sin(i*2.38),0)
   rod([u,-.006,v],[u,.024,v],.032+.023*cos(i),i%2?0x4e3a2d:0x877061,5)
   if(i%7===0||i===14)continue
   const r=.88+.076*sin(2.1*i),size=.165+.066*cos(i*2.7)
   const [X,,Z]=ring(i,r,.02)
   rod([X,-.04,Z],[X+.052,.102+.099*cos(i*4.1),Z+.018],size,
     [0x70665a,0x867464,0x4c4540,0x8f7863][i%4],5,'wall')
 }
 pillar(0,0,.67,.05,.17,oxide,16)
 pillar(0,0,.64,.17,.44,rust,16)
 pillar(0,0,.667,.425,.493,ink,16)
 pillar(0,0,.60,.49,.506,0x36302b,16)
 for(let i=0;i<12;i++){
   const t=i*PI/6,u=cos(t),v=sin(t)
   rod(p(.623*u,.27,.623*v),p(.644*u,.27,.644*v),.078,ink,8)
 }
 for(let i=-3;i<=3;i++){
   const b=.154*i,r=Math.sqrt(.47-b*b)
   if(i===2)continue
   rod(p(-r,.556,b),p(r,.556,b+(i===1?.1:0)),.032,iron)
 }
 for(const s of [-1,1]){
   for(const d of [-1,1])rod(p(.47*d,.005,s*1.19),p(-d*.07,1.68,s*1.13),.055,s>0?rust:iron)
   rod(p(-.26,.69,s*1.16),p(.26,.69,s*1.16),.048,steel)
 }
 rod(p(0,1.51,-1.39),p(0,1.51,1.44),.071,iron,8)
 for(const v of [-1.19,1.09,-.165])rod(p(0,1.51,v),p(0,1.51,v+.085),.086,rust,8)
 // Enamel pot with a twisted bail, soot foot and pale chipped lip.
 for(const d of [-1,1]){
   rod(p(0,1.52,-.12),p(d*.335,1.06,-.12),.024,ink)
   rod(p(d*.27,1,-.12),p(d*.36,1.08,-.12),.047,steel)
 }
 pillar(0,-.12,.265,.694,.804,ink)
 pillar(0,-.12,.326,.782,1.04,0x394746)
 pillar(0,-.12,.341,1.033,1.074,cream)
 pillar(0,-.12,.309,1.073,1.083,0x1f1d1b)
 pillar(.94,-.77,.344,.015,.086,0x53615c)
 pillar(.94,-.77,.081,.083,.138,ink,8)
 // Wood, a scorched pan, a ladle and a pair of empty cups.
 for(let i=0;i<4;i++){
   const d=1.22+i*.134
   rod(p(-.6+i*.13,.095,d),p(.22+i*.14,.071,d-.27),.09,i%2?oxide:0x625046,6)
 }
 rod(p(.17,1.49,.8),p(.19,1.02,.8),.018,steel)
 pillar(.19,.8,.087,.958,1.044,steel,8)
 pillar(.96,.88,.256,.022,.116,ink)
 rod(p(1.11,.096,.84),p(1.52,.135,.755),.043,iron)
 for(const [u,v] of [[1.27,.47],[-1.13,.02]]){
   pillar(u,v,.098,.025,.19,cream,9)
   pillar(u,v,.083,.19,.194,ink,9)
 }
}

export function yardCamp(a){
 // Use the same soft ground contacts as the salvage along the wall.
 a.yardShadows=[[-8.72,30.19,2.18,2.04],[-11.44,30.32,.76,.62],
   [-7.05,31.64,.67,.49],[-11.29,35.28,.97,.47]]
 splitTank(tankPad(a,-13.5,40.2))
 if(a.k)brokenFeed(a)
 fire(a,-8.72,30.19)
 // A gap faces the return stair and the far pair lie past the hearth.
 bed(a,-12.52,27.35,.43,0x387875,0xb8803a,1)
 bed(a,-10.75,26.57,.13,0xbb6036,0x686b53,2)
 bed(a,-6.05,27.78,-.87,0x767d54,0xc89554,3)
 bed(a,-4.61,31.14,-2.39,0x316466,0xb49b6f,4)
 bed(a,-7.22,33.89,4.12,0xc5883a,0x86462e,5)
 bed(a,-11.93,32.74,2.85,0x985036,0x5b796a,6)
 // Two cases served as seats. One still holds a stack of mess tins.
 a.trunk(-11.44,0,30.32,.86,teal)
 a.trunk(-7.05,0,31.64,.74,0x92633e)
 // The last bundle is still rolled up by the ruined water stand.
 a.solid?.(...a.bounds(-11.86,-10.72,0,.29,35.06,35.56),low)
 if(!a.k)return
 const {rod,box,wire}=a
 rod([-11.91,.228,35.28],[-10.66,.228,35.28],.244,0x92784a,10,'wall')
 for(const u of [-11.73,-10.98]){
   rod([u,.228,35.28],[u+.082,.228,35.28],.255,ink,10)
   box(u,u+.083,.34,.422,35.399,35.513,ochre)
 }
 wire([-11.74,.41,35.41],[-10.94,.41,35.41],.11,.028)
 // A few split sticks, an abandoned canteen and a spill of ration tins.
 for(let i=0;i<4;i++){
   const u=-7.28+i*.117
   rod([u,.068,32.16],[u+.22*cos(i*.55),.059,32.76+.11*sin(i)],.071,i%2?0x825334:0x604233,5,'wall')
 }
 rod([-11.45,.014,26.83],[-11.45,.298,26.83],.142,0x526357,8)
 rod([-11.45,.294,26.83],[-11.45,.36,26.83],.069,steel,8)
 for(const [x,z] of [[-6.33,30.17],[-6.21,29.8],[-6.57,30.21],[-9.97,32.41]]){
   const p=[x,.087,z],q=[x+.143,.084,z+.092*cos(z)]
   rod(p,q,.088,steel,8)
   rod([x+.03,.087,z+.017*cos(z)],[x+.102,.087,z+.073*cos(z)],.091,x<-6.35?red:cream,8)
 }
 for(let i=0;i<3;i++){
   const h=.536+.066*i
   a.rod([-11.47,h,30.28],[-11.47,h+.064,30.28],.192,i===1?cream:steel,10)
 }
 a.rod([-11.47,.734,30.28],[-11.47,.746,30.28],.169,ink,10)
}

