import {foreground} from './foreground.js'
import * as T from 'three'

// The station's flooded calibration well. Angles increase from the court
// entrance toward the east. The walkway and its collision strips use the
// same angles and elevations, including both missing lengths of deck.
const {sin,cos,PI,abs,max,min}=Math
const cx=148,cz=-480,deg=PI/180
const point=(a,r,y)=>[cx+r*sin(a*deg),y,cz+r*cos(a*deg)]
const local=(x,y,z)=>[cx+x,y,cz+z]
const bone=0xf5e4c3,sand=0xe9ceaa,stone=0xb49e8d,red=0xd74822,slate=0x465058,ink=0x17232c,
      iron=0x596069,brick=0x903e2c,bronze=0xa5612d,brass=0xe3a24b,glow=0xffc670,glass=0x213e47
const step={step:true}
const level=a=>1.6+8.4*max(0,min(1,(a-20)/260))
const lanes=[[12,84],[96,172],[188,308]]
const boothStart=280,boothEnd=308

function assembly(solid,k,ivy){
 const box=(x,X,y,Y,z,Z,o)=>solid?.(cx+x,cx+X,y,Y,cz+z,cz+Z,o)
 const slab=(x,X,y,Y,z,Z,c=bone,m='shell')=>k?.slab(cx+x,cx+X,y,Y,cz+z,cz+Z,c,m)
 const mass=(x,X,y,Y,z,Z,c,m,o)=>{box(x,X,y,Y,z,Z,o);slab(x,X,y,Y,z,Z,c,m)}
 const panel=(p,a,b,c,m)=>k?.profile(p.map(([x,y])=>[cx+x,y]),cz+a,cz+b,c,m)
 const vine=(x,y,z,w,h,dir=1,axis='x')=>ivy?.push([cx+x,y,cz+z,w,h,axis,0,dir])
 const beam=(a,b,r,c,m,n,cap)=>k?.beam(local(...a),local(...b),r,c,m,n,cap)
 // Winding from low to high looks outwards. From inner radius to outer
 // radius looks downwards, so the walking surfaces use decreasing radii.
 const band=(a,b,r,y,R,Y,c,m)=>k?.face([point(a,r,y),point(b,r,y),point(b,R,Y),point(a,R,Y)],c,m)
 function segment(a,b,r,R,y,Y,o){
   const q=[point(a,r,0),point(a,R,0),point(b,R,0),point(b,r,0)]
   const x=q.map(p=>p[0]),z=q.map(p=>p[2])
   solid(min(...x),max(...x),y,Y,min(...z),max(...z),o)
 }
 return {solid,k,box,slab,mass,panel,vine,beam,band,segment}
}

function lobby({k,box,mass,slab,panel,beam,vine}){
 k?.group('fork')
 // Keep the lower steps broad on the water side, where a missed jump
 // leads back to the entrance rather than a respawn.
 mass(-4.6,4.6,-.24,1.6,11.8,21.2,bone,'floor',step)
 for(let i=0;i<8;i++){
   const y=1.6-.2*i,z=21.2+i*.45,a=11.8-(i+1)*.45
   mass(-4.42,4.42,y-.72,y,z,z+.45,sand,'floor',step)
   mass(-3.08,3.08,y-.72,y,a,a+.45,stone,'floor',step)
   for(const x of [-3.95,3.73])slab(x,x+.22,y,y+.02,z,z+.449,i%2?brick:red)
   for(const x of [-2.95,2.8])slab(x,x+.15,y,y+.02,a,a+.45,i%2?brass:bronze)
 }
 for(const s of [-1,1]){
   const x=4.65*s
   mass(x-.3,x+.3,-.24,2,20.9,22.42)
   mass(x-.3,x+.3,-.24,1.36,22.42,23.68)
   mass(x-.3,x+.3,-.24,.77,23.68,24.66)
   mass(3.88*s-.72,3.88*s+.72,-.2,1.98,11.28,12.28,sand)
   slab(3.88*s-.73,3.88*s+.73,1.71,1.82,11.24,12.33,red)
   box(min(s*3.9,s*5.5),max(s*3.9,s*5.5),1.55,8.58,17.5,21.73)
 }
 box(-4.14,4.14,7.45,10.4,17.48,21.68)
 if(!k)return
 // The portal is cast in three bright broken shells, with the two
 // prongs of the instrument in relief over the centre of the aperture.
 panel([[-6.37,7.9],[-4.25,7.9],[-2.95,9.17],[3.07,9.17],[4.27,7.9],[6.37,7.9],
   [5.77,11.17],[2.2,11.57],[1.8,11.35],[-1.51,11.35],[-1.88,11.64],[-6.29,11.15]],17.8,21.75,bone)
 slab(-3.3,3.3,8.74,10.39,19.98,21.93,slate,'wall')
 slab(-3.18,3.18,8.91,10.27,21.91,22,ink,'iron')
 for(let i=-14;i<=14;i++){
   const a=i*.212,h=.06+.54*(.32+.68*cos(i*.2)**2)*abs(cos(i*.92))
   slab(a-.046,a+.046,9.58-h,9.58+h,21.99,22.052,i%6===0?glow:brass,i%6===0?'lit':'iron')
 }
 slab(-4.56,4.56,7.46,8.82,17.49,21.46,ink,'wall')
 for(const s of [-1,1]){
   const q=(shape,a,b,c,m)=>panel(shape.map(([x,y])=>[x*s,y]),a,b,c,m)
   q([[2.32,7.55],[3.89,5.87],[3.89,1.4],[5.06,1.4],[5.02,6.68],[3.43,8.33],[0,8.33],[0,7.55]],17.17,21.67,slate,'wall')
   q([[0,7.76],[2.61,7.76],[4.12,6.14],[4.12,1.4],[4.27,1.4],[4.27,6.22],[2.67,7.89],[0,7.89]],21.68,21.7,glow,'lamp')
   q([[2.43,8],[4.46,5.9],[4.46,-.2],[7.1,-.2],[5.58,7.48],[4.04,8.95],[0,8.95],[0,8]],16.91,21.84,bone)
   q([[4.44,2.43],[6.65,2.43],[6.78,1.98],[4.44,1.98]],21.84,21.86,red)
   const x=4.74*s
   for(let j=0;j<7;j++)slab(x-.12,x+.12,3+j*.34,3.22+j*.34,21.83,21.91,ink,'iron')
   for(const z of [17.6,19.5,21.17])beam([s*.06,7.424,z],[s*2.39,7.424,z],.063,glow,'lamp')
   for(const d of [-.12,.12]){
     const x=s*3.25+d
     slab(x-.033,x+.033,1.6,1.617,16.7,21.13,bronze,'iron')
   }
 }
 vine(4.45,11.32,21.75,1.65,3.74)
 vine(-5.26,11.3,21.75,2.91,4.65)
 vine(3.94,1.99,11.4,.72,.84,-1)
}

