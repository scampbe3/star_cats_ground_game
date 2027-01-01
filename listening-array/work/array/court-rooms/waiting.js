import {foreground} from '../foreground.js'
import {random} from '../highland-stone.js'

const floor=13.2,ceiling=18.35,bone=0xd3c7b1,shadow=0x85796b,red=0x9b3926
const steel=0x363634,oxide=0x673828,blue=0x38516a,glass=0x8ca8b7

// The stair partition and east wall form the back and end of the booth.
// Enter from the landing through the one framed opening on the west.
export function waiting(solid,k,ivy){
 const block=(l,r,b,t,n,s,col=bone,m='shell')=>{
   solid?.(l,r,b,t,n,s)
   k?.slab(l,r,b,t,n,s,col,m)
 }
 block(3.34,3.66,floor,ceiling,-253.8,-252.56)
 block(3.34,3.66,floor,ceiling,-250.4,-248.65)
 block(3.34,3.66,16.23,ceiling,-252.56,-250.4)
 block(13.24,13.56,floor,ceiling,-249.17,-248.65)
 // Recesses below the stone ledge are aligned with the surviving mullions.
 block(3.66,13.24,floor,14.24,-249.26,-249.05,0xa49784)
 block(3.66,13.24,14.24,14.42,-249.44,-248.59,0xe5dac6)
 block(3.66,13.24,16.68,ceiling,-249.17,-248.65)
 const bays=[3.66,6.79,10,13.24]
 for(const x of bays.slice(1,-1)){
   block(x-.15,x+.15,floor,14.24,-249.05,-248.65)
   block(x-.035,x+.035,14.42,16.68,-248.96,-248.87,oxide,'iron')
 }
 solid?.(3.66,13.24,14.42,16.68,-248.96,-248.87,{glass:true,cameraPass:true})
 // A stripped shelf and two open equipment bays inside the booth.
 block(10.14,12.99,floor,14.13,-253.8,-253.17,steel,'wall')
 foreground(()=>bench(solid,k))
 if(!k)return
 const {slab,beam,line,face,mul}=k,r=random(83419)
 slab(-2.56,13.55,floor,13.38,-240.112,-240.08,red,'wall')
 ivy?.push([10.7,14.42,-240.15,1.06,1.04,'x',0,-1],[2.1,17.36,-240.14,1.17,1.57,'x',0,-1])
 for(const z of [-252.56,-250.49])slab(3.31,3.69,floor,16.12,z,z+.09,blue,'iron')
 slab(3.31,3.69,16.12,16.23,-252.56,-250.4,blue,'iron')
 for(const x of [10.22,11.62]){
   slab(x,x+1.28,13.31,14.04,-253.17,-253.15,0x202427,'iron')
   for(const y of [13.32,13.65])slab(x,x+1.28,y,y+.037,-253.15,-253.08,0x73726b,'iron')
 }
 slab(10.08,13.05,14.13,14.21,-253.79,-253.06,shadow)
 for(const x of [10.28,12.74]){
   slab(x,x+.075,14.34,15.94,-253.8,-253.73,steel,'iron')
   beam([x+.04,15.14,-253.73],[x+.04,15.45,-253.35],.03,oxide)
 }
 slab(10.14,12.99,15.45,15.5,-253.77,-253.31,shadow,'iron')
 line([[11.02,15.45,-253.59],[11.14,14.87,-253.55],[11.32,14.76,-253.56],
   [11.47,14.82,-253.59],[11.5,15.45,-253.63]],.016,0x1c2426)
 for(let i=0;i<3;i++){
   const l=bays[i],h=bays[i+1]
   slab(l,h,floor,13.37,-249.05,-249.03,red,'wall')
   slab(l,h,16.59,16.68,-248.97,-248.86,oxide,'iron')
   slab(l,l+.62,14.42,14.48,-248.97,-248.86,oxide,'iron')
   slab(h-.94,h,14.42,14.48,-248.97,-248.86,oxide,'iron')
   brokenPane(k,r,l+.035,h-.035,i)
 }
 for(const [x,X] of [[3.34,3.66],[6.64,6.94],[9.85,10.15],[13.24,13.56]]){
   slab(x,X,floor,13.37,-248.65,-248.63,red,'wall')
   for(const p of [x,X])if(p<13.56)slab(p-.01,p+.01,floor,13.37,-249.05,-248.65,red,'wall')
 }
 slab(3.7,3.78,14.42,16.6,-248.99,-248.85,oxide,'iron')
 beam([5.47,16.65,-248.91],[5.32,15.94,-248.97],.051,oxide,'iron',4,true)
 // Missing render reveals darker aggregate in the face of the piers.
 for(const [x,y,w,h] of [[3.53,13.81,.085,.39],[6.82,13.7,.08,.19],[9.94,14,.067,.22],[13.39,13.39,.074,.18]]){
   face([[x-w,y,-248.641],[x+.3*w,y-h,-248.641],[x+.42*w,y-.18*h,-248.641],
     [x+w,y+.57*h,-248.641],[x+w*.51,y+h,-248.641],[x-w*.75,y+.32*h,-248.641]],shadow,'wall')
   for(let j=0;j<9;j++){
     const u=x+r(-.55,.6)*w,v=y+r(-.21,.58)*h
     face([[u-.012,v,-248.636],[u+.011,v-.012,-248.636],[u+.004,v+.025,-248.636]],j%3?0xb3aa9b:0x6d665a,'iron')
   }
 }
 // The conduit follows the return into the far wall. Unpowered twin tubes
 // use shaded geometry so the room stays dark after sunset.
 const pipe=[[3.25,ceiling,-248.5],[3.25,17.28,-248.5],[10.95,17.28,-248.5],
   [11.75,17.83,-248.5],[13.35,17.83,-248.5],[13.35,floor,-248.5]]
 line(pipe,.167,red)
 for(const [x,y] of [[3.56,17.28],[7.4,17.28],[10.93,17.28],[11.8,17.83],[12.92,17.83]])
   slab(x,x+.09,y-.15,y+.15,-248.67,-248.35,steel,'iron')
 for(const y of [13.49,15.56,17.7])slab(13.2,13.56,y,y+.09,-248.65,-248.35,steel,'iron')
 for(const x of [3.56,8.95]){
   for(const z of [-244.73,-241.98]){
     beam([x,ceiling,z],[x,17.86,z],.023,steel)
     slab(x-.26,x+.26,17.7,17.91,z-.043,z+.043,oxide,'iron')
   }
   slab(x-.26,x+.26,17.85,17.92,-244.76,-241.95,steel,'iron')
   for(const u of [x-.134,x+.134]){
     beam([u,17.772,-244.7],[u,17.772,-242],.059,0xc4beaa,'prop',8)
     for(const z of [-244.71,-242.085])beam([u,17.772,z],[u,17.772,z+.092],.067,0x847260,'iron',8)
   }
 }
 // Loose shards catch the sky along both sills. Keep most of the floor bare.
 for(let i=0;i<106;i++){
   const ledge=i%5===0,byBooth=ledge||i%4!==0,y=ledge?14.428:13.212
   const x=byBooth?r(3.68,13.23):r(1.64,11.19)
   const z=ledge?r(-248.83,-248.67):byBooth?r(-248.58,-247.92):r(-241.49,-240.23)
   const s=r(.027,.116),a=[x-s,y,z-s*.18],b=[x+s*.23,y+.009,z+s*.5],c=[x+s,y,z-s*.29]
   face([a,b,c],mul(glass,r(.57,1.15)),'iron')
   face([a,b,[b[0],y-.006,b[2]],[a[0],y-.006,a[2]]],0xc2d9e0,'iron')
 }
 // Concrete shed from the exposed rebar in the east wall.
 for(let i=0;i<36;i++){
   const x=r(11.74,13.4),z=r(-245.17,-241.76),s=r(.032,.16)
   const rim=[[x-s,floor,z],[x-s*.31,floor,z+s*.76],[x+s,floor,z],[x+s*.3,floor,z-s*.62]]
   for(let j=0;j<4;j++)face([rim[j],rim[(j+1)%4],[x,floor+s*.56,z]],j%3?bone:shadow,'wall')
 }
}

