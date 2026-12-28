// Ground-floor quarters in the old service bays. +Z runs from the apron
// towards the back wall. All bedding is built into the fort's static batch.
const floor=.145,ink=0x202529,iron=0x434848,steel=0x89918a,rust=0x914834,
 leather=0x5d3c2d,khaki=0xab925e,sail=0xdccba5,teal=0x43746e,ochre=0xca8138
const {sin,cos}=Math

// A softened quilt with a turned-down cuff, a sunken seam and a pillow.
// Vary the creases and which corner is folded back on each bed.
function bedding(a,x,z,y,angle,c,trim){
 const {k,face,rod}=a
 const p=(u,h,v)=>[x+u*cos(angle)+v*sin(angle),y+h,z+v*cos(angle)-u*sin(angle)]
 if(y===floor){
   // Keep the walkable top within the outline even for angled bedrolls.
   for(const t of [-.63,0,.63]){
     const [X,,Z]=p(0,0,t)
     a.solid?.(...a.bounds(X-.4,X+.4,y,y+.14,Z-.37,Z+.37),{step:true,cameraPass:true})
   }
 }
 if(!k)return
 const side=sin(x*6+z)>0?1:-1
 function cushion(rows,w,base,tint,quilt){
   const ring=(i)=>{
     const [v,width,h]=rows[i]
     return [-1,-.89,-.49,.08,.56,.91,1].map((u,j)=>{
       const fold=quilt&&i>=rows.length-3 ? .12*(u*side-.45) : 0
       const rise=[0,.63,.93,1,.91,.58,0][j]*h
       return p(u*width*w+.024*sin(i*7+x),base+rise*(1+.11*sin(i*4+j+x)),v+fold+.02*sin(j*4+i))
     })
   }
   let last=ring(0)
   face(last,k.mul(tint,.66))
   for(let i=1;i<rows.length;i++){
     const next=ring(i),cuff=quilt&&i===rows.length-2
     for(let j=0;j<6;j++){
       const shade=cuff?trim:quilt&&i===3&&j===2&&side<0?leather:tint
       face([last[j],next[j],next[j+1],last[j+1]],k.mul(shade,.94+.08*sin(i*j+x)))
     }
     if(quilt){
       rod(last[1],next[1],.013,cuff?sail:ink)
       if(i===2||i===5){
         for(let j=1;j<5;j++)rod(next[j],next[j+1],.009,k.mul(tint,.62))
       }
     }
     last=next
   }
   face(last.reverse(),k.mul(tint,.72))
 }
 cushion([[-1.05,.76,.057],[-.95,.97,.14],[-.62,.95,.155],[-.39,1,.125],
          [-.29,.96,.169],[.14,1,.13],[.34,.96,.17],[.46,1,.22],[.58,.93,.1]],.546,.008,c,true)
 cushion([[.32,.88,.053],[.54,1,.082],[.96,.92,.07],[1.07,.68,.026]],.54,.004,trim,false)
 cushion([[.55,.88,.025],[.74,1,.154],[.89,.95,.139],[1,.8,.033]],.416,.057,sail,false)
}

function cot(a,x,z,bunk){
 const {box,rod}=a
 const l=x-1.25,r=x+1.25,n=z-.63,s=z+.63
 a.solid?.(...a.bounds(l,r,floor,bunk?2.49:.69,n,s))
 for(const X of [l,r])for(const Z of [n,s]){
   rod([X,floor,Z],[X,bunk?2.55:.84,Z],.078,iron,6)
   rod([X,floor,Z],[X,.24,Z],.102,rust,6)
 }
 for(const h of bunk?[.48,1.82]:[.49]){
   box(l,r,h-.07,h,n,s,iron)
   box(l+.033,r-.033,h,h+.14,n+.042,s-.042,khaki)
   // One cut-down ambulance rail still carries its hazard paint.
   for(const X of [l,r])rod([X,h+.34,n],[X,h+.34,s],.049,steel,6)
   box(l+.22,l+.58,h-.053,h-.01,n-.013,n+.01,ochre)
   bedding(a,x,z,h+.14,h>1?-Math.PI/2:Math.PI/2,h>1?rust:bunk?teal:0x546057,h>1?khaki:sail)
 }
 if(!bunk)return
 rod([l,2.44,n],[x+.52,2.44,n],.049,iron)
 rod([x+.52,1.82,n],[x+.52,2.44,n],.044,iron)
 for(const X of [x+.61,r])rod([X,floor,n-.12],[X,2.22,n-.038],.051,steel)
 for(let i=0;i<6;i++){
   const y=.33+i*.32,Z=n-.12+i*.013
   rod([x+.61,y,Z],[r,y,Z],.048,i===2?rust:steel)
 }
 // A spare blanket thrown over the rail.
 for(let j=0;j<6;j++){
   const q=(i,d)=>[l+.19+i*.146,2.468-d*(.9+.11*sin(i*2.3)+.04*i),n-(.06+.045*cos(i*3))*d-.016]
   a.sheet([q(j,0),q(j,.81),q(j+1,.81),q(j+1,0)],khaki)
   a.sheet([q(j,.81),q(j,1),q(j+1,1),q(j+1,.81)],leather)
 }
}