// Four radial strips per tread limit the difference between an actual
// diagonal edge and its collision envelope to less than half a stride.
function ramp({solid,k,segment,vine}){
 const rin=12.6,rout=17.96
 const cap={step:true,incline:(x,z)=>level((Math.atan2(x-cx,z-cz)/deg+360)%360)+.95}
 k?.group('forkInside')
 for(const [start,end] of lanes){
   for(let a=start;a<end;a+=4){
     const b=a+4,y=level(a),Y=level(b)
     if(solid){
       for(let i=0;i<4;i++)
         segment(a,b,rin+(rout-rin)*i/4,rin+(rout-rin)*(i+1)/4,y-.56,(y+Y)*.5,step)
       if(a>=boothStart||a>start&&b<end){
         const gallery=a>=boothStart
         for(let i=0;i<3;i++)segment(a+i*4/3,a+(i+1)*4/3,rin,rin+(gallery?.24:.36),y-.03,Y+.95,
           gallery?{...cap,cameraPass:true}:cap)
       }
       continue
     }
     const {face,beam}=k
     const side=(r,h,R,H,c,m='shell')=>face([point(a,r,y+h),point(b,r,Y+h),point(b,R,Y+H),point(a,R,y+H)],c,m)
     side(rout,y===10?.012:0,rin,y===10?.012:0,a%12?bone:sand,'floor')
     side(rin,-.58,rout,-.58,slate)
     side(rin,0,rin,-.58,sand)
     side(rout,-.58,rout,0,stone)
     side(16.24,.023,15.94,.023,red,'wall')
     side(16.33,.023,16.29,.023,bronze,'iron')
     side(13.51,.023,13.42,.023,slate,'iron')
     if(a>=boothStart){
       // Keep the view from the phase desk open between the two posts.
       const r=rin+.115
       side(rin+.24,.082,rin,.082,slate)
       side(rin,.082,rin,0,slate)
       side(rin+.24,0,rin+.24,.082,slate)
       beam(point(a,r,10.95),point(b,r,10.95),.045,brass,'iron',7)
       if(a===280||a===288||a===300||a===304)
         beam(point(a,r,10.04),point(a,r,10.95),.045,iron,'iron',6)
     }else if(a>start&&b<end){
       side(rin+.36,.91,rin,.91,bone)
       side(rin, .91,rin,.48,bone)
       side(rin,.48,rin,.18,a%12?ink:sand,'wall')
       side(rin,.18,rin,-.08,bone)
       side(rin+.36,0,rin+.36,.18,bone)
       side(rin+.36,.18,rin+.36,.48,a%12?glass:sand,'wall')
       side(rin+.36,.48,rin+.36,.91,bone)
       side(rin+.38,.95,rin-.01,.95,brass,'iron')
       side(rin-.01,.95,rin-.01,.89,bronze,'iron')
       if(a===start+4||b===(end===boothEnd?boothStart:end-4)){
         const q=a===start+4?a:b,h=level(q)
         const p=[point(q,rin,h),point(q,rin+.36,h),point(q,rin+.36,h+.95),point(q,rin,h+.95)]
         face(q===a?p:p.reverse(),sand)
       }
     }
     // Radial hanger beams and remnants of their cast piers.
     if(a%20===0&&a>start+4&&a<end-5&&a>40){
       const [x,,z]=point(a,15.64,0)
       beam([x,-.12,z],[x,y-.55,z],.67,stone,'wall',8)
       beam(point(a,12.8,y-.91),point(a,17.85,y-.91),.55,slate,'shell')
       beam(point(a,15.64,y-1.91),point(a,12.94,y-.67),.4,sand,'shell')
       if(a===200||a===260||a===120||a===220||a===140||a===60){
         const [x,y0,z]=point(a,rin,level(a)+.95)
         if(abs(cos(a*deg))>.68)vine(x-cx,y0,z-cz,1.65,2.92,cos(a*deg)>0?-1:1)
         else vine(x-cx,y0,z-cz,1.79,2.69,sin(a*deg)>0?-1:1,'z')
       }
     }
     if(a%12===0){
       beam(point(a,rin+.41,y+.017),point(a,rout,y+.017),.018,slate)
       beam(point(a,13.59,y+.019),point(a,14.03,y+.019),.034,brass)
     }
   }
   if(!k)continue
   for(const s of [-1,1]){
     const a=s<0?start:end,y=level(a)
     if(a===12||a===308)continue
     // Leave the raw fractured concrete and torn reinforcement exposed.
     for(let i=0;i<11;i++){
       const r=rin+i*(rout-rin)/11,R=r+(rout-rin)/11
       const tip=y-.35+.18*sin(i*9.54+a),tear=[point(a,r,y),point(a,R,y),point(a,R,y-.58),point(a,r+.12,tip),point(a,r,y-.58)]
       k.face(s<0?tear.reverse():tear,stone)
       if(i%3!==1)k.line([point(a,r+.12,tip),point(a+s*1.16,r+.21,tip-.07),
         point(a+s*(1.6+sin(i)*.62),r+.22,tip-.27)],.035,brick)
     }
   }
 }
 if(solid)for(let a=60;a<270;a+=20){
   if(!lanes.some(([l,r])=>l+4<a&&r-5>a))continue
   const [x,,z]=point(a,15.64,0)
   solid(x-.54,x+.54,-.12,level(a)-.58,z-.54,z+.54)
 }
}

