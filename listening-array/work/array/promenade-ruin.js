import {foreground} from './foreground.js'
import {Vector2,ShapeUtils} from 'three'
import {stripCollider} from './badlands.js'
import {goldenTree} from './golden-tree.js'

// Viewed from the promenade, u runs right towards the pines and d runs
// away from the street, over the water. Heights start on the lower paving.
// Align the edge of the steps with the first pine's near corner.
export const firstPine=[-61.68,-135,6.41,34]
export const courtFront=-59.12,courtRight=firstPine[1]+1.43,courtLeft=courtRight+24
const bed=3.52
// The rooms grow seaward from the fixed, fractured street facade.
const rear=20.05,back=rear+.66,roofEnd=back+.02,deckEnd=back+.17
// Survey the broken lips from the rear wall round to the pine side.
// Each storey lost a different amount of concrete in the same corner.
const deckBreak=[[19.55,deckEnd],[20.11,20.43],[20.35,20.54],[20.83,19.72],
 [21.47,19.63],[21.55,19],[21.96,18.91],[22.73,18.07],[23.02,18.16],[23.31,17.43],[24,17.12]]
const upperBreak=[[19.31,rear],[20.09,19.77],[20.6,19.8],[20.91,19.26],[21.63,18.89],
 [21.77,18.58],[22.5,17.74],[22.62,16.97],[23.15,16.71]]
const world=([u,h,d])=>[courtFront-d,bed+h,courtLeft-u]
const {min,max,cos,sin,PI}=Math
const bone=0xe0cdb3,cast=0xb3a18e,edge=0x9f8c79,paint=0xd98559,
      shadow=0x363539,bar=0x8a492e,frame=0x36454f,step={step:true}

export function promenadeRuin(solid,k,ivy){
 const hit=(u,U,h,H,d,D,flags)=>solid?.(courtFront-D,courtFront-d,bed+h,bed+H,courtLeft-U,courtLeft-u,flags)
 const box=(u,U,h,H,d,D,c,m='shell')=>k?.slab(courtFront-D,courtFront-d,bed+h,bed+H,courtLeft-U,courtLeft-u,c,m)
 function block(u,U,h,H,d,D,c,m,flags){
   hit(u,U,h,H,d,D,flags)
   box(u,U,h,H,d,D,c,m)
 }
 const face=(pts,c,m='shell',ix)=>k.face(pts.map(world),c,m,ix)
 const beam=(a,b,r,c,m='iron',sides=4)=>k.beam(world(a),world(b),r,c,m,sides,true)
 // Extrude the same chipped outline on both sides. Triangulate once so
 // even the inward cuts have real edges when seen from below the slabs.
 function sheet(outline,front,reverse,c,m='shell',reverseColor){
   if(!k)return
   const shape=outline.map(p=>new Vector2(...p))
   if(ShapeUtils.isClockWise(shape))shape.reverse()
   const ix=ShapeUtils.triangulateShape(shape,[])
   const a=shape.map(p=>front(p.x,p.y)),b=shape.map(p=>reverse(p.x,p.y))
   face(a,c,m,ix)
   face(b,reverseColor??k.mul(c,.68),m,ix.map(([i,j,l])=>[l,j,i]))
   for(let i=0;i<a.length;i++){
     const j=(i+1)%a.length
     face([a[i],b[i],b[j],a[j]],k.mul(c,.72+.08*(i%4)),'shell')
   }
 }
 const wall=(outline,d,D,c,m,reverseColor)=>sheet(outline,(u,h)=>[u,h,d],(u,h)=>[u,h,D],c,m,reverseColor)
 function floor(poly,h,t,c){
   sheet(poly,(u,d)=>[u,h,d],(u,d)=>[u,h-t,d],c,'floor')
   if(solid)stripCollider(solid,poly.map(([u,d])=>world([u,h,d])),bed+h-t,bed+h,.16,step)
 }
 const site={solid,k,hit,box,block,face,beam,sheet,wall,floor}

 // Run the same tread around both ends. The return of the terrace
 // rail sits on the raised strip between the steps and the building.
 foundation(site)
 block(0,24,0,.24,0,.54,bone,'floor',step)
 block(0,.54,0,.24,.54,8.32,bone,'floor',step)
 block(23.46,24,0,.24,.54,5.5,bone,'floor',step)
 block(23.46,24,0,.48,5.5,8.9,bone,'floor',step)

 block(1.52,3.82,0,.34,4.53,6.32,bone,'shell',step)
 box(1.67,3.67,.33,.37,4.68,6.17,0x675540,'wall')
 hit(2.43,3.25,.34,3.04,4.96,5.67,{tree:true,cameraPass:true})
 if(k)goldenTree(k,...world([2.66,.36,5.43]),4.22)
 shell(site)
 fallenFloor(site)
 rooms(site)
 debris(site)
 if(!k)return
 fittings(site)
 plants(site,ivy)
}

// Stop at the torn edge just as at the intact seawall. Keep sightlines
// clear and the three outlines independent when walking the floors.
function protectLip(hit,lip,h,H){
 for(let i=1;i<lip.length;i++){
   const [u,d]=lip[i-1],[U,D]=lip[i],n=Math.ceil(max(U-u,Math.abs(D-d))/.24)
   for(let j=0;j<n;j++){
     const a=d+(D-d)*j/n,b=d+(D-d)*(j+1)/n
     hit(u+(U-u)*j/n-.02,u+(U-u)*(j+1)/n+.02,h,H,min(a,b)-.04,max(a,b)+.04,{safety:true})
   }
 }
}

function foundation({solid,k,hit,box,face}){
 const c=0xd5c5ad,lip=deckBreak.slice().reverse(),end=deckBreak[0][0]
 if(solid){
   hit(0,end,-19,0,0,deckEnd,step)
   stripCollider(solid,[[end,0],[24,0],...lip].map(([u,d])=>world([u,0,d])),bed-19,bed,.16,step)
   hit(0,.32,0,19,8.82,deckEnd,{safety:true})
   hit(23.68,24,0,19,8.81,lip[0][1],{safety:true})
   hit(0,end,0,19,deckEnd-.32,deckEnd,{safety:true})
   protectLip(hit,deckBreak,0,3.6)
   protectLip(hit,upperBreak,3.6,6.6)
 }
 if(!k)return
 const paving=[[0,0],[24,0],...lip,[0,deckEnd]]
 face(paving.map(([u,d])=>[u,0,d]),c,'floor',ShapeUtils.triangulateShape(paving.map(p=>new Vector2(...p)),[]))
 // Carry the break below the water-facing rim. The broad top wound
 // closes to a point against the intact lower courses of the pier.
 const toe=-8.8
 box(0,24,-19,toe,0,deckEnd,c,'floor')
 face([[24,0,0],[0,0,0],[0,toe,0],[24,toe,0]],c,'floor')
 face([[0,0,0],[0,0,deckEnd],[0,toe,deckEnd],[0,toe,0]],c,'floor')
 let top=deckBreak.map(([u,d])=>[u,0,d])
 for(const [h,scale,rough,tint] of [[-.56,1,.055,cast],[-2.46,.73,.16,edge],[-5.21,.39,.16,cast],[toe,0,0,edge]]){
   const base=deckBreak.map(([u,d],i)=>{
     const f=scale+rough*cos(2.42*i+h)
     return [24-(24-u)*f,h+rough*3*sin(i*2+h),deckEnd-(deckEnd-d)*f]
   })
   const n=top.length-1
   face([[0,top[0][1],deckEnd],top[0],base[0],[0,base[0][1],deckEnd]],c,'floor')
   face([top[n],[24,top[n][1],0],[24,base[n][1],0],base[n]],c,'floor')
   for(let i=0;i<n;i++){
     face([top[i],top[i+1],base[i+1]],k.mul(tint,.85+.09*(i%3)))
     if(scale)face([top[i],base[i+1],base[i]],k.mul(tint,.72+.1*(i%4)))
   }
   top=base
 }
 box(.01,20.21,-3.6,-3.06,deckEnd-.02,deckEnd+.05,frame,'wall')
 for(let u=.28;u<24;u+=4.5)box(u,u+.66,-18,u<20?-.43:-8.3,deckEnd-.01,deckEnd+.3,cast)
}