function roll({rod},x,z,c){
 const p=u=>[x+u,.355,z-u*.25]
 rod(p(-.48),p(.48),.213,c,9)
 for(const u of [-.31,.26])rod(p(u),p(u+.067),.229,leather,9)
 rod(p(.48),p(.503),.114,ink,8)
 rod(p(.503),p(.516),.076,c,7)
}

function boots({box,rod},x,z){
 for(const j of [0,1]){
   const X=x+.27*j,Z=z-.15*j
   box(X-.09,X+.09,floor,.23,Z-.24,Z+.1,ink)
   box(X-.084,X+.084,.23,.304,Z-.216,Z+.09,leather)
   rod([X,.29,Z],[X,.51,Z],.113,leather,7)
   rod([X,.48,Z],[X,.52,Z],.121,khaki,7)
   rod([X,.52,Z],[X,.527,Z],.096,ink,7)
 }
}

function cup({rod},x,y,z,c){
 rod([x,y,z],[x,y+.16,z],.096,c,8)
 rod([x,y+.16,z],[x,y+.172,z],.083,ink,8)
 rod([x,y+.112,z],[x+.139,y+.112,z],.022,c)
 rod([x+.139,y+.112,z],[x+.081,y+.035,z],.022,c)
}

// Two old packing blankets serve as rugs. Stagger the torn warp ends.
function rug({face},x,z,w,d,c){
 const p=(i,v)=>[x+w*(i/19-.5)+.1*v,.166+.005*cos(i*1.72),z+d*v+.065*sin(17*i+v)]
 for(let i=0;i<19;i++){
   for(const [v,V,tint] of [[-.5,-.43,c],[-.43,-.39,khaki],[-.39,.42,c],[.42,.48,leather]]){
     if(v===-.5&&(i===2||i===16||i===17))continue
     face([p(i,v),p(i,V),p(i+1,V),p(i+1,v)],i===2||i===16?leather:tint)
   }
 }
}

// The dead extractor behind the old loading crew's bunks. Its broken
// face grille has been cut off, leaving two bent bars and an empty blade root.
function extractor({box,rod,sheet},x,z){
 const h=2.12,p=(t,r,d=0)=>[x+r*cos(t),h+r*sin(t),z-d]
 box(x-1.36,x+1.36,h-1.34,h+1.34,z,z+.1,iron)
 rod([x,h,z],[x,h,z-.044],1.19,ink,16)
 for(let j=0;j<7;j++){
   const t=j*2*Math.PI/7,r=j===5?.49:1.13
   sheet([p(t,.26,.1),p(t+.38,.24,.11),p(t+.75,r,.12),p(t+.24,r,.08)],j===5?rust:steel)
 }
 rod([x,h,z-.045],[x,h,z-.182],.32,rust,9)
 rod([x,h,z-.183],[x,h,z-.21],.19,iron,8)
 for(const u of [-.43,.3]){
   rod([x+u,h+1.32,z-.05],[x+u,h+.61,z-.21],.043,ink)
   rod([x+u,h+.61,z-.21],[x+2*u,h+.27,z-.51],.043,ink)
 }
 for(const u of [-1.09,-.57,.09,1.17]){
   sheet([[x+u,.79,z+.04],[x+u+.12,.79,z+.04],[x+u+.04,.23+.36*Math.abs(u),z+.045]],leather)
 }
}

