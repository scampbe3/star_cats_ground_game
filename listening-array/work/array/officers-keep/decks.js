import {bulkheadZ} from './doors.js'
import {nearEnd,farEnd,entryShift,farShift,captainWalk,mid} from './layout.js'
import {bulkhead,approachWalls,pitLiner} from './walls.js'
export const low=-3.6
export const approach=11.5
const sides=[-1,1]

// Panel gaps stop at the bronze nosing. Separate slabs keep both
// openings of the chasm empty, including their collision surfaces.
function decking({box,solid}){
 function tiles(a,b,c,d,y,edge=false){
   const x=(a+b)/2,w=Math.abs(a-b),z=(c+d)/2,l=d-c
   box(x,y-.144,z,w,.288,l,'floor')
   solid(a,b,y-.288,y,c,d,'deck')
   const nx=Math.max(1,Math.round(w/1.48)),nz=Math.max(1,Math.round(l/1.48))
   for(let i=1;i<nx;i++)box(a+(b-a)*i/nx,y+.002,z,.014,.004,l,'seal')
   for(let i=1;i<nz;i++)box(x,y+.002,c+l*i/nz,w,.004,.015,'seal')
   if(edge)for(const s of sides){
     box(x,y-.148,z+s*(l/2-.015),w,.244,.045,'wine')
     box(x,y-.014,z+s*(l/2-.012),w,.043,.043,'bronze')
   }
 }
 function fascia(s,x,z0,z1,y){
   const z=(z0+z1)/2,d=z1-z0
   box(s*x,y-.16,z,.07,.32,d,'metal')
   box(s*x,y-.014,z,.089,.044,d,'bronze')
   box(s*x,y-.345,z,.056,.05,d,'seal')
 }
 return {tiles,fascia}
}

export function decks(ctx){
 const {box,solid,point,local,flare}=ctx
 const {tiles,fascia}=decking(ctx)
 const a=farEnd,b=nearEnd,span=1.96
 tiles(-15.6,15.6,bulkheadZ-.44,captainWalk,0,true)
 // Exactly one transverse bridge. The two hatches always line up with it.
 tiles(-4.65,4.65,mid-span,mid+span,low,true)
 for(const s of sides){
   for(let i=-1;i<=1;i++)box(s*2.86+i*.165,low-.141,mid+span+.022,.091,.158,.044,'light').rotation.z=-.46
   flare(s*2.86,low-.13,mid+span+.058,1.56,.53,0xff7216,.42)
   tiles(s*7.9,s*13.5,a,b,0)
   fascia(s,7.9,a,b,0)
   tiles(s*4.65,s*7.9,a,b,low)
   fascia(s,4.65,a,mid-span,low)
   fascia(s,4.65,mid+span,b,low)
   // The two passages go beneath the cabins. Keep the deep shaft lining
   // and deck edge intact, but leave the full height of each hatch clear.
   for(const [from,to] of [[a,mid-1.59],[mid+1.59,b]]){
     box(s*8.07,-10.15,(from+to)/2,.34,19.7,to-from,'wall')
     solid(s*7.9,s*8.24,-16,0,from,to)
   }
   box(s*8.07,(low-20)/2,mid,.34,20+low,3.18,'wall')
   box(s*8.07,-.53,mid,.34,.46,3.18,'wall')
   const bay=local(s*7.845,low,mid,-s*Math.PI/2)
   pitLiner(bay,mid-a)
   for(let j=1;mid+3*j<b;j++){
     for(const k of sides){
       const u=k*3*j
       bay.box(u,1.63,-.038,.041,3.24,.037,'seal')
       bay.box(u-.037,1.63,-.041,.027,3.24,.039,'metal')
       if(j%4!==2)continue
       bay.box(u,1.61,.004,.37,3.22,.119,'graphite')
       bay.box(u,1.61,.075,.258,3.22,.052,'metal')
       bay.box(u,1.83,.111,.26,.95,.047,'seal')
       bay.box(u,1.83,.139,.085,.59,.019,'light')
       bay.flare(u,1.83,.17,1.1,1.82,0xff8227,.32)
       bay.box(u,.31,.057,.42,.62,.172,'side')
       bay.box(u,.63,.067,.43,.04,.163,'copper')
       bay.solid(u-.21,u+.21,0,3.24,-.06,.145)
     }
   }
   for(const end of [-span,span])bay.box(s*end,.038,-.014,.096,.076,.102,'blade')
   point(s*6.48,-1.09,mid,6.7,5.3)
   for(let z=a+3.7;z<b+8;z+=6){
     box(7.6*s,-12,z,.77,14,1.12,'side')
     box(7.18*s,-6.1,z,.085,.07,.21,'ember')
   }
 }
 bulkhead(ctx,captainWalk,approach)
 const near=local(0,0,entryShift),far=local(0,0,farShift,Math.PI)
 sideStairs(near)
 sideStairs(far)
 landings(near)
 captainLandings(far)
 box(0,-19,mid+2,17,.4,b-a+16,'black')
}