// Drop the wire mesh at the fractured edges instead of spanning the gap.
function brokenPane({face,beam,mul},r,l,h,bay){
 for(const top of [true,false]){
   const y=top?16.6:14.44,s=top?-1:1
   const pt=(x,d,z=-248.91)=>[x,y+s*d,z]
   const depth=j=>!top&&(j>3&&j<12)?0:r(.055,.23)*(top?2:1)*(j%2?1.37:.67)
   let u=depth(0)
   for(let i=1;i<=16;i++){
     const a=l+(i-1)*(h-l)/16,b=l+i*(h-l)/16,v=depth(i)
     if(u||v){
       const q=[pt(a,0),pt(b,0),pt(b,v),pt(a,u)]
       if(!v)q.splice(2,1)
       if(!u)q.pop()
       face(q,mul(glass,.67+bay*.08),'iron')
       face(q.reverse(),mul(glass,.61+bay*.08),'iron')
       beam(pt(a,u),pt(b,v),.009,0xd1e4ed)
       // Each diagonal starts at a whole wire pitch on the top frame.
       if(top)for(const d of [-1,1]){
         const w=1.45*d
         for(let j=-3;j<=3;j++){
           const x=a+(b-a)*j
           const p=u-(a-x)*w,q=v-(b-x)*w
           if(p<0&&q<0)continue
           const x0=Math.max(p<0?a+(b-a)*p/(p-q):a,d>0?x:a)
           const x1=Math.min(q<0?a+(b-a)*p/(p-q):b,d<0?x:b)
           if(x1-x0<.001)continue
           const wire=(p,o)=>pt(p,(p-x)*w+o,-248.903)
           face([wire(x0,0),wire(x0,.01),wire(x1,.01),wire(x1,0)],0xb6c6c8,'iron')
         }
       }
     }
     u=v
   }
 }
}

