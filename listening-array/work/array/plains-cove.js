import {survey,onPlains} from './plains-bend.js'
import {channelShore} from './plains-cliff.js'
import {inland,smooth,crestMargin} from './plains-plan.js'
const {min,max,sin,cos,floor}=Math
const mix=(a,b,t)=>a+(b-a)*t

// The outer side of the limestone ridge, in world metres. Run the
// inner edge under the turf and bury the ends in the hall and cape.
// Rows go from the skyline down to the sea, in order of decreasing Z.
export function makeCove(land){
 const rows=[]
 const first=38,last=294
 for(let s=first,i=0;s<=last;i++){
   const x=-s
   let z=-85
   while(z<22&&inland(...survey(x,z))<crestMargin)z++
   const h=land(x,z)
   const join=1-smooth(46,88,s),hall=1-smooth(42,50,s)
   const end=smooth(279,last,s)
   // A curving shoulder sweeps out of the hall into the hollow between
   // the two ridges. Most of its breadth is in the upper, sloping bank.
   const arc=31+33*Math.exp(-max(s-42,0)/7.5)
   const reach=mix(5.4+1.45*sin(.17*s)+.95*cos(.32*s),z+arc,join)
   const flute=sin(s*.67)+.65*cos(s*1.83)+.42*sin(s*2.84)
   const spur=2.2*sin(.194*s)+1.8*cos(.082*s)+1.4*flute
   // At the two saddles the view along the ridge is almost tangential.
   // Recess the shoulder under those sightlines as the land falls away.
   const recess=5.4*smooth(60,74,s)*smooth(85,78,s)
               +9.2*smooth(253,265,s)*smooth(288,273,s)
   const crown=mix(h,16,hall)-5*end-recess
   const lip=z-mix(max(1.8,reach+.56*spur),1.6,end)
   const drop=3.25+2.15*sin(s*.23)+1.03*cos(s*.51)-.53*flute
   const top=crown-max(1.1,drop)-join*2.4
   const foot=lip-max(4.5,8.9+.57*spur+2.2*cos(s*.135)+.74*flute+3*join)*(1-end)-.5
   rows.push(profile(s,z,h,lip,top,foot,1-end,.33*recess+5*end))
   if(s===last)break
   s=min(last,s+(s<56||s>279?1:[2,4,3,2,3,4,2][i%7]))
 }
 return faceStrip(land,rows,false)
}

// On the opposite coast the columns run along the radii of the turn,
// then parallel to the fields. Keep their feet out of the arena channel.
export function makeChannel(land){
 const rows=[]
 for(let s=33,i=0;s<=62;i++){
   let v=channelShore(-s)-9
   // The beach curls across the first few columns at the stairhead.
   while(s<43&&inland(-s,v)<8.6)v-=.5
   const h=land(...onPlains(-s,v))
   const full=smooth(33,44,s)*smooth(62,47,s)
   const flute=sin(.52*s)+.7*cos(1.38*s)+.65*cos(2.89*s)
   const spur=1.8*sin(s*.17)+1.45*cos(s*.081)+flute
   const lip=v+mix(1.7,6.7+.66*spur,full)
   const foot=min(94,lip+mix(.6,8.4+1.45*flute+1.63*cos(s*.13),full))
   const drop=3.9+1.35*sin(.23*s)+.85*cos(.43*s)-.48*flute
   // The turn gives a long view back across the saddle at the
   // second vane. Pull the stone below the turf there.
   const inset=5.2*smooth(94,104,s)*smooth(128,118,s)
   const top=max(-7,h-drop-4*(1-full)-inset)
   rows.push(profile(s,-v,h,-lip,top,-foot,full,.64+.71*inset+4*(1-full)))
   if(s===62)break
   const step=1
   s=min(s+step,62)
 }
 return faceStrip(land,rows,true)
}