// Rotate the whole section at the captain's end, including the collision
// ramps, so all four flights have identical treads, trim and clearances.
function sideStairs(ctx){
 const {box,solid,ramp,flare}=ctx
 const {tiles,fascia}=decking(ctx)
 for(const s of sides){
   // The upper deck ends at a flat landing on the outside of each flight.
   const head=approach-.25,cap=approach
   tiles(s*head,s*15.6,12,15.3,0)
   tiles(s*4.65,s*6.65,12,15.3,low)
   fascia(s,4.65,12,15.3,low)
   box(s*(head+7.9)/2,-1.94,11.92,head-7.9,3.29,.16,'wall')
   solid(s*7.9,s*head,low,0,11.84,12)
   const n=18,dx=(head-6.65)/n,dy=-low/n
   for(let i=0;i<n;i++){
     const h=dy*(i+.5),x=s*(6.65+dx*(i+.5))
     box(x,low+h*.5,13.65,dx+.001,h,3.3,'side')
     box(x,low+h-.024,13.65,dx+.004,.048,3.31,'floor')
     box(x-s*dx*.49,low+h-.017,13.65,.025,.03,3.32,'copper')
   }
   ramp(s*6.65,s*head,12,15.3,s>0?low:0,s>0?0:low,'x')
   // Seat the entire inner cap on the flight, clear of the platform face at z=12.
   // Narrow inner rim and a broad, stepped outer cheek with a red inset.
   for(const [z,d,t] of [[12.164,.218,.16],[15.3,.29,.52]]){
     const plate=(pts,j,k,m)=>ctx.poly(pts.map(([x,y])=>[s*x,y]),z+j,z+k,m,.01)
     plate([[6.65,low],[6.65,low+t],[head,t],[cap,t],[cap,low]],-d/2,d/2,'metal')
     for(let i=0;i<n;i++){
       const x=6.65+i*dx
       solid(s*x,s*(x+dx),low,low+dy*(i+1)+t,z-d/2,z+d/2)
     }
     solid(s*head,s*cap,low,t,z-d/2,z+d/2)
     const top=low+t
     plate([[6.65,top+.017],[head,t+.017],[cap,t+.017],[cap,t-.031],[head,t-.031],[6.65,top-.031]],-d*.56,d*.56,'bronze')
     if(z>13){
       plate([[6.86,low],[6.86,low+.36],[head,.3],[cap-.04,.3],[cap-.04,-.29],[11.15,-.29],[8.82,-2.18],[8.23,-2.18],[7.35,low]],.15,.19,'wine')
       for(let i=-1;i<=1;i++)box(s*8.74+i*.14,-1.86,z+.21,.078,.242,.057,'light')
       flare(s*8.74,-1.86,z+.27,1.12,.7,0xff7417,.37)
     }
   }
   box(s*(15.6+head)/2,-2.03,13.65,15.6-head,3.46,3.28,'side')
   solid(s*head,s*15.6,-4,-.288,12,15.3)
 }
}

function captainLandings(ctx){
 const {box,solid,point,local}=ctx
 const {tiles,fascia}=decking(ctx)
 const end=farShift-captainWalk
 for(const s of sides){
   // The upper turn joins the crosswalk. Below it the side landing
   // stops at the bulkhead, leaving the centre of the shaft open.
   tiles(s*approach,s*15.6,15.3,end,0)
   tiles(s*4.65,s*approach,15.3,end,low)
   fascia(s,4.65,15.3,end,low)
   box(s*8.08,-11.99,(12+end)/2,.36,16.12,end-12,'side')
   box(s*(approach+.26),-2.18,(15.3+end)/2,.52,4.36,end-15.3,'wall')
   solid(s*approach,s*(approach+.52),low,0,15.3,end)
   const flank=local(s*approach,low,(15.3+end)/2,-s*Math.PI/2)
   flank.box(0,1.66,.011,2.16,2.92,.063,'graphite')
   flank.box(0,1.68,.053,2.04,2.79,.032,'panel')
   flank.box(0,1.651,.098,2.04,.19,.064,'wine')
   flank.box(0,1.763,.11,2.04,.027,.055,'copper')
   flank.solid(-1.08,1.08,0,3.3,0,.14)
   point(s*9.48,-1.61,16.65,5.2,6)
   // The upper return walls, including the cutouts, belong to the passages.
 }
 approachWalls(ctx,false)
}

