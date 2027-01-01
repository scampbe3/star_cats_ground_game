import {terminalTracks} from '../station-tracks.js'
import {footbridge} from './footbridge.js'
import {platformRoof} from './platform-roof.js'
import {fallenSpan} from './fallen-span.js'
// Both surviving ends are level with the tram threshold.
// Only the two approaches to the platform follow the changing shore.
import {handrail as guard} from '../incline.js'
import {ground,coastEdge,cloudPath} from '../heights.js'
import {deckY} from './levels.js'

const trackY=deckY-.44
const piers=[-97,-81,-66,-48,-34,-25.3,-4.7,8]
const brokenEnds=[[-105,-1],[-24,1],[-6,-1],[14,1]]

// Average the strip between the coast path and cliff lip over 24 m.
// This rejects small bumps in the meadow and the crenellated rock edge.
// Limit the steep north shoulder to 1 in 10 and ease the first six metres
// out of the level stop. Coordinates here describe the top of the steel.
function shore(z){
 let total=0
 for(let s=z-12;s<=z+12;s+=2){
   const x=cloudPath(s),dx=(coastEdge(s)-2-x)/5
   for(let i=0;i<=5;i++)total+=ground(x+dx*i,s)
 }
 return total/78
}
const shoreAtStop=shore(-57)
function grade(z){
 const d=Math.max(0,-69-z,z+45)
 if(!d)return trackY
 const bound=.1*(d<6?d*d/12:d-3)
 return trackY+Math.min(bound,Math.max(-bound,shore(z)-shoreAtStop))
}
// Short chords give identical crests on the mesh, guard rails and foot
// contacts. There are no colliders or longitudinal faces in the lost span.
const spans=[
  [...Array.from({length:13},(_,i)=>-105+i*3),...Array.from({length:8},(_,i)=>-45+i*3)],
  Array.from({length:9},(_,i)=>-6+i*2.5)
].map(zs=>zs.map(z=>[z,grade(z)]))
export function railHeight(z){
 for(const span of spans){
   if(z<span[0][0]||z>span.at(-1)[0])continue
   for(let i=1;i<span.length;i++){
     const [a,y]=span[i-1],[b,Y]=span[i]
     if(z<=b)return y+(Y-y)*(z-a)/(b-a)
   }
 }
 return NaN
}

const stone=0xdacdb3, cap=0xffedce, dark=0x26393c, red=0xc8452e, brass=0xffb435
const cream=0xffefcf, teak=0xa46739, teal=0x15565b, glass=0x214650, steel=0x819595

function track(solid,k){
 for(const span of spans){
   const first=span[0][0],last=span.at(-1)[0]
   for(let i=1;i<span.length;i++){
     const [n,y]=span[i-1],[s,Y]=span[i],stop=n===-69
     if(solid){
       function surface(x,w,base,top){
         // Sample the same surface on either side of the capsule overlap.
         const slope=(_,z)=>railHeight(Math.max(first,Math.min(last,z)))+top
         solid(x-w/2,x+w/2,Math.min(y,Y)+base,Math.max(y,Y)+top,n,s,{step:true,incline:slope})
       }
       surface(42,5.3,-1.41,-.43)
       surface(42,2.51,-.43,-.265)
       for(const d of [-1,1]){
         surface(42+d*2.43,.44,-.48,-.14)
         surface(42+d*.735,.18,-.28,0)
         if(!stop||d>0){
           const x=42+d*2.495
           guard(solid,[x,y+.93,n],[x,Y+.93,s])
         }
       }
       continue
     }
     // Shear the ends vertically so successive cross-sections meet flush.
     function strip(x,w,lo,hi,color,mat='iron'){
       const l=x-w/2,r=x+w/2
       const a=[l,y+lo,n],b=[r,y+lo,n],c=[r,y+hi,n],d=[l,y+hi,n]
       const e=[l,Y+lo,s],f=[r,Y+lo,s],g=[r,Y+hi,s],h=[l,Y+hi,s]
       const side=p=>k.face(p,color,mat)
       side([h,g,c,d]);side([a,b,f,e]);side([a,e,h,d]);side([f,b,c,g])
       if(i===1)side([b,a,d,c])
       if(i===span.length-1)side([e,f,g,h])
     }
     strip(42,5.3,-1.28,-.48,stone,'shell')
     strip(42,3.84,-1.41,-1.17,dark)
     strip(42,3.77,-.49,-.43,0x706657)
     for(const d of [-1,1]){
       strip(42+d*.735,.14,-.28,-.12,dark)
       strip(42+d*.735,.18,-.12,0,steel)
       strip(42+d*2.65,.025,-.705,-.535,red)
       strip(42+d*2.43,.44,-.48,-.14,cap)
       if(stop&&d<0)continue
       const x=42+d*2.495,count=Math.ceil((s-n)/3)
       strip(x,.058,.311,.369,dark)
       strip(x,.106,.872,.978,brass)
       for(let j=0;j<=count;j++){
         if(!j&&i>1&&!(d<0&&n===-45))continue
         const z=n+(s-n)*j/count,h=y+(Y-y)*j/count
         k.slab(x-.041,x+.041,h-.14,h+.92,z-.041,z+.041,dark,'iron')
       }
     }
   }
   if(!k)continue
   // Continuous sleeper pitch across changes of grade.
   for(let z=first+.55;z<last-.12;z+=.95){
     const h=railHeight(z)
     k.slab(40.745,43.255,h-.446,h-.265,z-.12,z+.12,0x9b8268,'iron')
   }
 }
}

