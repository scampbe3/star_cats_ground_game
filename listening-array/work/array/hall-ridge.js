import {smooth} from './plains-cliff.js'
import {ticketBay} from './ticket-booth.js'

const {sin,cos,abs,max,min,hypot}=Math
const mix=(a,b,t)=>a+(b-a)*t
const along=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
// Promenade between the relay building and the ticket window. The
// limestone beds meet the retaining wall and key into both cantilevers.
export const promenadeFace={x:ticketBay.x,north:-124,south:ticketBay.z-ticketBay.half,base:7.12,top:11.77}
function seatRock([x,y,z]){
 const p=promenadeFace
 const weight=smooth(p.north-3,p.north-.5,z)*smooth(p.south+3.5,p.south+.5,z)*smooth(18,p.top,y)
 const chip=.15+.083*sin(z*1.6)+.059*cos(z*3.9+y)
 const lip=p.x+.004+chip*smooth(8.25,p.top,y)
 return [mix(x,lip,weight),y,z]
}
// Several long facets cross both the wall cap and the top of a strut.
// Split them along the same two elevations before moving their vertices.
function splitAt(rim,h){
 const low=[],high=[]
 for(let j=0;j<rim.length;j++){
   const a=rim[j],b=rim[(j+1)%rim.length]
   if(a[1]<=h)low.push(a)
   if(a[1]>=h)high.push(a)
   if((a[1]-h)*(b[1]-h)<0){
     const q=along(a,b,(h-a[1])/(b[1]-a[1]))
     low.push(q);high.push(q)
   }
 }
 return [low,high]
}
// The two lintels, the wall by the stairs and the far tip have fixed
// profiles. Let the beds disappear into those exact cross-sections.
function strength(z){
 return smooth(-177,-167,z)*smooth(4,13,abs(z+100))*smooth(23,13,z)
}

// Retain the top of the hall wall, easing the five-metre steps behind it.
export function weatherCrest(z){
 const w=sin(.087*z+2)
 return strength(z)*5*(smooth(-.28,.91,w)-(w>.36?1:0))
}

// Cross the ridge from its existing pine line to the west face. Long folds
// set the skyline, shorter fractures retreat at different depths on each bed.
function profile(row){
 const [,,,,pine,rim,toe]=row,z=Math.round(toe[2]),f=strength(z)
 const fold=sin(.147*z+.57*cos(.24*z))+.59*cos(.317*z+.4)+.29*sin(.62*z)
 const notch=sin(.46*z+.91*cos(.11*z))+.48*sin(.84*z)+.2*cos(2.17*z)
 const spur=sin(.203*z+.62*sin(.42*z))+.5*cos(.61*z)
 const roll=sin(.249*z+.8*sin(.39*z))+.51*cos(.57*z)+.22*sin(1.38*z)
 const lipX=min(pine[0]-2.2,-38.4-2.58*fold-1.22*notch+1.11*roll)
 const lipY=rim[1]-2.5+1.35*roll+.92*fold-.66*notch
 const points=[pine]
 for(let i=1;i<=7;i++){
   const u=i/7,v=u+.048*sin(z*.29+i*4.1)*sin(u*Math.PI)
   const q=along(pine,rim,u)
   const billow=sin(v*Math.PI)
   const wave=sin(.32*z+6*v)+.53*cos(.59*z-4*v)+.36*cos(1.65*z+i)
   const reef=.85*roll+.66*notch+1.05*wave
   const h=mix(pine[1],lipY,v)+billow*(1.65+reef)+.92*sin(2*Math.PI*v)
   points.push([mix(q[0],mix(pine[0],lipX,v),f),mix(q[1],h,f),
     q[2]+f*(.78*billow*sin(.21*z+i*.58)+.37*v*cos(.35*z))])
 }
 // Flared shoulders above the cove, narrower where the service deck
 // meets the old retaining wall. Keep the exposed pipe ends bedded.
 const walk=1-smooth(-96,-85,z)
 const depth=lipY+16
 const ledge=.23+.069*spur+.032*notch
 const bench=.54+.08*roll-.036*notch
 const base=mix(-51.8-2.52*spur,-45.35,walk)
 function bed(t,reach,chip){
   const q=along(rim,toe,t)
   const h=lipY-depth*t
   let x=mix(lipX,base,reach)-chip
   if(walk>0){
     const limit=-45.95+.21*cos(z*.39+t*5)
     x=mix(x,max(limit,min(-41.48+1.1*notch,x)),walk)
   }
   const twist=.37*cos(.35*z)+.72*sin(.23*z+t*5)+.25*sin(.67*z-7*t)
   points.push([mix(q[0],x,f),mix(q[1],h,f),q[2]+f*twist])
 }
 bed(.052+.012*notch,.21,.54+spur*.51)
 bed(.077+.012*notch,.19,.22*notch)
 bed(ledge,.34,.35*notch+.65*roll)
 bed(ledge+.031,.49,1+.59*spur+.28*notch)
 bed(ledge+.066,.46,.37+.23*notch)
 bed(bench,.62,.46*spur+.59*notch-.42*roll)
 bed(bench+.052,.81,.91+.58*notch)
 bed(.82+.034*fold,.95,.36*roll+.36*notch)
 points.push(toe)
 // The gallery has square jambs, but the lip high overhead is eroded.
 // Turn both corners away from the cut as they rise out of the masonry.
 const returnWall=smooth(14,4,abs(z+100))
 for(let i=1;returnWall&&i<points.length-1;i++){
   const p=points[i]
   const chip=returnWall*smooth(8,16,p[1])*smooth(0,4,i)
   p[1]+=chip*(1.32*sin(1.52*i+.46*z)-2.2-.61*notch)
   p[2]+=chip*Math.sign(z+100)*(2.1+.74*cos(2*i+z*.28))
 }
 return points
}

