// The wet crest, dry instrument room and observation hood are sections
// of the same dam. The inspection floor is under the two intake channels.
const {sin,cos,PI,max}=Math
const bone=0xe8d8b8,cast=0xb6b39f,seal=0x354e56,deep=0x263c45,iron=0x192d36,
      teal=0x487474,blue=0x789d99,brick=0x963a29,red=0xc8492d,lip=0xed7142,
      alloy=0xb6c3b9,brass=0xd59754,slate=0x4d676d
const sill=3.12,front=-516,head=-512.1,step={step:true}
const span=(a,b)=>a<b?[a,b]:[b,a]

// Three dividing walls under each spillway, with the guard beam carried
// by their noses. Keep the six exposed upper surfaces solid all the way
// to the crest. The leaning fins leave the front of the middle stop open.
export function spillBeams(solid,k,ivy){
 for(const s of [-1,1]){
   for(let j=0;j<3;j++){
     const x=205+s*(5.76+j*4.13)
     solid?.(x-.54,x+.54,9.4,17.36,-523,-516.37)
     if(j===1){
       for(let i=0;i<4;i++){
         const h=17.36+i*2.12
         solid?.(...span(205+s*(8.17+.29*i),205+s*(10.62+.47*i)),h,h+2.12,-521.56,-519.88)
       }
     }
     if(!k)continue
     k.slab(x-.42,x+.42,9.4,17.26,-522.98,-516.48,cast)
     k.slab(x-.54,x+.54,16.74,17.36,-523,-516.37,bone)
     k.slab(x-.54,x+.54,12.88,13.47,-522.91,-516.4,brick)
     k.slab(x-.67,x+.67,17.36,19.48,-518.47,-516.33,bone)
     k.slab(x-.72,x+.72,19.32,19.59,-518.53,-516.26,cast)
     k.slab(x-.53,x+.53,18.81,18.97,-516.34,-516.26,red,'wall')
     if(j!==1)ivy.push([x,19.54,-516.15,.84,1.38+.25*s,'x',0,1])
   }
   const [a,b]=span(205+s*4.46,205+s*15.41)
   solid?.(a,b,17.36,19.59,-518.53,-516.26)
   if(!k)continue
   k.slab(a,b,17.36,19.18,-518.32,-516.69,cast,'wall')
   k.slab(a,b,17.45,17.76,-518.39,-516.55,slate)
   k.slab(a,b,18.96,19.31,-518.48,-516.45,bone)
   k.slab(a,b,18.84,18.97,-518.41,-516.63,brick,'wall')
   for(const j of [0,1]){
     const x=205+s*(7.825+j*4.13)
     k.slab(x-1.38,x+1.38,18.15,18.55,-516.7,-516.65,iron,'iron')
     for(let i=-2;i<=2;i++)
       k.slab(x+i*.44-.064,x+i*.44+.064,18.13,18.58,-516.66,-516.55,seal,'iron')
   }
 }
}

