import {stationBench} from './station-bench.js'
import {maple} from './maple.js'
import {benchX,benchZ,cableLink,landingZ,maplePierZ as treeZ,planterEnd,railSeats,seatFacing,waitingDeck} from './cable-link.js'

const bone=0xe9dcc4,concrete=0xd3c2aa,red=0xaa3925,teal=0x1d4143
const black=0x1b292d,rust=0x813e26,gold=0xe5a23c,steel=0x394345
const ribs=[-184.02,-178.88,landingZ]
const [,,end,lip]=waitingDeck,joint=-169
const straight=[[end,0],[joint,0]]
const struck=[[end,0],[-175.35,0],[-174.83,.075],[-174.27,.32],[-173.67,.39],[-172.99,.34],[-172.15,.05],[-171.62,0],[joint,0]]
const step={step:true},guard={cameraPass:true,step:true}

// Arrive beside the maple through the third waiting bay.
export function cableStation(solid,k,ivy){
 const prev=k?.group('cableStation')
 function deck(l,r,n,s){
   solid?.(l,r,12.93,14,n,s,step)
   if(!k)return
   k.slab(l,r,13.86,14,n,s,bone,'floor')
   k.slab(l,r,13.35,13.86,n,s,concrete)
   k.slab(l,r,13.2,13.35,n,s,red,'wall')
   k.slab(l,r,12.93,13.2,n,s,concrete)
 }
 function rail(x,z,X,Z,shareStart=false){
   const viaduct=x===X&&Z===joint
   solid?.(x-.075,X+.075,14,15.07,z-.075,Z+.075,guard)
   if(!k)return
   const n=Math.ceil(Math.hypot(X-x,Z-z)/2.22)
   for(let i=shareStart?1:0;i<=(viaduct?n-1:n);i++){
     const a=x+(X-x)*i/n,b=z+(Z-z)*i/n
     k.slab(a-.048,a+.048,14,15.04,b-.048,b+.048,black,'iron')
     k.slab(a-.082,a+.082,14,14.07,b-.082,b+.082,rust,'iron')
   }
   k.beam([x,15.022,z],[X,15.022,Z],.071,gold,'iron',4,true)
   k.beam([x,14.48,z],[X,viaduct?14.057:14.48,Z],.046,steel,'iron',4,true)
 }
 cableLink(solid,k,rail)
 deck(...waitingDeck)
 for(const [i,x] of benchX.entries())
   stationBench(solid,k,[x,14,benchZ],[0,1],3.22,i?2:0)
 for(const [i,[x,z]] of railSeats.entries())
   stationBench(solid,k,[x,14,z],seatFacing,3.2,3+i)
 // The planter sits directly on the inboard arm of the last fork.
 const treeX=(34.82+39.35)/2
 deck(34.82,39.35,lip,planterEnd)
 solid?.(34.82,39.35,14,14.56,lip,planterEnd,step)
 solid?.(treeX-.58,treeX+.46,14.54,18.84,treeZ-.55,treeZ+.55,{tree:true,cameraPass:true})
 if(k){
   k.slab(34.82,39.35,14,14.56,lip,planterEnd,concrete)
   k.slab(34.98,39.19,14.56,14.588,lip+.16,planterEnd-.16,0x594134,'wall')
   maple(k,treeX,14.59,treeZ,5.65,351)
   ivy.push([34.8,14.55,treeZ,1.73,1.98,'z',0,-1])
 }
 // The viaduct handrail runs beside the raised bed.
 rail(39.49,lip,39.49,joint)
 for(let i=0;i<=ribs.length;i++)
   rail(44.51,i?ribs[i-1]+.66:end,44.51,i<ribs.length?ribs[i]-.66:joint)
 for(const x of [35.03,39.44]){
   k?.slab(x-.095,x+.095,14,14.048,lip-.23,lip-.044,rust,'iron')
   k?.beam([x,14,lip-.14],[x+.046,14.18,lip-.09],.047,steel,'iron',4,true)
 }
 // Return to the lower sill of the last remaining band of windows.
 solid?.(34.82,44.68,13.33,19.41,-189,end)
 k?.slab(34.82,44.68,13.33,19.41,-189,end,bone)
 // The only pier on the track side is shared with the maple planter.
 solid?.(38.92,40.4,-17,12.29,treeZ-.84,treeZ+.84)
 solid?.(35.96,43.36,11.94,12.94,treeZ-.97,treeZ+.97)
 if(k){
   const z=treeZ
   k.slab(38.92,40.4,-17,12.29,z-.84,z+.84,concrete)
   for(const d of [-1,1]){
     const x=39.66+d*3.31
     k.beam([39.66,7,z],[x,12.44,z],.83,concrete,'shell')
     k.beam([39.66,7,z+.601],[x,12.44,z+.601],.14,red,'wall')
   }
   k.slab(35.96,43.36,11.94,12.94,z-.97,z+.97,concrete)
 }
 solid?.(39.35,44.65,12.28,13.677,end,joint,step)
 for(const x of [41.265,42.735]){
   const path=x<42?straight:struck
   for(let i=1;i<path.length;i++){
     const [z,d]=path[i-1],[Z,D]=path[i]
     solid?.(x+Math.min(d,D)-.081,x+Math.max(d,D)+.081,13.67,13.869,z,Z,step)
   }
   solid?.(x-.33,x+.33,13.64,14.67,-187.78,-186.88)
 }
 solid?.(39.35,39.64,13.615,14,lip,joint,step)
 solid?.(44.37,44.65,13.615,14,end,joint,step)
 for(const [i,z] of ribs.entries()){
   solid?.(43.89,45.04,13.56,19.34,z-.61,z+.61)
   solid?.(40.62,44,18.44,19.34,z-.61,z+.61)
   solid?.(34.39,40.72,18.73,19.51,z-2.52,z+2.52)
   if(k)canopy(k,z,i)
 }
 if(!k)return
 let seed=2813
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 track(k,rnd)
 paint(k,rnd)
 growth(k,ivy,rnd)
 k.group(prev)
}