export function railway(solid,k,ivy){
 k?.group('clockRail')
 track(solid,k)
 footbridge(solid,k)
 fallenSpan(solid,k)
 parkedTram(solid,k,42,deckY,-57)
 terminalTracks(solid,k,railHeight(-105),railHeight(14),parkedTram)
 platformRoof(solid,k,ivy)
 if(solid){
   solid(35.5,40.6,deckY-1.4,deckY,-69,-45,{step:true})
   for(const d of [-1,1]){
     const z=-57+1.92*d,q=-57+11.92*d,h=deckY+1.08
     guard(solid,[35.58,h,z],[35.58,h,q])
     guard(solid,[35.58,h,q],[40.5,h,q])
   }
   for(const [a,b] of [[-69,-64.33],[-49.67,-45]])solid(40.56,40.98,deckY-.94,deckY-.33,a,b,{step:true})
   for(const z of piers){
     const x=z===-66||z===-48?39.9:42
     solid(x-.95,x+.95,-15,railHeight(z)-.96,z-1,z+1)
   }
   return
 }
 function box(group,x,y,z,w,h,d,c){
   k.slab(x-w*.5,x+w*.5,y-h*.5,y+h*.5,z-d*.5,z+d*.5,c,h===.14?'floor':c===0xffdb74||c===0xffd689?'lit':w>1&&d>1&&h>.3?'shell':'iron')
 }
 function bar(g,a,b,w,c){k.beam(a,b,w*.7071,c,w>1?'shell':'iron',4,true)}
  const deck=(x,y,z,w,h,d,c)=>box('rail',x,y,z,w,h,d,c);
  const beam=(a,b,w,c)=>bar('rail',a,b,w,c);

  function handrail(group, x1,z1, x2,z2, surface) {
    const n=Math.ceil(Math.hypot(x2-x1,z2-z1)/2.65);
    for(let i=0;i<=n;i++)
      box(group,x1+(x2-x1)*i/n,surface+.53,z1+(z2-z1)*i/n,.082,1.06,.082,dark);
    for (const [h,w,c] of [[.48,.058,dark],[1.065,.106,brass]])
      bar(group,[x1,surface+h,z1],[x2,surface+h,z2],w,c);
  }

  for(const [z,d] of brokenEnds){
    const h=railHeight(z)
    for(const x of [41.265,42.735])
      beam([x,h-.14,z],[x+.04*d,h-.27,z+d*.7],.13,dark)
    for(let i=0;i<7;i++){
      const x=40.15+.58*i
      beam([x,h-.51,z],[x+.15,h-.87+(i%3)*.12,z+d*(.57+.22*(i%4))],.052,0x823e2b)
    }
  }
  // Keep each footing in the sea. Only the stem length and the height
  // of its fork change as the rails climb towards the headlands.
  for(const z of piers){
    const h=railHeight(z)
    const wide=z===-66||z===-48
    const outer=wide?35.95:40.15
    const x=(outer+43.85)/2
    const foot=-15.5,top=h-6.54
    deck(x,(foot+top)/2,z,1.72,top-foot,1.9,stone)
    deck(x,-13.76,z,2.12,2.14,2.3,0x7e9685)
    deck(x,h-6.79,z,1.88,.53,2.02,cap)
    deck(x,h-1.30,z,43.85-outer+.84,.70,2.14,stone)
    for(const tip of [outer,43.85]){
      beam([x,h-6.77,z],[tip,h-1.38,z],1.42,stone)
      for(const f of [-1,1]){
        const zz=z+f*.721
        beam([x,h-6.68,zz],[tip,h-1.56,zz],.29,red)
      }
    }
  }
  for (const d of [-1,1]) {
    handrail('rail',35.58,-57+d*2,35.58,-57+d*11.91,deckY);
    handrail('rail',35.58,-57+d*11.91,40.48,-57+d*11.91,deckY);
  }
  deck(38.05,deckY-.76,-57,5.1,1.24,24,stone);
  deck(38.05,deckY-.07,-57,5.11,.14,24.01,cap);
  deck(35.494,deckY-.37,-57,.025,.15,24,red);
  deck(40.24,deckY+.012,-57,.2,.024,23.8,brass);

  // A low kerb below the platform lets Rose step back from the track.
  for(const [a,b] of [[-69,-64.33],[-49.67,-45]])deck(40.77,deckY-.63,(a+b)/2,.42,.60,b-a,dark)
}