function shell({solid,k,hit,box,block,sheet,wall,floor,beam}){
 // A deep reveal behind each storey keeps the rooms in shade. The
 // broken rear wall follows the same valley as the two torn roof wings.
 const roof=[
   [.43,8.38,8.11],[2.57,8.51,8.07],[3.16,8.35,8.24],[4.35,8.22,8.12],
   [5.33,8.11,8.32],[6.71,7.88,8.25],[7.07,7.55,8.54],[8.12,7.31,8.93],
   [8.42,6.86,9.54],[9.64,6.25,11.52],[10.21,5.51,11.24],[11.17,4.86,11.91],
   [12.42,3.95,11.25],[13.75,3.74,10.92],[14.66,3.35,11.08],[15.54,3.88,10.54],
   [16.83,4.56,10.18],[17.37,5.26,9.78],[18.18,5.73,9.96],[19.31,6.59,8.56],
   // An optional fourth coordinate pulls the torn rear edge forward.
   [19.84,6.69,8.78,20.34],[20.15,6.85,8.54,19.51],[20.5,7.02,8.26,19.63],
   [20.91,7.1,8.24,18.82],[21.38,7.18,8.22,18.69],[21.6,7.22,8.21,17.9],
   [21.93,7.28,8.19,18.13],[22.67,7.22,8.17,17.56],[22.78,7.21,8.16,17.06],
   [23.14,7.17,8.15,16.92],[23.28,7.16,8.15,16.01],[23.54,7.14,8.14,15.78]
 ]
 const rise=d=>.055*(d-12)
 const ridge=roof.filter(([,,,end=roofEnd])=>end===roofEnd)
 const eave=x=>x===roof[0][0]?x-.065:x===roof[roof.length-1][0]?x+.065:x
 if(solid)protectLip(hit,roof.slice(ridge.length-1).map(([u,,,end=roofEnd])=>[u,end]),6.6,19)
 // Both faces are exposed concrete. Only the underside of the roof is dark.
 wall([[.43,0],[19.5,0],[19.64,.92],[19.44,1.15],[19.26,1.97],[18.82,2.24],
   [18.68,3.03],[19.16,3.28],[19.52,4.17],[19.07,4.43],[18.84,5.1],[19.08,5.31],
   [18.62,5.88],[19.04,6.15],...ridge.reverse().map(([u,h])=>[u,h+rise(back)-.2])],
   rear,back,edge,'wall',bone)
 for(let i=1;i<roof.length;i++){
   const [u,h,d,e=roofEnd]=roof[i-1],[U,H,D,E=roofEnd]=roof[i]
   const at=(x,y)=>h+(H-h)*(x-u)/(U-u)+rise(y)
   const poly=[[u,d],[U,D],[U,E],[u,e]]
   if(solid){
     // Sample the V all the way down to the impact. Only the back
     // wall is solid to the ground. The open rooms have headroom.
     const incline=(x,z)=>bed+at(max(u,min(U,courtLeft-z)),courtFront-x)
     const surface={step:true,incline}
     if(E===roofEnd)hit(u,U,0,max(h,H)+rise(back),rear,back,surface)
     // The controller samples the top continuously but uses a flat
     // underside per box. Follow the pitch in short runs so the low
     // broken lip doesn't steal headroom from the deeper rooms.
     const n=Math.ceil(max(1,Math.abs(H-h)/.2,Math.abs(D-d)/.32,Math.abs(E-e)/.2))
     for(let j=0;j<n;j++){
       const l=u+(U-u)*j/n,r=u+(U-u)*(j+1)/n
       let near=d+(D-d)*(D>d?j:j+1)/n
       const limit=e+(E-e)*(E>e?j+1:j)/n
       for(const far of [13,min(17,limit),limit]){
         if(far<=near)continue
         hit(l,r,min(at(l,near),at(r,near))-.44,max(at(l,far),at(r,far)),near,far,surface)
         near=far
       }
     }
   }
   if(k){
     // A small drip edge keeps the cast fascia off both pier faces.
     const a=poly.map(([x,y])=>world([eave(x),at(x,y),y]))
     k.face(a,i%3||E<roofEnd?cast:0xc5b5a2,'floor')
     const b=a.map(([x,y,z])=>[x,y-.44,z])
     k.face(b.slice().reverse(),shadow,'shell')
     for(let j=0;j<4;j++){
       if(j===1&&i!==roof.length-1||j===3&&i!==1)continue
       const n=(j+1)%4
       k.face([a[j],b[j],b[n],a[n]],j===0?i%4?bone:cast:edge,'shell')
     }
     if(E<roofEnd){
       // Let the same top concrete flake away along the rear fracture.
       const x=u+(U-u)*.42,y=e+(E-e)*.42
       const w=min(.22,(U-u)*.47),t=at(x,y)
       wall([[x-w,t-.22],[x+w,t-.31],[x+.8*w,t-.04],[x-w*.27,t+.08],[x-w,t+.01]],
         y-.25,y+.14,i%2?edge:cast)
       if(i%3===1){
         const seam=[[.42,0],[.56,.27],[.25,.49],[.34,.72],[.1,1.16]].map(([s,v])=>{
           const X=u+(U-u)*s,Y=y-v
           return world([X,at(X,Y)+.01,Y])
         })
         k.line(seam,.021,0x524036,'iron')
       }
     }
     if(i>=8&&i<=20){
       // The impact tore back across the roof, visible from the tunnel.
       const cut=(s,t,r)=>world([u+(U-u)*s,at(u+(U-u)*s,t)+r,t])
       const z=12.82+.58*cos(i*1.7)
       k.line([cut(0,z,.015),cut(.28,z-.21,.023),cut(.63,z+.26,.014),
         cut(1,12.82+.58*cos((i+1)*1.7),.018)],.024,0x524036,'iron')
       if(i%3===0)k.line([cut(.18,z,-.16),cut(.39,z+.36,.36),cut(.58,z+.74,.53),
         cut(.67,z+1.19,.49),cut(1,z+1.51,.21)],.041,bar,'iron',6)
       // A few finer splits run back from the impact into the surviving slab.
       if(i===10||i===14||i===18){
         const length=i===14?6.8:i===10?4.7:3.1
         const split=[0,.38,.29,.64,.47,.91,.76].map((s,j)=>cut(s,z+length*j/6,.01))
         k.line(split,.015,0x574438,'iron')
         k.line([split[3],cut(.32,z+length*.55,.01),cut(.07,z+length*.67,.01)],.011,0x574438,'iron')
       }
     }
   }
 }
 // The standing corner piers and their exposed, painted feet.
 for(const [u,U,H] of [[.43,2.21,8.02],[21.89,23.54,6.82]]){
   block(u,U,0,H,8.32,9.03,bone,'wall')
   const a=u<1?u+.06:U-.77
   const crown=u<1?roof[0][1]:roof[roof.length-1][1]
   const height=d=>crown+rise(d)-.22
   const end=u<1?rear:16.28
   const side=u<1?[[rear,0],[rear,height(rear)]]:[[end,0],
     [16.42,.86],[15.51,1.2],[15.67,1.53],[14.86,1.95],[14.42,2.54],
     [14.96,2.71],[15.03,3.13],[15.88,3.53],[16.43,3.68],[16.54,4.16],
     [15.12,4.46],[14.81,4.93],[14.17,5.14],[14.36,5.35],[13.91,5.73],
     [14.89,6.13],[15.15,6.62],[15.78,height(15.78)]]
   sheet([[9,0],...side,[9,height(9)]],
     (d,h)=>[a+.71,h,d],(d,h)=>[a,h,d],cast,'wall',cast)
   if(solid)for(let i=1;i<side.length;i++){
     const [d,h]=side[i-1],[D,H]=side[i]
     hit(a,a+.71,h,H,9,max(d,D),i===side.length-1?{incline:x=>bed+height(courtFront-x)}:undefined)
   }
   box(u-.019,U+.019,.01,.71,8.293,9.07,paint,'wall')
   box(a-.018,a+.729,.02,.69,9.06,end,paint,'wall')
 }
 // The left balcony sheared along a diagonal. Its exposed edge is
 // also the exact high edge of the slab lying across the courtyard.
 floor([[.69,8.16],[5.4,8.16],[7.98,11.94],[8.13,13.63],[8.13,rear],[.69,rear]],4.34,.5,bone)
 floor([[16.95,11.52],[17.83,10.28],[18.28,9.08],[19.53,8.29],
   [20.2,8.44],[21.32,8.21],[23.15,8.19],...upperBreak.slice().reverse(),[16.95,rear]],4.08,.48,cast)
 block(7.07,7.56,4.34,7.39,11.57,12.23,cast)
 block(20.54,21.17,4.08,6.69,11.68,12.3,edge)
 block(2.12,2.96,4.34,7.83,8.34,8.86,bone)
 block(3.64,4.34,0,3.89,11.4,12.24,edge)
 block(20.46,21.18,0,3.62,11.82,12.64,edge)
 // Carry the extended floors on a second pair of piers, clear of the aisle.
 for(const [u,H] of [[7.12,3.84],[17.44,3.6]]){
   block(u,u+.62,0,H,16.44,17.1,cast,'wall')
   box(u-.012,u+.632,.01,.69,16.43,17.11,paint,'wall')
 }
 hit(2.95,5.44,4.34,7.87,8.51,8.64,{cameraPass:'open'})
 if(!k)return
 seawardFractures(k)
 // Spalling along the edge exposes the darker core of the slab.
 for(let i=1;i<roof.length;i++){
   const [u,h,d]=roof[i-1],[U,H,D]=roof[i]
   const n=Math.ceil((U-u)*2.18)
   for(let j=0;j<n;j++){
     const t=(j+.5)/n,x=u+(U-u)*t,z=d+(D-d)*t,y=h+(H-h)*t+rise(z)
     const p=i*16+j*7.3,w=.215+.11*cos(p),r=.05+.21*(.5+.5*sin(p*3))
     const pts=[[x-w,y-.1],[x+w*.36,y-.21],[x+w,y-.11],[x+w*.9,y+r*.36],[x-w*.39,y+r],[x-w*1.2,y+.02]]
     wall(pts,z-.1+.11*sin(p),z+.49,j%2?edge:cast)
   }
 }
 // Deep fissures on the standing cheeks and the broken side of the bay.
 for(const path of [
   [[.44,5.67],[.85,5.51],[1.12,5.18],[1.53,5.02],[1.6,4.74],[2.2,4.54]],
   [[1.12,5.18],[1.34,5.58],[1.29,5.8],[1.74,6.46]],
   [[.47,1.21],[.95,1.8],[.91,2.03],[1.26,2.41]],
   [[23.49,4.5],[23.04,4.01],[22.66,3.85],[22.45,3.42],[21.91,3.32]],
   [[22.66,3.85],[22.85,3.55],[22.68,3.16],[22.89,2.41],[23.48,1.72]]
 ])for(let i=1;i<path.length;i++)beam([...path[i-1],8.307],[...path[i],8.307],.016,0x4c4039)
 // Shattered panes, leaving one mullion broken off at the transom.
 for(const u of [2.98,4.18])box(u-.067,u+.067,4.33,7.9,8.48,8.68,frame,'iron')
 for(const h of [4.41,6.41,7.67])box(2.94,h<7?5.47:6.32,h-.065,h+.065,8.46,8.68,frame,'iron')
 beam([5.41,4.36,8.58],[5.25,5.29,8.63],.079,frame)
 const pane=(a,c)=>wall(a,8.56,8.59,c,'iron')
 pane([[3,4.4],[4.13,4.4],[4.13,4.91],[3.84,4.72],[3.64,5.17],[3.46,5.05],[3,5.46]],0x344653)
 pane([[3,6.39],[3,5.97],[3.36,6.12],[3.57,5.86],[3.92,6.12],[4.17,5.74],[4.17,6.39]],0x22313e)
 pane([[3,6.45],[3,7.65],[4.17,7.65],[4.17,6.45],[3.84,6.53],[3.68,6.92],[3.29,6.55]],0x2c404c)
 pane([[4.22,7.64],[5.27,7.64],[4.73,7.34],[4.83,6.98],[4.22,6.65]],0x304656)
 pane([[4.24,4.43],[4.24,5.1],[4.55,4.66],[4.87,4.7],[5.15,4.43]],0x344952)
}