// Cropped four-sided hip. Broad sloping plates on the river side, a low
// flat cap, red rake rails and dark reveals echo the headworks above it.
function hood(solid,k,ivy){
 const ring=(t,offset=0)=>{
   const w=4.33-3.04*t+offset,y=5.91+3.72*t
   const z=-511.31-3.69*t+offset,Z=-517.61+.96*t-offset
   return [[205-w,y,z],[205+w,y,z],[205+w,y,Z],[205-w,y,Z]]
 }
 solid?.(200.73,209.27,5.52,5.91,-516,head+.79)
 for(let j=0;j<12;j++){
   const p=ring(j/12),q=ring((j+1)/12)
   solid?.(p[0][0],p[1][0],p[0][1],q[0][1],front,p[0][2])
 }
 if(!k)return
 const {slab,face,beam}=k
 slab(200.73,209.27,5.52,5.73,-516,head+.74,seal,'wall')
 slab(200.56,209.44,5.73,5.92,-516,head+.91,red,'wall')
 const bands=[[0,0],[.064,0],[.074,.036],[.342,.036],[.348,0],[.369,0],
   [.38,.036],[.663,.036],[.669,0],[.694,0],[.704,.036],[1,.036]]
 for(let j=1;j<bands.length;j++){
   const p=ring(...bands[j-1]),q=ring(...bands[j])
   for(let i=0;i<4;i++){
     const a=(i+1)%4
     face([p[i],p[a],q[a],q[i]],[3,7,11].includes(j)?i?slate:seal:j===1?iron:deep,'wall')
   }
 }
 for(let i=0;i<4;i++){
   const a=ring(.007,.04)[i],b=ring(1,.04)[i]
   beam(a,b,.28,red,'wall',6,true)
   beam([a[0],a[1]+.15,a[2]],[b[0],b[1]+.15,b[2]],.13,lip,'iron',4,true)
 }
 slab(203.4,206.6,9.56,9.91,-516.89,-514.74,red,'wall')
 slab(203.69,206.31,9.9,9.98,-516.81,-514.93,brick,'wall')
 for(const s of [-1,1]){
   const x=205+3.22*s
   slab(x-.46,x+.46,2.71,5.73,head-1.12,head-.28,seal,'wall')
   slab(x-.396,x+.396,3,5.72,head-.29,head-.13,red,'wall')
   for(const h of [3.26,5.27])beam([x,h,head-.18],[x,h,head-.077],.089,deep,'iron',7,true)
   ivy.push([x+.71*s,5.91,head+.96,1.05,s<0?2.12:1.1,'x',0,1])
   ivy.push([x-.63*s,4.47,head+.26,.77,1.34,'x',0,1])
 }
 slab(201.29,208.71,4.29,4.46,head-.59,head+.13,blue,'wall')
 slab(201.24,208.76,2.72,3.08,front,head+.19,slate,'wall')
 slab(201.33,208.67,2.62,2.74,front,head+.07,brick,'wall')
 slab(201.42,208.58,3.57,3.72,head,head+.023,red,'wall')
 for(let j=0;j<17;j++){
   const x=202.24+.34*j
   k.profile([[x,4.28],[x+.103,4.28],[x+.032,4.14-.75*sin(35*j)**2]],head,head+.012,j%3?0x334f58:0x49646a,'wall')
 }
}

export function gaugingRoom(solid,k,ivy){
 const block=(a,b,y,Y,z,Z,c=cast,m='wall',flags)=>{
   solid?.(a,b,y,Y,z,Z,flags)
   k?.slab(a,b,y,Y,z,Z,c,m)
 }
 // Only the slit opens to the pool. The entire chamber is accessed by
 // the switchback from the upper bridge, with a flush final tread.
 block(196.9,213.1,-15,sill,-534,-518.32,0xb5beb3,'floor',step)
 block(196.9,213.1,7.93,9.4,-534,-517,seal)
 block(196.9,197.55,sill,7.93,-534,-517)
 block(212.45,213.1,sill,7.93,-534,-517)
 for(const [a,b] of [[197.55,201.56],[204.76,212.45]])block(a,b,sill,7.93,-534,-533.54,slate)
 block(201.56,204.76,6.59,7.93,-534,-533.54,slate)
 for(const [a,b] of [[197.55,202.17],[207.83,212.45]])block(a,b,sill,7.93,-518.32,-517,slate)
 block(202.17,207.83,6.06,7.93,-518.32,front,slate)
 // Return the tunnel lintel down to the hood soffit, leaving only the
 // intended viewing slits open below it.
 block(202.17,207.83,5.52,6.06,front-.48,front,seal)
 block(201.45,208.55,-.14,sill,-518.32,head,0x91a29b,'floor',step)
 block(201.45,208.55,sill,4.4,head-.51,head,seal)
 block(201.45,208.55,5.52,6.06,head-.51,head,seal)
 for(const x of [201.45,207.83]){
   block(x,x+.72,sill,6.06,-517,front,slate)
   block(x,x+.72,sill,4.4,front,head-.51,slate)
   block(x,x+.72,5.52,6.06,front,head-.51,slate)
   for(const z of [front,head-1.17])block(x,x+.72,4.4,5.52,z,z+.66,seal)
 }
 hood(solid,k,ivy)
 k?.group('summitDetail')
 for(const z of [-532.74,-527.93,-523.13,-518.62]){
   for(const x of [197.55,212.04])block(x,x+.41,sill,7.68,z-.29,z+.29,bone,'shell')
 }
 for(const x of [199.65,210.35]){
   block(x-1.37,x+1.37,sill,3.56,-520.21,-518.32,seal)
   solid?.(x-1.03,x+1.03,3.56,7.88,-519.62,-518.32)
   solid?.(x-.77,x+.77,3.87,5.42,-520.06,-519.62)
 }
 block(207.61,209.67,sill,4.08,-529.88,-525.67,deep,'iron')
 block(207.5,209.78,4.08,4.19,-530,-525.56,teal,'iron')
 solid?.(208.22,209.35,4.19,5.02,-529.58,-528.26)
 block(205.94,211.84,sill,4.28,-533.54,-532.7,teal,'iron')
 block(205.94,211.84,4.28,6.43,-533.54,-533.03,deep,'iron')
 block(197.55,198.55,sill,3.71,-531.81,-528.77,seal)
 if(!k)return
 architecture(k)
 for(const x of [199.65,210.35])governor(k,x)
 pipingChart(k)
 station(k)
 k.group('sluice')
}

