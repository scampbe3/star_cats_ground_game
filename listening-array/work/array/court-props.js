// Turn a profile of [radius, height, lateral offset] around the Y axis.
// Bands and top glaze share the court's material batches.
export function turned({face}){
 return (x,y,z,r,h,shape,colors,n=10,m='iron')=>{
   const color=i=>Array.isArray(colors)?colors[i]:colors
   let prev
   for(const [i,[w,v,lean=0]] of shape.entries()){
     const ring=Array.from({length:n},(_,j)=>{
       const a=j*2*Math.PI/n
       return [x+r*(w*Math.cos(a)+lean),y+h*v,z+r*w*Math.sin(a)]
     })
     if(prev)for(let j=0;j<n;j++){
       const l=(j+1)%n
       face([prev[j],ring[j],ring[l],prev[l]],color(i-1),m)
     }
     prev=ring
   }
   face(prev.reverse(),color(shape.length-1),m)
 }
}