function seawardFractures(k){
 // Branch out from the missing sections onto the remaining formwork.
 const split=(map,...lines)=>lines.forEach((path,i)=>k.line(path.map(([x,h])=>world(map(x,h))),i?.016:.031,0x48362c,'iron',5))
 split((d,h)=>[23.487,h,d],
   [[14.18,5.63],[13.59,5.7],[13.15,5.29],[12.94,5.32],[12.23,4.48],[12.45,4.27],[12.14,3.89],[11.18,3.31],[10.98,2.96],[10.44,2.7]],
   [[12.23,4.48],[12.13,5.12],[11.76,5.33],[11.83,5.77],[11.54,6.3],[11.63,6.86]],
   [[12.14,3.89],[12.85,3.79],[13.06,3.53],[13.49,3.69],[13.77,3.31],[15.09,3.17]],
   [[14.45,2.49],[13.61,2.33],[13.43,1.94],[12.91,1.56],[13.01,.73]])
 split((u,h)=>[u,h,back+.008],
   [[18.75,2.4],[18.08,2.55],[17.79,2.32],[17.4,2.66],[17.22,3.46],[16.56,3.82],[16.65,4.29],[16.18,4.61]],
   [[17.4,2.66],[16.99,2.36],[16.62,2.46],[16.3,1.88],[15.69,1.76],[15.24,1.11],[14.64,.9]],
   [[17.22,3.46],[17.59,4.12],[17.47,4.61],[18.14,5],[18.02,5.44],[18.75,5.94]])
 split((d,h)=>[24.008,h,d],
   [[17.28,-1.31],[16.66,-1.54],[16.31,-2.04],[15.51,-2.17],[15.04,-2.89],[14.85,-2.81],[14.52,-3.52],[13.92,-3.68]],
   [[16.66,-1.54],[16.31,-.92],[15.52,-.8],[15.29,-.12]],
   [[15.04,-2.89],[15.56,-3.27],[15.48,-3.87],[16.12,-4.45],[16.4,-5.47],[17.08,-5.72]])
 // Snapped reinforcement bows out from the roof, both walls and the
 // floor edges. The lower bars are dragged down over the sheared pier.
 for(const path of [
   [[23.22,7.11,15.57],[23.53,7.69,16.38],[23.64,7.76,17],[23.42,7.55,17.6]],
   [[22.65,7.24,17.15],[22.67,7.1,18.33],[22.47,6.61,18.91],[22.53,6.03,18.96]],
   [[21.26,7.11,18.22],[21.2,7.26,19.32],[21.5,7.16,19.86]],
   [[23.22,5.39,13.98],[23.37,5.55,14.81],[23.8,5.94,15.63],[23.96,5.93,16.19]],
   [[23.07,2.14,14.33],[23.21,2.02,15.41],[23.53,1.62,15.99]],
   [[18.5,5.43,20.46],[19.51,5.2,20.63],[20.43,5.38,21.04],[20.72,5.24,21.26]],
   [[18.4,2.62,20.28],[19.44,2.49,20.5],[19.89,2.15,20.86]],
   [[22.49,3.86,17.19],[22.91,3.92,18.38],[23.26,3.65,18.84],[23.46,2.83,18.99]],
   [[22.13,3.81,17.9],[22.42,3.73,18.83],[22.41,3.26,19.15]],
   [[20.14,3.87,19.57],[20.23,4.2,20.31],[20.86,4.33,20.88],[21.55,4.17,21.09]],
   [[23.28,-.23,16.83],[23.89,-.22,17.85],[24.35,-.77,18.71],[24.47,-1.65,19.13],[24.38,-2.17,19.38]],
   [[22.61,-.31,17.71],[23.04,-.22,18.51],[23.28,-.51,19.16],[23.11,-1.34,19.69]],
   [[20.58,-.25,19.63],[20.92,-.28,20.68],[20.94,-.68,21.18],[20.73,-1.43,21.44]],
   [[22.92,-8.49,21.02],[22.97,-7.6,21.09],[22.59,-6.4,21.33],[22.64,-6.03,21.52]]
 ])k.line(path.map(world),.046,bar,'iron',6)
}