function drum({k,solid,band,segment,vine}){
 // A shell over the chamber doubles as a landmark from the water. The
 // crown is open to daylight and shells are missing from the northwest.
 k?.group('fork')
 for(let a=0;a<360;a+=4){
   const b=a+4,front=a<12||a>=348,booth=a>=boothStart&&a<boothEnd
   if(solid){
     if(front)segment(a,b,17.94,20,7.54,17)
     else if(booth){segment(a,b,17.94,20,0,10);segment(a,b,17.94,20,14.1,17)}
     else segment(a,b,17.94,20,-.4,17)
     if(a%24===12&&!booth)segment(a-1,a+1,20,22,-.24,11)
     continue
   }
   const draw=(r,y,R,Y,c,m='shell')=>band(a,b,r,y,R,Y,c,m)
   const foot=front?8:booth?14.1:-.29
   if(booth){
     draw(20,-.2,20,10,bone)
     draw(17.96,10,17.96,0,stone)
     // Carry the thickened drum above the ceiling, clear of the opening.
     draw(20.75,14.06,20.75,15.95,bone)
   }else{
     draw(20,foot,20,12.7,bone)
     draw(20,12.7,20.75,13.48,stone)
     draw(20.75,13.48,20.75,15.95,bone)
   }
   draw(20.77,14.39,20.77,15.19,a>=220&&a<248?brick:red,'wall')
   if(!front&&!booth){
     draw(20.02,2,20.02,2.44,red,'wall')
     draw(20.026,4.46,20.026,8.77,a%24?ink:slate,'wall')
     for(let i=0;i<6;i++)draw(20.04,4.52+i*.71,20.38,4.87+i*.71,iron,'wall')
     draw(20.01,-.22,20.01,.85,slate)
   }
   if(a%24===12&&!booth){
     const {line}=k
     line([point(a,21.65,-.34),point(a,21.2,5.87),point(a,20.52,12.79),
       point(a,21.11,14.35),point(a,21.11,15.9),point(a,17.22,18.57)],1.03,bone,'shell')
     line([point(a,22.37,2.61),point(a,21.73,7.44),point(a,21.31,12.75)],.108,bronze,'iron')
     if(a%48===12){
       const [x,,z]=point(a,21.58,16.17)
       if(abs(cos(a*deg))>.7)vine(x-cx,16.19,z-cz,1.52,4.27,Math.sign(cos(a*deg)))
       else vine(x-cx,16.19,z-cz,1.52,4.98,Math.sign(sin(a*deg)),'z')
     }
   }
   // Interior risers. Dark seams, undercut panels and offset pipes
   // establish the scale of the space around the helix.
   draw(17.96,14.25,17.96,foot,a%24===12?ink:0x797574,'wall')
   if(booth){
     // A recessed curved lintel conceals the join to the flat ceiling.
     draw(18.08,14.32,17.78,14.32,slate)
     draw(17.78,14.32,17.78,13.87,slate,'wall')
     draw(17.78,13.87,20.37,13.87,slate,'wall')
     draw(20.37,13.87,20.37,14.14,slate,'wall')
     draw(17.758,14.05,17.758,13.99,bronze,'iron')
     continueJamb(k,a,b)
   }else{
     if(!front){
       draw(17.926,1.16,17.926,0,ink,'wall')
       draw(17.924,5.47,17.924,5.19,0x905548,'wall')
     }
     draw(17.932,13.67,17.932,12.79,red,'wall')
     draw(17.924,14.05,17.924,13.89,bronze,'iron')
     if(a%24===12||a%24===8){
       for(const da of [0,1,2]){
         k.beam(point(a+da,17.81,foot),point(a+da,17.81,13.92),.116,da===2?bronze:ink,'iron',5)
       }
     }
     if(a>=16&&a<boothStart){
       const y=level(a)
       if((a>=84&&a<96)||(a>=172&&a<188)){
         draw(17.92,y+.24,17.92,y+.08,red,'wall')
       }else{
         draw(17.8,y+.24,17.8,y+.08,a%12?ink:glow,a%12?'iron':'lamp')
       }
       draw(17.78,y+.33,17.92,y+.45,slate)
       draw(17.94,y-.58,17.41,y-.58,slate)
       if(a%24===16){
         k.beam(point(a,17.72,y-.15),point(a,17.72,14.3),.29,stone,'wall')
         k.beam(point(a,17.7,y+.5),point(a,17.7,y+2.98),.34,ink,'iron')
         k.beam(point(a,17.46,y+.75),point(a,17.46,y+2.48),.081,glow,'lamp')
       }
     }
   }
   // Ribbed bell vault with a central oculus. Broken roof panels give
   // the west wall a second, narrow shaft of sunlight.
   draw(17.96,14.21,20.75,15.95,slate,'wall')
   const notch=a>=216&&a<228
   const arch=[[17.96,14.15],[17.47,16.78],[15.84,19.04],[13.25,20.63],[9.44,21.56],[6.44,21.86]]
   for(let j=0;j<arch.length-1;j++){
     const [r,y]=arch[j],[R,Y]=arch[j+1]
     if(notch&&j>=2&&j<=3){
       k.beam(point(a,r,y),point(a,R,Y),.109,slate)
     }else{
       draw(R,Y,r,y,a%24===12?slate:0xa59683)
       draw(r+(j===0?2.79:1.42),y+1.8,R+1.42,Y+1.8,a%24===12?stone:bone)
       if(j===3)draw(r+1.28,y+1.8,R+1.48,Y+1.84,red,'wall')
     }
     if(a%24===12&&(!booth||j>0))k.beam(point(a,r-.58,y-.46),point(a,R-.58,Y-.46),.84,stone,'wall')
   }
   draw(7.87,23.66,6.34,23.78,bone)
   draw(6.34,23.78,6.34,21.8,brass)
   draw(6.35,21.8,6.98,21.79,glow,'lamp')
   if(a===20||a===156||a===184||a===332){
     const [x,,z]=point(a,6.29,21.79)
     vine(x-cx,21.79,z-cz,1.6,a===184?4.4:3.1,cos(a*deg)>0?-1:1)
   }
 }
 function continueJamb(k,a,b){
   if(a===boothStart||b===boothEnd){
     const t=a===boothStart?a:b
     const p=[point(t,17.95,10),point(t,20,10),point(t,20,14.12),point(t,17.95,14.12)]
     k.face(a===boothStart?p.reverse():p,bone)
   }
 }
}