function track({slab,beam,face,mul},rnd){
 slab(39.35,44.65,12.6,13.59,end,joint,concrete,'wall')
 slab(39.35,44.65,13.59,13.615,end,joint,0x8d8371,'floor')
 slab(39.335,44.665,13.045,13.195,end,joint,red,'wall')
 slab(39.6,44.4,12.28,12.6,end,joint,concrete)
 slab(40.47,43.55,13.615,13.669,end,joint,0x796f5e,'wall')
 slab(39.35,39.63,13.615,14,lip,joint,concrete)
 slab(44.37,44.65,13.615,14,end,joint,concrete)
 for(const x of [41.265,42.735]){
   const path=x<42?straight:struck
   for(let i=1;i<path.length;i++){
     const [z,d]=path[i-1],[Z,D]=path[i]
     for(const [b,t,w,c] of [[13.668,13.823,.055,0x794732],[13.823,13.869,.081,0x91948c]]){
       const p=(s,h)=>[x+d+s*w,h,z],q=(s,h)=>[x+D+s*w,h,Z]
       face([p(-1,t),q(-1,t),q(1,t),p(1,t)],c,'iron')
       face([p(1,b),p(1,t),q(1,t),q(1,b)],mul(c,.73),'iron')
       face([p(-1,b),q(-1,b),q(-1,t),p(-1,t)],mul(c,.65),'iron')
     }
   }
   slab(x-.26,x+.26,13.67,14.52,-187.78,-187.13,steel,'wall')
   slab(x-.33,x+.33,14.31,14.67,-187.24,-186.88,red,'wall')
   for(const dx of [-.24,.24])for(const y of [14.39,14.59])
     beam([x+dx,y,-186.89],[x+dx,y,-186.855],.028,black,'iron',6,true)
 }
 for(let i=0;i<20;i++){
   const z=-187.7+i*.95
   const wood=mul(0x836047,.62+rnd()*.52)
   if(i===15){
     slab(40.765,42.05,13.656,13.711,z-.107,z+.107,wood,'timber')
     beam([42.02,13.753,z+.18],[43.31,13.71,z-.15],.104,wood,'timber',4,true)
   }else slab(40.765,43.235,13.656,13.711,z-.107,z+.107,wood,'timber')
   for(const x of [41.265,42.735]){
     if(x>42&&i>=14&&i<=16)continue
     slab(x-.2,x+.2,13.711,13.735,z-.086,z+.086,rust,'iron')
     for(const d of [-.138,.138])
       beam([x+d,13.732,z],[x+d,13.78,z],.035,steel,'iron',6,true)
   }
 }
}

