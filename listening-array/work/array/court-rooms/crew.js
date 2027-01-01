import {foreground} from '../foreground.js'
import {spall} from '../spall.js'
import {rustEdge} from './structure.js'

const {cos,sin}=Math
const ink=0x16232a,steel=0x385058,edgePaint=0x648484,tin=0x98aaa4
const teal=0x326769,brass=0x946a3b,rust=0x874228
// Depth along the seat, broken ends of each board and surviving paint.
const brokenBoards=[[.456,1.72,2.24,0x487166,0x41665e],[.681,1.26,2.73,0x486e65,0x385652]]

// Across the landing from the bunk door. Local +x runs along the wall
// towards the red riser, +z points out towards the stairs.
function frame(k,x=0,y=0,z=0,yaw=0,roll=0,pivot=0){
 const c=cos(yaw),s=sin(yaw),a=cos(roll),b=sin(roll)
 const point=([u,v,d])=>{
   const w=c*u-s*d,h=v-pivot
   return [32.04+z+s*u+c*d,14+y+pivot+a*h+b*w,-208.55-x-a*w+b*h]
 }
 const face=(p,col,m='iron')=>k.face(p.map(point),col,m)
 const rod=(p,q,r,col,n=7,m='iron')=>k.beam(point(p),point(q),r,col,m,n,true)
 const line=(p,r,col,n=7,m='iron')=>k.line(p.map(point),r,col,m,n)
 function panel(l,r,b,t,back,front,col,cut=0){
   const rim=cut?[[l+cut,b],[r-cut,b],[r,b+cut],[r,t-cut],[r-cut,t],[l+cut,t],[l,t-cut],[l,b+cut]]:
     [[l,b],[r,b],[r,t],[l,t]]
   const a=rim.map(p=>[...p,front]),h=rim.map(p=>[...p,back])
   face(a,col)
   for(let i=0;i<a.length;i++){
     const j=(i+1)%a.length
     face([a[i],h[i],h[j],a[j]],col)
   }
   face(h.reverse(),col)
 }
 return {face,rod,line,panel,mul:k.mul}
}

export function crewLanding(solid,k){
 foreground(()=>{
   if(solid){
     solid(32.28,32.48,14,14.51,-212.05,-209.16,{cameraPass:true})
     for(const [d,l,r] of brokenBoards){
       solid(32.04+d,32.24+d,14,14.51,-208.55-l,-209.16,{cameraPass:true})
       solid(32.04+d,32.24+d,14,14.51,-212.05,-208.55-r,{cameraPass:true})
     }
     solid(32.08,32.84,14,16.48,-213.99,-212.32,{noClimb:true})
     // The door hangs from the top hinge. Follow its drift toward the riser.
     for(const [y,h,shift] of [[14.1,15.22,.18],[15.22,16.4,.06]]){
       solid(32.84,33.15,y,h,-213.96-shift,-213.72-shift,{noClimb:true})
       solid(33.15,33.46,y,h,-213.77-shift,-213.50-shift,{noClimb:true})
     }
     return
   }
   if(!k)return
   const wall=frame(k)
   rack(k,wall)
   bench(k,wall)
   lockers(k,wall)
   spall(k,32.99,14,-210.13,.78,.94,31,.173)
   spall(k,33.34,14,-211.06,.58,.88,19,.089,.14)
   spall(k,32.99,14,-213.92,.48,.53,12,.11)
 })
}