function gallery({k,mass,slab,beam,box,vine,solid,segment}){
 // The two side returns overlap the circular jambs. Above the opening,
 // step back the soffit to stay clear of the last few metres of ramp.
 k?.group('fork')
 mass(-28.4,-14.17,9.15,10,3.14,13.1,sand,'floor',step)
 mass(-28.57,-18.08,14.02,14.88,2.92,13.33,bone)
 mass(-18.08,-16.16,14.02,14.88,7.31,13.33,bone)
 mass(-16.16,-14.27,14.02,14.88,10.54,13.33,bone)
 mass(-21.73,-18.06,10,14.03,3.14,3.81,stone)
 mass(-18.31,-14.34,10,14.03,12.24,13.1,stone)
 // Continuous low sills wrap the three elevations. Keep fragments of
 // broken glass tightly in the upper corners, clear of the horizon.
 for(const [y,Y,c] of [[10,10.79,sand],[10.79,10.88,slate],[13.51,14.02,bone]]){
   mass(-28.39,-27.86,y,Y,3.15,13.09,c)
   mass(-27.86,-21.73,y,Y,3.16,3.68,c)
   mass(-27.86,-18.31,y,Y,12.55,13.09,c)
 }
 const pane={glass:true}
 box(-28.18,-28.08,10.88,13.51,3.49,12.85,pane)
 box(-28,-21.7,10.88,13.51,3.38,3.46,pane)
 box(-28,-18.26,10.88,13.51,12.77,12.85,pane)
 for(const z of [3.16,12.53])mass(-28.4,-27.81,10.88,13.51,z,z+.56,stone)
 // The helix terminates with a solid end return instead of a blind drop.
 if(solid){
   for(let i=0;i<8;i++)segment(307,308,12.6+.67*i,13.27+.67*i,9.98,10.91)
 }
 for(const z of [4.4,11.77]){
   beam([-16.42,2.78,z],[-27.15,9.49,z],.78,bone,'shell')
   beam([-17.09,2.59,z],[-27.26,9.19,z],.17,slate)
 }
 vine(-28.48,14.89,10.8,1.74,2.42,-1,'z')
 vine(-19.3,14.89,13.32,1.7,3.69)
 vine(-22.1,14.88,2.88,1.24,2.49,-1)
 if(!k)return
 function ribbon(x,z,dx,dz,count){
   const q=(s,y)=>local(x+s*dx,y,z+s*dz)
   for(let j=0;j<=count;j++){
     k.beam(q(j,10.87),q(j,13.56),.074,slate)
     if(j===count||j%3===1)continue
     const p=[q(j,13.53),q(j+.52,13.53),q(j+.29,13.33),q(j,12.99+.15*cos(j))]
     k.face(p,glass,'iron');k.face([...p].reverse(),glass,'iron')
     k.beam(p[2],p[3],.017,0x91aeae)
   }
 }
 ribbon(-28.11,3.65,0,2.24,4)
 ribbon(-27.9,3.44,3.08,0,2)
 ribbon(-27.9,12.81,2.39,0,4)
 for(const [z,x] of [[3.1,-18.29],[13.12,-15.55]]){
   slab(-28.41,x,9.63,9.89,z-.05,z+.05,red,'wall')
   slab(-28.4,x,13.52,13.62,z-.05,z+.05,bronze,'iron')
 }
 slab(-28.43,-28.36,9.63,9.89,3.16,13.1,red,'wall')
 k.group('forkInside')
 const lip=(a,r,y)=>point(a,r,y)
 for(const [h,H,c] of [[9.54,10.22,bone],[10.22,10.57,slate],[10.57,10.92,bone]]){
   const v=[lip(307,12.6,h),lip(307,17.96,h),lip(308,17.96,h),lip(308,12.6,h)]
   const w=v.map(([x,,z])=>[x,H,z])
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     k.face([v[i],v[j],w[j],w[i]],c)
   }
   if(H===10.92)k.face(w,brass,'iron')
   if(h===9.54)k.face([...v].reverse(),stone)
 }
 // Service conduits flank the opening and two brass leads branch off the
 // red route into the foot of the phase desk.
 for(const [angle,s] of [[boothStart,1],[boothEnd,-1]]){
   const p=(u,r,h)=>point(angle+s*u,r,h)
   for(const u of [.1,1.35]){
     k.line([p(u,17.87,10.04),p(u,17.87,12.88),p(u+2.3,17.87,13.49),
       p(u+2.3,17.87,14.12)],.102,u>1?bronze:iron,'iron',6)
   }
   k.beam(p(1.35,17.77,10.37),p(1.35,17.77,11.86),.04,glow,'lamp')
   k.beam(p(.2,17.86,13.93),p(2.4,17.86,13.93),.13,slate)
 }
 for(let i=0;i<2;i++){
   const z=4.67+i*.17
   k.line([[-15.61,10.026,z],[-19.35-i*.07,10.026,z],
     [-21.05-i*.16,10.026,6.37+i*.26],[-21.05-i*.16,10.026,6.79]].map(p=>local(...p)),
       .031,i?bronze:brass,'iron',6)
 }
 for(let j=0;j<4;j++){
   const x=-26.71+j*2.01
   slab(x,x+.24,13.81,14.04,3.61,12.68,slate)
   slab(x+.05,x+.19,13.77,13.82,3.75,4.97,j===1?ink:glow,j===1?'iron':'lamp')
 }
 vine(-26.78,13.82,12.53,1.05,1.86,-1)
 vine(-18.68,14.02,12.17,.91,2.69,-1)
}