// One continuous profile per rib. The strike tears through the crest and
// below the knee of the first rib, chipping the following rib at mid-height.
function canopy({profile,slab,line,beam,face},z,i){
 const front=i===2,chip=i===1
 const outer=front?[[45.04,19.41],[44.89,19.31],[44.77,19.32],[44.59,18.92],[44.52,18.99],
    [44.46,18.73],[44.34,18.79],[44.26,18.64],[44.14,18.88],[43.98,18.94],
    [43.83,19.24],[43.68,19.19],[43.55,19.35]]:[[45.04,19.41]]
 const inner=front?[[43.89,15.58],[44.14,15.37],[44.21,15.4],[44.27,15.09],
    [44.52,14.94],[44.35,14.73],[44.4,14.53],[44.16,14.39],[44.11,14.14]]
    :chip?[[43.92,16.59],[44.1,16.45],[44.08,16.32],[44.22,16.28],[44,16.02],[43.95,15.72]]:[]
 const left=40.59
 profile([[44.02,13.95],[44.96,13.95],...outer,[left,19.21],[left,18.8],
   [42.99,18.45],[43.84,17.62],...inner],z-.61,z+.61,bone)
 slab(43.89,45.07,13.22,14,z-.87,z+.87,concrete)
 slab(43.93,45.04,13.99,14.14,z-.72,z+.72,teal,'wall')
 const lower=front?15.41:chip?16.4:14.12
 for(const dz of [-.616,.616]){
   const paint=(p,c)=>profile(p,z+dz-.005,z+dz+.005,c,'wall')
   paint([[front?44.14:44.08,lower],[44.34,front?lower-.22:lower],[44.19,17.76],
     [43.19,18.75],[40.63,19.01],[40.63,18.82],[43.02,18.5],[43.89,17.64]],red)
   if(chip)paint([[44.08,14.1],[44.31,14.1],[44.23,16.25],[44.06,15.91]],red)
   if(front){
     paint([[43.54,19.33],[43.74,18.97],[43.97,18.72],[44.2,18.11],[44.27,17.41],
       [44.42,17.99],[44.63,18.1],[44.54,18.37],[44.85,19.16],[44.62,18.93],
       [44.36,18.57],[44.17,18.82],[43.86,19.12]],0x776757)
     paint([[44.12,15.42],[44.39,15.06],[44.6,14.91],[44.52,14.6],[44.16,14.23],
       [44.31,14.27],[44.76,14.62],[44.6,15.11],[44.62,15.49],[44.29,15.88],[44.06,16.45]],0x877666)
     paint([[44.15,18.84],[44.22,18.46],[44.3,18.05],[44.5,18.44],[44.27,18.61]],0x53443c)
   }
   if(i>0){
     const crack=p=>line(p.map(([x,y])=>[x,y,z+dz*1.025]),.013,0x4a3831)
     if(front){
       crack([[44.97,18.86],[44.79,18.48],[44.62,18.47],[44.35,17.82],[44.52,17.19],[44.34,16.94],[44.42,16.52],[44.24,15.8]])
       crack([[43.71,19.12],[43.58,19.18],[43.2,18.95],[42.87,18.96],[42.62,18.76]])
       crack([[44.57,15.33],[44.88,15.78],[44.79,15.83],[45,16.19]])
     }else crack([[44.04,15.95],[44.23,16.12],[44.35,16.5],[44.62,16.73],[44.57,17.05],[44.86,17.39]])
   }
 }
 if(front){
   for(const [x,d,h,s] of [[43.98,.31,19.72,.41],[44.27,-.18,19.48,.18],[44.49,.35,19.98,.55]]){
     const bend=[[x,18.55,z+d],[x+.024,19.08,z+d],[x+s*.45,h-.21,z+d+.08],[x+s,h,z+d+.16]]
     line(bend.slice(0,3),.041,rust,'iron',6)
     beam(bend[2],bend[3],.041,rust,'iron',6,true)
   }
   for(const d of [-.23,.25])line([[44.07,14.03,z+d],[44.18,14.42,z+d+.11],
     [44.01,14.83,z+d+.05],[44.13,15.25,z+d],[44.1,15.56,z+d]],.044,rust,'iron',6)
 }
 // Break up the sawn edges of the extrusion with irregular faces of
 // exposed aggregate. The two scars have different depths on each side.
 if(i){
   const tones=[0x827467,0xafa18c,0x635a52,0xb5a895,0x6c645e,0xd2c5b4]
   function shard(x,y,r,turn){
     const tip=[x-.43*r,y+.1*r,z+.629+.68*r]
     const pt=j=>{
       const t=j*1.257+turn
       return [x+r*Math.cos(t)*(.81+.24*Math.cos(6*t)),y+r*Math.sin(t)*1.32,z+.605-r*.22]
     }
     for(let j=0;j<5;j++)face([pt(j),pt((j+1)%5),tip],tones[(turn+j)%6],'wall')
   }
   if(front){
     for(const [x,y,r] of [[43.69,19.12,.126],[43.92,18.93,.146],[44.06,18.72,.124],
       [44.27,18.47,.209],[44.44,18.5,.187],[44.62,18.78,.124],[44.83,19.21,.084],
       [44.23,18.1,.123],[44.28,17.91,.068],[44.08,15.55,.18],[44.34,15.34,.201],
       [44.47,15.02,.087],[44.62,14.77,.182],[44.4,14.53,.113],[44.24,14.34,.123]])
       shard(x,y,r,Math.floor(9*y))
   }else{
     shard(44.05,16.51,.141,3)
     shard(44.19,16.24,.167,1)
     shard(43.97,15.95,.082,4)
   }
   for(const [j,d] of [-.42,-.37,-.17,.12,.23,.31,.46].entries()){
     const upper=j%2,p=upper?inner[0]:inner.at(-1)
     const x=p[0]+.16,y=p[1]+.052*Math.sin(8*j)
     const tip=[x-.207-.096*Math.sin(7*j),y+(upper?-.128:.096),z+d+.01]
     const points=[[x,y-.12,z+d-.17],[x,y-.14,z+d+.12],[x,y+.16,z+d+.07],[x,y+.19,z+d-.16]]
     for(let m=0;m<4;m++){
       const q=[points[m],points[(m+1)%4],tip]
       face(q,tones[(m+j)%6],'wall')
       face(q.reverse(),tones[(m+j)%6],'wall')
     }
   }
 }
 profile([[43.84,17.62],[42.99,18.45],[left,18.8],[left,18.73],[42.96,18.38],[43.79,17.56]],z-.44,z+.44,concrete)
 profile([[40.72,18.73],[40.72,19.26],[34.39,19.51],[34.39,19.26]],z-2.52,z+2.52,bone)
 profile([[40.68,18.74],[34.5,19.26],[34.5,19.18],[40.68,18.65]],z-2.37,z+2.37,bone)
 slab(34.369,34.414,19.264,19.502,z-2.52,z+2.52,red,'wall')
 // Empty fluorescent troughs. Keep both the trim and the insides unpowered.
 slab(35.92,36.33,18.98,19.084,z-1.04,z+1.04,steel,'iron')
 slab(35.96,36.29,18.956,18.99,z-.97,z+.97,0x101618,'iron')
 profile([[40.94,18.68],[41.95,18.54],[41.95,18.47],[40.94,18.61]],z-.18,z+.18,steel,'iron')
 profile([[40.99,18.62],[41.9,18.49],[41.9,18.455],[40.99,18.585]],z-.145,z+.145,0x101618,'iron')
}

