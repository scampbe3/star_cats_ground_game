import {cloudPlan,grove,boulders} from './cloud-plan.js'
import {ground} from './heights.js'
import {cloudPine} from './cloud-pine.js'
import {cloudGarden} from './cloud-garden.js'
import {cloudGlass} from './cloud-glass.js'
import {wreckedVent} from './cloud-ruins.js'

export function cloudbank(kit){
 const {slab,face,profile,beam,line,group,mul}=kit
 const glass=cloudGlass(kit),garden=cloudGarden(kit)
 let seed=23104
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const bone=0xeee6d7,slate=0x293640,bronze=0xb58352
 const paving=(l,b,y,n,s)=>face([[l,y+.006,s],[b,y+.006,s],[b,y+.006,n],[l,y+.006,n]],0xcac3b5,'floor')
 function rail(l,b,y,n,s,axis,blue){
   const front=axis==='x',length=front?b-l:s-n
   const point=(a,h,d=0)=>front?[l+a,y+h,s+d]:[b+d,y+h,n+a]
   const bar=(a,h,d,e,t,col)=>beam(point(a,h,-.135),point(d,e,-.135),t,col)
   bar(0,1.12,length,1.12,.061,bronze)
   bar(0,.737,length,.737,.04,slate)
   const count=Math.ceil(length/1.49)
   for(let j=0;j<=count;j++){
     const u=.05+(length-.1)*j/count
     bar(u,.727,u,1.12,.037,j%3?slate:bronze)
   }
   if(!blue)return
   // Four courses of hand-set cobalt mosaic. Leave a few islands of
   // exposed mortar and put chipped corners on the adjoining tiles.
   const cols=Math.round(length*4),pitch=length/cols
   for(let j=0;j<cols;j++)for(let k=0;k<4;k++){
     const a=pitch*j+.009,d=pitch*(j+1)-.009,v=k*.25-.28
     const chip=Math.sin(j*1.35+k*.76)<-.67&&r()<.29
     if(chip&&r()<.31)continue
     const q=[point(a,v,.012),point(d,v,.012),point(d,v+(chip?.072:.232),.012)]
     if(chip)q.push(point(d-.114,v+.232,.012))
     q.push(point(a,v+.232,.012))
     face(front?q:q.reverse(),mul(j%8===0?0x244991:0x1346a7,.74+.49*r()),'wall')
   }
 }
 function cheeks(x,z,y,count,sign){
   const end=z+count*.5*sign
   const a=y+.81,b=a+count*.2
   for(const l of [x-2.45,x+2]){
     const pts=[[l,y-.76,z],[l,y-.76,end],[l,b,end],[l,a,z]]
     const other=pts.map(([u,v,w])=>[u+.45,v,w])
     const skin=(arr,c)=>face(sign===-1?arr:arr.reverse(),c)
     skin([pts[3],pts[2],pts[1],pts[0]],bone)
     skin(other.slice(),bone)
     for(let i=0;i<4;i++){
       const j=(i+1)%4
       skin([pts[i],pts[j],other[j],other[i]],i===2?0xfff8e7:bone)
     }
   }
   for(let j=0;j<count;j++){
     const h=y+.2*(j+1),u=z+j*.5*sign
     slab(x-2,x+2,h-.047,h+.004,u-.022,u+.022,0x99836c,'wall')
   }
 }
 function portal(z){
   // Spring the chamfers from the inside faces of the two piers. The
   // lintel used to cover the upper corners with a second flush skin.
   profile([[-2.32,7.24],[-1.52,7.85],[5.72,7.85],[6.52,7.24],[6.52,8.22],[-2.32,8.22]],z,z+.85,0xa69b8b,'wall')
   // One mitred metal surround, including the four angled joints.
   profile([[-2.36,1.25],[-2.36,7.26],[-1.54,7.89],[5.74,7.89],[6.56,7.26],[6.56,1.25],
            [6.48,1.25],[6.48,7.22],[5.7,7.81],[-1.5,7.81],[-2.28,7.22],[-2.28,1.25]],z+.812,z+.899,slate,'iron')
 }
 group('cloudbank')
 cloudPlan(null,{kit,glass,slab,rail,cheeks,portal,paving})

 // Deep service chases and forked beam ends stand proud of the facade.
 function joint(x,z,y,high){
   slab(x-.61,x+.61,y,high,z-1.15,z,0x202c38,'wall')
   for(let j=0;j<6;j++){
     const a=x-.51+j*.195
     slab(a,a+.059,y,high,z,z+.19,j%2?0x364b56:0x50636a,'iron')
   }
   for(let h=y;h<high-.3;h+=5){
     const arm=[[x-.74,h-.52],[x+.61,h-.52],[x+.61,h-.01],[x+.13,h+.08],[x+.13,h+1.09],[x-.74,h+.64]]
     profile(arm,z-.052,z+.76,bone)
   }
 }
 joint(4.02,-131.42,9,19)
 joint(-4.28,-131.46,14,19)
 joint(-11.29,-130.42,14,24)
 joint(-5.03,-134.94,19,24)
 // Full-height fluted slots break up the blank stair towers. The blue
 // enamel returns around the north end, visible on the way back inland.
 for(const [x,z,y,t,span] of [[-11.4,-132.7,6,13.19,1.56],[4,-147.9,14,22.93,2.72],
    [4,-141.3,14,22.93,1.41],[9.6,-149.9,3.5,8.18,2.1],[9.6,-141.9,3.55,8.18,1.64]]){
   slab(x,x+.04,y,t,z,z+span,0x1b262e,'wall')
   for(let a=z+.07;a<z+span;a+=.186)slab(x+.04,x+.15,y,t,a,a+.061,0x435668,'iron')
   slab(x+.024,x+.16,t-.19,t,z,z+span,bronze,'wall')
 }
 wreckedVent(kit)
 for(const x of [-7.86,-4.93,7.13]){
   const w=x<-6?1.62:x<0?1.9:1.11
   slab(x,x+w,4.28,12.67,-154.07,-154,slate,'wall')
   slab(x+.12,x+w-.12,4.32,7.49,-154.1,-154.07,0x465971,'wall')
   for(let h=8.13;h<12.55;h+=.32){
     slab(x+.06,x+w-.06,h,h+.128,-154.32,-154.07,0x586776,'iron')
   }
   slab(x-.08,x+w+.08,7.52,7.77,-154.31,-154.07,bronze,'wall')
 }
 for(const x of [-9.89,-9.66]){
   line([[x,3.94,-154.09],[x,10.71,-154.09],[x+1.15,11.93,-154.09],[x+1.15,13.22,-154.09]],.078,bronze)
 }
 // Blue-edged limestone planter on the cantilever, with a view south.
 slab(9.45,13.18,14.64,14.667,-137.31,-134.46,0x55442e,'wall')
 slab(9.26,13.37,14.16,14.365,-133.6,-133.56,0x213e85,'wall')
 for(let i=0;i<4;i++)slab(9.22,13.41,14.464,14.505,-134.26+i*.17,-134.11+i*.17,bronze,'wall')
 // Shaded recesses, ribbed soffits and corbels tie down the long corners.
 for(const [x0,x1,y,z0,z1] of [[4,15.8,8.22,-133.5,-125.4],[9.6,15.8,8.22,-139.6,-133.5],[-18,-11.4,8.22,-127.6,-124.3],[-5.55,4,8.22,-133.5,-131.55]]){
   for(let x=x0+.46;x<x1-.1;x+=1.27)
     slab(x,x+.049,y-.034,y,z0,z1-.38,0x736558,'iron')
   slab(x0,x1,y-.031,y,z1-.41,z1-.35,slate,'iron')
 }
 for(const z of [-150.7,-145.6,-140.5,-135.4]){
   for(const a of [-2.65,6.85]){
     slab(a-.008,a+.008,4,8.22,z,z+1.11,slate,'wall')
     for(let i=0;i<6;i++)slab(a-.046,a+.046,4,8.22,z+.03+.18*i,z+.088+.18*i,0x657278,'iron')
   }
 }
 // Decommissioned wall panels with recessed strips and fine brass tracery.
 // Draw these with the interior group so the hill approach can skip them.
 group('cloudRooms')
 function panel(x,y,z,w){
   slab(x,x+w,y+.16,y+3.83,z,z+.105,0x62656a,'wall')
   slab(x+.1,x+w-.1,y+.28,y+3.72,z+.105,z+.14,slate,'wall')
   for(const d of [0,.14,.28]){
     line([[x+.36+d,y+.28,z+.16],[x+.36+d,y+.74,z+.16],[x+.95+d,y+1.33,z+.16],[x+.95+d,y+3.73,z+.16]],.032,bronze)
   }
   for(let i=0;i<6;i++){
     slab(x+1.56,x+w-.23,y+.48+i*.107,y+.525+i*.107,z+.14,z+.202,0x69757b,'iron')
   }
   slab(x+1.57,x+w-.22,y+1.52,y+3.46,z+.14,z+.195,0x0c1c29,'iron')
   slab(x+1.63,x+w-.29,y+1.56,y+1.602,z+.195,z+.21,0xb78049,'iron')
 }
 panel(5.2,9,-138.94,4.15)
 panel(-.79,14,-137.9,3.75)
 panel(-10.46,14,-138.97,3.56)
 for(let i=0;i<5;i++){
   const x=5.18+i*.89
   slab(x,x+.84,9.06,9.66,-138.14,-138.11,0x666b71,'wall')
   slab(x+.22,x+.62,9.53,9.576,-138.11,-138.05,bronze,'iron')
 }
 slab(5.08,9.72,9.74,9.8,-138.93,-138.07,0xc6b493,'floor')
 // Fallen slivers at the shattered screens. Opaque facets share the
 // window batch. A few brass contacts and dead reader slots remain.
 for(const [x,y,z] of [[6.27,9,-127.38],[11.52,9,-127.38],[-9.04,14,-134.44],
                       [1.93,14,-133.48],[-3.2,19,-135.66],[1.34,19,-135.66]]){
   for(let i=0;i<19;i++){
     const a=x+r()*1.25-.66,b=z-.09-r()*.83,w=.022+r()*.127
     face([[a,y+.013,b],[a+w,y+.019,b+.03],[a+w*.61,y+.019+r()*.022,b-w*1.48]],
       [0x263d51,0x406271,0x8cc2c1,0x506478][i%4],'iron')
   }
 }
 for(const [x,y,z] of [[4,9,-134.11],[-5.55,19,-135.93],[-3.97,14,-135.3]]){
   slab(x-.07,x,y+.87,y+1.92,z-.18,z+.18,slate,'iron')
   slab(x-.085,x-.07,y+1.12,y+1.83,z-.133,z+.133,0x17212b,'iron')
   for(let j=0;j<3;j++)slab(x-.099,x-.085,y+1.18+j*.065,y+1.21+j*.065,z-.102,z+.104,j===2?bronze:0x545151,'iron')
 }
 // Shadowed ceiling strips run lengthwise through the two corner rooms.
 for(const [l,b,y,n,s] of [[4.75,13.79,13.22,-138.94,-127.38],[-4.88,3.31,23.22,-147.8,-135.66],[-3.41,3.36,18.22,-137.9,-133.48]]){
   for(let x=l+1;x<b;x+=2.4){
     slab(x,x+.21,y-.05,y,n,s,slate,'iron')
     slab(x+.046,x+.164,y-.069,y-.05,n+.32,s-.48,0xe0cc9e,'iron')
   }
 }
 // Tessellated threshold bands lead out to the light.
 for(const [x,y,z,dx] of [[4.74,9,-136,4.2],[-4.89,19,-137.68,4.2],[-10.7,9,-136.11,14.7]]){
   for(const d of [-1.1,1.1]){
     slab(x,x+dx,y+.007,y+.014,z+d-.065,z+d+.065,0x334e74,'iron')
     slab(x,x+dx,y+.007,y+.014,z+d+.094,z+d+.12,bronze,'iron')
   }
 }
 for(const [x,y,z,w,h,axis,pink] of [
   [-10.43,15.06,-143.36,2.58,2.45,'z'],[-10.43,15.06,-148.22,2.21,1.28,'z'],
   [-12.46,14.72,-156,3.41,4.19,'north'],[-9.66,14.72,-156,2.65,1.27,'north'],
   [.12,9.72,-151,1.1,1.84,'north'],[-15.38,7.75,-154.29,.86,1.61,'north'],
   [.4,14.72,-156,2.41,2.67,'north',true],[3.99,24,-146.74,2.26,3.17,'z'],
   [3.99,24,-142.2,3.03,1.89,'z'],[-4.02,14.72,-156,2.16,3.68,'north'],
   [13.37,14.69,-135.77,1.65,.66,'z'],[10.63,14.69,-134.27,1.52,.39,'x'],
   [10.4,14.69,-137.52,1.57,.63,'north',true],[-6.91,19.72,-132.65,1.98,1.13,'x'],
   [14.97,14.76,-125.36,1.73,4.37,'x',true],[15.8,14.76,-126,1.19,3.79,'z',true],
   [15.8,14.71,-127,2.45,6.68,'z',true],[7.23,14.72,-125.4,2.1,1.24,'x'],
   [11.89,14.72,-125.4,2.17,.72,'x'],[-16.27,24,-130.51,2.29,3.17,'x',true],
   [-13.28,19,-127.01,2.15,.94,'x'],[-12.49,14,-124.21,1.71,1.61,'x'],
   [-4.44,9.72,-131.55,1.93,.94,'x'],[-.23,14.72,-131.55,1.6,.82,'x'],
   [-1.53,19.72,-131.55,2.76,.96,'x'],[-5.96,14.72,-132.65,1.58,.87,'x'],
   [13.98,14.74,-125.4,3.1,2.53,'x',true],[15.8,14.74,-128.27,3.17,5.81,'z',true],
   [15.8,14.74,-134.53,1.83,3.48,'z',true],[9.22,14.73,-125.4,3.3,1.78,'x'],
   [5.15,14.73,-125.4,1.74,3.48,'x'],[-1.87,9.72,-131.55,3.42,2.57,'x'],
   [1.29,14.72,-131.55,1.7,1.77,'x'],[-8.5,14.72,-132.65,2.28,1.47,'x'],
   [-14.56,14,-124.21,2.06,2.07,'x'],[-12.41,19,-127.01,1.68,2.83,'x'],
   [-15.22,24,-130.51,2.16,4.35,'x',true],[-11.4,24,-132.48,2.33,2.82,'z'],
   [-1.63,24,-135,3.1,2.61,'x'],[4,24,-138.61,2.51,2,'z'],
   [15.8,9.72,-134.96,1.66,1.59,'z'],[8.45,15.08,-153.85,3.31,2.37,'z',true],
   [-7.58,19.72,-132.65,2.31,2.18,'x'],[-3.54,6.88,-125.55,1.78,.95,'x']
 ])garden(x,y,z,w,h,axis,pink)

 cloudPine(kit,11.2,14.65,-135.96,4.35,87)
 for(const [x,z,h,seed] of grove)cloudPine(kit,x,ground(x,z),z,h,seed)
 group('cloudRock')
 for(const [x,z,radius,h] of boulders){
   const y=ground(x,z),color=r()>.5?0xa59077:0x968b7f
   const top=[x+.12*radius,y+h,z-.09*radius]
   const ring=[],bottom=[]
   for(let i=0;i<8;i++){
     const theta=i*Math.PI/4,dx=radius*Math.cos(theta),dz=radius*.84*Math.sin(theta)
     ring.push([x+dx*(.63+r()*.24),y+h*(.58+r()*.36),z+dz*(.66+r()*.22)])
     bottom.push([x+dx*(.91+r()*.24),y-radius*.76,z+dz*(.95+r()*.19)])
   }
   for(let i=0;i<8;i++){
     let j=(i+1)%8
     face([ring[j],ring[i],top],mul(color,.81+.39*r()),'wall')
     face([bottom[j],bottom[i],ring[i],ring[j]],mul(color,.61+.25*r()),'wall')
   }
 }
}