// Salvaged analogue phase desk. Forward follows the radius to the fork,
// so the operator stands between the controls and the west windows.
function phaseDesk({k,solid}){
 const a=292*deg,nx=sin(a),nz=cos(a)
 const p=(u,v,y)=>[cx+nx*(22.13-v)+nz*u,10+y,cz+nz*(22.13-v)-nx*u]
 if(solid){
   for(let i=0;i<8;i++){
     const u=-2.32+i*.58,b=p(u,-.69,0),c=p(u+.58,.63,0)
     solid(b[0],c[0],10,11.26,b[2]-.51,c[2]+.51)
   }
   return
 }
 k.group('forkInside')
 const beam=(a,b,r,c,n=6)=>k.beam(a,b,r,c,'iron',n,true)
 const line=(q,r,c)=>k.line(q,r,c,'iron',6)
 // Shell extruded along the desk. In section the front is torn open
 // beneath a sloping control surface with an exposed black glass bed.
 function bank(l,r,section,color,material='wall'){
   const left=section.map(([v,h])=>p(l,v,h)),right=section.map(([v,h])=>p(r,v,h))
   k.face([...left].reverse(),color,material);k.face(right,color,material)
   for(let i=0;i<left.length;i++){
     const j=(i+1)%left.length
     k.face([left[j],right[j],right[i],left[i]],color,material)
   }
 }
 const shell=[[-.74,.8],[-.58,.61],[.47,.56],[.67,.73],[.67,1.22],[-.74,.93]]
 for(const s of [-1,1]){
   const q=1.66*s
   bank(q-.41,q+.41,[[-.55,0],[.54,0],[.48,.75],[-.26,.76]],stone)
   bank(q-.42,q+.42,[[-.52,.12],[.54,.12],[.54,.21],[-.5,.21]],brick)
   bank(2.2*s-.13,2.2*s+.13,[[-.82,.76],[-.54,.51],[.73,.56],[.73,1.31],[-.82,1]],sand)
 }
 bank(-2.09,2.09,shell,slate)
 bank(-2.08,2.08,[[.65,.82],[.71,.82],[.71,1],[.65,1]],brick)
 bank(-2.11,2.11,[[-.79,.83],[-.73,.83],[-.73,.91],[-.79,.91]],bronze,'iron')
 const q=(u,v,d=0)=>p(u,v,1.091+.206*v+d)
 function plate(l,r,b,t,offset,color){
   k.face([q(l,b,offset),q(r,b,offset),q(r,t,offset),q(l,t,offset)],color,'iron')
 }
 plate(-2.06,2.06,-.65,.61,.006,ink)
 // One broken display lies flat on the instrument, with a bite missing
 // from the upper corner and splits fanning from the point of impact.
 const shard=[[-.72,-.52],[.66,-.52],[.66,.04],[.29,.5],[-.72,.5]]
 k.face(shard.map(([u,v])=>q(u,v,.021)),0x406569,'iron')
 for(const path of [[[.36,.27],[.06,.08],[-.28,.11],[-.68,-.16]],
    [[.48,.16],[.34,-.19],[.42,-.43]],[[.06,.08],[-.12,-.17],[-.21,-.52]],
    [[.13,.5],[.26,.32],[.13,.12]]])
   line(path.map(([u,v])=>q(u,v,.033)),.009,0x9eb6a9)
 for(const u of [-.8,.78])beam(q(u,-.63,.04),q(u,.56,.04),.034,iron)
 // Twin metal flywheels and the remains of a recessed bank of keys.
 for(const u of [-1.73,-1.13]){
   beam(q(u,.13),q(u,.13,.085),.271,bronze,16)
   beam(q(u,.13,.085),q(u,.13,.097),.216,iron,16)
   beam(q(u,.13,.101),q(u+.14,.13,.119),.034,brass)
   beam(q(u+.14,.13,.114),q(u+.14,.13,.18),.05,sand)
 }
 for(let i=0;i<7;i++){
   const u=.92+i*.156
   plate(u,u+.097,-.48,.39,.021,slate)
   if(i!==2&&i!==3){
     const v=-.27+.48*sin(i*1.79)**2
     beam(q(u,v,.065),q(u+.096,v,.065),.057,i===4?brick:stone,4)
   }
   beam(q(-1.98+i*.141,-.43,.028),q(-1.98+i*.141,-.43,.1),.051,i===2?red:brass)
 }
 for(let i=0;i<4;i++){
   const u=.3+i*.12
   line([p(u,-.53,.65),p(u-.36,-.61,.32),p(-.37,-.63,.14-i*.031),
     p(-1.04,-.44,.17+i*.07),p(-1.33,-.15,.48)],.031,i===2?bronze:ink)
 }
}
function consoleBank({k,mass,slab,beam,box}){
 k?.group('forkInside')
 for(const [x,y,z] of [[-11.6,0,4.36]]){
   mass(x-.62,x+.52,y,y+1.27,z-2.51,z+2.51,slate,'wall')
   mass(x-.53,x-.04,y+1.27,y+2.31,z-2.48,z+2.48,ink,'wall')
   if(!k)continue
   for(let j=0;j<3;j++){
     const u=z-2.29+j*1.55
     slab(x-.08,x+.02,y+1.38,y+2.19,u,u+1.42,glass,'iron')
     for(let i=0;i<20;i++){
       const w=u+.06+i*.066,h=(.05+.24*abs(cos(j+i*1.95)))*sin(i*PI/20)
       slab(x+.02,x+.04,y+1.78-h,y+1.78+h,w,w+.025,j===1?glow:0x9ee2bc,'lit')
       if(i%2===1)beam([x+.32,y+1.28,w],[x+.32,y+1.35,w],.048,i%4===1?bronze:red,'iron',6,true)
     }
   }
   for(const d of [-1,1]){
     const w=z+d*2.38
     k.line([[x-.42,y-.15,w],[x-.67,y+.9,w],[x-.64,y+1.87,w],[x-.44,y+2.31,w],[x-.07,y+2.31,w]].map(p=>local(...p)),.075,brass)
   }
 }
}