function architecture({slab,profile,beam,line}){
 // Cast jamb and gasket on both faces. A pair of raked shoulders above
 // head height leaves the full width of the approach clear at the sill.
 for(const side of [-1,1]){
   const z=side<0?-534:-533.54
   const [a,b]=span(z,z+side*.16)
   profile([[201.32,3.12],[201.62,3.12],[201.62,5.74],[202.28,6.39],
     [204.05,6.39],[204.7,5.74],[204.7,3.12],[205,3.12],[205,6.83],[201.32,6.83]],a,b,blue)
   const d=z+side*.18
   line([[201.58,3.14,d],[201.58,5.79,d],[202.23,6.45,d],[204.1,6.45,d],
     [204.74,5.79,d],[204.74,3.14,d]],.077,iron,'iron',6)
   slab(202.44,203.88,6.57,6.73,d-.055,d+.055,brass,'iron')
 }
 slab(201.62,204.71,3.12,3.135,-534.13,-533.36,slate,'iron')
 for(const z of [-533.99,-533.52])slab(201.64,204.68,3.135,3.147,z,z+.04,blue,'iron')
 for(const z of [-532.74,-527.93,-523.13,-518.62]){
   profile([[197.67,5.61],[199.78,7.47],[210.22,7.47],[212.33,5.61],[212.33,7.93],[197.67,7.93]],z-.28,z+.28,cast)
   line([[197.98,5.76,z],[199.85,7.41,z],[210.15,7.41,z],[212.02,5.76,z]],.146,teal)
   slab(203.13,206.87,7.18,7.43,z-.195,z+.195,iron,'iron')
   slab(203.24,206.76,7.14,7.19,z-.137,z+.137,z===-527.93?slate:0xa9d0c5,z===-527.93?'iron':'lamp')
   for(const x of [197.77,212.23]){
     slab(x-.23,x+.23,3.16,3.46,z-.34,z+.34,deep)
     slab(x-.226,x+.226,5.31,5.49,z-.306,z+.306,red)
   }
 }
 for(const s of [-1,1]){
   const x=205+7.38*s
   slab(x-.08,x+.08,3.13,4.64,-533.53,-518.32,slate)
   slab(x-.09,x+.09,4.61,4.75,-533.53,-518.32,blue)
   slab(x-.09,x+.09,5.31,5.49,-533.53,-518.32,brick)
   for(let i=0;i<3;i++){
     const X=205+s*(3.93+i*.33)
     beam([X,7.118,-533.56],[X,7.118,-518.29],.112,i===2?red:slate,'iron',8)
     for(const z of [-532.74,-527.93,-523.13,-518.62])
       slab(X-.17,X+.17,6.96,7.42,z-.12,z+.12,iron,'iron')
   }
   // Drainage channels on each side of the open circulation aisle.
   const X=205+s*5.28
   slab(X-.13,X+.13,sill,sill+.012,-533.5,-520.24,iron,'iron')
   for(let i=0;i<76;i++)slab(X-.12,X+.12,3.132,3.142,-533.47+i*.174,-533.42+i*.174,slate,'iron')
   slab(X-.27,X-.215,sill,3.142,-533.5,-520.24,brick,'wall')
   slab(205+s*2.7-.145,205+s*2.7+.145,3.16,3.51,-518.52,-515.87,deep)
   const u=205+s*2.83
   slab(u-.155,u+.155,sill,6.12,-518.57,-518.32,bone)
   slab(u-.166,u+.166,5.31,5.48,-518.61,-518.31,brick)
 }
 profile([[202,5.53],[202.63,6.02],[207.37,6.02],[208,5.53],[208,6.31],[202,6.31]],-518.57,-518.32,bone)
 slab(202.74,207.26,6.45,6.56,-518.48,-518.32,red)
}