function rack(k,wall){
 const {panel,rod,line,face}=wall
 // A fused spur comes down from the low point of the cable pair.
 panel(2.46,2.64,2.75,2.91,0,.22,steel,.032)
 line([[2.55,2.79,.082],[2.55,2.56,.082],[2.48,2.49,.082],[2.48,2.4,.082]],.025,ink)
 for(const x of [1.53,2.83]){
   panel(x-.09,x+.09,2.24,2.48,0,.102,steel,.032)
   rod([x,2.32,.07],[x,2.39,.31],.04,ink,4)
 }
 panel(1.36,3,2.35,2.47,.16,.44,ink,.037)
 panel(1.39,2.97,2.31,2.38,.21,.43,edgePaint,.025)
 // Only the short section nearest the surviving ballast still glows.
 rod([1.47,2.29,.356],[2.89,2.29,.356],.069,0x656963,10)
 rod([1.49,2.29,.356],[2.124,2.29,.356],.073,0xd7b57b,10,'lamp')
 for(const x of [1.45,2.15,2.91])panel(x-.042,x+.042,2.19,2.375,.23,.46,steel,.034)
 line([[1.67,2.35,.434],[1.67,2.25,.443],[1.67,2.205,.402],[1.67,2.205,.26],[1.67,2.34,.24]],.011,ink,5)
 line([[2.67,2.35,.434],[2.65,2.22,.461],[2.71,2.142,.492],[2.86,2.086,.52]],.013,rust,5)
 rustEdge(wall,(u,h)=>[2.93-u,2.468-h,.444],1.51,233)

 // A chunk has pulled away around the anchor. Expose two rusty ties
 // beneath the crumbled skin and carry the cracks out into the cast wall.
 const scar=[[.68,2.04],[.85,2.11],[.91,2.27],[1.17,2.18],[1.24,2.03],[1.46,1.96],
   [1.38,1.79],[1.58,1.64],[1.34,1.36],[1.15,1.42],[.91,1.31],[.87,1.58],[.68,1.73],[.77,1.88]]
 const inner=scar.map(([u,v])=>[1.08+.68*(u-1.08),1.8+.65*(v-1.8),.012])
 for(let j=0;j<scar.length;j++){
   const i=(j+1)%scar.length
   face([[...scar[i],.018],[...scar[j],.018],inner[j],inner[i]],[0x94816b,0x584940,0x716252,0xb5a488][j%4],'shell')
   face([inner[i],inner[j],[1.08,1.8,.009]],j%3?0x4c403a:0x55463b,'shell')
 }
 for(const u of [.96,1.21])line([[u,2.13,.003],[u,1.94,.064],[u-.03,1.67,.075],[u+.03,1.45,.002]],.021,0x683728)
 line([[.76,1.87,.009],[1.25,1.86,.101],[1.46,1.71,.013]],.016,rust)
 for(const path of [
   [scar[2],[.89,2.48],[.65,2.72],[.69,3.01],[.51,3.14],[.49,3.44]],
   [scar[5],[1.79,1.85],[2.03,2.01],[2.22,1.97],[2.36,2.11]],
   [scar[10],[.62,1.17],[.55,.93],[.31,.81],[.17,.52]],
   [scar[8],[1.61,1.2],[1.57,.91],[1.76,.79],[1.95,.33]]
 ])line(path.map(([u,v])=>[u,v,.006]),.011,0x493d35,4)

 // One bolt still carries the twisted hook rail. The left end has
 // dropped well clear of its old sockets.
 const rail=frame(k,3.31,1.95,.012,0,.29)
 rail.panel(-2.58,.11,-.074,.074,0,.083,0x385553,.025)
 rustEdge(rail,(u,h)=>[.06-u,.074-h,.087],2.61,347)
 for(const u of [1.68,2.22,2.76]){
   rod([u,1.95,0],[u,1.95,.022],.046,0x524133)
   face([[u+.03,1.94,.009],[u-.035,1.94,.009],[u-.009,1.69,.009]],0x815238)
 }
 for(const u of [-2.4,-1.87,-.63,0]){
   rail.rod([u,0,.083],[u,0,.12],.058,ink,8)
   rail.line([[u,0,.12],[u,0,.21],[u+.026,.046,.244],[u+.038,.092,.244]],.022,u< -1?rust:tin,5)
 }
}

function bench(k,wall){
 const {rod,panel,face,mul}=wall
 for(const x of [.88,3.19]){
   for(const d of [.296,.786]){
     const foot=d<.5?d-.048:d+.048
     rod([x,.035,foot],[x,.426,d],.067,steel,4)
     panel(x-.071,x+.071,0,.062,foot-.07,foot+.07,ink,.012)
   }
   panel(x-.066,x+.066,.362,.436,.239,.853,steel,.015)
   panel(x-.052,x+.052,.137,.2,.293,.778,ink)
 }
 panel(.89,3.18,.153,.216,.327,.39,steel)
 // The rear board still ties the two steel feet together. The other
 // two have snapped along the grain, leaving staggered splinters.
 panel(.61,3.5,.431,.51,.239,.431,0x52736a,.017)
 rustEdge(wall,(u,h)=>[3.44-u,.51-h,.433],2.79,5)
 function split(d,x,end,col){
   const sign=x<end?1:-1
   let prev
   for(const [j,tooth] of [0,.094,-.053,.19,-.071,.029,-.021].entries()){
     const z=d+.032*j,u=end+sign*tooth
     const next=[[x,.51,z],[u,.51,z],[u,.435,z],[x,.431,z]]
     if(prev)for(let i=0;i<4;i++){
       const n=(i+1)%4
       const side=[prev[i],prev[n],next[n],next[i]]
       face(sign>0?side.reverse():side,i===1?(j%2?0x95724b:0xc69760):mul(col,i===0?1:.65))
     }
     if(!j||j===6)face((j===6?sign:-sign)>0?next.slice().reverse():next,col)
     prev=next
   }
 }
 for(const [d,l,r,left,right] of brokenBoards){
   split(d,.61,l,left)
   split(d,3.5,r,right)
 }
 for(const x of [.88,3.19])for(const d of [.336,.552,.777])
   rod([x,.504,d],[x,.519,d],.025,x<1?rust:tin,8)
 // A broken plank slipped out in front of the remaining feet.
 const fallen=frame(k,2.03,0,1.19,-.28)
 fallen.panel(-.66,.63,.002,.075,-.093,.089,0x48675c,.012)
 for(const s of [-1,1])for(const u of [-.075,-.012,.049]){
   fallen.face([[s*.61,.076,u],[s*(.73+u),.027,u+.024],[s*.61,.076,u+.045]],0xb98b52)
 }
}