// Open doors face local -X. The Arena berth turns the whole carriage,
// including its collision volumes and cabin fittings, a quarter turn.
function parkedTram(solid,k,cx,platform,cz,crosswise=false){
 const pt=([x,y,z])=>crosswise?[cx+z,platform+y-.52,cz-x]:[cx+x,platform+y-.52,cz+z]
 if(solid){
   const body=(x,X,y,Y,a,b,flags)=>crosswise
     ?solid(cx+a,cx+b,platform+y,platform+Y,cz-X,cz-x,flags)
     :solid(cx+x,cx+X,platform+y,platform+Y,cz+a,cz+b,flags)
   body(-1.32,1.32,-.23,.084,-7.22,7.22,{step:true})
   // The gold doorstep projects past the body to meet the platform lip.
   body(-1.495,-1.18,-.105,.065,-.84,.84,{step:true})
   body(-1.32,1.32,2.57,2.89,-6.55,6.55)
   body(1.22,1.35,.08,2.64,-7.25,7.25)
   for(const [a,b] of [[-7.25,-.91],[.91,7.25]]){
     body(-1.35,-1.18,.02,2.57,a,b)
     for(const x of [-1.17,.55])body(x,x+.62,.08,.72,a<0?-5.8:2,a<0?-2:5.8,{cameraPass:true})
   }
   for(const z of [-7.21,7.21])body(-1.32,1.32,0,2.74,z-.22,z+.22)
   for(const z of [-6.55,6.55])body(-1.23,1.23,0,1.25,z-.47,z+.47)
   return
 }
 function b(x,y,z,w,h,d,c){
   const [a,v,t]=pt([x,y,z]),u=(crosswise?d:w)*.5,r=(crosswise?w:d)*.5
   const lamp=c===0xffdb74||c===0xffd689
   if(crosswise&&lamp)c=0x565954
   k.slab(a-u,a+u,v-h*.5,v+h*.5,t-r,t+r,c,lamp&&!crosswise?'lit':w>1&&d>1&&h>.3?'shell':'iron')
 }
 const face=(pts,c)=>{
   const q=pts.map(pt)
   k.face(q,c,'iron')
   k.face(q.reverse(),c,'iron')
 }
 const line=(a,d,w,c)=>k.beam(pt(a),pt(d),w*.7071,c,'iron',4,true)
 function cyl(x,y,z,r,w,c,axis,n){
   const q=d=>pt([x+(axis==='x'?d:0),y,z+(axis==='z'?d:0)])
   k.beam(q(-w*.5),q(w*.5),r,c,'iron',n,true)
 }
  b(0,.44,0,2.48,.24,14.18,dark);
  b(0,.565,0,2.5,.078,13.35,0xb99365);
  b(0,3.30,0,2.62,.24,12.96,cream);
  b(0,3.13,0,2.57,.15,12.94,dark);
  b(0,3.04,0,.40,.046,12.20,0xffd689);
  b(0,.27,0,2.19,.17,6.58,dark);
  for (const d of [-1,1]) {
    b(1.303,1.8,d*.475,.09,2.65,.95,teal);
    b(1.353,2.19,d*.459,.02,1.5,.71,glass);
    b(1.24,2.19,d*.459,.02,1.5,.71,glass);
    for(const x of [-1,1]){
       line([.73*x,3,1*d],[.73*x,3,6*d],.07,brass)
       for(const z of [2.6,3.7,4.8,5.9]){
         line([.73*x,3,z*d],[.73*x,2.67,z*d],.03,dark)
         for(const s of [-1,1])line([.73*x,2.67,z*d],[.73*x,2.45,z*d+s*.115],.032,brass)
         line([.73*x,2.45,z*d-.115],[.73*x,2.45,z*d+.115],.032,brass)
       }
    }
    b(0,3.56,d*4.02,1.85,.31,2.66,0xb9ac94);
    b(0,3.57,d*5.359,1.60,.213,.026,dark);
    for(let j=-1;j<=1;j++)b(0,3.57+j*.063,d*5.38,1.49,.02,.035,steel);
    for(const x of [-.929,.929]){
      b(x,3.56,d*4.02,.028,.236,2.36,dark);
      for(let j=-1;j<=1;j++)b(x*1.012,3.56+j*.066,d*4.02,.035,.022,2.3,steel);
    }
    b(0,3.722,d*4.02,1.46,.06,2.32,dark);
    for(let i=-2;i<=2;i++) b(0,3.76,d*4.02+i*.39,1.35,.04,.08,steel);
    b(0,.38,4.73*d,1.94,.38,3.04,dark);
    for(const s of [-1,1]) {
      for(const offset of [-.84,.84]) {
        cyl(s*.89,.4,d*4.73+offset,.345,.37,dark,'x',16);
        cyl(s*1.085,.4,d*4.73+offset,.203,.045,steel,'x',16);
      }
      const side=(x,pts,c)=>face(pts.map(([z,y])=>[s*x,y,d*z]),c);
      side(1.32,[[.88,.46],[7.26,.46],[7.55,.88],[7.38,1.45],[.88,1.45]],cream);
      side(1.32,[[.88,3.09],[6.56,3.09],[6.48,3.24],[.88,3.24]],cream);
      side(1.33,[[.89,.46],[7.26,.46],[7.55,.88],[.89,.88]],dark);
      side(1.334,[[.89,.83],[7.54,.83],[7.46,1.34],[.89,1.34]],red);
      side(1.338,[[.89,1.42],[7.37,1.42],[7.04,1.62],[.89,1.62]],glass);
      side(1.341,[[3.39,1.445],[3.6,1.445],[3.36,3.125],[3.15,3.125]],cream);
      side(1.344,[[5.8,1.445],[6.0,1.445],[5.35,3.125],[5.15,3.125]],cream);
      side(1.348,[[3.96,1.61],[4.19,1.61],[4.65,2.98],[4.42,2.98]],0x42656a);
      // The truck fairing sits proud of the dark skirt below each red band.
      side(1.358,[[3.15,.45],[3.41,.77],[6.09,.77],[6.31,.45]],0x454c48);
      b(1.33*s,.65,4.73*d,.084,.068,2.60,dark);
      for(const f of [-.84,.84]){
        cyl(s*1.27,.4,d*4.73+f,.31,.105,dark,'x',16);
        cyl(s*1.335,.4,d*4.73+f,.188,.038,steel,'x',16);
        cyl(s*1.36,.4,d*4.73+f,.115,.048,0x54483f,'x',12);
      }
      b(s*1.322,3.19,d*3.665,.04,.079,5.65,brass);
      b(s*1.301,1.8,d*.98,.122,2.71,.26,teal);
      b(s*1.306,1.82,d*1.51,.1,2.6,.86,teal);
      b(s*1.362,2.14,d*1.52,.022,1.53,.65,glass);
      b(s*1.393,1.57,d*1.18,.08,.68,.05,brass);
      for(const y of [1.25,1.89])b(s*1.37,y,d*1.18,.137,.06,.08,brass);
      b(s*1.21,.5,d*.42,.57,.17,.84,brass);
      b(s*.84,.76,d*3.92,.63,.32,3.71,dark);
      for(let i=0;i<5;i++){
        const z=d*(2.44+.74*i)
        b(s*.84,1.025,z,.63,.216,.702,teak);
        b(s*1.035,1.37,z,.135,.52,.701,teak);
        b(s*.983,1.631,z,.08,.04,.704,brass);
      }
      b(s*1.12,1.24,d*3.92,.15,.86,3.71,teak);
      b(s*.58,1.79,d*1.64,.05,2.49,.05,brass);
      side(1.35,[[7.06,1.37],[7.46,1.37],[7.38,1.79],[6.48,3.24],[6.19,3.24]],cream);
      side(1.347,[[1.83,2.98],[6.43,2.98],[6.38,3.09],[1.83,3.09]],dark);
      side(1.346,[[1.89,2.98],[2.68,2.98],[2.54,2.78],[2.37,2.91],[2.16,2.57],[2.11,2.79]],glass);
      b(s*1.223,1.42,d*3.96,.08,.13,3.82,dark);
    }
    const front=(z0,y0,z1,y1,c)=>face([[-1.32,y0,d*z0],[1.32,y0,d*z0],[1.32,y1,d*z1],[-1.32,y1,d*z1]],c);
    front(7.26,.46,7.55,.88,dark);
    front(7.55,.88,7.38,1.79,cream);
    front(7.38,1.79,6.57,3.105,glass);
    front(6.57,3.105,6.48,3.24,cream);
    b(0,1.00,6.55*d,2.46,.85,.94,teal);
    b(0,1.46,6.55*d,2.47,.08,.95,dark);
    b(0,1.62,6.64*d,1.48,.28,.46,steel);
    b(0,1.62,6.38*d,1.36,.18,.06,dark);
    for(let i=-3;i<=3;i++)b(.165*i,1.62,6.344*d,.105,.058,.016,i%2?brass:0x549783);
    for(const s of [-1,1]){
      line([s*1.245,1.78,d*7.373],[s*1.245,3.19,d*6.52],.171,cream);
      line([s*.56,1.75,d*7.47],[s*.28,2.41,d*7.051],.038,steel);
      line([s*.3,2.1,d*7.25],[s*.27,2.84,d*6.79],.045,dark);
    }
    for(const [x,y,X,Y] of [[-.5,2.57,-.21,2.43],[-.21,2.43,.16,2.82],[-.21,2.43,-.32,2.13],[.16,2.82,.12,3.09],[.16,2.82,.45,2.81]])
      line([x,y,(8.562-.622*y)*d],[X,Y,(8.562-.622*Y)*d],.012,0xa4ccc9);
    front(6.48,3.24,6.48,3.42,cream);
    face([[-1.18,3.105,6.59*d],[1.18,3.105,6.59*d],[1.18,1.79,7.404*d],[-1.18,1.79,7.404*d]],glass);
    face([[-1.18,1.79,7.404*d],[1.18,1.79,7.404*d],[0,1.17,7.53*d]],glass);
    for (const s of [-1,1]) {
      face([[0,1.00,7.557*d],[s*1.32,1.69,7.428*d],[s*1.32,1.94,7.326*d],[0,1.24,7.516*d]],red);
      b(s*.93,1.094,d*7.54,.55,.23,.08,dark);
      b(s*.93,1.094,d*7.59,.415,.113,.025,0xffdb74);
      line([s*.47,1.79,d*7.418],[s*.44,3.096,d*6.616],.049,dark);
    }
    cyl(0,1.111,d*7.56,.14,.07,brass,'z',18);
  }
}