function governor(k,x){
 const {slab,beam}=k
 const axial=(y,z,Z,r,c,n=16)=>beam([x,y,z],[x,y,Z],r,c,'iron',n,true)
 const at=(a,r,z)=>[x+cos(a)*r,4.69+sin(a)*r,z]
 beam([x,3.56,-518.96],[x,7.93,-518.96],.594,teal,'iron',16)
 for(const h of [3.71,5.74,7.62]){
   beam([x,h-.079,-518.96],[x,h+.079,-518.96],.68,seal,'iron',16)
   beam([x,h-.031,-518.96],[x,h+.031,-518.96],.7,brass,'iron',16)
 }
 axial(4.69,-518.97,-519.72,.89,slate)
 axial(4.69,-519.72,-519.77,.8,iron)
 axial(4.69,-519.77,-519.82,.57,teal)
 axial(4.69,-519.82,-520.12,.167,brass,8)
 for(let j=0;j<24;j++){
   const a=PI*j/12
   beam(at(a,.688,-520),at(a+PI/12,.688,-520),.074,red,'iron',6)
   if(j%4===0)beam(at(a,.084,-520),at(a,.675,-520),.061,brick,'iron',6)
   if(j%2===0)beam(at(a,.687,-519.77),at(a,.687,-519.8),.062,alloy,'iron',6,true)
 }
 axial(6.49,-519.15,-519.65,.544,deep,24)
 axial(6.49,-519.65,-519.71,.486,brass,24)
 axial(6.49,-519.71,-519.74,.438,bone,24)
 const dial=(a,r)=>[x+cos(a)*r,6.49+sin(a)*r,-519.758]
 for(let j=0;j<=12;j++){
   const a=PI*(j/9-1/6)
   beam(dial(a,.37),dial(a,j%3?.321:.252),.022,j<3?red:iron)
 }
 beam(dial(0,0),dial(x<205?2.47:-.09,.31),.036,brick)
 axial(6.49,-519.74,-519.81,.056,iron,8)
 slab(x-.44,x+.44,3.56,3.83,-520.19,-519.96,deep,'iron')
 for(let j=0;j<(x<205?1:2);j++)slab(x-.045+.135*j,x+.045+.135*j,3.594,3.788,-520.202,-520.18,bone,'iron')
}

