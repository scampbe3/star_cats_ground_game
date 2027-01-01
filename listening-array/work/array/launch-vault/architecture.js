import * as T from 'three'
import {dock,field,edges,swatch,fog,weatherGLSL} from './finishes.js'

// The cross section is lofted along +X. Z measures offset from the centre aisle.
export function buildHall({lanes,glow}){
 const room=new T.Group(), pos=[], paint=[]
 room.name='Crosscut • launch vault'
 const black=dock.seal,cut=dock.dark,iron=dock.pipe,steel=dock.mantle,edge=dock.plate
 const red=dock.red,ox=dock.gateWine,brass=dock.bronze,gold=dock.trim
 const core=0xffcc46,light=dock.light,fire=0xe58a21
 // Most of the set is bilaterally symmetric.
 let flank=1
 function point(p,m,k){
   pos.push(p[0],p[1],flank*p[2])
   paint.push((m>>16)*k,(m>>8&255)*k,(m&255)*k)
 }
 function quad(a,b,c,d,m,n=m,k=1){
   point(a,m,k);point(b,m,k);point(c,n,k)
   point(a,m,k);point(c,n,k);point(d,n,k)
 }
 function wall(a,b,m,n=m,ks=[]){
  for(let i=0;i+1<a.length;i++)quad(a[i],a[i+1],b[i+1],b[i],m,n,ks[i]??1)
 }
 function sweep(path,sections,shade=[]){
  for(let i=1;i<sections.length;i++){
   const [u,v,m,n]=sections[i-1],[w,t]=sections[i]
   wall(path(u,v),path(w,t),m,n,shade)
  }
 }
 function block(x,y,z,l,h,w,m,r=1){
  const a=x-l/2,b=x+l/2,u=y-h/2,v=y+h/2,p=z-w/2,q=z+w/2
  const rim=Y=>[[a,Y,p],[b,Y,p],[b,Y,q],[a,Y,q],[a,Y,p]]
  wall(rim(u),rim(v),m,m,[r,.72*r,.55*r,1.04*r])
  quad(...rim(u).slice(0,4),m,m,.47*r)
  quad(...rim(v).slice(0,4),m,m,1.13*r)
 }
 function halo(x,y,z,w,h,t){glow(room,x,y,z*flank,w,h,t)}
 function marker(x,y,z,r){
   block(x,y,z,r*2,.49*r,.15,black)
   for(let i=-1;i<2;i++){
    block(x+i*r*.411,y,z-.09,r*.308,.218*r,.08,fire)
    block(x+i*r*.411,y+.008,z-.136,r*.256,.138*r,.03,core)
   }
   halo(x,y,z-.18,3.5*r,1.91*r,.43)
 }
 const stations=[18,47.6,77.2,106.8,136.4,166,195.6]
 const bay=29.6
 const lastPier=stations.at(-1),galleryEnd=190.49
 function sideElevation(){
  // Bent outer hull, with a full-storey clerestory recessed behind the gallery.
  const side=(y,z)=>[[4,y,z],[220,y,z]]
  sweep(side,[
    [-2,60,black],[.3,60,steel],[1,59.6,iron],[1.3,59.6,brass],[1.43,59.6,iron],
    [2,60,steel,iron],[11.8,60,cut],[12.4,59.8,edge],[12.6,59,cut],
    [13,59,black],[16,60,cut],[21.7,60,black],[23.6,59,steel],
    [24,58.8,iron,cut],[31,55,iron,steel],[39,49,steel,iron],[45.5,41,iron,steel],
    [50.5,31,steel,iron],[54.7,12.5,black],[56.5,10,iron],[57,0]
  ])
  // Seat the gallery inside the last arch. Cap both mouldings there,
  // rather than carrying their open ends through the gate reveal.
  function cornice(profile){
    sweep((y,z)=>[[4,y,z],[lastPier,y,z]],profile)
    for(let i=1;i<profile.length;i++){
      const [h,z]=profile[i-1],[y,d]=profile[i]
      if(h!==y)quad([lastPier,h,z],[lastPier,h,60],[lastPier,y,60],[lastPier,y,d],iron,cut)
    }
  }
  cornice([
    [11.55,60.1,black],[12,57.8,cut],[12.4,55.2,iron],[12.7,54.7,black],[12.8,53.7,steel],
    [13.5,52.8,edge],[13.66,52.8,brass],[13.8,52.8,cut],[14.1,52.7,ox,red],
    [14.96,52.7,brass],[15.05,52.7,steel],[15.24,52.86,edge],[15.24,60.1]
  ])
  cornice([
    [21.7,60,black],[22.2,57,iron],[22.4,55.2,steel],[22.8,54.7,brass],
    [22.93,54.7,cut],[24.3,54.7,edge],[24.58,54.7,brass],[24.77,54.7,steel],
    [25.05,55.1,iron],[25.4,58.3]
  ])
  block(4.1,18.27,56.17,.22,6.04,6.75,iron)
  block(4.1,19.76,56.17,.25,.13,6.75,brass)
  block(4.1,19.33,56.17,.25,.66,6.75,ox)
  // The final bay has a solid, full-height stop between its last
  // window mullion and the buttress, with a nested face on the walk.
  block((galleryEnd+lastPier+.1)/2,18.98,56.4,lastPier+.1-galleryEnd,7.54,7.2,iron)
  block(galleryEnd+.21,18.97,52.8,.48,7.5,.24,steel)
  block(galleryEnd+.21,18.97,52.66,.15,7.46,.046,brass)
  const recess=(d,x)=>[[0,1.62],[.64,2.26],[3.58,2.26],[4.22,1.62],
     [4.22,-1.62],[3.58,-2.26],[.64,-2.26],[0,-1.62],[0,1.62]].map(([z,y])=>
     [galleryEnd-x,18.59+y*(1+d*.42),55.96+(z-2.11)*(1+d*.45)])
  sweep(recess,[[0,.012,black],[.1,.064,ox],[.32,.069,brass],[.37,.069,steel],[.48,0]])
  for(const y of [17.27,17.63,17.99,18.35,18.71]){
    block(galleryEnd-.054,y,55.96,.099,.16,3.42,cut)
  }
  block(galleryEnd-.047,19.61,55.96,.08,.67,1.85,black)
  for(const s of [-1,0,1])block(galleryEnd-.107,19.61,55.96+.34*s,.063,.31,.15,light)
  halo(galleryEnd-.17,19.61,55.96,3,1.7,.34)
  function railing(x,length){
   block(x,16.24,53.2,length,.12,.15,0x946147)
   block(x,15.79,53.2,length,.083,.1,steel)
   block(x,16.13,53.2,length,.11,.14,black)
   for(let dx=.08;dx<length;dx+=3.17)block(x-length/2+dx,15.74,53.17,.158,1.02,.164,iron)
  }
  railing(14,8)
  for(const a of stations.slice(0,-1)){
   const x=a+bay*.5,last=a===stations.at(-2)
   // Paneled soffits, paired vents. Only the foremost pair of bays has access doors.
   block(x,7,59.92,25,9.9,.2,iron)
   const door= a===77.2
   if(door){
    const opening=(e,z)=>[[-2.26-e,0],[-2.26-e,4.64+e*.42],[-1.27-.42*e,5.65+e],[1.27+.42*e,5.65+e],[2.26+e,4.64+e*.42],[2.26+e,0]].map(([u,h])=>[x+u,h,z])
    quad([x-2.6,0,59.66],[x+2.6,0,59.66],[x+2.6,5.79,59.66],[x-2.6,5.79,59.66],ox,red)
    sweep(opening,[[-.1,59.69,black],[0,59.05,brass],[.19,59.04,steel],[.48,59.04,iron],[.78,58.92,brass],[.89,58.92,steel],[1.17,59.55,cut],[1.17,60]])
    block(x,2.65,59.53,.11,5.32,.09,light)
    block(x,2.3,59.56,4.48,.07,.08,brass)
    marker(x,6.18,58.85,1.42)
    halo(x,2,59.3,2,6,.53)
   }else{
    const ring=(e,z)=>[[-3.6-e,7.1],[-2.48-e*.4,8.26+e],[2.48+e*.4,8.26+e],[3.6+e,7.1],[2.48+e*.4,5.94-e],[-2.48-e*.4,5.94-e],[-3.6-e,7.1]].map(([u,y])=>[x+u,y,z])
    sweep(ring,[[0,59.68,black],[.2,59.36,brass],[.27,59.34,steel],[.46,59.52,iron],[.48,59.9]])
    for(let i=-2;i<=2;i++)block(x,7.1+.423*i,59.64,6.42-.75*Math.abs(i),.227,.22,black)
    block(x,7.1,59.48,1.35,2.52,.46,red)
    marker(x,7.1,59.2,.85)
   }
   for(const s of [-1,1]){
    block(x+s*9.5,6.7,59.74,.13,10.2,.23,cut)
    marker(x+s*7,.89,59.35,1.87)
    if(last){
      // The braces taper into the wall beneath the overhang.
      const bracket=(y,z)=>[[x+s*9.2-.42,y,z],[x+s*9.2+.42,y,z]]
      const profile=[[12.9,53.72,steel],[12.21,53.72,brass],[12.1,53.72,iron],[9.62,59.86]]
      sweep(bracket,profile)
      for(const j of [0,1]){
        const [a,,c,d]=profile.map(v=>bracket(...v)[j])
        quad(a,c,d,bracket(12.9,59.86)[j],cut,iron)
      }
    }else block(x+s*9.2,12.07,56.99,.79,1.71,6,iron)
    for(let i=0;i<(last&&s===1?3:4);i++){
      const xp=x+s*(1.6+i*3.17)
      block(xp,18.69,59.42,3.06,5.76,.7,0x100d1b)
      block(xp,17.59,59.035,2.94,2.26,.16,(i+Math.round(x))%3?0x2e2932:0x151521)
      block(xp,19.85,59.05,2.94,2.16,.1,(i+Math.round(x))%3?0x453538:0x201c2a)
      block(xp,18.83,58.9,3.17,.16,.41,cut)
      block(xp,20.75,58.9,2.65,.215,.13,i%3?0xf7ab61:0xac6247)
      block(xp+s*1.54,18.77,58.8,.19,6,.74,iron)
      if(i%3)halo(xp,20.8,58.52,6.7,4,.24)
    }
   }
   const end=last?galleryEnd+.05:a+bay
   railing((a+end)/2,end-a)
   for(let k=-1;k<=1;k++)marker(x+7.3*k,23.63,54.64,1.8)
   marker(x,14.47,52.63,1.54)
   const tp=(u,v)=>[x+u,25.4+v,58.3-v*.59]
   for(const s of [-1,1]){
     // Inlaid scarlet vanes on the high side walls.
     const wing=(k,r)=>[tp(s*(1.1-k),.94-k),tp(s*(11.45+k),2.75-k),tp(s*(11.45+k),5.08+k),tp(s*(1.1-k),2.63+k),tp(s*(1.1-k),.94-k)].map(([a,h,z])=>[a,h,z-r])
     sweep(wing,[[0,.5,brass],[.105,.52,cut],[.38,.25,steel],[.5,-.02]])
     quad(...wing(0,.5).slice(0,4),ox,red)
   }
  }
 }
 // Cross-arches rise from broad feet. An inner edge and a recessed red
 // spine follow the changing cross-section from the floor to the ridge.
 function arch(x,wide=1){
   const profile=[
     [0,48.4,0,1,1.26],[4,49.5,0,1,1.13],[14.2,51.1,0,1,.92],
     [23.7,50.5,.2,1,.94],[33,45.7,.56,.86,1],[41.7,36.9,.92,.56,1.1],
     [45.6,27.8,1,.31,1.02],[49.4,12,1,.135,.91],[49.4,0,1,0,.95]]
   function rib(u,d){
     // Behind the ribs, the upper galleries pass through the arch piers.
     return profile.map(([y,z,dy,dz,w])=>[x+u*w*wide,y+d*dy,
       y>=14&&y<25?Math.min(53,z+d*dz):z+d*dz])
   }
   const tint=[.8,1,1.04,1.1,.98,.85,.77,.81]
   sweep(rib,[
    [-2.7,9,cut,iron],[-2.7,6.7,steel,iron],[-2.7,4.6,edge],[-2.72,4.48,brass],
    [-2.72,4.34,cut],[-2.72,3.95,ox,red],[-2.72,1.05,cut],
    [-2.72,.79,steel],[-2.72,.48,edge],[-2.42,.06,brass],[-2.32,-.01,steel],
    [-1.8,-.03,cut],[-1.55,.21,black],[-1.49,.43,iron],[1.49,.43,cut],
    [1.55,.21,black],[1.8,-.03,steel],[2.32,-.01,brass],[2.42,.06,steel],
    [2.7,.48,edge],[2.7,1.11,ox],[2.7,4.25,iron],[2.7,9]
   ],tint)
   // Small cast details give a person-scale cue against the large buttress.
   const shoe=(y,w)=>[[x-w,y,61],[x-w,y,48.1],[x-w+.91,y,47.2],[x+w-.91,y,47.2],[x+w,y,48.1],[x+w,y,61]]
   sweep(shoe,[[0,4.9,cut],[.48,4.9,edge],[.93,4.64,brass],[1.11,4.64,iron],[2,4.44,steel],[3.25,3.36]])
   marker(x,1.59,47.13,2)
   // The long point below the gallery repeats the Crosscut dry-dock buttress.
   const fin=(y,w,z)=>[[x-w,y,z+w*.39],[x,y,z],[x+w,y,z+w*.39]]
   const fins=[[4.26,0,48.2,steel],[11.4,1.93,48.45,iron],[14.1,2.49,48.7,steel],
          [16.7,2.26,49.35,steel],[23.7,1.57,49.36]]
   for(let i=0;i<fins.length-1;i++){
     const a=fin(...fins[i]),b=fin(...fins[i+1])
     wall(a,b,fins[i][3],fins[i][3],[1,.62])
     for(const j of [0,2]){
       const inside=([u,h])=>[u,h,52.7]
       quad(a[j],inside(a[j]),inside(b[j]),b[j],cut,iron)
     }
   }
   const cap=fin(...fins[4])
   quad(cap[0],cap[1],cap[2],[x,23.7,51],steel)
   wall(fin(5,.02,48.04),fin(14.14,1.67,48.35),brass,steel,[1.12,.65])
   wall(fin(5.9,.025,47.88),fin(14.17,1.39,48.18),cut,iron,[1,.72])
   wall(fin(7.8,.025,47.76),fin(14.18,1.08,48.05),ox,red,[1,.78])
   for(const z of lanes.filter(v=>v>0)){
     const beamY=z>20?45.35:48.68
     block(x,(41.23+beamY)*.5,z,3.24,beamY-41.23+.98,2.64,iron)
     block(x-1.61,(41.23+beamY)*.5,z,.12,beamY-41.23,1.67,ox)
     block(x,41.66,z,4.1,.83,3.5,steel)
     block(x,41.52,z,4.15,.128,3.6,brass)
     if(x>195){
       block(200.3,40.8,z,5.64,5.4,5.6,iron)
       block(198.02,40.65,z,.56,5.5,5.92,steel)
       block(197.62,40.57,z,.39,4.54,5.11,black)
       block(197.45,38.08,z,.51,.25,5.74,brass)
       block(203.7,40.79,z,2.54,4,4.4,ox)
     }
   }
 }


 function skylights(){
  for(const a of stations.slice(0,-1)){
   const x=a+bay*.5
   // Chamfered roof wells alternate between furnace light and dark shutters.
   const well=(e,y)=>[[x-10-e,y,0],[x-10-e,y,5.6+e*.4],[x-6.4-.4*e,y,9.2+e],[x+6.4+.4*e,y,9.2+e],[x+10+e,y,5.6+.4*e],[x+10+e,y,0]]
   const open=a===77.2||a===136.4
   sweep(well,[
    [0,54.5,open?0xd78b46:steel,iron],[0,52,brass],[.35,51.88,cut],[.76,52,steel],[.85,52,black],
    [1,51.32,brass],[1.18,51.3,steel],[2.1,51.31,iron],[2.5,51.66,cut],[2.5,56]
   ])
   quad([x-10.2,54.48,0],[x+10.2,54.48,0],[x+10.2,54.48,9.5],[x-10.2,54.48,9.5],open?0xffce76:iron,open?0xf5a148:steel)
   for(let j=-2;j<=2;j++){
     block(x+3.53*j,54.03,4.85,.31,.65,9.86,iron)
     if(!open)block(x+3.53*j,53.6,4.35,2.98,.49,8.49,0x1b1823)
   }
   block(x,53.72,.28,21,1.06,.56,steel)
   block(x,53.72,9.25,13.7,1.08,.5,steel)
   for(const v of [13.6,26.9]){
    const hy=v===13.6?54:51
    block(x,hy,v,29.6,.78,.58,iron)
    block(x,hy-.4,v,29.6,.08,.14,brass)
   }
   for(let i=-1;i<=1;i++)block(x+i*1.09,51.24,10.8,.72,.14,.31,light)
  }
 }
 function gate(){
  // The door and its three overlapping blast reveals are sized to the four launch lanes.
  const archLine=(s,x)=>[[x,0,39.4+s],[x,21+.414*s,39.4+s],
    [x,31+s,29.4+.414*s],[x,31+s,0]]
  quad([219,-1,0],[219,-1,65],[219,57,65],[219,57,0],cut,iron)
  quad([217.8,-.1,0],[217.8,-.1,40.3],[217.8,32,40.3],[217.8,32,0],dock.wine,dock.red)
  for(let i=0;i<3;i++){
    const y=3.7+i*8.33
    const chevron=(rise,x)=>[[x,y+rise,.2],[x,y+rise+7.8,22],[x,y+rise+7.8,39.52]]
    sweep(chevron,[[-.42,217.65,black],[.08,217.41,brass],[.24,217.35,red],[.7,217.16,ox,red],[2.97,217.14,brass],[3.15,217.08,black],[3.46,217.72]])
  }
  for(let i=0;i<4;i++){
   const z=29+i*1.61
   quad([217,5.3,z],[217,5.3,z+.83],[217,7.24,z-.32],[217,7.24,z-1.15],0x975844,0xc58d60)
  }
  block(217.04,15.5,.22,.7,31,.44,0x371727)
  block(216.62,15.5,.13,.19,31,.26,fire)
  block(216.495,15.5,.073,.095,31,.146,dock.white)
  sweep(archLine,[
    [-.35,218.5,black],[0,216.93,brass],[.28,216.77,iron],[.96,216.16,black],[1,213.56,steel],[1.2,213.56,gold],[1.44,213.56,iron],
    [2.24,213.5,steel],[2.52,213.7,black],[2.52,210,red],[2.67,209.88,ox],[2.67,207.6,brass],[2.93,207.59,steel],
    [4.21,207.41,edge],[4.39,207.36,black],[4.39,203.13,steel],[4.68,202.71,brass],[5.08,202.69,edge],[6.8,202.69,steel],
    [7.6,203.37,iron],[8.9,203.37,cut],[9.25,203.7,iron],[9.25,219]
  ])
  // Overlapping crown panels draw the side galleries into the top of the gate.
  const hood=(k,x)=>[[x,1,49+k],[x,24+k*.4,49+k],[x,40.6+k,32.4+k*.4],[x,40.6+k,0]]
  sweep(hood,[[0,204,black],[.41,204,ox],[2.22,204,red],[2.82,204,brass],[3,204,steel],[4.5,205,iron],[8.7,208,cut],[8.7,218.8]])
  const cap=(d,x)=>[[x,33.64-d,0],[x,33.64-d,5+d*.5],[x,36.03,7.47+d],[x,38.47+d,5+d*.5],[x,38.47+d,0]]
  sweep(cap,[[0,201.8,brass],[.25,201.76,steel],[.64,201.76,iron],[1,202.55,cut],[1,206]])
  quad([201.88,33.65,0],[201.88,33.65,5],[201.88,38.46,5],[201.88,38.46,0],black,ox)
  quad([201.88,33.65,5],[201.88,36.04,7.48],[201.88,38.46,5],[201.88,38.46,5],black,ox)
  for(const v of [.2,1.59]){
   block(201.61,36.06,v,.4,2.21,v===.2?.4:.81,fire)
   block(201.35,36.06,v,.2,1.99,v===.2?.31:.61,core)
  }
  // Begin the folded return beyond the last full grille and window,
  // behind the terminal pier. Its 45-degree plane is x + |z| = 252.
  const corner=(h,z)=>[[191.5,h,60.5+z],[208,h,44+z]]
  sweep(corner,[[0,0,iron],[6,0,cut],[6.5,-.08,steel],[7,-.19,brass],[7.27,-.19,ox],[12,-.19,red],
   [12.3,-.19,brass],[12.57,-.19,steel],[14.4,0,iron],[23.63,0,steel],[24.21,0,brass],[24.48,0,iron],[46,0]])
  for(let i=0;i<3;i++){
   block(202.14,8.15+i*1.78,45.55,.86,1.25,.61,light)
   halo(201.22,9.93,45.55,4,9,.19)
  }
 }
 for(flank of [1,-1]){
  sideElevation()
  for(const x of stations)arch(x)
  skylights()
  gate()
 }
 flank=1
 for(let i=0;i<9;i++)halo(216,2+i*3.44,0,7.8,12.5,.21)
 halo(201,36,0,16,8,.61)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('tint',new T.Float32BufferAttribute(paint,3))
 edges(T,geo)
 const architecture=new T.Mesh(geo,new T.ShaderMaterial({
   side:T.DoubleSide,
   uniforms:{field:{value:field},haze:{value:swatch(fog.color.getHex())}},
   vertexShader:`
     attribute vec3 tint;
     attribute vec3 edgeSpace;
     varying vec3 fold;
     varying vec3 p;
     varying vec3 finish;
     void main(){
       p=position;
       fold=edgeSpace;
       finish=tint;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     ${weatherGLSL}
     varying vec3 fold;
     uniform vec3 haze;
     varying vec3 p;
     varying vec3 finish;
     float hash(vec3 p){
      p=fract(p*.1031);
      p+=dot(p,p.yzx+33.33);
      return fract((p.x+p.y)*p.z);
     }
     float grain(vec3 p){
       vec3 i=floor(p),f=fract(p);
       f=f*f*(3.-2.*f);
       vec3 e=vec3(1,0,0);
       return mix(mix(mix(hash(i),hash(i+e),f.x),mix(hash(i+e.yxy),hash(i+e.xxy),f.x),f.y),
                  mix(mix(hash(i+e.yyx),hash(i+e.xyx),f.x),mix(hash(i+e.yxx),hash(i+1.),f.x),f.y),f.z)-.5;
     }
     float pulse(float d,float r){float q=d/r;return exp(-q*q);}
     float pool(float x,float y,float w,float h){return pulse(x,w)*pulse(y,h);}
     void main(){
       float x=p.x,y=p.y,z=abs(p.z);
       float rib=abs(mod(x-47.6+14.8,29.6)-14.8);
       vec3 raw=finish;
       vec3 face=abs(normalize(cross(dFdx(p),dFdy(p))));
       vec3 grit=weather(face.y>.7?p.xz:face.z>.67?p.xy:p.zy);
       float grainy=.61*patina(grit)+.12*grain(p*.43);
       float shade=.74+.11*cos(x*.22+z*.25)+.085*sin(z*.25+y*.46);
       vec3 base=raw*shade*(1.+grainy)*vec3(.87,.92,1.09);
       float mm=min(fold.x,min(fold.y,fold.z));
       float px=clamp(fwidth(mm),.001,.21);
       float width=.01+.02*smoothstep(.35,.66,grit.g);
       float wear=clamp((width-mm)/px+.5,0.,1.)*min(1.,width/px);
       float rub=smoothstep(.57,.72,dot(grit,vec3(.34,.49,.17)));
       base+=vec3(63.,34.,13.)*(wear*(.441+.77*grit.x)+rub*.19);
       vec3 warmth=vec3(1.,.52,.215);
       vec3 substrate=base;
       if(x<202.){
         base*=.97-.46*pulse(rib-3.,2.)+.16*pulse(rib,3.);
         base*=1.-.64*pool(y-15.,z-60.,5.,2.);
         base*=1.-.23*pulse(y,1.8);
         base+=warmth*(28.*pool(rib-14.8,y-24.,6.,3.3)+10.*pool(y-17.,z-58.,4.,2.5));
         base+=warmth*(16.*pool(rib-14.8,y-12.,6.,3.));
         base+=warmth*(20.*pool(rib-14.8,y-36.,10.,6.));
         base+=vec3(22.,12.,5.)*pool(z-10.,y-52.,6.,3.);
         float key=(pulse(x-92.,15.)+pulse(x-151.,15.))*pulse(y-51.,9.);
         base+=key*(vec3(33.,18.,7.)+raw*.23);
         base*=1.-.34*pool(y-4.,z-57.,7.,7.);
         base+=vec3(15.,8.,3.)*pool(y-22.,z-53.,7.,2.);
         base*=1.-.08*smoothstep(181.,189.,x);
       }
       if(x>198.){
         vec3 wallLight=base;
         base=substrate*(.83-.18*pulse(z-40.,4.));
         // The gate is dark above and below the two scarlet centre plates.
         if(x>216.9&&z<39.45&&y<31.){
            float stripe=y-min(z,22.)*.3545;
            float redBand=smoothstep(1.,6.,stripe)*(1.-smoothstep(19.,23.,stripe));
            float inward=pulse(z,27.);
            float upper=smoothstep(22.,29.,y);
            base*=vec3(.87+.24*redBand,.58+.11*redBand,.94);
            base*=mix(vec3(1.),vec3(.86,.87,1.04),upper);
            base+=vec3(15.,2.,0.)*redBand*inward;
         }
         float spill=pulse(z,4.9)*pulse(x-217.,2.);
         base+=vec3(131.,43.,9.)*spill*(.4+.76*pulse(y-9.,7.));
         base+=vec3(42.,10.,2.)*pool(y-11.,z,9.,13.)*pulse(x-217.,2.);
         base+=vec3(49.,22.,6.)*pool(y-35.,z,3.,7.)*pulse(x-202.,3.);
         base+=vec3(31.,14.,5.)*pool(y-10.,z-45.,5.,2.2);
         base=mix(wallLight,base,smoothstep(198.,202.,x));
       }
       if(raw.r>226.&&raw.g>114.)base=raw;
       float fog=smoothstep(67.,255.,distance(cameraPosition,p))*.12;
       base=mix(base,haze,fog);
       gl_FragColor=vec4(base/255.,1.);
     }`
 }))
 room.add(architecture)
 return room
}