function paint({face,line,profile},rnd){
 // Worn enamel directly on the concrete. Three bars and no lettering.
 const at=(x,y,d=.017)=>[42+1.18*x,16.27+1.18*y,end+d]
 const edge=Array.from({length:48},(_,i)=>{
   const a=i*Math.PI/24,r=1.017+rnd()*.017
   return at(Math.cos(a)*r,Math.sin(a)*r)
 })
 face(edge,0xa74732,'wall')
 for(const y of [-.337,0,.337]){
   const p=[[.56,-.082],[.607,-.05],[.61,.049],[.57,.082],[-.58,.082],[-.615,.042],[-.611,-.04],[-.56,-.082]]
   face(p.map(([x,h])=>at(x,y+h,.025)),bone,'wall')
 }
 for(let i=0;i<88;i++){
   const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*1.02
   const x=Math.cos(a)*r,y=Math.sin(a)*r,w=.009+rnd()*.034
   face([at(x-w,y,.034),at(x,y-w*1.6,.034),at(x+w*.52,y,.034),at(x+w*.3,y+w,.034)],
     i%4?concrete:0x866551,'wall')
 }
 for(const [x,y,s] of [[40.42,19.39,-1],[35.28,17,1],[43.96,18.43,-1],[40.09,15.68,1]]){
   const pts=[[x,y,end+.012]]
   for(let j=0;j<8;j++)pts.push([pts[j][0]+(rnd()-.31)*s*.39,pts[j][1]-rnd()*.34,end+.012])
   line(pts,.012,0x635445)
 }
 for(let i=0;i<12;i++){
   const x=35.05+rnd()*9.53
   profile([[x,19.39],[x+.016+rnd()*.079,19.39],[x+.015,19.22-rnd()*.95]],end+.005,end+.01,0xb39978,'wall')
 }
 for(let z=end;z<lip;z+=.55){
   const Z=Math.min(z+.55,lip)
   face([[40.085,14.012,Z],[40.322,14.012,Z],[40.322,14.012,z],[40.085,14.012,z]],gold,'wall')
   for(let i=0;i<3;i++){
     const x=40.093+rnd()*.204,y=14.017,a=z+rnd()*.42
     face([[x-.025,y,a],[x+.037,y,a+.039],[x,y,a-.077]],concrete,'wall')
   }
 }
}