function instrument({k,box,panel,beam}){
 k?.group('forkInside')
 box(-1.7,1.7,0,2.27,-1.7,1.7)
 box(-1.02,1.02,0,1.02,-2.32,2.32);box(-2.32,2.32,0,1.02,-1.02,1.02)
 box(-1.04,1.04,2.27,5.64,-.88,.88)
 for(const x of [-2.02,2.02])box(x-.44,x+.44,5.65,15.28,-.41,.41)
 if(!k)return
 for(const [lo,hi,r,c] of [[0,.91,2.4,ink],[.91,1.02,2.33,brass],[1.02,2.14,1.88,bronze],[2.14,2.23,1.98,glow],[2.23,2.55,1.54,slate],[2.55,2.88,1.19,brass],[2.88,3,1.04,ink]]){
   beam([0,lo,0],[0,hi,0],r,c,c===glow?'lit':'wall',24)
 }
 for(let a=0;a<360;a+=15){
   k.beam(point(a,1.87,1.1),point(a,1.87,1.98),.109,ink,'iron',6)
   k.beam(point(a,1.94,1.44),point(a,1.94,1.82),.065,a%60?brass:glow,a%60?'iron':'lit')
 }
 // Paired bevels around a single continuous U, including the inside
 // curve. Alternate edge tones suggest oxidised copper and worn brass.
 const edge=t=>{
   const h=15.28-t,r=1.6+t,R=2.44-t
   const q=[[.66-t,2.84],[.66-t,4.06],[.86-t,4.44],[1.27-t,4.86]]
   for(let i=-6;i<=0;i++)q.push([R*cos(i*PI/18),7.02+R*sin(i*PI/18)])
   q.push([R,h],[r,h])
   for(let i=0;i<=18;i++)q.push([r*cos(-i*PI/18),7.02+r*sin(-i*PI/18)])
   q.push([-r,h],[-R,h])
   for(let i=0;i>=-6;i--)q.push([-R*cos(i*PI/18),7.02+R*sin(i*PI/18)])
   q.push([-1.27+t,4.86],[-.86+t,4.44],[-.66+t,4.06])
   return q
 }
 const skin=edge(0)
 panel(skin,-.34,.34,bronze,'wall')
 for(const side of [-1,1]){
   const at=(t,z)=>edge(t).map(([x,y])=>local(x,y,side*z))
   const strip=(left,right,c,m)=>{
     for(let i=0;i<left.length;i++){
       const j=(i+1)%left.length,q=[left[i],left[j],right[j],right[i]]
       k.face(side<0?q.reverse():q,c,m)
     }
   }
   strip(at(0,.34),at(.104,.44),brass,'wall')
   strip(at(.105,.44),at(.139,.439),0xffd178,'lit')
   strip(at(.14,.438),at(.21,.415),bronze,'iron')
   panel(edge(.205),min(.415*side,.347*side),max(.415*side,.347*side),0x9e6636,'wall')
   // Mineral staining accumulates where the prongs meet their shoulders.
   for(let i=0;i<63;i++){
     const x=(2.02+sin(i*2.78)*.135)*(i%2?-1:1),y=7.4+3.51*(1+sin(i*5.67)),u=.053+.06*cos(i*.95)
     const q=[[x+u,y],[x-.11,y+.05],[x-u,y-.16],[x+.023,y-.29-.18*sin(i)]]
     k.face((side<0?q.reverse():q).map(([x,y])=>local(x,y,side*.42)),i%5?0x476d60:0xc49152,'wall')
   }
 }
}

