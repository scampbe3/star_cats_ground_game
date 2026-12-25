import {Box3,Vector3} from 'three'

// Actors use the window envelopes. Shots only see the panes and frame
// members built below. Test the whole bay before any of its fragments.
const windows=[],hit=new Vector3()
export function glassRange(ray,len){
 for(const {bounds,frames,panes} of windows){
   if(bounds.distanceToPoint(ray.origin)>len||!ray.intersectsBox(bounds))continue
   for(const box of frames){
     if(ray.intersectBox(box,hit))len=Math.min(len,ray.origin.distanceTo(hit))
   }
   for(let i=0;i<panes.length;i+=3){
     if(ray.intersectTriangle(panes[i],panes[i+1],panes[i+2],false,hit))
       len=Math.min(len,ray.origin.distanceTo(hit))
   }
 }
 return len
}

// Each bay shares the building's opaque batches. Broken panes are actual
// openings, with a separate, paler inner face for the view out to sea.
export function cloudGlass({slab,face,beam,mul}){
 windows.length=0
 return function windowBay(x,y,z,width,height,axis='x',door=false,awning=false){
   const east=axis==='z'
   const point=(u,v,d=0)=>east?[x+d,y+v,z+u]:[x+u,y+v,z+d]
   const frames=[],panes=[],bounds=new Box3()
   windows.push({bounds,frames,panes})
   let seed=Math.round(211*x+5687*y+137*z+49*width)
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const frame=0x403930
   function bar(a,b,c,d){
     const lo=new Vector3(...point(a,c,-.07)),hi=new Vector3(...point(b,d,.07))
     const box=new Box3(lo,hi)
     frames.push(box)
     bounds.union(box)
     slab(lo.x,hi.x,lo.y,hi.y,lo.z,hi.z,frame,'iron')
   }
   function pane(points,colour,offset=0){
     let verts=points.map(([u,v])=>point(u,v,offset))
     if(east)verts.reverse()
     face(verts,colour,'iron')
     // Only solid polygons. The offset hairlines and reflections are paint.
     if(!offset){
       const v=verts.map(p=>new Vector3(...p))
       for(let i=1;i<v.length-1;i++)panes.push(v[0],v[i],v[i+1])
     }
     if(offset)verts=points.map(([u,v])=>point(u,v,-offset))
     if(offset&&east)verts.reverse()
     face(verts.reverse(),mul(colour,1.31),'iron')
   }
   // A fractured edge made from one continuous ribbon. No extra quads
   // over the glass, so the lit lip stays sharp from the distant path.
   function glass(a,b,broken,cracked){
     const H=height,w=b-a
     const tint=mul(0x3e5b6b,.67+.72*rand())
     const sky=mul(tint,1.43),shade=mul(tint,.52)
     if(!broken&&!cracked){
       const v=H*(.45+.28*rand())
       const s=H*(.08+.12*rand())
       pane([[a,0],[b,0],[b,s],[a,s+.25]],shade)
       pane([[a,s+.25],[b,s],[b,v-.17],[a,v]],tint)
       pane([[a,v],[b,v-.17],[b,v-.086],[a,v+.084]],sky)
       pane([[a,v+.084],[b,v-.086],[b,H],[a,H]],shade)
       if(rand()<.74)pane([[a+w*.11,s+.4],[a+w*.26,s+.31],[b-.07,v-.32],[b-.07,v+.13]],mul(tint,1.57),.005)
       return
     }
     const cut=H*(.33+rand()*.22),slope=(rand()<.5?1:-1)*.41
     const gap=broken?.21+.09*rand():0
     const edge=[0,.22+rand()*.11,.44+rand()*.06,.52+rand()*.18,1].map((t,i)=>{
       const h=cut+H*((t-.5)*slope+(i===2?.12:-.047)*rand())
       const bite=gap*(i===0||i===4?.19:.55+.42*rand())
       return [a+w*t,Math.max(.13,h-H*bite),Math.min(H-.14,h+H*bite),i===2?.034:.012]
     })
     for(let i=1;i<edge.length;i++){
       const [l,p,u,lw]=edge[i-1],[r,q,v,rw]=edge[i]
       pane([[l,0],[r,0],[r,q],[l,p]],i===3&&broken?sky:tint)
       pane([[l,p],[r,q],[r,q+rw],[l,p+lw]],i===2?0xffdf9d:0x9bc1c4)
       pane([[l,u+lw],[r,v+rw],[r,H],[l,H]],i===2?mul(shade,1.39):shade)
     }
     // A short hairline turning away from the main break.
     const [u,h]=edge[2],[previous,low]=edge[1]
     if(h>.52){
       // Keep the hairline on the lower shard even on steep fractures.
       const run=Math.min(.17*w,(u-previous)*.85)
       const tip=Math.min(h-.35,h+(low-h)*run/(u-previous)-.03)
       pane([[u,h],[u-run,tip],[u-run*.88,tip]],0xabc2bd,.004)
       pane([[u-run*.88,tip],[u-run,tip],[u-run*.59,Math.max(.04,tip-.16)]],0xabc2bd,.004)
     }
   }
   function bank(lo,hi){
     const n=Math.max(1,Math.round((hi-lo)/1.43))
     const pitch=(hi-lo-.09)/n
     const broken=Math.floor(rand()*n)
     for(let i=0;i<=n;i++){
       const u=lo+.045+pitch*i,w=i===0||i===n?.045:.034
       const post=i===0||i===n
       bar(u-w,u+w,post?0:.08,post?height:height-.12)
       const edge=[point(u-w,.08,.077),point(u-w+.017,.08,.077),
                   point(u-w+.017,height-.12,.077),point(u-w,height-.12,.077)]
       face(east?edge.reverse():edge,0xb1895d,'iron')
       if(i<n)glass(u,u+pitch,i===broken,n>=3&&i===(broken+2)%n)
     }
     bar(lo+.09,hi-.09,0,.08)
     bar(lo+.09,hi-.09,height-.12,height)
   }
   if(door){
     bank(0,width/2-1.2)
     bank(width/2+1.2,width)
   }else bank(0,width)
   if(!awning||east)return

   // The top of the folded visor uses the existing streaked wall map.
   // A few long oxide marks run down to the crimped leading edge.
   const a=.16+rand()*.24,b=width-.16-rand()*.39
   const sheet=(u,t,lift=0)=>point(u,height-.08-.8*t+lift,.086+1.234*t)
   const panel=[sheet(a,1),sheet(b,1),sheet(b,0),sheet(a,0)]
   face(panel,0xd7a47f,'wall')
   face(panel.reverse(),0x554138,'iron')
   for(const u of [a,b]){
     beam(sheet(u,0),sheet(u,1),.048,0x664733)
     beam(point(u,height-1.34,.07),sheet(u,.9),.036,0x5d4c3f)
   }
   beam(sheet(a,1),sheet(b,1),.058,0xac7b4e)
   for(let i=1;i<=8;i++){
     const u=a+(b-a)*(i-.68+.76*rand())/9,t=.28+rand()*.71
     face([sheet(u,t,.008),sheet(u+.07+.04*rand(),t*.41,.008),sheet(u+.1,0,.008),sheet(u-.04,0,.008)],
       i%3?0xa45934:0x6d4c39,'iron')
   }
 }
}
