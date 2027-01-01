import {loftLadder} from './plan.js'
import {turned} from '../court-props.js'
import {foreground} from '../foreground.js'
import {spall} from '../spall.js'

const {sin,PI,cos}=Math
const cord=0x342e29,fadedBlue=0x405473,brick=0x9a493d,khaki=0xbca88d

export function sleeping({solid,k,volume,deck,stack}){
 const {x,z,base,top}=loftLadder
 deck(28.94,35.6,top,-208.11,-203.7,top-.41)
 stack(35.23,-207.82,base,21.2)
 stack(34.86,-207.82,base,21.2,.123)
 // The original dividing wall ends short of the door into the stairwell.
 volume(35.22,35.6,top-.41,21.2,-207.58,-204.3,0xc7b9a3)
 // Close the blind passage flush with the jamb. Keep the shallow recess
 // under the original lintel and terminate the pipes at its new return.
 volume(39.92,43.56,base,21.2,-208.11,-197.15,0xb6ac9a)
 volume(39.92,40.26,17.34,21.2,-197.15,-192.74,0xb6ac9a)
 solid?.(28.94,33.2,top,20.33,-203.72,-203.61)
 solid?.(41.77,43.18,base,base+.77,-197.14,-196.28,{noClimb:true,cameraPass:true})
 foreground(()=>{
   solid?.(29.07,30.45,top,top+.39,-207.74,-205.04,{step:true})
   solid?.(31.25,31.95,base,base+.62,-204.88,-204.18,{cameraPass:true})
   solid?.(x-.62,x+.62,base,top-.1,z-.16,z+.12,{cameraPass:true})
 })
 if(!k)return
 const {beam,line,face,slab}=k
 const point=(dx,y)=>[x+dx,base+y,z+.3-.16*y]
 for(const dx of [-.57,.57])beam(point(dx,0),point(dx,3.48),.12,0x956547,'wall')
 for(let j=0;j<8;j++){
   const y=.32+j*.414
   beam(point(-.57,y),point(.57,y),.089,0xbe906c,'wall')
   for(const dx of [-.57,.57])beam(point(dx,y),point(dx,y).map((v,i)=>i===2?v+.13:v),.029,cord,'iron',7)
 }
 const pot=turned(k)
 // Cloth folded over a sagging line with frayed edges, small stitched
 // repairs and clothespins. The line hooks onto the projecting buttress.
 const wire=u=>[28.94+6.44*u,20.62-.51*sin(PI*u)-.15*u,-203.59-.08*u]
 line(Array.from({length:20},(_,j)=>wire(j/19)),.022,cord)
 for(const u of [0,1]){
   const [X,Y,Z]=wire(u)
   beam([X,Y,Z],[X+(u?0:-.24),Y,u?-204.37:Z],.047,cord)
 }
 const fabric=(u,v)=>{
   const [X,Y,Z]=wire(u)
   return [X+.06*sin(37*u)*v,Y+(17.32-Y)*v+.064*sin(62*u)*v**3,
     Z+.079*sin(52*u)*(.28+v)+.047*cos(26*u+v)+.056*sin(v*PI)]
 }
 const both=(p,c)=>{face(p,c,'prop');face([...p].reverse(),c,'prop')}
 for(let j=0;j<32;j++){
   const a=.036+j*.019,b=a+.019
   for(let i=0;i<10;i++){
     const v=i*.1,w=v+.1
     const c=j>23?brick:fadedBlue
     const patch=(j>14&&j<20&&i>=2&&i<5)||(j>1&&j<8&&i>5&&i<9)
     const p=fabric(a,v),q=fabric(b,v),s=fabric(a,w),r=fabric(b,w)
     const tint=patch?0x968a78:k.mul(c,.93+.08*cos(j*2)+.1*sin(i*1.1+j*.77))
     if(i===9&&j%7===3)s[1]+=.24
     both([p,q,r,s],tint)
     if(patch&&(i===2||i===6))beam(p,[p[0]+.062,p[1]+.01,p[2]],.011,khaki)
   }
 }
 for(const u of [.049,.229,.459,.503,.628]){
   const [X,Y,Z]=wire(u)
   beam([X-.014,Y-.152,Z+.055],[X+.013,Y+.118,Z+.05],.039,0xb89572)
 }
 // Compressed layers of bedding and folded blankets use softened ends.
 function cushion(l,r,y,h,n,s,c){
   const rim=(dy,pad)=>[[l+pad,n+.1],[l+.11,n+pad],[r-.11,n+pad],[r-pad,n+.1],
     [r-pad,s-.1],[r-.11,s-pad],[l+.11,s-pad],[l+pad,s-.1]].map(([x,z],j)=>[x,y+dy+.012*sin(j*4.5+y),z])
   const bottom=rim(.008,.056),middle=rim(h*.46,0),upper=rim(h,.067)
   face([...upper].reverse(),c,'wall')
   for(const [a,b] of [[bottom,middle],[middle,upper]])for(let i=0;i<8;i++){
     const j=(i+1)%8
     face([a[i],b[i],b[j],a[j]],c,'wall')
   }
   line([...middle,middle[0]],.011,k.mul(c,.69))
 }
 cushion(29.07,30.45,top,.23,-207.74,-205.04,khaki)
 cushion(29.18,30.39,top+.21,.19,-207.71,-207.09,0xdccab2)
 cushion(29.05,30.47,top+.205,.13,-206.59,-205.08,0x475469)
 cushion(29.12,30.46,top+.315,.09,-206.59,-206.32,0x68778a)
 // Small enamel lamp tucked next to the bedding.
 const cx=33.33,cz=-203.9
 pot(cx,top,cz,.144,.126,[[1,0],[1,.71],[.72,1]],cord)
 beam([cx,top+.11,cz],[cx,top+.347,cz],.107,0xffdb93,'lamp',10)
 pot(cx,top+.34,cz,.153,.102,[[1,0],[1,.31],[.6,.85],[.6,1]],cord)
 for(const d of [-.13,.13])beam([cx+d,top+.05,cz],[cx+d,top+.36,cz],.015,cord)
 line([[cx-.084,top+.4,cz],[cx-.083,top+.532,cz],[cx+.083,top+.532,cz],[cx+.084,top+.4,cz]],.018,cord)
 // A corroded bucket under a stain in the underside of the slab.
 const bx=31.62,bz=-204.56
 pot(bx,base,bz,.33,.637,[[.79,0],[.83,.12],[1,.91],[1.07,.94],[1.07,1],[.94,1],[.91,.87],[.81,.09]],
   [0x3a4949,0x51716d,0x364c50,0x819088,0x50625e,0x343331,0x1e2929,0x212326],14)
 line([[bx-.33,14.54,bz],[bx-.36,14.31,bz+.14],[bx-.22,14.22,bz+.28],[bx+.19,14.22,bz+.3],[bx+.36,14.31,bz+.14],[bx+.33,14.54,bz]],.018,0x555652)
 for(const h of [14.009,17.004]){
   const rim=Array.from({length:17},(_,j)=>[bx+(.63+.105*cos(37*j))*sin(j*PI/8.5),h,bz+(.52+.1*cos(5*j))*cos(j*PI/8.5)])
   both(rim,0x71604c)
 }
 for(const y of [14.82,16.09,16.67,16.92])beam([bx,y,bz],[bx,y+.078,bz],.014,0x96a2ab,'prop')
 for(const X of [32.55,32.91]){
   const Z=X<32.7?-203.21:-203.32
   cushion(X-.144,X+.146,14,.18,Z-.23,Z+.31,0x4f362e)
   slab(X-.128,X+.129,14.156,14.366,Z-.203,Z+.062,0x624737,'wall')
   slab(X-.083,X+.083,14.365,14.371,Z-.163,Z+.024,cord)
   for(let i=0;i<3;i++)beam([X-.084,14.22+i*.041,Z+.078],[X+.084,14.231+i*.041,Z+.078],.013,0x251c19)
 }
 for(const h of [14,14.16])cushion(31.2,32.22,h,.152,-203.41,-202.55,0x3f5365)
 for(const X of [31.36,32.04])line([[X,14,-203.42],[X,14.32,-203.4],[X,14.32,-202.59],[X,14,-202.54]],.025,cord)
 for(const Z of [-208,-203.96,-197.94,-193.15])slab(28.94,43.56,21.06,21.2,Z,Z+.126,0x4d5050,'iron')
 // A stripped service chase and the sockets of the old shelves.
 for(const y of [15,16.4,17.8]){
   slab(39.85,39.92,y,y+.12,-205.76,-201.55,0x807367,'iron')
   for(const Z of [-205.6,-203.8,-201.75])slab(39.81,39.85,y-.055,y+.16,Z,Z+.156,cord,'iron')
 }
 for(const y of [14.68,15,15.32,18.83])beam([43.34,y,-197.15],[43.34,y,-192.74],.124,0x854436,'wall',8)
 // Tied sacks pressed into the corner, a few tins and folded scraps
 // spilling out toward the mouth of the recess.
 for(const [X,Z,r,h,lean] of [[42.8,-196.68,.41,.94,-.23],[42.1,-196.81,.335,.7,.25],[42.47,-196.24,.28,.48,-.35]]){
   pot(X,base,Z,r,h,[[.61,0],[.92,.11],[1,.37],[.83,.63,.08],[.52,.76],[.135,.87,lean],
     [.16,.91,lean],[.39,1,lean*1.4],[.25,.99,lean*1.4]],
     [0x263237,0x3a4749,0x455354,0x364047,0x30383c,0xb28958,0x505b59,0x263039,0x171f25],9,'wall')
   beam([X+lean*r,base+.89*h,Z],[X+lean*r-.14,base+.85*h,Z+.064],.016,khaki,'iron',5)
 }
 spall(k,41.92,base,-195.97,1.16,.9,16,.089,.84)
 for(const [Z,R] of [[-204.76,.56],[-204.48,.58],[-202.81,.4]]){
   beam([39.92,16.48,Z],[39.55,16.48,Z],.04,cord)
   for(let j=0;j<3;j++){
     const loop=[]
     for(let i=0;i<=20;i++){
       const a=PI*i/10
       loop.push([39.61+j*.061,16.47+(R+j*.02)*(cos(a)-1),Z+R*.68*sin(a)])
     }
     line(loop,.033,j%2?0x53362c:0x232b2d)
   }
 }
 // The back of the former service bay still has its upper shutters.
 for(const X of [30.76,34.23,37.7]){
   slab(X-1.36,X+1.36,16.01,18.57,-192.82,-192.74,0x2f383b,'wall')
   for(let i=0;i<8;i++){
     const h=16.17+i*.286
     slab(X-1.23,X+1.23,h,h+.173,-192.95,-192.82,0x69746f,'iron')
   }
   slab(X-1.45,X+1.45,18.57,18.76,-193.09,-192.74,khaki)
 }
}