export function hallRidge(tri){
 let prev
 return row=>{
   const z=Math.round(row[6][2]),p=profile(row)
   if(z===-96||z===-104){
     const foot=[-23.9,-16,z]
     const edge=row.slice(0,4).concat(p)
     for(let i=1;i<edge.length;i++){
       const a=edge[i-1],b=edge[i]
       const q=along(along(a,b,.46),foot,.17+.1*cos(i))
       q[2]-=Math.sign(z+100)*(.11+.09*cos(2.7*i))
       const shade=i%3===0?0x716b60:0x918574
       tri(a,b,q,shade,1,.85,.72)
       tri(b,foot,q,shade,.93,.42,.84)
       tri(foot,a,q,shade,.44,.91,.71)
     }
   }
   if(prev&&z!==-96){
     for(let i=0;i<p.length-1;i++){
       const a=prev[i],b=p[i],c=p[i+1],d=prev[i+1]
       const cap=i<7
       const seam=i===8||i===11
       const scatter=sin(z*1.42+i*2.51)+.5*cos(z*.73-i)
       const bed=sin(.21*z+.45*i+.56*sin(z*.47))+.43*cos(.79*z-i*.27)
       const line=along(along(a,b,.53+.16*scatter),along(d,c,.44-.1*scatter),.48+.07*bed)
       if(cap)line[1]+=.16*scatter
       else line[0]-=(.21+.18*scatter)*(z< -92?.41:1)
       function facet(u,v){
         const x=v[0]-u[0],y=v[1]-u[1],w=v[2]-u[2]
         const r=line[0]-u[0],s=line[1]-u[1],t=line[2]-u[2]
         const nx=y*t-w*s,ny=w*r-x*t,nz=x*s-y*r
         const len=hypot(nx,ny,nz)||1
         const slope=abs(ny)/len
         const moss=cap&&slope>.73+.14*bed
         const tint=moss?(bed>.1?0x8c8b53:0x9c935e):seam?0x605d52:
           bed<-.73?0x646966:bed<.16?0x797667:bed<.86?0x8b8271:0x99917d
         const sun=.91+.25*slope+.145*nz/len+.06*scatter+.05*bed
         const value=q=>sun*(.58+.46*smooth(-7,15,q[1]))
         if(z>=-129&&z<=-105&&min(u[1],v[1],line[1])<18){
           // Share the header seam on both sides of the jamb. Leave out
           // the bottom section only where the booth occupies the rock.
           const [foot,body]=splitAt([u,v,line],7.75)
           const pieces=splitAt(body,promenadeFace.top)
           if(z< -109)pieces.push(foot)
           for(const piece of pieces){
             const rim=piece.map(seatRock)
             for(let j=2;j<rim.length;j++){
               const [a,b,c]=[rim[0],rim[j-1],rim[j]]
               tri(a,b,c,tint,value(a),value(b),value(c))
             }
           }
         }else tri(u,v,line,tint,value(u),value(v),value(line)*(seam?.83:1.025))
       }
       facet(a,b);facet(b,c);facet(c,d);facet(d,a)
     }
   }
   prev=p
 }
}