// One missing seat and a loose end bracket expose the twin steel rails.
function bench(solid,k){
 for(const x of [4.39,7.31]){
   solid?.(x-.1,x+.1,floor,13.62,-240.79,-240.56,{cameraPass:true})
   k?.slab(x-.15,x+.15,floor,13.26,-240.9,-240.41,steel,'iron')
   k?.slab(x-.083,x+.083,13.26,13.62,-240.79,-240.56,steel,'iron')
 }
 solid?.(3.98,7.8,13.5,13.64,-240.87,-240.42,{cameraPass:true})
 for(const z of [-240.82,-240.57])k?.slab(3.98,7.8,13.51,13.62,z,z+.098,oxide,'iron')
 for(const [x,c,lean] of [[3.78,0x49627d,.23],[5.58,blue,0],[6.48,0x476486,0],[7.38,0x405773,0]]){
   solid?.(x-.41,x+.41,13.56,13.73,-241.11,-240.44,{cameraPass:true})
   solid?.(x-.41,x+.41,13.73,14.33,-240.52,-240.22,{cameraPass:true})
   if(!k)continue
   const bracket=lean?x+.32:x
   k.slab(bracket-.056,bracket+.056,13.61,13.68,-240.89,-240.48,steel,'iron')
   const point=(u,v,z)=>[x+u,13.66+v+lean*(u-.34),z]
   const profile=[[.048,-241.11],[.105,-241.04],[.068,-240.55],[.15,-240.49],[.69,-240.31],[.66,-240.22],[.013,-240.44],[-.025,-241.09]]
   for(let i=0;i<profile.length;i++){
     const a=profile[i],b=profile[(i+1)%profile.length]
     k.face([point(-.41,...a),point(-.41,...b),point(.41,...b),point(.41,...a)],k.mul(c,i>4?.55:1),'iron')
   }
   for(const d of [-1,1]){
     const p=profile.map(a=>point(d*.41,...a))
     const tris=[[0,1,7],[7,1,2],[7,2,6],[6,2,3],[6,3,4],[6,4,5]]
     k.face(p,k.mul(c,.7),'iron',d>0?tris:tris.map(t=>t.reverse()))
     const u=d*.38
     k.face([point(u,.11,-241.042),point(u*.71,.11,-241.042),point(u,.1,-240.9)],0x988a76,'iron',[[0,1,2],[0,2,1]])
     k.face([point(u,.69,-240.316),point(u*.85,.69,-240.316),point(u,.56,-240.361)],0x968975,'iron',[[0,1,2],[0,2,1]])
   }
 }
}
