import {soil} from './highland-plan.js'
import {bedField,bedProfile} from './sheer-beds.js'
const {sin,cos,min,max,hypot,abs,fround}=Math
export const trailBeds=bedField(true)

// Take the cliff line from the actual triangles, including the two
// turns around the cabin lawn. A fixed offset from the trail would
// either cross these turns or leave bare gaps under them.
for(const line of soil.rim.shoreline()){
 const last=line.length-1,dist=[0],rows=[]
 for(let i=1;i<=last;i++){
   const a=line[i-1],b=line[i]
   dist.push(dist[i-1]+hypot(b.x-a.x,b.z-a.z))
 }
 // Vary the widths of the facets, keeping a column at each sharp fold.
 const stations=[0]
 for(let i=0;i<last;){
   let j=i+1
   const width=3.1+1.22*sin(.73*dist[i])+.63*cos(1.4*dist[i])
   while(j<last&&dist[j]-dist[i]<width)j++
   // Keep the chords close to the scallops in both plan and elevation.
   const a=line[i]
   while(j>i+1){
     const b=line[j]
     let k=i+1
     for(;k<j;k++){
       const p=line[k],u=(dist[k]-dist[i])/(dist[j]-dist[i])
       if(hypot(p.x-a.x-u*(b.x-a.x),p.z-a.z-u*(b.z-a.z))>.095||
          abs(p.y-a.y-u*(b.y-a.y))>.12)break
     }
     if(k===j)break
     j--
   }
   stations.push(j);i=j
 }
 // Interpolate the tangent over a span wider than the tidal shelf.
 // Keep the same span even at very closely spaced crest samples.
 function sample(i,d,step){
   while(i+step>=0&&i+step<=last&&step*(d-dist[i+step])>0)i+=step
   const a=line[i],b=line[i+step]
   if(!b)return a
   const u=(d-dist[i])/(dist[i+step]-dist[i])
   return {x:a.x+u*(b.x-a.x),z:a.z+u*(b.z-a.z)}
 }
 // At tight inlets a short grid edge can double back across the
 // averaged normal. Span the inward notch with one continuous face.
 for(let k=1;k<stations.length;k++){
   const i=stations[k],L=dist[i],a=sample(i,L-11,-1),b=sample(i,L+11,1)
   const p=line[stations[k-1]],q=line[i]
   const dx=b.x-a.x,dz=b.z-a.z
   if((q.x-p.x)*dx+(q.z-p.z)*dz>.38*hypot(dx,dz)*hypot(q.x-p.x,q.z-p.z))continue
   const inside=(q.z-p.z)*dx<(q.x-p.x)*dz
   stations.splice(k===stations.length-1||k>1&&!inside?k-1:k,1)
   k=max(0,k-2)
 }
 for(const i of stations){
   const p=line[i],L=dist[i],a=sample(i,L-11,-1),b=sample(i,L+11,1)
   const dx=b.x-a.x,dz=b.z-a.z,len=hypot(dx,dz)
   const end=min(1,L/2,(dist[last]-L)/2)
   const scale=(.54+.08*sin(.159*L))*end
   const point=(r,y)=>{
     const t=(scale*r-.27-1.2*(1-end))/len
     return [fround(p.x-t*dz),fround(y),fround(p.z+t*dx)]
   }
   // Tuck the shoulder just under the limestone. Pull its outer
   // edge in tight so the steep face begins right at the path.
   const row=bedProfile(L,p.y,point)
   row[1]=point(.44,p.y-.15)
   row[2]=point(1.1+.22*sin(.73*L),p.y-.205-.051*(p.y-row[2][1]))
   rows.push(row)
 }
 trailBeds.add(rows)
}
