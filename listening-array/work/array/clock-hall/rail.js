// East is +X. All walking surfaces line up at the +14 m gallery datum.
import {handrail as guard} from '../incline.js'
export function railway(solid,k){
 if(solid){
   solid(11,35.5,13.4,14,-59,-55,{step:true})
   solid(35.5,40.6,12.6,14,-69,-45,{step:true})
   for(const d of [-1,1]){
     const z=-57+1.92*d,q=-57+11.92*d
     guard(solid,[11,15.08,z],[35.58,15.08,z])
     guard(solid,[35.58,15.08,z],[35.58,15.08,q])
     guard(solid,[35.58,15.08,q],[40.5,15.08,q])
   }
   for(const z of [-65.8,-61.4,-52.6,-48.2])solid(35.96,36.34,14,18,z-.16,z+.16,{cameraPass:true})
   solid(35.8,40.5,17.82,18.17,-65.92,-48.08)
   for(const [n,s] of [[-105,-24],[-6,14]]){
     solid(39.35,44.65,12.28,13.13,n,s,{step:true})
     solid(40.75,43.25,13.13,13.295,n,s,{step:true})
     for(const x of [39.57,44.43])solid(x-.22,x+.22,13.08,13.42,n,s,{step:true})
     if(n< -90)for(const [a,b] of [[-69,-64.33],[-49.67,-45]])solid(40.56,40.98,13.06,13.67,a,b,{step:true})
     for(const x of [41.265,42.735])solid(x-.08,x+.08,13.295,13.56,n,s,{step:true})
     guard(solid,[44.49,14.49,n],[44.49,14.49,s])
     for(const [a,b] of n<-90?[[n,-69],[-45,s]]:[[n,s]])guard(solid,[39.51,14.49,a],[39.51,14.49,b])
   }
   const body=(x,X,y,Y,a,b,flags)=>solid(42+x,42+X,14+y,14+Y,-57+a,-57+b,flags)
   body(-1.32,1.32,-.23,.084,-7.22,7.22,{step:true})
   body(-1.32,1.32,2.57,2.89,-6.55,6.55)
   body(1.22,1.35,.08,2.64,-7.25,7.25)
   for(const [a,b] of [[-7.25,-.91],[.91,7.25]]){
     body(-1.35,-1.18,.02,2.57,a,b)
     for(const x of [-1.17,.55])body(x,x+.62,.08,.72,a<0?-5.8:2,a<0?-2:5.8,{cameraPass:true})
   }
   for(const z of [-7.21,7.21])body(-1.32,1.32,0,2.74,z-.22,z+.22)
   for(const z of [-6.55,6.55])body(-1.23,1.23,0,1.25,z-.47,z+.47)
   for(const z of [-97,-81,-66,-48,-34,-24,-6,8]){const x=z===-66||z===-48?39.9:42;solid(x-.95,x+.95,-15,12.6,z-1,z+1)}
   return
 }
 k.group('clockRail')
 function box(group,x,y,z,w,h,d,c){
   k.slab(x-w*.5,x+w*.5,y-h*.5,y+h*.5,z-d*.5,z+d*.5,c,group==='bridge'&&w===24.5&&h===.60||h===.14?'floor':c===0xffdb74||c===0xffd689?'lit':w>1&&d>1&&h>.3?'shell':'iron')
 }
 function bar(g,a,b,w,c){k.beam(a,b,w*.7071,c,w>1?'shell':'iron',4,true)}
 function poly(g,pts,c){k.face(pts,c,'iron');k.face(pts.slice().reverse(),c,'iron')}
 function cyl(g,x,y,z,r,w,c,axis,n){
   const q=d=>[x+(axis==='x'?d:0),y,z+(axis==='z'?d:0)]
   k.beam(q(-w*.5),q(w*.5),r,c,'iron',n,true)
 }

  const stone=0xdacdb3, cap=0xffedce, dark=0x26393c, red=0xc8452e, brass=0xffb435;
  const cream=0xffefcf, teak=0xa46739, teal=0x15565b, glass=0x214650, steel=0x819595;
  const deck=(x,y,z,w,h,d,c)=>box('rail',x,y,z,w,h,d,c);
  const beam=(a,b,w,c)=>bar('rail',a,b,w,c);

  function handrail(group, x1,z1, x2,z2, surface) {
    const n=Math.ceil(Math.hypot(x2-x1,z2-z1)/2.65);
    for(let i=0;i<=n;i++)
      box(group,x1+(x2-x1)*i/n,surface+.53,z1+(z2-z1)*i/n,.082,1.06,.082,dark);
    for (const [h,w,c] of [[.48,.058,dark],[1.065,.106,brass]])
      bar(group,[x1,surface+h,z1],[x2,surface+h,z2],w,c);
  }

  // The lost span has real, disconnected deck ends. The supports sit just back
  // from the breaks, rather than extending a deck face through the water gap.
  for (const [lo,hi] of [[-105,-24],[-6,14]]) {
    const z=(lo+hi)/2, len=hi-lo;
    deck(42,12.68,z,5.3,.8,len,stone);
    deck(42,12.27,z,3.84,.24,len,dark);
    deck(42,13.10,z,3.77,.06,len,0x706657);
    for (let k=lo+.55;k<hi-.1;k+=.95) deck(42,13.21,k,2.51,.17,.24,0x9b8268);
    for (const d of [-1,1]) {
      deck(42+d*.735,13.42,z,.14,.28,len,dark);
      deck(42+d*.735,13.544,z,.18,.04,len,steel);
      deck(42+d*2.65,12.94,z,.025,.17,len,red);
      deck(42+d*2.43,13.25,z,.44,.34,len,cap);
    }
    handrail('rail',44.495,lo,44.495,hi,13.42);
    for (const [a,b] of lo===-105 ? [[lo,-69],[-45,hi]] : [[lo,hi]])
      handrail('rail',39.505,a,39.505,b,13.42);
  }
  for (const [z,d] of [[-24,1],[-6,-1],[-105,-1],[14,1]]) {
    for (const x of [41.265,42.735])
      beam([x,13.42,z],[x+.04*d,13.29,z+d*.7],.13,dark);
    for (let i=0;i<7;i++) {
      const x=40.15+.58*i;
      beam([x,13.05,z],[x+.15,12.69+(i%3)*.12,z+d*(.57+.22*(i%4))],.052,0x823e2b);
    }
  }
  for (const z of [-97,-81,-66,-48,-34,-24,-6,8]) {
    const wide=z===-66 || z===-48;
    const outer=wide?35.95:40.15;
    const x=(outer+43.85)/2;
    deck(x,-4.24,z,1.72,22.52,1.9,stone);
    deck(x,-13.76,z,2.12,2.14,2.3,0x7e9685);
    deck(x,6.77,z,1.88,.53,2.02,cap);
    deck(x,12.26,z,43.85-outer+.84,.70,2.14,stone);
    for(const tip of [outer,43.85]) {
      beam([x,6.79,z],[tip,12.18,z],1.42,stone);
      for (const f of [-1,1]) {
        const zz=z+f*.721;
        beam([x,6.88,zz],[tip,12,zz],.29,red);
      }
    }
  }
  // Bridge meets the landward edge of the platform. The railings are split
  // exactly where the two walking surfaces meet.
  box('bridge',23.25,13.70,-57,24.5,.60,4,stone);
  for (const d of [-1,1]) {
    box('bridge',23.25,13.22,-57+d*1.58,24.5,.38,.38,dark);
    box('bridge',23.25,13.64,-57+d*2,24.5,.14,.018,red);
    handrail('bridge',11,-57+d*1.91,35.58,-57+d*1.91,14);
    handrail('rail',35.58,-57+d*2,35.58,-57+d*11.91,14);
    handrail('rail',35.58,-57+d*11.91,40.48,-57+d*11.91,14);
  }
  deck(38.05,13.24,-57,5.1,1.24,24,stone);
  deck(38.05,13.93,-57,5.11,.14,24.01,cap);
  deck(35.494,13.63,-57,.025,.15,24,red);
  deck(40.24,14.012,-57,.2,.024,23.8,brass);
  // Cantilevered glass canopy with an open centre bay at the bridge landing.
  for(const z of [-65.8,-61.4,-57,-52.6,-48.2]) {
    if (z!==-57) {
      deck(36.15,16,z,.18,4,.18,red);
      deck(36.15,14.24,z,.37,.48,.37,stone);
      beam([36.15,16.78,z],[37.54,17.94,z],.14,red);
    }
    beam([35.8,18.04,z],[40.45,17.84,z],.14,red);
  }
  for(let i=0;i<9;i++) {
    const z=-65.8+2.2*i;
    beam([35.77,18.13,z],[40.48,17.93,z],.085,teal);
    if(i===8) break;
    const pane=(a,b)=>[35.8+4.65*a,18.12-.2*a,z+2.2*b]
    if(i===1||i===4||i===7){
      const edge=[pane(.08,0),pane(.32,.36),pane(.38,.19),pane(.58,.68),pane(.71,.61),pane(.8,1)]
      for(let j=1;j<edge.length;j++)poly('rail',[pane(0,.9),edge[j-1],edge[j]],0x76a19f)
      poly('rail',[pane(1,.2),pane(1,1),pane(.88,1)],0x8cb5bd)
      k.line(edge,.034,0xc9f3ec)
    }else poly('rail',[pane(0,0),pane(1,0),pane(1,1),pane(0,1)],i%3===0?0x83b8bb:0x99c9c5);
  }
  for (const [x,y] of [[35.82,18.06],[40.44,17.86]]) deck(x,y,-57,.14,.26,17.84,teal);

  // A low kerb below the platform lets Rose step back from the track.
  for(const [a,b] of [[-69,-64.33],[-49.67,-45]])deck(40.77,13.37,(a+b)/2,.42,.60,b-a,dark)
  // Double-ended coastal tram. Local +Z and -Z are the two tapered cab ends.
  const b=(x,y,z,w,h,l,c)=>box('tram',42+x,13.48+y,-57+z,w,h,l,c);
  const pt=([x,y,z])=>[42+x,13.48+y,-57+z];
  const face=(pts,c)=>poly('tram',pts.map(pt),c);
  const line=(a,d,w,c)=>bar('tram',pt(a),pt(d),w,c);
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
        cyl('tram',42+s*.89,13.88,-57+d*4.73+offset,.345,.37,dark,'x',16);
        cyl('tram',42+s*1.085,13.88,-57+d*4.73+offset,.203,.045,steel,'x',16);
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
        cyl('tram',42+s*1.27,13.88,-57+d*4.73+f,.31,.105,dark,'x',16);
        cyl('tram',42+s*1.335,13.88,-57+d*4.73+f,.188,.038,steel,'x',16);
        cyl('tram',42+s*1.36,13.88,-57+d*4.73+f,.115,.048,0x54483f,'x',12);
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
    cyl('tram',42,14.591,-57+d*7.56,.14,.07,brass,'z',18);
  }
}