// Feed lines from the drowned meter bank disappear into the rear wall.
// Their sweep leaves the low route from either broken span open.
function cableRun({k,beam,vine}){
 if(!k)return
 const {line} =k
 for(let i=0;i<4;i++){
   const z=3.78+i*.33
   const rail=[[-11.81,1.42,z],[-12.14,1.42,z],[-12.27,1.79,z],
     [-12.27,4.23+.18*i,z],[-12.56,4.59+.18*i,z],[-15.72,4.59+.18*i,z],
     [-16.16,4.93+.18*i,z],[-16.16,8.41,z]]
   line(rail.map(p=>local(...p)),.12,i===2?bronze:brass,'iron',7)
   for(const y of [2.25,3.82])beam([-12.27,y,z],[-12.27,y+.14,z],.158,ink,'iron',7)
 }
 for(const a of [56,155,215,331]){
   const suspended=(q,d)=>point(a+q,17.09+.98*(1-sin(q*PI/12)),16.76-d)
   for(const q of [0,12])k.beam(point(a+q,17.56,13.9),point(a+q,18.21,15.17),.23,bronze,'wall')
   for(let i=0;i<3;i++){
     const pts=[]
     for(let j=0;j<=12;j++)pts.push(suspended(j,1.86+i*.25+(1.78+i*.57)*sin(j*PI/12)))
     line(pts,.066,i===1?bronze:ink,'iron',5)
   }
   const [x,,z]=point(a+3,17.18,16.78)
   if(abs(sin(a*deg))>.7)vine(x-cx,16.75,z-cz,1.86,5.88,sin(a*deg)>0?-1:1,'z')
   else vine(x-cx,16.75,z-cz,2.37,5.36,cos(a*deg)>0?-1:1)
 }
}

