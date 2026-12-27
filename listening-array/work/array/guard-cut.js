import {offsetX,offsetZ} from './plains-bend.js'
import {terraceY} from './wastes-land.js'

// Cut a pocket underneath the last landing without lowering its surface.
// Only the floor replaces ground here. The original survey still supplies
// the rock above it, including the level strip under the upper railing.
const start=1565,end=1574,back=-15,front=-7
export function insideGuardCut(x,z){
 return z>offsetZ+start&&z<offsetZ+end&&x>offsetX+back&&x<offsetX+front
}
const heights=[2.37,3.16,3.38,3.92,3.82,4.24,4.06,3.75,3.26,2.17]
const ledge=s=>terraceY+heights[s-start]

// Meet the existing sloping face at the lip of each bed.
function section(sample,s){
 const y=ledge(s),at=t=>sample(offsetX+t,offsetZ+s)
 let t=-12
 while(at(t+1)>y)t++
 return t+(at(t)-y)/(at(t)-at(t+1))
}

export function guardSolids(solid,sample){
 if(!solid)return
 const x=offsetX+back,z=offsetZ+start
 // Keep the terrain solver on the sand even against the back corners.
 solid(x,offsetX+front,terraceY-.18,terraceY,z,offsetZ+end,{step:true})
 solid(x-.24,x+.08,terraceY-.1,terraceY+4.1,z,offsetZ+end)
 for(let s=start;s<end;s++){
   const u=section(sample,s),v=section(sample,s+1)
   const roof=terraceY+12
   // The footpath runs along the flat part of the shelf. The exposed
   // lip is sloped, so only the part inside the scarp stops a camera.
   const at=(a,b)=>solid(x,offsetX+u+(v-u)*(a+b)*.5,
     ledge(s)+(ledge(s+1)-ledge(s))*(a+b)*.5,roof,offsetZ+s+a,offsetZ+s+b,
     {step:true,bank:true,incline:sample})
   at(0,.5);at(.5,1)
 }
 for(const s of [start,end]){
   const inward=s===start?1:-1
   solid(x,offsetX+section(sample,s)+.04,terraceY-.1,ledge(s)+.38,
     offsetZ+s+.1*inward-.12,offsetZ+s+.1*inward+.12)
 }
}

// Cross sections run from the crest, around the projecting stone,
// along the underside, down the rear face and out across the sand.
export function guardRock(sample,put,triangle){
 let last
 for(let s=start;s<=end;s++){
   const y=ledge(s),lip=section(sample,s),r=s-start
   const row=[],add=(t,h)=>row.push(put(t,h,s))
   const edge=s===start||s===end
   const toe=back+.14+.1*Math.sin(3*s)
   const span=lip-toe
   const rim=put(lip,y,s)
   for(let t=-12;t<=-8;t++){
     if(t<lip)add(t,sample(offsetX+t,offsetZ+s))
     else row.push(rim)
   }
   row.push(rim)
   add(lip-.11*span,y+.23*Math.sin(s*1.86))
   add(lip-.53*span,y+.09+.24*Math.cos(s*1.44))
   add(toe+.09*span,y-.18)
   add(toe+.033*span,terraceY+1.95+.34*Math.cos(r*1.7))
   add(toe-.072*span,terraceY+.59+.19*Math.sin(r))
   add(toe,terraceY)
   for(let t=-14;t<=front;t++)add(t,terraceY)
   if(edge){
     // Close the two ends back to the uncut slope in the next cell.
     const center=put(toe+.44*span,terraceY+1.2,s+(s===start?.31:-.27))
     const outline=row.slice(5,12),slope=[]
     for(let t=Math.ceil(lip);t<=front;t++){
       outline.push(put(t,terraceY,s))
       const h=sample(offsetX+t,offsetZ+s)
       if(h<=terraceY+.001)break
       slope.push(put(t,h,s))
     }
     outline.push(...slope.reverse())
     if(s===end)outline.reverse()
     for(let j=0;j<outline.length;j++)triangle(center,outline[j],outline[(j+1)%outline.length])
   }
   if(last)for(let j=1;j<row.length;j++){
     if(row[j-1]!==row[j])triangle(last[j-1],row[j-1],row[j])
     if(last[j-1]!==last[j])triangle(last[j-1],row[j],last[j])
   }
   last=row
 }
}