// s runs downhill from the broken landing, t runs across its width.
// Keep the same plane for every face, footstep and camera ray.
function ramp(s,t,y=0){
 return [5.4+7.26*s+2.58*t,4.34-4.19*s+y,8.16-5.02*s+3.78*t]
}
function fallenFloor({solid,k,sheet,beam}){
 const outline=[[0,0],[.2,.014],[.22,.046],[.26,.01],[.56,.022],[.63,-.031],
   [.8,-.016],[.91,.035],[.94,.019],[1,.116],[.98,.26],[1.018,.31],[1,.53],
   [.984,.6],[1.026,.77],[.973,.79],[.96,.96],[.78,.975],[.54,1.02],[.29,.97],[0,1]]
 // A second strip snapped along the front edge. Its loose panels
 // pitch down toward the street, leaving the main walking line level
 // across its width. Both inclines use the inverse of the same basis.
 const apron=[[.18,.015],[.49,.011],[.48,-.17],[.435,-.26],[.38,-.236],[.341,-.29],[.19,-.235],
   [.21,-.156],[.17,-.12]]
 const shard=[[.495,.01],[.81,-.029],[.755,-.142],[.69,-.204],[.655,-.171],
   [.636,-.254],[.548,-.193],[.496,-.229]]
 const fold=3.78
 const lip=(s,t,y=0)=>ramp(s,t,y-.061+t*fold)
 if(solid){
   const det=7.26*3.78+5.02*2.58
   const [startX,startY,startZ]=world(ramp(0,0))
   const incline=(x,z)=>startY-4.19*max(0,min(1,((startZ-z)*3.78-(startX-x)*2.58)/det))
   const rim=[[0,0],[1,0],[1,1],[0,1]].map(([s,t])=>world(ramp(s,t)))
   stripCollider(solid,rim,bed-.1,bed+4.34,.13,{step:true,incline})
   for(const poly of [apron,shard]){
     const points=poly.map(([s,t])=>world(lip(s,t)))
     const slope=(x,z)=>incline(x,z)-.061+fold*min(0,((startZ-z)*5.02+(startX-x)*7.26)/det)
     stripCollider(solid,points,bed-.1,max(...points.map(p=>p[1])),.14,{step:true,incline:slope})
   }
   return
 }
 sheet(outline,ramp,(s,t)=>ramp(s,t,-.49),0xe0cbb0,'floor')
 for(const poly of [apron,shard]){
   sheet(poly,lip,(s,t)=>lip(s,t,-.36),0xd2bca2,'floor')
   const s=poly[0][0]+.12
   k.line([lip(s,.005,.019),lip(s-.012,-.063,.012),lip(s+.037,-.135,.014),
     lip(s+.026,-.218,.014)].map(world),.017,0x5d4d3c,'iron')
 }
 // Widen the fractures at the breaks in the concrete. The far edge
 // still carries the rusty reinforcing mat, bent up by the impact.
 for(const path of [
   [[.215,.031],[.212,.11],[.26,.23],[.257,.38],[.3,.43],[.28,.52]],
   [[.57,.02],[.566,.18],[.53,.24],[.56,.42],[.534,.69],[.56,.77],[.55,.96]],
   [[.99,.6],[.88,.61],[.83,.56],[.79,.39],[.7,.41],[.68,.36]],
   [[.98,.28],[.92,.27],[.87,.16],[.8,.13]]
 ]){
   for(let i=1;i<path.length;i++){
     const [s,t]=path[i-1],[S,T]=path[i],a=ramp(s,t,.011),b=ramp(S,T,.011)
     const mid=ramp(.5*(s+S)+.004*sin(i*4),.5*(t+T)+.016*cos(i*3),.011)
     beam(a,mid,.015,0x594638)
     beam(mid,b,.014,0x594638)
     if(i===3)beam(mid,ramp(S-.042,T+.056,.01),.009,0x6d5642)
   }
 }
 for(let j=0;j<3;j++){
   const pts=[]
   for(let i=0;i<11;i++)pts.push(world(ramp(.11+.089*i,.8+.074*j+.026*sin(i*2+j),.08+.19*max(0,sin(i*1.82+j)))))
   k.line(pts,.044,j===1?0x542f26:bar,'iron',6)
 }
 for(let i=0;i<6;i++)beam(ramp(.21+i*.128,.78,.072),ramp(.24+i*.128,1.04,.11),.029,bar,'iron',5)
}