// A field survey salvaged from the mine, with two routes marked in grease pencil.
function survey({box,rod,sheet}){
 const p=(x,y)=>[17.49+x,1.4+y,-12.187-.047*y]
 sheet([p(0,.05),p(-.05,1.32),p(1.93,1.41),p(2.03,0)],0xbca986)
 for(const [x,y] of [[.03,1.32],[1.82,1.39],[1.83,.04]]){
   box(17.49+x,17.68+x,1.33+y,1.48+y,-12.266,-12.14,khaki)
 }
 const route=[p(.06,.34),p(.47,.48),p(.92,.37),p(1.14,.82),p(1.58,1.08),p(1.91,1.13)]
 for(let i=1;i<route.length;i++)rod(route[i-1],route[i],.036,teal)
 rod(route[3],p(.48,.98),.028,rust)
 rod(route[2],p(1.74,.29),.023,rust)
 for(const b of [route[1],route[3],route[4]])rod(b,[b[0],b[1],b[2]-.06],.071,leather,6)
}

// The bunk in the lee of the extractor has a patched dust hood, stretched
// over what remains of the cable trays and torn loose at one corner.
function dustHood({rod,sheet}){
 const p=(i,t)=>[-36.71+.48*i,3.17-.72*t-.23*sin(i*.32)*sin(t*2.3),27.13-2.84*t]
 for(const i of [0,10]){
   rod(p(i,0),p(i,1),.055,iron)
   rod([-36.71+.48*i,1.96,27.18],p(i,.63),.051,rust)
 }
 rod(p(0,0),p(10,0),.086,iron)
 rod(p(0,1),p(10,1),.052,iron)
 for(let i=0;i<10;i++)for(let j=0;j<3;j++){
   if(j===2&&(i===2||i===3))continue
   const v=j/3,V=(j+1)/3
   sheet([p(i,v),p(i+1,v),p(i+1,V),p(i,V)],i===7&&j===2?leather:0x94714a)
 }
 sheet([p(2,2/3),p(3,2/3),[-35.27,1.68,25.03],[-35.64,2.11,25.07]],0x94714a)
}

// The four units share the old floor slab. Keep the aisle from each
// open entrance clear and cluster personal possessions around its edges.
export function livingQuarters(a,shopBay){
 const {k,box,block,rod,wire}=a

 // Gate watch. A salvaged bunk, a spare sleeping place and a kit chest.
 cot(a,-16.06,-10.18,true)
 bedding(a,-11.3,-13.84,floor,.23,0x90773d,teal)
 a.trunk(-11.52,floor,-10.08,1.56,0x67503c)
 if(k){
   rug(a,-15.64,-12.82,4,3.08,0x794335)
   boots(a,-16.96,-11.2)
   roll(a,-11.52,-11.23,teal)
   // A few possessions balanced on a remnant of shelving.
   box(-12.11,-10.23,1.61,1.68,-9.73,-9.24,leather)
   for(const x of [-11.84,-10.41])rod([x,1.28,-9.24],[x,1.64,-9.66],.048,iron)
   cup(a,-10.56,1.68,-9.49,ochre)
   for(const x of [-11.8,-11.48]){
     rod([x,1.68,-9.47],[x,2,-9.47],.13,teal,8)
     rod([x,2,-9.47],[x,2.09,-9.47],.069,steel,7)
   }
   // Old shift tallies scratched into the concrete, one day short.
   for(let i=0;i<14;i++){
     const x=-14.12+i*.085+Math.floor(i/5)*.12
     rod([x,1.74,-9.263],[x+.024,2+.034*sin(i),-9.263],.015,leather)
     if(i%5===4)rod([x-.39,1.79,-9.27],[x+.07,1.94,-9.27],.016,leather)
   }
 }

 // Left of the gate. Someone still monitors the mine frequencies.
 bedding(a,12.92,-17.81,floor,1.53,rust,khaki)
 bedding(a,18.86,-14.87,floor,1.1,0x506674,sail)
 block(14.1,17.16,.93,1.06,-13.38,-12.36,leather,'iron')
 for(const x of [14.21,16.81])block(x,x+.23,floor,.93,-13.26,-12.48,iron,'iron')
 block(14.61,15.27,floor,.62,-14.57,-13.97,teal,'iron')
 block(15.12,16.59,1.06,1.91,-13.12,-12.51,iron,'iron')
 if(k){
   survey(a)
   box(14.58,15.3,.54,.65,-14.61,-13.94,leather)
   for(const x of [14.69,15.12])box(x,x+.061,.18,.52,-14.59,-14.564,iron)
   box(15.21,16.14,1.16,1.83,-13.158,-13.1,ink)
   for(let i=0;i<13;i++){
     const x=15.29+i*.064,h=.044+.31*Math.abs(cos(i*2.84)*sin(i*7))
     box(x,x+.034,1.26,1.26+h,-13.17,-13.157,i===9?0xf8b355:0x78c0ae,'lit')
   }
   for(const y of [1.28,1.63])rod([16.35,y,-13.1],[16.35,y,-13.23],.088,steel,7)
   box(14.98,16.21,1.06,1.13,-13.36,-13.19,ink)
   for(const x of [15.29,15.81])box(x,x+.18,1.13,1.16,-13.33,-13.24,steel)
   wire([15.22,1.75,-12.68],[14.41,2.71,-12.17],.39,.032)
   box(14.03,14.81,2.15,2.89,-12.39,-12.14,iron)
   for(let i=0;i<4;i++)box(14.17,14.67,2.29+i*.113,2.35+i*.113,-12.42,-12.38,ink)
   cup(a,14.41,1.06,-13.09,sail)
   roll(a,19.52,-13.12,leather)
 }

 shopBunk(shopBay)
 crewBunks(a)
}