// Both coasts use the same broken limestone beds and tidal ledges.
// Profile depth decreases toward the sea in each local frame.
function profile(s,z,h,lip,top,foot,full,inset){
   const x=-s,flute=sin(s*.67)+.65*cos(s*1.83)+.42*sin(s*2.84)
   const depth=lip-foot
   const cleft=.5+.5*sin(s*.083+.55*cos(.20*s))
   const knee=top-(top+14)*(.34+.42*cleft+.033*flute)
   const seam=.28+.3*cleft+.038*flute
   const shelf=.025+.16*smooth(.25,.9,sin(.26*s+.86*cos(.091*s)))
   // Lower buttresses and tidal shelves emerge in groups, fading
   // into a wet band on the more exposed faces.
   const reef=smooth(.02,1.3,sin(.119*s+.66*cos(.31*s))+.52*cos(.35*s)+.33*flute)
   const shelfY=mix(-12.2,min(-6.2,knee-2),reef)
   const swell=min(reef*full,max(0,(97+foot)/4.7))
   return [
     [x,h-8,z+.4],
     [x,h-.93-.21*sin(s*.7)-inset,mix(z-1.5,lip,.035)],
     [x,top,lip],
     [x,knee,lip-depth*seam],
     [x,knee-.55,lip-depth*(seam+shelf)],
     [x,shelfY,foot+.1*depth],
     [x,shelfY-.62,foot+.07*depth-1.9*swell],
     [x,-14,foot-4.7*swell],
     [x,-18,foot-4.7*swell-1]
   ]
}

function faceStrip(land,profiles,channel){
 const index=[],side=channel?-1:1
 const rows=profiles.map((row,i)=>{
   if(i)for(let k=-profiles[i-1][0][0];k< -row[0][0];k++)index[k]=i
   if(!channel)return row
   return row.map(([x,y,z])=>{
     const [X,Z]=onPlains(x,-z)
     return [X,y,Z]
   })
 })

 let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity
 for(const row of rows)for(const [x,,z] of row){
   west=min(west,x);east=max(east,x);north=min(north,z);south=max(south,z)
 }

 // Find the pair of columns in the survey, then sample the two actual
 // triangles in world space. Linear interpolation in survey coordinates
 // would leave gaps at the bend, where the columns are not parallel.
 function ground(x,z){
   const base=land(x,z)
   if(x<west||x>east||z<north||z>south)return base
   const i=index[floor(channel?-survey(x,z)[0]:-x)]
   if(!i)return base
   const a=rows[i-1],b=rows[i]
   const area=(p,q)=>side*((q[0]-p[0])*(z-p[2])-(q[2]-p[2])*(x-p[0]))
   let upper=area(a[0],b[0])
   if(upper<0)return base
   for(let j=1;j<a.length;j++){
     const p=a[j-1],q=b[j-1],r=b[j],t=a[j],lower=area(t,r)
     if(lower<=0){
       const diag=area(p,r)
       if(diag<=0){
         const right=area(q,r)
         return max(base,(right*p[1]-diag*q[1]+upper*r[1])/(right-diag+upper))
       }
       const left=area(t,p)
       return max(base,(-lower*p[1]+left*r[1]+diag*t[1])/(left+diag-lower))
     }
     upper=lower
   }
   return base
 }
 function draw(tri,trace){
   const tide=[],inside=[]
   for(let i=0;i<rows.length;i++){
     const b=rows[i]
     tide.push(b[7]);inside.push(b[0])
     if(!i)continue
     const a=rows[i-1],prev=profiles[i-1],next=profiles[i],s=-next[0][0]
     const fold=sin(.41*s)+.6*cos(1.06*s)
     const grey=fold>.97?0x848174:fold>.12?0x736f63:fold<-.86?0x50595b:0x636561
     for(let j=1;j<b.length;j++){
       const p=a[j-1],q=b[j-1],r=b[j],t=a[j]
       const dx=prev[0][0]-next[0][0],dz=(prev[j-1][2]-next[j-1][2]+prev[j][2]-next[j][2])*.5
       const sun=1+.42*dz/Math.hypot(dx,dz)+.085*sin(s*.83)
       const stone=j<3?0x828159:j===4||j===6?0x76776d:j>6?0x4b5959:grey
       const k=j<3 ? .79+.09*fold+.16*sun : sun
       const hi=[0,.9,1.1,1.23,.8,.88,.74,.57,.42][j]*k
       const lo=[0,1.1,.94,.77,1,.54,1,.42,.32][j]*k
       tri(p,q,r,stone,hi,hi,lo)
       tri(r,t,p,stone,lo*.92,lo,hi*.88)
     }
   }
   trace(tide.concat(inside.reverse()))
 }
 return {ground,draw}
}