// Two service rooms opened into the same rear passage. The piers
// carry the surviving jambs. Leave the doorway between them clear.
function rooms(site){
 const {k,solid,block,hit,box,beam,sheet}=site
 // The profile runs along u, or along depth for a cross wall. Follow
 // each fracture with the same slope for feet and camera rays.
 function partition(axis,offset,h,profile){
   const cross=axis==='d',t=.16
   const at=(x,y,z)=>cross?[offset+z,h+y,x]:[x,h+y,offset-z]
   const first=profile[0][0],last=profile[profile.length-1][0]
   sheet([[first,0],...profile,[last,0]],(x,y)=>at(x,y,t),(x,y)=>at(x,y,-t),bone,'wall',cast)
   for(let i=1;i<profile.length;i++){
     const [l,a]=profile[i-1],[r,b]=profile[i]
     if(solid){
       const incline=(x,z)=>bed+h+a+(b-a)*max(0,min(1,((cross?courtFront-x:courtLeft-z)-l)/(r-l)))
       const bounds=cross?[offset-t,offset+t,h,h+max(a,b),l,r]:[l,r,h,h+max(a,b),offset-t,offset+t]
       hit(...bounds,{step:true,incline})
     }
     if(!k||Math.abs(a-b)<.24||r-l<.23)continue
     const x=(l+r)/2,y=(a+b)/2,s=a>b?1:-1
     const bend=sin(x*7),p=at(x+s*.1,y+.24+.14*bend,.09*bend)
     const q=at(x+s*.28,y+.34+.16*bend,.18*bend)
     beam(at(x,y-.15,0),p,.024,bar)
     beam(p,q,.024,bar)
     beam(q,at(x+s*(.44+.1*bend),y+.3+.21*bend,.32*bend),.024,bar)
   }
 }
 for(const [u,H] of [[7.43,3.84],[17.75,3.6]]){
   block(u-.16,u+.16,0,H,18.94,rear,cast,'wall')
   box(u-.18,u+.18,.01,.69,18.93,rear,paint,'wall')
   box(u-.195,u+.195,0,2.62,18.84,18.96,frame,'iron')
   box(u-.2,u+.2,0,2.62,17.08,17.19,frame,'iron')
   if(u<10){
     block(u-.16,u+.16,2.64,H,17.1,18.94,cast,'wall')
     box(u-.2,u+.2,2.55,2.65,17.09,18.96,frame,'iron')
   }else if(k){
     beam([u,2.6,18.95],[u,2.55,18.39],.078,frame)
     beam([u,2.55,18.39],[u-.16,2.32,18.04],.072,frame)
   }
 }
 partition('d',7.43,0,[[12,1.62],[12.54,1.33],[12.63,.97],[13.46,.78],[14.38,1.06],
   [14.49,1.33],[15.04,1.46],[15.75,2.32],[15.87,3.21],[16.31,3.84],[16.5,3.84]])
 partition('d',17.75,0,[[11.76,.64],[12.58,.85],[13.14,1.34],[13.78,1.24],
   [14.16,1.88],[14.35,2.5],[14.85,2.73],[15.21,3.6],[16.53,3.6]])
 partition('u',16.56,0,[[13.15,.61],[13.67,.77],[14.19,.69],[14.59,1.02],
   [16.5,1.02],[16.81,1.53],[16.91,2.42],[17.56,3.29]])
 // Shattered pass-through above the counter and a hanging conduit.
 box(14.47,16.86,1.01,1.12,16.28,16.91,frame,'iron')
 box(15.52,15.63,1.12,2.44,16.48,16.62,frame,'iron')
 if(k){
   beam([15.57,2.41,16.55],[16.99,2.27,16.55],.076,frame)
   beam([14.56,1.08,16.54],[14.31,1.69,16.68],.079,frame)
   k.line([[17.08,2.42,16.68],[16.61,1.88,16.76],[16.2,1.73,16.83],
     [15.77,1.8,16.72],[15.57,2.4,16.61]].map(world),.027,0x2b2927,'iron')
 }
 // The upper rooms lost their middle doorways with the impact.
 partition('u',14.53,4.34,[[1.16,3.89],[2.29,3.89],[2.42,3.24],[2.86,2.88],
   [3.09,1.83],[3.43,1.42],[3.65,.75]])
 partition('u',14.53,4.34,[[5.84,.46],[6.45,.87],[6.82,.8],[7.1,1.37],[7.56,1.62],[8.06,1.33]])
 partition('u',15.42,4.08,[[20.56,.58],[20.81,.72],[21.18,1.55],[21.6,1.82],
   [21.84,2.66],[22.21,2.99],[22.8,2.99]])
 box(1.2,3.62,4.46,4.72,14.355,14.708,paint,'wall')
 box(20.63,22.77,4.21,4.46,15.244,15.601,paint,'wall')
 foreground(()=>wreckedFixtures(site))
}