// The display above the recorder follows the two intakes. The second
// valve is flagged on the diagram and its needle is in the red.
function pipingChart({slab,line,beam}){
 const z=-525.51
 slab(212.04,212.34,4.27,6.92,z-1.95,z+1.95,iron,'iron')
 slab(212.01,212.05,4.37,6.82,z-1.85,z+1.85,teal,'iron')
 slab(211.995,212.03,4.49,6.69,z-1.73,z+1.73,deep,'iron')
 const path=(p,c=blue,r=.047)=>line(p.map(([dy,dz])=>[211.96,dy,z+dz]),r,c,'iron',6)
 path([[6.44,-1.33],[6.22,-1.33],[6.22,1.33],[6.44,1.33]])
 for(const s of [-1,1]){
   const c=s<0?alloy:lip
   path([[6.22,s],[5.14,s],[4.93,s*.8],[4.93,s*.21],[4.64,s*.21]],alloy)
   path([[5.65,s],[5.65,s*.29],[5.89,0]],blue,.035)
   for(const [x,r,color] of [[211.905,.267,c],[211.879,.203,deep]])
     beam([212,5.65,z+s],[x,5.65,z+s],r,color,'iron',12,true)
   beam([211.85,5.55,z+s-.1],[211.85,5.75,z+s+.1],.03,c,'iron',6)
   if(s>0)beam([211.85,5.75,z+s-.1],[211.85,5.55,z+s+.1],.03,c,'iron',6)
   for(let j=0;j<(s<0?1:2);j++)
     slab(211.94,212,5.3,5.49,z+s*1.23+j*.119,z+s*1.23+j*.119+.074,c,'iron')
 }
 slab(211.9,212,5.75,6,z-.14,z+.14,brass,'iron')
 // High-water tidemark, rust leaching through the failed wall paint.
 for(const x of [197.716,212.284]){
   for(const z of [-531.88,-526.98,-522.33]){
     for(let i=0;i<11;i++){
       const a=z+i*.29
       const h=.09+.12*sin(2*a)+.41*cos(a)**8
       if(h>.1)slab(x-.008,x+.008,4.62-h,4.62,a,a+.057+.153*cos(a)**2,0x374846)
     }
   }
 }
}