function shopBunk(a){
 const {k,box,block,rod}=a
 // Smaller inner bay. A miner's bent locker, work helmet and field cot.
 cot(a,16.02,-3.59,false)
 block(18.87,20.35,floor,2.45,-3.51,-2.74,iron,'iron')
 if(k){
   boots(a,19.57,-4.1)
   box(18.92,19.61,.21,2.41,-3.565,-3.5,teal)
   for(let j=0;j<3;j++)box(19.05,19.49,2.04+j*.09,2.09+j*.09,-3.58,-3.55,ink)
   box(19.66,20.31,.25,2.37,-3.53,-3.5,ink)
   for(const y of [.3,1.74,2.38])box(19.65,20.3,y,y+.046,-3.79,-3.5,steel)
   rod([20,1.79,-3.68],[20,1.85,-3.68],.257,ochre,8)
   rod([20,1.85,-3.68],[20,2.02,-3.68],.201,ochre,8)
   box(19.83,20.17,1.86,1.95,-3.89,-3.83,ink)
   // Work jacket hung by its collar, one sleeve torn.
   rod([19.98,1.74,-3.66],[19.98,1.55,-3.66],.039,steel)
   box(19.81,20.15,.64,1.57,-3.79,-3.55,leather)
   box(19.96,20,.67,1.57,-3.817,-3.78,khaki)
   for(const j of [-1,1]){
     const X=19.98+j*.18
     rod([X,1.5,-3.68],[X+j*.1,j===1 ? .85 : 1.15,-3.77],.102,leather)
     rod([X+j*.036,1.4,-3.71],[X+j*.053,1.34,-3.72],.107,ochre)
   }
   // Locker door torn from its lower hinge, leaning by the bed.
   a.sheet([[17.87,.16,-3.75],[17.89,2.18,-2.68],[18.55,2.12,-2.68],[18.54,.16,-3.78]],teal)
   roll(a,15.34,-4.83,rust)
 }
}

function crewBunks(a){
 const {k,box,rod}=a
 // Far right. The off-shift crew sleeps around an unfinished card game.
 bedding(a,-35.98,22.09,floor,-.22,teal,khaki)
 bedding(a,-33.94,25.46,floor,-1.12,0xaf643f,sail)
 bedding(a,-29.39,25.27,floor,.41,0x74794b,leather)
 bedding(a,-26.86,21.39,floor,1.88,khaki,rust)
 const x=-31.53,z=22.29
 a.solid?.(...a.bounds(x-.73,x+.73,floor,.72,z-.73,z+.73))
 if(!k)return
 rug(a,x,z,4.9,4.35,0x4e5c58)
 extractor(a,-28.69,27.08)
 dustHood(a)
 // Salvaged cable spool and a scattered hand of cards.
 for(const y of [.18,.64])rod([x,y,z],[x,y+.08,z],.866,leather,12)
 rod([x,.26,z],[x,.64,z],.456,iron,9)
 rod([x,.72,z],[x,.734,z],.124,ink,7)
 for(let i=0;i<9;i++){
   const u=x+.42*cos(i*2.47),v=z+.39*sin(i*2.47),y=.726+i*.002
   box(u-.059,u+.059,y,y+.009,v-.089,v+.089,i%3?sail:rust)
 }
 cup(a,x-.52,.72,z-.33,teal)
 cup(a,x+.47,.72,z+.32,ochre)
 roll(a,-33.51,20.87,0x905338)
 boots(a,-28.91,23.75)
}