function wreckedFixtures({k,hit,box,beam,sheet}){
 const teal=0x447777,steel=0x58717c,black=0x232b30,cream=0xd7c49e
 // Model each unit facing its own aisle. Its slab and bent metal
 // share one obstruction so the smaller fittings can't snag Rose.
 function unit(u,h,d,dir){
   const point=(x,y,z)=>[u+dir*x,h+y,d+dir*z]
   const bounds=(x,X,y,Y,z,Z)=>dir>0?[u+x,u+X,h+y,h+Y,d+z,d+Z]:[u-X,u-x,h+y,h+Y,d-Z,d-z]
   const part=(x,X,y,Y,z,Z,c,m='iron')=>box(...bounds(x,X,y,Y,z,Z),c,m)
   const plate=(p,z,Z,c,m='iron')=>sheet(p,(x,y)=>point(x,y,z),(x,y)=>point(x,y,Z),c,m)
   const rod=(a,b,r,c)=>beam(point(...a),point(...b),r,c)
   const obstacle=(l,r,a,b,depth)=>{
     const incline=(_,z)=>bed+h+a+(b-a)*min(1,max(0,(dir*(courtLeft-z-u)-l)/(r-l)))
     hit(...bounds(l,r,0,max(a,b),0,depth),{step:true,incline})
   }
   return {part,plate,rod,obstacle}
 }
 // Three locker doors crushed in sequence by a strip of floor.
 function lockers(u,h,d,dir,c){
   const {part,plate,rod,obstacle}=unit(u,h,d,dir)
   const cap=x=>1.94-.51*x
   obstacle(0,2.29,cap(0)+.29,cap(2.29)+.29,.72)
   if(!k)return
   plate([[0,0],[2.29,0],[2.29,cap(2.29)],[0,cap(0)]],.08,.69,black)
   for(let i=0;i<3;i++){
     const l=i*.76+.035,r=l+.69,t=cap(r)-.06,bend=i*.066
     plate([[l,.07],[r,.07],[r-bend,.51],[r,t],[l,t+.32],[l+bend,.55]],.015,.102,i===2?steel:c,'shell')
     for(let j=0;j<3;j++)part(l+.14,r-.15,t-.05-j*.076,t-.01-j*.076,-.012,.022,black)
     part(l+.24,l+.44,t+.062,t+.135,-.01,.03,cream)
     part(r-.21,r-.13,.29,.54,-.057,.017,frame)
     part(r-.202,r-.14,.36,.43,-.071,-.052,paint)
   }
   part(0,2.28,0,.08,-.02,.68,frame)
   plate([[-.19,2.04],[2.32,.74],[2.51,.84],[2.37,.94],[2.47,1.04],
     [1.52,1.53],[1.37,1.48],[1.34,1.62],[-.11,2.36],[-.25,2.23]],-.12,.75,cast,'floor')
   rod([1.45,1.43,-.13],[1.25,1.23,-.17],.027,bar)
   rod([1.25,1.23,-.17],[1.06,1.14,-.27],.027,bar)
 }
 // The slab has pinned one end of the worktop and sprung the drawer.
 function desk(u,h,d,dir,radio=false){
   const {part,plate,rod,obstacle}=unit(u,h,d,dir)
   const top=radio?1.48:1.7
   obstacle(.06,.91,top,top,.84)
   obstacle(.91,2.63,1.46,.52,.82)
   if(!k)return
   part(.06,.83,0,.94,.05,.83,frame)
   for(let i=0;i<3;i++){
     const y=.054+.29*i,z=i===(radio?2:1)?-.24:.01
     part(.1,.79,y,y+.256,z,.06,radio?steel:teal,'shell')
     part(.32,.57,y+.14,y+.195,z-.038,z,cream)
   }
   plate([[0,.91],[1.11,.91],[2.42,.19],[2.42,.33],[1.13,1.05],[0,1.05]],-.055,.88,0xb57342)
   for(const z of [.06,.77]){
     rod([.8,.9,z],[2.31,.17,z],.061,black)
     rod([2.28,.3,z],[1.84,.02,z],.081,steel)
   }
   if(radio){
     part(.06,.94,1.05,1.48,.09,.62,0xb46735,'shell')
     part(.11,.89,1.09,1.44,.055,.1,frame)
     for(let i=0;i<5;i++)part(.14,.48,1.14+i*.054,1.17+i*.054,.024,.06,black)
     part(.55,.86,1.29,1.39,.04,.07,cream)
     for(const x of [.62,.8])rod([x,1.19,.07],[x,1.19,-.02],.072,steel)
     rod([.19,1.46,.49],[.07,1.85,.52],.024,frame)
     rod([.07,1.85,.52],[-.24,2.01,.47],.019,steel)
   }else{
     plate([[.15,1.04],[.89,1.04],[.82,1.57],[.7,1.72],[.13,1.7]],.24,.69,steel,'shell')
     plate([[.22,1.13],[.8,1.13],[.75,1.61],[.2,1.61]],.218,.25,black)
     for(const p of [[.33,1.61,.216],[.22,1.4,.216],[.47,1.13,.216],[.72,1.45,.216]])
       rod([.43,1.35,.216],p,.009,steel)
     part(.21,.86,1.049,1.103,-.02,.18,frame)
     for(let i=0;i<3;i++)part(.24,.82,1.102,1.12,.055*i,.055*i+.029,steel)
   }
   plate([[1.03,1.04],[1.71,.68],[2.02,.54],[2.44,.36],[2.7,-.04],[2.77,.37],
     [2.43,.85],[1.55,1.38],[1.18,1.32]],.1,.79,edge,'floor')
 }
 desk(6.58,0,16.38,-1)
 lockers(8.08,0,19.23,1,teal)
 desk(13.26,0,19.14,1,true)
 lockers(22.34,0,15.78,-1,0x9e553e)
 desk(1.58,4.34,19.12,1)
 lockers(22.65,4.08,16.35,-1,teal)
 // Overturned chairs. The lower rail and the edge of the seat lie
 // against the floor, with one leg folded back underneath.
 for(const [u,h,d,angle] of [[2.61,0,16.64,.55],[2.57,4.34,17.81,-.53]]){
   hit(u-.37,u+.31,h,h+.56,d-.41,d+.36,step)
   if(!k)continue
   const at=(x,y,z)=>[u+x*cos(angle)-z*sin(angle),h+y,d+x*sin(angle)+z*cos(angle)]
   const pad=(a,b,l,r)=>sheet([[a,0],[b,0],[b,.51],[b-.06,.58],[a,.58]],
     (x,y)=>at(x,y,l),(x,y)=>at(x,y,r),0x984c32,'shell')
   pad(-.32,.29,-.06,.055)
   pad(-.33,-.21,.22,.56)
   for(const y of [.036,.54]){
     beam(at(-.28,y,.5),at(-.29,y,-.54),.052,frame)
     beam(at(-.3,y,-.08),at(.3,y,-.08),.048,frame)
     beam(at(.24,y,-.08),at(y<.2?.26:-.09,y,-.54),.05,frame)
   }
 }
}