function station({slab,beam,line,face}){
 // A paper level recorder. The ink spike runs off the chart. The
 // released strip folds over the edge of the table toward the floor.
 slab(208.12,209.51,4.19,5.07,-529.52,-528.55,seal,'iron')
 const roller=(z,y,r,c)=>beam([208.18,y,z],[209.44,y,z],r,c,'iron',14,true)
 for(const y of [4.395,4.902]){
   roller(-528.48,y,.164,brass)
   beam([208.31,y,-528.48],[209.31,y,-528.48],.173,0xbcb189,'iron',15,true)
 }
 const fold=[[-528.3,4.91],[-528.3,4.42],[-528.09,4.205],[-525.62,4.205],[-525.49,4.14],[-525.46,3.67],[-525.39,3.55]]
 for(let i=1;i<fold.length;i++){
   const [z,y]=fold[i-1],[Z,Y]=fold[i]
   const pts=[[208.32,y,z],[208.32,Y,Z],[209.3,Y,Z],[209.3,y,z]]
   face(pts,0xe6dbb7,'iron');face(pts.slice().reverse(),cast,'iron')
 }
 const graph=[]
 for(let j=0;j<49;j++){
   const z=-528.04+j*.049
   graph.push([208.65+.051*cos(3.7*j)+.058*sin(j*.71)+.48*max(0,1-Math.abs(j-27)/3),4.213,z])
   if(j%6===0)slab(208.34,209.28,4.206,4.207,z,z+.012,blue,'iron')
 }
 line(graph,.012,brick)
 for(const dir of [-1,1]){
   // Drawers, ventilated doors and the recorder's exposed drive.
   const x=208.64+1.03*dir
   for(let i=0;i<3;i++){
     const z=-529.8+1.354*i
     slab(x-.025,x+.025,3.22,3.97,z,z+1.257,slate,'iron')
     slab(x-.063,x+.063,3.78,3.87,z+.48,z+.787,iron,'iron')
     slab(x-.072,x+.072,3.825,3.848,z+.48,z+.787,brass,'iron')
     for(let j=0;j<3;j++)slab(x-.034,x+.034,3.32+j*.095,3.374+j*.095,z+.24,z+1.02,deep,'iron')
   }
   const X=208.815+.694*dir
   for(const y of [4.395,4.902]){
     beam([X,y,-529.24],[X+dir*.053,y,-529.24],.149,iron,'iron',14,true)
     beam([X+dir*.044,y,-529.24],[X+dir*.089,y,-529.24],.088,brass,'iron',8,true)
     beam([X,y,-528.72],[X+dir*.06,y,-528.72],.102,blue,'iron',10,true)
   }
   slab(X-.04,X+.04,4.62,4.69,-529.39,-528.75,red,'iron')
 }
 // Tracing head, pen arm and a red pencil left alongside the chart.
 beam([208.09,4.475,-528.22],[209.52,4.475,-528.22],.032,alloy,'iron',8,true)
 for(const x of [208.14,209.49])slab(x-.049,x+.049,4.197,4.54,-528.54,-528.17,iron,'iron')
 slab(208.57,208.7,4.421,4.534,-528.29,-528.14,brass,'iron')
 beam([208.63,4.462,-528.171],[208.69,4.203,-528.041],.022,brick,'iron',6)
 beam([207.91,4.21,-526.62],[208.02,4.21,-526.15],.019,red,'iron',6,true)
 beam([208.02,4.21,-526.15],[208.031,4.21,-526.105],.013,bone,'iron',6)
 for(let j=0;j<4;j++){
   const x=206.13+1.399*j
   slab(x,x+1.3,4.33,6.28,-533.04,-532.97,j===2?iron:teal,'iron')
   for(let i=0;i<6;i++){
     const X=x+.124+.19*i
     slab(X,X+.093,4.61,5.78,-532.98,-532.95,deep,'iron')
     if(j!==2)slab(X-.025,X+.118,5.28+.23*sin(i*21+j),5.39+.23*sin(i*21+j),-532.96,-532.78,i===4?red:bone,'iron')
     else line([[X,5.68,-532.91],[X+.044,5.18,-532.65],[X-.093,4.32,-532.45],[X-.21,3.67-.45*cos(i),-532.24]],.04,i%3?iron:brick,'iron',5)
   }
   slab(x+.14,x+.9,5.96,6.076,-532.97,-532.93,j===2?brick:brass,'iron')
   slab(x,x+1.3,3.23,4.18,-532.73,-532.68,seal,'iron')
   for(let i=0;i<4;i++)slab(x+.14,x+1.14,3.34+i*.11,3.4+i*.11,-532.69,-532.64,iron,'iron')
   for(let i=0;i<6;i++)slab(x+.08+i*.184,x+.18+i*.184,4.386,4.451,-532.98,-532.945,i===2?red:alloy,'iron')
 }
 // Aluminium field case with the missing contactor cover leaned against it.
 slab(197.72,198.39,3.71,4.23,-531.45,-530.1,teal,'iron')
 slab(197.69,198.42,4.18,4.29,-531.48,-530.06,deep,'iron')
 for(const z of [-531.28,-530.31])slab(198.41,198.46,4.06,4.25,z,z+.12,brass,'iron')
 // Two enamel cups and a flask, left by the watch crew.
 for(const [x,z] of [[198.04,-529.31],[198.32,-529.66]]){
   beam([x,3.696,z],[x,3.91,z],.109,bone,'iron',12,true)
   beam([x,3.905,z],[x,3.917,z],.093,deep,'iron',12,true)
   line([[x,3.86,z+.088],[x,3.86,z+.16],[x,3.758,z+.16],[x,3.758,z+.088]],.017,bone)
 }
 beam([197.94,3.68,-529.88],[197.94,4.17,-529.88],.116,brick,'iron',12,true)
 beam([197.94,4.14,-529.88],[197.94,4.24,-529.88],.101,alloy,'iron',12,true)
 const cover=[[198.39,3.12,-533.32],[198.39,3.12,-532.03],[198.01,4.58,-532.03],[198.01,4.58,-533.32]]
 face(cover,slate,'iron');face(cover.reverse(),slate,'iron')
 for(let j=0;j<4;j++){
   const x=198.334-j*.0245,y=3.38+j*.094
   beam([x,y,-533.14],[x,y,-532.23],.026,iron,'iron',5,true)
 }
}