function growth({face,profile},ivy,rnd){
 for(const [x,y,z,w,h,axis='x',dir=1] of [
   [35.54,19.46,-171.21,1.67,2.22],[39.72,19.26,-171.21,.26,.53],
   [34.38,19.51,-172.04,.93,1.69,'z',-1],[34.38,19.5,-180.42,1.23,1.75,'z',-1],
   [30.5,21.65,-192.29,2.23,3.12],
   [36.93,24,-188.97,2.33,3.54],[39.1,24,-188.97,.86,1.28],
   [35.84,14.56,planterEnd,.85,1.61],[37.67,14.56,planterEnd,.48,.87],
   [26.45,14,-189.02,.83,1.57,'x',-1],[31.71,14,-189.02,.94,1.07,'x',-1]
 ])ivy.push([x,y,z,w,h,axis,0,dir,{seed:Math.floor(rnd()*99991)+1}])
 function tuft(x,y,z,h){
   for(let i=0;i<10;i++){
     const a=i*2.41,d=h*(.2+rnd()*.71),dx=d*Math.cos(a),dz=d*Math.sin(a)
   const blade=[[x+dx*.17-.022,y,z+dz*.17],[x+dx*.17+.022,y,z+dz*.17],
       [x+dx,y+h*(.38+rnd()*.69),z+dz]]
     const c=[0x878733,0xb09343,0x656d2b,0xa6a344][i%4]
     face(blade,c,'iron')
     face(blade.reverse(),c,'iron')
   }
 }
 for(let i=0;i<44;i++){
   const z=-188.1+17*rnd()
   if(i<16)tuft(benchX[i%2]+(rnd()-.5)*3.6,14,benchZ-.71+(z+188.1)*.042,.17+rnd()*.24)
   else if(i<31)tuft(40.72+rnd()*2.67,13.669,z,.13+rnd()*.18)
   else if(i<36)tuft(40.06,14,z,.13+rnd()*.18)
   else tuft(35.19+rnd()*5.2,14,-188.48+rnd()*.2,.27+rnd()*.16)
 }
 // Five-lobed, slightly cupped leaves blown onto the concrete.
 for(let i=0;i<18;i++){
   const x=i<6?26.3+rnd()*8:35.65+rnd()*4.33,z=i<6?-187.44+rnd()*4.3:-187.9+rnd()*16.7,r=.075+rnd()*.1
   const p=j=>{
     const a=i+j*Math.PI/5,s=j%2?r*.42:r*(1-.036*Math.abs(4-j))
     return [x+s*Math.cos(a),14.018+(j%2?.007:r*.134),z-s*Math.sin(a)]
   }
   for(let j=0;j<10;j++)face([[x,14.011,z],p(j),p(j+1)],j%2?0xcd4624:0xac2718,'iron')
 }
 for(let i=0;i<26;i++){
   const x=42.09+rnd()*2.19,z=-175.18+rnd()*3.36
   const y=x<43.55?13.677:13.615,r=.044+rnd()**2*.219
   profile([[x-r,y-.03],[x+r,y-.03],[x+r*.89,y+r*.45],[x+r*.16,y+r],[x-.74*r,y+r*.72]],
     z-r*.6,z+r*.71,i%3?concrete:0x948977,'wall')
 }
 for(const [x,z] of railSeats)for(const u of [-1.38,-1.12,.94,1.37]){
   const [fx,fz]=seatFacing,w=rnd()*.68-.35
   tuft(x+fz*u+fx*w,14,z-fx*u+fz*w,.13+rnd()*.16)
 }
}