// Coarse chips of aggregate with a broken bevel, a shaded base and
// irregular flat facets. The small chips are purely visual.
function debris({solid,k,hit,face,wall,beam}){
 let seed=2385
 const rnd=(a,b)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rocks=[0xa3907e,0xc8b6a2,0xb5a695,0xd0bca3,0x928474,0xb3a38e]
 function stone(u,d,h,w,H,D,c){
   if(solid&&H>.35)hit(u-w*.41,u+w*.41,h,h+H*.93,d-D*.4,d+D*.4,step)
   // Break tall mounds into overlapping, offset courses. They share
   // one collider so the seams can't catch a foot or the follow camera.
   const n=Math.ceil(H/.78)
   for(let i=0;i<n;i++){
     const f=i/n,shift=i===0?0:.19,scale=1-.29*f
     chip(u+w*shift*sin(i+u),d+D*shift*cos(i*3+d),h+f*H*.93,
       w*scale,H/n*(i===n-1?1:1.17),D*scale,i?rocks[(i+Math.floor(u*3))%6]:c)
   }
 }
 function chip(u,d,h,w,H,D,c){
   const a=rnd(0,PI),slant=rnd(-.68,.62)
   const points=Array.from({length:6},(_,i)=>{
     const t=a+PI*(i+rnd(-.18,.18))/3
     return [cos(t)*w*rnd(.39,.59),sin(t)*D*rnd(.42,.58),rnd(.46,.81)]
   })
   if(solid)return
   const bottom=points.map(([x,z])=>[u+x,h-H*.16,d+z])
   const waist=points.map(([x,z,f])=>[u+.93*x,h+H*f,d+.93*z])
   const top=points.map(([x,z])=>[u+x*.64+w*.109,h+H*(1+slant*x/w+.32*z/D),d+z*.57])
   for(let j=0;j<6;j++){
     const n=(j+1)%6
     face([bottom[j],bottom[n],waist[n],waist[j]],k.mul(c,.44),'floor')
     face([waist[j],waist[n],top[n],top[j]],k.mul(c,.69+.14*(j%3)),'floor')
   }
   face(top,c,'floor')
 }
 // Fallen columns retain a sun-bleached band and exposed steel ends.
 function post(u,h,U,H,d,w){
   const l=Math.hypot(U-u,H-h),s=(H-h)/l,c=(U-u)/l
   const at=(t,r)=>[u+t*c-r*s,h+t*s+r*c]
   const end=min(l*.31,.94)
   wall([at(0,-w),at(end,-w),at(end,w),at(-.11,w),at(.09,.28*w)],d-w,d+w,paint,'wall')
   wall([at(end,-w),at(l,-w),at(l-.18,-.54*w),at(l+.064,.05*w),at(l-.08,.47*w),at(l,w),at(end,w)],d-w,d+w,bone,'wall')
   if(k)for(const r of [-.47,.58])beam([...at(l-.23,w*r),d],[...at(l+.34,w*r+.06),d+.11],.037,bar,'iron',5)
   if(solid){
     const span=Math.ceil(l/.29)
     for(let i=0;i<span;i++){
       const [x,y]=at((i+.5)*l/span,0),dx=Math.abs(w*s)+.5*l/span*Math.abs(c)
       hit(x-dx,x+dx,0,y+Math.abs(w*c)+.15*Math.abs(s),d-w,d+w,step)
     }
   }
 }
 post(4.81,.09,5.5,4.02,8.07,.365)
 post(7.66,.52,4.53,.3,4.69,.33)
 // Trap the painted feet in the pile and wedge the broken tips into
 // the roof and balcony. The right foot rests on a sheared plinth.
 post(15.66,.49,16.86,4.31,10.14,.39)
 wall([[17.81,0],[19.25,0],[19.3,.43],[18.95,.74],[18.23,.67],[17.78,.48]],7.4,8.74,cast,'floor')
 hit(17.85,19.24,0,.68,7.42,8.73,step)
 post(18.52,.58,20.68,3.77,8.13,.405)
 post(20.77,.68,18.11,.31,4.91,.35)
 post(22.83,.28,21.24,.19,3.97,.26)
 post(4.64,.16,7.34,1.96,19.59,.26)
 post(14.81,.18,16.85,1.58,16.18,.29)
 post(21.71,.17,20.02,.66,13.79,.27)

 // Piles build up under the exposed rooms. Leave an open aisle across
 // the front and an uninterrupted diagonal approach to the slab toe.
 for(let i=0;i<119;i++){
   const u=rnd(1.8,22.35),d=rnd(5.53,12.8)
   const w=rnd(.61,2.01),H=rnd(.46,1.46)*min(1,(d-4)*.32)
   if(u>4.68&&u<16.52&&d<11.94||u<4.71&&d<6.94)continue
   stone(u,d,0,w,H,w*rnd(.64,1.37),rocks[i%6])
 }
 // A dark core and fractured slabs fill the void under the diagonal.
 for(let i=0;i<13;i++){
   const [u,h,d]=ramp(i/15,.14)
   stone(u,d,0,1.81,h-.71,2.37,rocks[i%6])
 }
 for(let i=0;i<59;i++){
   const u=rnd(6.3,16.5),d=rnd(5.2,12.62)
   const s=(u-5.4)*.103-(d-8.16)*.07,t=(u-5.4)*.137+(d-8.16)*.198
   if(t>.03&&t<1.08||s>1||s<.03)continue
   const H=t>1?min(2.52,.82+(d-6)*.37):min(1.42,4.2-4*s)
   stone(u,d,0,rnd(1.06,2.03),H*rnd(.57,1.12),rnd(.78,2.08),rocks[i%6])
 }
 for(let i=0;i<23;i++){
   const u=rnd(14.48,17.91),d=rnd(7.96,11.83)
   stone(u,d,0,rnd(1.44,2.57),min(3.36,(d-6)*.56)*rnd(.58,1.05),rnd(.83,2.26),rocks[i%6])
 }
 for(const [u,d,w,H] of [[7.32,6.04,2,.81],[8.21,5.5,1.82,.68],[9.05,5.66,1.84,1.16],
   [9.71,4.96,1.28,.61],[10.46,4.37,1.21,.69],[11.33,4.1,1.28,.38],
   [16.43,6.37,1.4,.7],[16.94,5.6,1.38,.49],[17.95,5.17,1.15,.56]])
   stone(u,d,0,w,H,w*.86,cast)
 for(let i=0;i<278;i++){
   const u=rnd(.71,23.25),d=rnd(.87,7.71),w=rnd(.08,1.19)*(d<3?.53:1)
   if(u>11.9&&u<16.52&&d>3||u>1.28&&u<4.04&&d>4.42&&d<6.49)continue
   stone(u,d,0,w,min(.32,w*rnd(.28,.61)),w*rnd(.56,1.14),rocks[i%6])
 }
 for(const [u,h,d] of [[4.83,4.34,8.98],[5.67,4.34,9.47],[5.12,4.34,9.13],
   [18.71,4.08,9.77],[20.12,4.08,9.59],[20.53,4.08,10.01],[19.69,4.08,9.36]])
   chip(u,d,h,rnd(.54,1.28),rnd(.23,.69),rnd(.58,1.15),cast)
 // Heaviest chunks collect against the partition stumps and underneath
 // the sheared floors. Scatter the small spill separately from the solids.
 const heaps=[
   [2.04,14.32,0,1.14],[3.77,15.87,0,.81],[3.54,19.19,0,.84],[5.23,19.28,0,.72],
   [6.78,19.49,0,.52],[7.17,13.58,0,1.34],[8.31,16.36,0,.63],[10.28,13.53,0,1.27],
   [10.67,19.37,0,.82],[13.58,13.93,0,1.17],[13.64,16.39,0,.81],[15.38,15.18,0,1.36],
   [15.99,19.48,0,.62],[16.91,13.63,0,1.43],[18.43,16.19,0,.89],[19.44,13.79,0,1.06],
   [21.65,14.19,0,1.35],[22.09,16.87,0,.71],[19.25,19.28,0,.58],
   [2.45,13.82,4.34,.89],[3.3,15.32,4.34,.7],[4.02,19.14,4.34,.66],
   [6.88,13.53,4.34,.78],[6.51,15.28,4.34,.85],[6.79,18.75,4.34,1.08],
   [18.1,14.15,4.08,.94],[18.15,18.93,4.08,.75],[21.33,14.91,4.08,.83],
   [21.8,16.72,4.08,.69],[21.6,18.12,4.08,.47]
 ]
 for(const [u,d,h,r] of heaps){
   stone(u,d,h,1.39*r,r,1.19*r,cast)
   for(let j=0;j<5;j++){
     const a=j*2.4+u,w=r*rnd(.48,.94)
     stone(u+.67*r*cos(a),d+.49*r*sin(a),h,w,w*rnd(.46,.81),w*rnd(.66,1.16),rocks[j])
   }
 }
 if(!k)return
 // Finer chips collect at the foot of the larger fragments. Keep
 // them out of the planter and off the raised street.
 for(let i=0;i<56;i++){
   const x=rnd(.95,23.21),z=rnd(1.48,6.33)
   if(x<4.02&&z>3.99)continue
   for(let j=0;j<3;j++){
     const w=rnd(.066,.28)
     chip(x+rnd(-.35,.34),z+rnd(-.41,.47),0,w,.37*w,w*.89,rocks[(i+j)%6])
   }
 }
 for(const [u,d,h,r] of heaps){
   for(let i=0;i<18;i++){
     const a=rnd(0,2*PI),f=rnd(.55,2.15),w=rnd(.09,.46)*(1.36-.36*f)
     const x=u+cos(a)*f*r,z=d+sin(a)*f
     if(z>rear-.1||x<1.25||x>22.72||h>4&&(x>7.83&&x<17.16||z<12.15))continue
     const lip=h?upperBreak:deckBreak
     if(x>lip[0][0]){
       const j=lip.findIndex(([u])=>u>=x)
       const [l,a]=lip[j-1],[r,b]=lip[j]
       if(z+w*.55>a+(b-a)*(x-l)/(r-l))continue
     }
     chip(x,z,h,w,rnd(.22,.62)*w,w*.86,i%9===0?paint:rocks[i%6])
   }
 }
 // Bits of aggregate still caught in the lips above the water.
 for(const [lip,h] of [[deckBreak,0],[upperBreak,4.08]]){
   for(const [u,d] of lip.slice(1,-1)){
     const w=rnd(.22,.5)
     chip(u-.052,d-.043,h-.21,w,.24,w*1.18,edge)
     chip(u-.16,d-.12,h,w*.7,.11,w*.7,cast)
   }
 }
}