function lockers(k,wall){
 const {panel,rod}=wall
 // A single pressed-steel carcass with one open half.
 for(const x of [3.87,5.34])for(const d of [.14,.67])
   panel(x-.063,x+.063,0,.185,d-.061,d+.061,steel,.015)
 panel(3.78,5.43,.106,2.44,.048,.114,ink)
 for(const x of [3.81,4.605,5.4])panel(x-.03,x+.03,.14,2.43,.105,.75,teal)
 panel(3.78,5.43,.105,.2,.114,.76,steel)
 panel(3.745,5.465,2.402,2.483,.035,.805,edgePaint,.022)
 rustEdge(wall,(u,h)=>[5.41-u,2.48-h,.808],1.62,774)
 rustEdge(wall,(u,h)=>[3.79+u,.109+h,.763],1.62,218)
 // Only the top hinge still grips the door. The displaced shelf rests
 // against the divider and the torn right-hand support.
 for(const y of [.198,.638,1.9,2.33])rod([5.376,y,.761],[5.376,y+.069,.761],.026,y>2?tin:rust)
 panel(4.63,5.39,1.847,1.897,.109,.73,steel,.012)
 panel(4.64,4.71,.359,.424,.219,.698,rust)
 panel(5.31,5.374,.54,.614,.218,.698,rust)
 const loose=frame(k,4.655,.424,.118,0,.25)
 loose.panel(0,.717,0,.044,0,.609,0x536863,.008)
 rustEdge(loose,(u,h)=>[.71-u,.045-h,.611],.71,743)
 lockerDoor(frame(k,4.573,0,.753),false)
 lockerDoor(frame(k,5.373,0,.753,-1.03,.115,2.36),true)
}

function lockerDoor(door,open){
 const {panel,face,line,rod}=door
 const paint=open?0x4a6461:0x426260
 panel(-.738,0,.176,2.399,0,.046,paint,.018)
 panel(-.702,-.036,.214,2.362,.041,.054,steel,.014)
 panel(-.687,-.051,.229,2.347,.051,.062,paint,.014)
 for(const y of [.296,.368,.44,1.985,2.057,2.129,2.201]){
   panel(-.596,-.142,y,y+.046,.06,.07,ink,.012)
   if(open&&y===.368)continue
   if(y===2.129&&!open)line([[-.604,y+.04,.088],[-.41,y-.018,.159],[-.134,y+.04,.087]],.016,rust,4)
   else panel(-.604,-.134,y+.026,y+.053,.068,.096,edgePaint,.011)
   if(open)panel(-.6,-.138,y,y+.035,-.006,.006,ink,.009)
 }
 panel(-.67,-.517,1.043,1.354,.06,.08,ink,.019)
 line([[-.595,1.085,.075],[-.595,1.113,.146],[-.595,1.277,.146],[-.595,1.304,.075]],.021,tin)
 rod([-.595,1.008,.056],[-.595,1.008,.087],.038,brass)
 const seed=open?40:314
 rustEdge(door,(u,h)=>[-.68+u,.23+h,.066],.63,seed)
 rustEdge(door,(u,h)=>[-.686+h,2.325-u,.066],2.07,seed+1)
 rustEdge(door,(u,h)=>[-.052-h,.255+u,.066],2.07,seed+2)
 rustEdge(door,(u,h)=>[-.098-u,1.974-h,.066],.54,seed+3)
 for(const [x,y,len] of [[-.59,1.02,.34],[-.563,1.97,.21],[-.17,1.97,.39],[-.29,.29,.052]]){
   face([[x-.015,y-len*.64,.068],[x+.004,y-len,.068],[x+.016,y,.068],[x-.036,y,.068]],0x714339)
 }
 // Painted stencils 04 / 05 on the doors.
 for(const [x,bars] of [[-.473,'abcefg'],[-.274,open?'abdfg':'bcdf']]){
   const w=.066,h=.117,t=.016
   for(const bar of bars){
     const i='adg'.indexOf(bar)
     if(i>=0){
       const y=1.715+(1-i)*h
       panel(x-w+t,x+w-t,y-t,y+t,.062,.067,0x9c9981)
     }else{
       const u='be'.includes(bar)?x-w:x+w
       const y='bc'.includes(bar)?1.715:1.715-h
       panel(u-t,u+t,y+.009,y+h-.009,.062,.067,0x9c9981)
     }
   }
 }
}