function lightwell(scene){
 // Project the central fork onto the water along
 // the reflected eye ray. This avoids a second scene render for the
 // moving reflection. The two bands of reflected sunlight stay on the
 // water when Rose is on the high side of the gallery.
 const clock={value:0}
 const pool=new T.Mesh(new T.CircleGeometry(17.96,90),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{clock},
   vertexShader:`
     varying vec2 v;
     void main(){
       vec4 p=modelMatrix*vec4(position,1.);
       v=p.xz-vec2(148.,-480.);
       gl_Position=projectionMatrix*viewMatrix*p;
     }`,
   fragmentShader:`
     varying vec2 v;
     uniform float clock;
     void main(){
       vec3 eye=cameraPosition-vec3(148.,.68,-480.);
       vec2 f=normalize(eye.xz+vec2(.00001,0.));
       float r=length(v);
       float phase=clock*1.3;
       float m=sin(v.x*4.+sin(v.y*2.)+phase)+sin(v.y*8.+phase*.61)+sin(15.*v.y+sin(5.*v.x)-phase*.6);
       float q=sin(11.*v.x+15.*v.y+sin(11.*v.y)-phase);
       float sun=1.-smoothstep(3.,7.,length(v+vec2(1.6,2.2))+.24*m);
       float glint=pow(max(0.,m*.24+q*.28),4.);
       vec3 c=mix(vec3(.037,.153,.181),vec3(.195,.486,.411),sun+.043*m+.03*q);
       float a=dot(v,f),d=abs(dot(v,vec2(-f.y,f.x))+.114*m);
       float h=(eye.y*a)/max(.01,length(eye.xz)-a)+.68;
       float w=max(.36,abs(f.y));
       float rod=1.-smoothstep(.32,.58,abs(d-2.04*w));
       if(h<7.)rod=1.-smoothstep(.42,.58,abs(length(vec2(d/w,7.-h))-2.));
       if(h<4.9)rod=1.-smoothstep(.54,.84,d);
       if(h<2.47)rod=1.-smoothstep(1.57,2.02,d);
       if(a>.0&&h<15.28)c=mix(c,vec3(.63,.36,.17)+.04*m,rod*.66);
       float rim=1.-smoothstep(.04,.21,abs(fract(r*.54-.38*clock+.036*m)-.5));
       c+=vec3(.32,.33,.21)*(rim*(1.-smoothstep(2.,6.4,r))*.77+glint*(1.+sun));
       c+=vec3(.35,.24,.12)*max(0.,cos(atan(v.x,v.y)*18.+m*.084))*(.065*max(0.,r-7.));
       gl_FragColor=vec4(c,.79);
     }`
 }))
 pool.name='Resonator · flooded calibration well'
 pool.rotation.x=-PI/2
 pool.position.set(cx,.68,cz)
 scene.add(pool)
 let seed=7831
 const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pos=[],colors=[]
 for(let i=0;i<45;i++){
   const a=i*2.399963,r=5.6*Math.sqrt(next()),x=r*sin(a),z=r*cos(a)
   const w=.25+.9*next(),p=local(x,21.81,z),q=local(x-2.76,.71,z-3.64)
   for(const s of [w,-w]){
     const l=[p[0]+s,p[1],p[2]+s*.17],h=[q[0]+s*2,q[1],q[2]+s*.23]
     for(const v of [p,q,l,q,h,l]){
       pos.push(...v)
       const b=v===p?.026:v===q?.002:0
       colors.push(b,b*.73,b*.36)
     }
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const shafts=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
 shafts.material.forceSinglePass=true
 shafts.name='Resonator · broken skylight'
 scene.add(shafts)

 const drops=[],offset=[]
 for(let i=0;i<14;i++){
   const a=next()*PI*2,r=6.35+next()*.16
   for(let j=0;j<18;j++){
     const x=sin(a)*r+next()*.065,y=next()*21,z=r*cos(a)
     drops.push(x,y,z,x,y,z)
     offset.push(0,.05+next()*.16)
   }
 }
 const dripGeo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(drops,3))
 dripGeo.setAttribute('tip',new T.Float32BufferAttribute(offset,1))
 const rain=new T.LineSegments(dripGeo,new T.ShaderMaterial({
   uniforms:{clock},transparent:true,depthWrite:false,
   vertexShader:`
     uniform float clock;
     varying float f;
     attribute float tip;
     void main(){
       float d=mod(21.-position.y+clock*7.35,21.);
       f=(1.-smoothstep(20.62,21.,d))*.57;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,21.71-d+tip,position.z,1.);
     }`,
   fragmentShader:`
     varying float f;
     void main(){gl_FragColor=vec4(.89,.97,.81,f);}
   `
 }))
 rain.position.set(cx,0,cz)
 rain.name='Resonator · seep lines'
 rain.visible=false
 scene.add(rain)
 return (t,cam)=>{
   const d=(cam.position.x-cx)**2+(cam.position.z-cz)**2
   pool.visible=shafts.visible=d<80*80
   rain.visible=pool.visible&&(scene.userData.raining===true||scene.userData.residualRain===true)
   clock.value=t
 }
}

export function resonator(solid,k,ivy,scene){
 const a=assembly(solid,k,ivy)
 lobby(a)
 drum(a)
 ramp(a)
 gallery(a)
 foreground(()=>phaseDesk(a))
 foreground(()=>consoleBank(a))
 instrument(a)
 cableRun(a)
 if(k)return lightwell(scene)
}