function fittings({k,beam}){
 // Steel pulled out of the split roof, with shorter strands curling
 // back into the rubble. Keep the middle of the fallen slab clear.
 for(const [u,h,d,w,rise,twist] of [
   [3.28,8.02,8.56,1.14,.78,-.46],[3.62,8.06,8.47,1.56,.48,-.89],
   [5.37,7.84,8.42,1.58,1.02,-.18],[6.06,7.74,8.64,1.62,.78,-.84],
   [6.53,7.71,8.48,1.73,.42,-1.67],[9.72,5.73,11.53,1.09,1.58,-.13],
   [9.96,5.48,11.49,1.68,1.13,-.78],[10.29,5.37,11.49,1.56,.5,-1.19],
   [12.2,3.91,11.43,1.47,1.07,-.41],[14,3.4,11.31,-1.1,1.03,-.74],
   [15.7,3.74,10.97,.7,1.14,-.86],[18.39,5.47,10.11,-1.18,.96,-.48],
   [20.36,6.71,8.71,-1.62,.76,-1.28],[20.6,6.76,8.39,-1.48,.59,-1.49],
   [20.7,6.86,8.69,1.66,1.18,-1.36],[22.19,6.86,8.47,1.04,.96,-.51],
   [18.55,.17,5.17,3.15,1.06,-.78],[19.24,.33,5.27,3.55,1.21,-1.24],
   [21.68,.43,5.52,1.91,.88,-1.11],[4.09,.17,6.37,1.74,1.14,-.72]
 ]){
   const pts=[]
   for(let i=0;i<=7;i++){
     const t=i/7
     pts.push(world([u+w*(.45*t+.55*t*t),h+rise*t*(2-t)+twist*t*t*t,d-.59*t+.13*sin(4*t+u)]))
   }
   k.line(pts,.043,u%2<1?bar:0x66392c,'iron',6)
 }
 // Dislodged window lights. A slight twist pulls one corner out of square.
 for(const [u,d,len,lift,lean,slope] of [
   [2.97,6.59,1.67,.94,.64,-.14],[3.96,4.29,1.36,.5,-.16,.28],
   [20.32,6.51,1.73,1.38,.75,.12],[18.01,4.72,2.11,.92,.29,-.16]
 ]){
   const at=(s,t)=>[u+s*len-t*.16,.05+lift*t+s*slope,d+.31*s+t*(lean+.22*s)]
   for(const s of [0,.48,1])beam(at(s,0),at(s,1),.063,frame)
   for(const t of [0,1])beam(at(0,t),at(1,t),.077,frame)
 }
}

function plants({face},ivy){
 for(const [u,h,d,width,drop,seed] of [
   [1.69,8.29,8.06,1.43,2.52,794],[22.54,7.03,8.1,1.8,2.31,795],
   [4.87,4.37,8.11,.57,.84,796],[20.59,4.13,8.31,.73,.94,797]
 ])ivy.push([...world([u,h,d]),width,drop,'z',0,1,{seed}])
 for(let i=0;i<35;i++){
   const u=3.06+1.78*sin(7.31*i),d=3.1+1.21*cos(1.64*i),r=.057+.039*sin(4.36*i)
   const at=(x,z)=>[u+r*(x*cos(i)-z*sin(i)),.012,d+r*(x*sin(i)+z*cos(i))]
   face([at(-1,0),at(.11,-.68),at(1,0),at(.11,.6)],i%2?0xe1972b:0xf2b934,'iron')
 }
 // Small fans of folded leaves rooted in the cracks, with bare paving
 // between them. Use the existing iron batch for untextured facets.
 const greens=[0x7e922d,0xabb43d,0xb4bc48,0x667d2a]
 for(const [u,d,h,r] of [
   [1.97,5.13,.37,.47],[3.33,4.97,.37,.45],[2.83,5.73,.37,.41],
   [3.96,5.48,.12,.53],[6.94,4.58,.02,.33],[7.6,5.91,.08,.6],
   [9.9,4.17,.08,.34],[11.43,3.18,.06,.35],[17.39,4.8,.04,.46],
   [19.96,8.82,4.08,.52],[21.78,3.31,0,.27],[18.29,3.36,0,.28]
 ]){
   for(let i=0;i<11;i++){
     const a=i*2.4+u,w=r*(.23+.72*i/11),H=r*(1.16-.68*i/11)
     const at=(t,y,s=0)=>[u+cos(a)*w*t-sin(a)*s*r,h+H*y,d+sin(a)*w*t+cos(a)*s*r]
     for(const side of [-1,1]){
       const p=[at(0,0),at(.43,.67,side*.15),at(1,.92),at(.48,.74)]
       face(p,greens[i%4],'iron')
       face(p.reverse(),greens[(i+1)%4],'iron')
     }
   }
 }
}
