// Width runs along local Z and length along X. Use the same pinched
// corners, stitched gusset and shallow crown on mattresses and pillows.
export function cushion(k,at,l,r,n,f,h,t,c){
 const rim=(inset,height)=>[[l+inset,n+.13],[l+.13,n+inset],[r-.13,n+inset],[r-inset,n+.13],
   [r-inset,f-.13],[r-.13,f-inset],[l+.13,f-inset],[l+inset,f-.13]]
   .map(([u,d],j)=>at(u,h+t*height+.009*Math.sin(2*j+h),d))
 const low=rim(.046,0),mid=rim(0,.42),high=rim(.095,.93)
 const center=at((l+r)/2,h+t,(n+f)/2)
 for(let i=0;i<8;i++){
   const j=(i+1)%8
   k.face([low[i],low[j],mid[j],mid[i]],k.mul(c,.65),'cloth')
   k.face([mid[i],mid[j],high[j],high[i]],c,'cloth')
   k.face([high[i],high[j],center],c,'cloth')
 }
 k.line([...mid,mid[0]],.009,k.mul(c,.55),'cloth',5)
}