function landings(ctx){
 const {box,solid,local,point,shadow,ramp}=ctx
 const {tiles,fascia}=decking(ctx)
 const cap=approach
 for(const s of sides){
   box(s*8.08,-11.99,17,.36,16.12,10,'side')
   tiles(s*cap,s*15.6,15.3,17.8,0)
   tiles(s*4.65,s*cap,15.3,18.8,low)
   fascia(s,4.65,15.3,18.8,low)
   box(s*(cap+.26),-2.18,18.65,.52,4.36,6.7,'wall')
   solid(s*cap,s*(cap+.52),low,0,15.3,22)
   point(s*9.48,-1.61,16.83,5.2,6)
   const flank=local(s*cap,low,18.65,-s*Math.PI/2)
   for(let i=-1;i<=1;i++){
     const x=i*2.144
     flank.box(x,1.66,.011,2.066,2.92,.063,'graphite')
     flank.box(x,1.68,.053,1.98,2.79,.032,i?'wall':'panel')
     flank.box(x,.47,.08,1.84,.07,.037,'metal')
     if(!i){
       flank.box(x,2.32,.083,1.55,.57,.052,'seal')
       for(let j=-1;j<=1;j++)flank.box(x,2.32+.151*j,.132,1.43,.076,.094,'blade')
     }
   }
   flank.box(0,1.651,.098,6.5,.19,.064,'wine')
   flank.box(0,1.763,.11,6.5,.027,.055,'copper')
   flank.solid(-3.26,3.26,0,3.3,0,.157)
   // Two short approaches flank the elevated arrival balcony.
   for(let i=0;i<12;i++){
     const h=(i+.5)*.2,z=17.8+(i+.5)*.35
     box(s*(cap+15.6)/2,h/2-.14,z,15.6-cap,h+.28,.35,'side')
     box(s*(cap+15.6)/2,h-.012,z-.164,15.6-cap,.026,.025,'copper')
   }
   ramp(s*cap,s*15.6,17.8,22,0,2.4)
   for(const x of [cap,15.55]){
     const rail=local(s*x,0,0,Math.PI/2)
     rail.poly([[-22,-.24],[-22,2.65],[-17.8,.25],[-17.8,-.24]],-.093,.093,'blade')
     rail.poly([[-22,2.625],[-22,2.67],[-17.8,.27],[-17.8,.225]],-.104,.104,'bronze',.003)
     for(let i=0;i<12;i++)solid(s*x-.085,s*x+.085,-.26,.25+.2*(i+1),17.8+i*.35,18.15+i*.35)
   }
   // Outboard boundaries of the turning landings.
   box(s*15.85,3,17,.5,14,10.04,'wall')
   solid(s*15.6,s*16.1,-4,10,12,22)
   shadow(s*(cap-.38),low,18.4,1.15,5,0,.55)
 }
 tiles(-approach,approach,18.8,22,low,true)
 tiles(-15.6,15.6,22,30,2.4,true)
 box(0,-8.8,22.165,approach*2,22.4,.33,'wall')
 solid(-approach,approach,-17,2.4,22,22.33)
 for(let i=-6;i<=6;i++)box(i*1.66,-5.8,21.985,.055,16.4,.059,'side')
 box(0,-.7,21.94,2.8,.26,.164,'seal')
 box(0,-.7,21.84,2.45,.099,.065,'light')
 // A pair of diagonal struts ties the landing to the iris above.
 for(const s of sides){
   const band=(a,b,z0,z1,m)=>ctx.poly([[s*1.32,a],[s*3.04,a+.98],[s*11.42,a+.98],
     [s*11.42,b+.98],[s*3.04,b+.98],[s*1.32,b]],z0,z1,m,.007)
   band(-1.18,-.29,21.88,21.99,'graphite')
   band(-1.11,-.42,21.84,21.89,'wine')
   band(-.407,-.369,21.828,21.876,'copper')
   for(const i of [2,5]){
     const x=s*i*1.66
     box(x,-.63,21.82,.448,5.48,.296,'metal')
     box(x,-.5,21.66,.28,5.08,.065,'graphite')
     box(x,-1.71,21.606,.083,.56,.055,'light')
     box(x,-3.18,21.77,.584,.84,.405,'side')
     solid(x-.29,x+.29,low,2.13,21.56,22)
   }
 }
 solid(-approach,approach,low,2.1,21.83,22)
 point(0,-.78,20.92,7.5,8.2)
 approachWalls(ctx)
}
