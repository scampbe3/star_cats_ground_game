import {salvageLog,stairFeed} from './salvage-log.js'
import {foreground} from './foreground.js'
import * as T from 'three'
import {incline} from './incline.js'

const cloud=0xccbfaa,silt=0x998c80,bone=0xf4e3c6,steel=0x4e5165,coal=0x171d30,black=0x101320,
      blue=0x5a7084,iron=0x743b2a,red=0xca4525,gold=0xe9a446,sun=0xffde8b
const {PI,min,max,sin,cos,abs,ceil,hypot}=Math
const step={step:true}
function dice(s){return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}

// The original service spine is level from one portal to the other.
// One branch descends to the flooded floor, the other climbs to the plant.
export function exchange(solid,k,ivy,scene){
 k?.group('exchangeShell')
 const mass=(x,X,y,Y,z,Z,c=cloud,m='shell',o)=>{
   solid?.(x,X,y,Y,z,Z,o)
   k?.slab(x,X,y,Y,z,Z,c,m)
 }
 mass(-24,24,-6.2,-2.3,200,248,0x114954,'floor',step)
 for(const d of [-1,1]){
   const x=d<0?-24:21,z=d<0?200:245
   mass(x,x+3,-2.3,7.1,200,248,steel,'wall')
   solid?.(x,x+3,7.1,17.8,203,245)
   for(let j=1;j<5;j++){
      const a=203+7*j
      solid?.(min(d*24,d*26.54),max(d*24,d*26.54),2.6,8.6,a,a+1.28)
   }
   for(const [l,r,n] of [[5,8.45,1.33],[14.36,16.36,1],[22.04,24.04,1]]){
      const a=d<0?200-n:248
      solid?.(l,r,2.6,10.6,a,a+n);solid?.(-r,-l,2.6,10.6,a,a+n)
   }
   mass(-21,21,-2.3,2.6,z,z+3,silt,'floor',step)
   for(const l of [-21,5])mass(l,l+16,2.6,8.65,z,z+3,steel,'wall')
   mass(-21,21,8.65,10.22,z,z+3,cloud)
   solid?.(-5,5,7.96,8.65,z,z+3)
   for(let j=0;j<7;j++){
     const a=202.11+7.1*j
     mass(d<0?-21:20.12,d<0?-20.12:21,2.55,19.25,a-.63,a+.63,steel,'wall')
   }
 }
 k?.group('exchangeDecks')
 function deck(x,X,z,Z,y=2.6){
   mass(x,X,y-.45,y,z,Z,steel,'wall',step)
   if(!k)return
   k.slab(x,X,y-.092,y+.003,z,Z,0x747080,'floor')
   for(const a of [x+.15,X-.15])k.slab(a-.08,a+.08,y-.33,y-.105,z,Z,iron,'iron')
   const n=ceil((Z-z)/2.54)
   for(let j=1;j<n;j++){
     const t=z+j*(Z-z)/n
     k.slab(x,X,y+.003,y+.013,t,t+.043,coal,'iron')
   }
 }
 deck(-21,21,203,207);deck(-21,21,241,245)
 deck(-2.6,2.6,207,241)
 deck(2.6,14,207,215)
 deck(13,21,216,241,7.8)
 // Oxidised posts, faded painted tubing and individual ferrules catch
 // the light from the broken roof. All surfaces use the hall's lighting.
 function rail(x,z,X,Z,y,Y=y){
   const count=ceil(hypot(X-x,Z-z)/2.6)
   const at=(u,h)=>[x+(X-x)*u,y+(Y-y)*u+h,z+(Z-z)*u]
   if(y===Y)solid?.(min(x,X)-.06,max(x,X)+.06,y,y+1.1,min(z,Z)-.06,max(z,Z)+.06,{step:true})
   if(!k)return
   k.beam(at(0,1.065),at(1,1.065),.049,0xc28a40)
   k.beam(at(0,.49),at(1,.49),.027,0x95552b)
   for(let i=0;i<=count;i++){
     const u=i/count
     k.beam(at(u,-.07),at(u,1.07),.048,i%3?0xa56d31:iron)
     k.beam(at(u,-.06),at(u,.16),.073,steel)
     if(i<count&&i%2===0)k.beam(at(u,1.065),at(u+.13/count,1.065),.055,0x814126)
   }
   k.beam(at(0,-.16),at(1,-.16),.123,iron)
 }
 function flight(a,b,z,y,Y,n){
   const d=(b-a)/n
   const guard=incline('x',a,b,y+1.2,Y+1.2)
   for(let i=0;i<n;i++){
     const x=a+i*d,X=x+d,h=y+(Y-y)*(i+1)/n
     mass(min(x,X),max(x,X),h-.42,h,z,z+4,blue,'floor',step)
     k?.slab(x-.022,x+.043,h-.046,h+.009,z+.056,z+3.944,i%5?0xa47941:0xc08c48,'wall')
     for(const t of [z,z+4])solid?.(min(x,X),max(x,X),h-.42,h+1.2,t-.057,t+.057,guard)
   }
   for(const t of [z,z+4]){
     rail(a,t,b,t,y+.1,Y+.1)
     k?.beam([a,y-.16,t],[b,Y-.16,t],.24,steel,'wall')
   }
 }
 flight(-13,-2.6,223,-2.3,2.6,24)
 flight(2.6,13,229,2.6,7.8,25)
 for(const [x,z,X,Z,y] of [
   [-20.08,207,-2.6,207],[14,207,20.08,207],[14,207,14,215],[2.6,215,14,215],
   [-2.6,207,-2.6,223],[-2.6,227,-2.6,241],[2.6,215,2.6,229],[2.6,233,2.6,241],
   [-20.08,241,-2.6,241],[2.6,241,20.08,241],
   [13,216,13,229,7.8],[13,233,13,241,7.8],[13,216,20.08,216,7.8],[13,241,20.08,241,7.8]
 ])rail(x,z,X,Z,y??2.6)
 for(const [x,z,y] of [
   [-19.3,205,2.6],[-11,206,2.6],[8.48,206,2.6],[13.54,214.57,2.6],[7.2,214.57,2.6],
   ...[207.4,215,222.57,228.6,235.1,241.45].flatMap(z=>[[-2.14,z,2.6],[2.14,z,2.6]]),
   [14.6,217,7.8],[14.6,225,7.8],[14.6,233,7.8],[14.6,240,7.8],
   [-18,242,2.6],[-9.5,242,2.6],[9.5,242,2.6],[16,242,2.6]
 ]){
   foreground(()=>{
     mass(x-.26,x+.26,-2.4,y-.44,z-.26,z+.26,coal,'wall')
     k?.slab(x-.41,x+.41,y-.85,y-.46,z-.41,z+.41,iron,'iron')
   })
 }
 // Catch the player on the steel chassis and the back of the camp.
 foreground(()=>{
   for(const z of [217.13,225.93,234.73])solid?.(16.46,20,7.8,13.45,z,z+5.15)
   solid?.(12.24,13.59,2.6,3.24,209.23,212.16,{noClimb:false})
   solid?.(12.46,13.52,2.6,3.44,208,209.05,{noClimb:false})
 })
 salvageLog(solid,k,scene)
 displays(solid,k,false)
 displays(solid,k,true)
 if(!k)return
 shell(k,ivy)
 station(k,ivy)
 return pool(scene,k)
}

// An asymmetric crown carries the island's old split relay. Four battered
// entrances share the same skin language, but only the axial two are open.
function shell(k,ivy){
 const {group,profile,slab,beam,face,line,mul}=k,r=dice(777)
 group('exchangeShell')
 // A fan from the first corner can overlap itself on the concave edges of
 // broken panes. Use one triangulation for the two visible sides instead.
 const both=(q,c,m='wall')=>{
   if(q.length<5){face(q,c,m);face(q.slice().reverse(),mul(c,.68),m);return}
   const flat=i=>q.every(p=>p[i]===q[0][i])
   const idx=T.ShapeUtils.triangulateShape(q.map(([x,y,z])=>new T.Vector2(flat(0)?z:x,flat(0)||flat(2)?y:z)),[])
   if(!idx.length)return
   face(q,c,m,idx);face(q,mul(c,.68),m,idx.map(([a,b,c])=>[a,c,b]))
 }
 function brace(a,b,c,n=4,rad=.15){
   const pt=(i,y)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n+y,a[2]+(b[2]-a[2])*i/n]
   beam(a,b,rad,steel)
   beam(pt(0,1.13),pt(n,1.13),rad,c)
   for(let i=0;i<n;i++)beam(pt(i,i%2*1.13),pt(i+1,(1-i%2)*1.13),rad*.73,c)
 }
 for(const s of [-1,1]){
   const a=s<0?200:248
   const push=(x,X,y,Y,d,D,c,m)=>slab(x,X,y,Y,min(a+s*d,a+s*D),max(a+s*d,a+s*D),c,m)
   const wall=(q,d,D,c,m)=>profile(q,min(a+s*d,a+s*D),max(a+s*d,a+s*D),c,m)
   // A shaded, yellow-edged throat framed by load-bearing precast jaws.
   for(const b of [-1,1]){
     const jaw=(pts,d,D,c)=>wall(pts.map(([x,y])=>[b*x,y]),d,D,c)
     jaw([[4.99,2.6],[8.44,2.6],[9.84,12.4],[5.9,12.4],[5.9,10.71],[3.25,8.55],[4.99,6.81]],-3.23,1.24,cloud)
     jaw([[5.03,2.6],[7.4,2.6],[8.86,12.34],[7.97,12.34],[6.86,8.38],[5.03,7.38]],1.24,1.31,bone)
     jaw([[5.04,4],[7.65,4],[7.9,5.64],[5.04,5.64]],1.32,1.35,red)
     for(const d of [-3.25,1.37]){
       line([[b*5,2.71,a+d*s],[b*5,6.8,a+d*s],[b*3.26,8.53,a+d*s],[0,8.53,a+d*s]],.155,coal)
       line([[b*4.97,4.14,a+d*s],[b*4.97,6.42,a+d*s],[b*3.08,8.31,a+d*s],[b*.44,8.31,a+d*s]],.055,sun,'lamp')
     }
   }
   push(-7.55,7.55,8.56,10.61,-3.2,1.41,bone)
   push(-6.73,6.73,9.02,9.81,1.41,1.49,coal)
   push(-4.43,4.43,9.26,9.34,1.5,1.54,gold,'lamp')
   for(let j=0;j<3;j++)wall([[-1.95+j*1.35,9.01],[-1.06+j*1.35,9.01],[-.58+j*1.35,9.85],[-1.47+j*1.35,9.85]],1.53,1.61,red)
   for(const x of [-24,-16,-8,0,8,16,24]){
     const b=x*.96
     push(b-.64,b+.64,8.21,19.77,-2.05,-.35,steel)
     if(abs(x)>8){
       push(b-1,b+1,2.6,19.83,-.53,.75,cloud)
       push(b-.65,b+.65,2.6,16.5,.76,.92,coal,'wall')
       push(b-.33,b+.33,2.6,15.11,.92,1.02,red)
     }
   }
   for(const x of [-22.45,-14.62,-7.12,.53,8.25,15.9]){
     const w=6.87
     push(x,x+w,10.27,10.98,-2.58,.1,coal)
     push(x,x+w,14.43,14.87,-1.54,.15,silt)
     for(let i=0;i<4;i++){
       const l=x+i*w/4,u=l+w/4
       push(l-.04,l+.095,10.91,18.54,-.79,-.51,steel)
       for(const y of [10.93,14.88]){
         const z=a-.62*s,h=y+3.58
         if(r()>.63)continue
         both([[l,y,z],[u,y,z],[u,h-r()*.96,z],[u-.46,h-.96-r()*2,z],[l,h-r(),z]],r()<.48?0x3a5263:0x233147)
       }
     }
     if(x<-8||x>6){
       push(x,x+w,3.43,7.8,0,.16,coal,'wall')
       for(let i=0;i<9;i++)push(x+.04,x+w-.04,3.65+.45*i,3.77+.45*i,.17,.28,i===5?red:blue)
     }
   }
   brace([-23.4,17.53,a-s],[23.4,17.53,a-s],iron,24,.22)
   // Slab ends break apart around the lost middle of the roof.
   wall([[-24,18.35],[-5,18.35],[-5.93,19.36],[-3.21,19.94],[-7.09,21.62],[-24,23.09]],-3,.3,cloud)
   wall([[3.55,18.35],[24,18.35],[24,23.66],[6.6,21.8],[3.08,20.43],[5.6,19.75]],-3,.3,bone)
   wall([[6,19.72],[23.96,20.57],[23.96,21.49],[8.12,20.62]],.31,.38,red)
   for(let j=0;j<24;j++){
     const x=8.3+r()*15.2,y=19.88+.045*(x-8)+r()*.69
     wall([[x,y],[x-.13,y+.05],[x+.028,y+.091],[x+.16,y+.037]],.385,.39,silt)
   }
   for(const x of [-22.46,-13.8,-9.26,10.43,18.5,21.6]){
     const y=20.57-abs(x)*.037
     line([[x,18.35,a+.325*s],[x-.2,18.81,a+.325*s],[x+.15,y-.53,a+.325*s],[x-.43,y,a+.325*s]],.027,iron)
   }
   for(const x of [-20.15,-11.45,8.84,17.62]){
     const slope=x<0?-.087:.107,lip=x<0?23.09+(x+24)*slope:23.66+(x-24)*slope
     ivy.push([x,lip-.15,a+.34*s,2.15,2.41+r()*4.5,'x',slope,s])
   }
   for(let i=0;i<4;i++){
     const x=-8+r()*3
     line([[x,20.15,a],[x+3,19.22,a+.35*s],[x+3.49,16.3+i*.64,a-.7*s]],.063,iron)
   }
 }
 // Repeating banks of fins step up to the east relay tower.
 for(const s of [-1,1]){
   const P=(a,b,y,Y,z,Z,c,m)=>slab(min(s*a,s*b),max(s*a,s*b),y,Y,z,Z,c,m)
   for(let j=0;j<6;j++){
     const z=203+7*j,h=s===-1?20.39-r()*3.14:21.7+j*.47
     P(21,24,7.1,10.87,z,z+7,cloud)
     P(21,24,15.94,h,z,z+7,silt)
     P(24,24.15,9.1,10.31,z,z+7,red)
     P(23,24.31,2.6,h-.2,z+.04,z+.61,cloud)
     // The existing vine curtains fall from a chipped cap along the crest.
     // Set the lip just behind their crowns so they grow out of the joint.
     if(s>0){
       P(23.6,24.29,h-.43,h+.07,z+.095,z+6.96,cloud)
       if(j===0||j===5)ivy.push([24.29,h-.04,z+3.65,j?2.67:3.16,j?4.05:3.42,'z',0,1])
     }
     for(let i=0;i<3;i++){
       const t=z+.68+2.08*i
       P(22,22.28,10.86,15.95,t,t+.16,coal)
       if(r()>.64)continue
       const pane=[[10.86,t+.11],[10.86,t+2.09],[15.41-r()*2,t+2.09],[15.05-r()*3,t+.84],[15.92,t+.11]]
         .map(([y,d])=>[22.14*s,y,d])
       both(pane,0x354355)
     }
     if(j!==0&&j!==5){
       const fin=[[23.87,2.6],[26.54,2.6],[24.61,9.61],[25.58,17.5],[23.87,h]]
       const side=d=>fin.map(([x,y])=>[x*s,y,d])
       both(side(z+.08),cloud);both(side(z+1.28),cloud)
       const a=side(z+.08),b=side(z+1.28)
       for(let i=0;i<4;i++)both([a[i],a[i+1],b[i+1],b[i]],bone)
     }
     for(const y of [7.14,10.81,15.74])P(20.2,21.1,y,y+.3,z+.04,z+6.96,coal)
     brace([20.56*s,16.24,z],[20.56*s,16.24,z+7],steel)
   }
   // Tall, sun-bleached escarpment plates with a torn edge over the pool.
   for(let j=0;j<14;j++){
     const z=203+3*j,h=19.3+.59*sin(j*.67)
     const u=s>0?9:7,f=j===0||j===13?-1:u+4*sin(j*.44+1.41)+r()*3.55
     const pt=(x,y,t)=>[s*x,h+(21-x)*.07+y,z+t]
     const a=[pt(21,0,0),pt(21,0,3),pt(f,-.21,3),pt(f+.76,-.33,1.76),pt(f-1.24,.16,0)]
     both(a,j%3?0x73695c:0x533e36)
     for(let i=0;i<4;i++)beam(pt(f+.3,0,i*.83),pt(21,.055,i*.83),.096,steel)
     if(j%2===0)line([pt(21,-.55,0),pt(f+.1,-.75,0),pt(f-.61,-1.63-r()*1.4,.1)],.156,iron)
     if(j>0&&j<13){
       for(let i=0;i<6;i++){
         const d=i*.47,w=.18+r()*2.36,y=-r()*.8
         both([pt(f+2,-.36,d),pt(f+2,-.36,d+.44),pt(f-w+.14,y,d+.44),pt(f-w,y-.21,d)],i%2?iron:steel)
       }
     }
   }
 }
 for(const z of [204,211,218,225,232,239,244]){
   if(z===218||z===225){
     brace([-22,17.4,z],[-6,16.28,z],iron,7)
     brace([20,17.4,z],[10,17.94,z],iron,5)
   }else brace([-22,17.64,z],[22,17.64,z],steel,20)
 }
 // Split spire with a sheared-off cap and two exposed copper traces.
 for(const [x,z,h] of [[15.4,206,28.9],[11.03,209,26.6],[-20.7,234,25.06]]){
   const q=[[x,18.24],[x+4,18.24],[x+4.8,h],[x+3.66,h-.27],[x+3.21,h-1.02],[x,h-2.24]]
   profile(q,z,z+7.42,cloud)
   for(let j=0;j<2;j++){
     const a=x+.77+j*.82
     slab(a,a+.49,20,h-2.03,z-.11,z,red)
     slab(a,a+.49,20,h-2.03,z+7.42,z+7.53,red)
   }
   beam([x+2,h-1.5,z+1.43],[x+2,h+1.44,z+1.43],.084,coal)
 }
}

function pool(scene,k){
 const clock={value:0},r=dice(551)
 // Project the wall openings, columns, dark monitor rack and stair rails
 // into the water. One small repeating texture perturbs their silhouettes.
 const data=new Uint8Array(128*128*4)
 for(let i=0;i<data.length;i++)data[i]=r()*255
 const waves=new T.DataTexture(data,128,128)
 waves.wrapS=waves.wrapT=T.RepeatWrapping
 waves.generateMipmaps=true;waves.minFilter=T.LinearMipmapLinearFilter;waves.magFilter=T.LinearFilter
 waves.needsUpdate=true
 const mat=new T.ShaderMaterial({
   uniforms:{clock,waves:{value:waves}},
   vertexShader:`
   varying vec3 P;
   void main(){
     P=(modelMatrix*vec4(position,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
   fragmentShader:`
   varying vec3 P;
   uniform float clock;
   uniform sampler2D waves;
   void main(){
     vec2 x=P.xz-vec2(0.,224.);
     vec3 eye=P-cameraPosition;
     vec2 ray=eye.xz/max(.08,-eye.y);
     float t=clock*.019;
     vec3 a=texture2D(waves,x*vec2(.012,.057)+vec2(t*.39,-t*.45)).rgb;
     vec3 b=texture2D(waves,x*vec2(.045,.133)+vec2(-t,t*.29)+a.rr*.008).rgb;
     vec2 f=(a.rg+b.gr-1.);
     vec3 water=mix(vec3(.027,.11,.19),vec3(.04,.59,.61),
       smoothstep(-.7,.75,.41*f.x+.29*a.b+.17*cos(x.x*.71+x.y*.42))*.8);
     vec2 edge=vec2(21.)-abs(x);
     water*=.39+.61*smoothstep(.0,5.8,min(edge.x,edge.y));
     vec2 q=x+f*.32;
     vec2 v=ray/max(.051,length(ray));
     vec2 reach=(sign(v)*20.-q)/mix(vec2(.00001),v,step(.00001,abs(v)));
     float h=min(reach.x,reach.y);
     vec2 wall=q+v*h;
     float side=reach.x<reach.y?wall.y:wall.x;
     float y=h/max(length(ray),.06);
     vec3 reflected=mix(vec3(.049,.09,.19),vec3(.25,.49,.66),smoothstep(8.,19.,y));
     if(reach.y<reach.x && abs(side)<4.89 && y<10.)reflected=vec3(.66,.62,.46);
     if(fract((side+.6)/7.)<.154)reflected*=.26;
     // The two painted handrails rise in opposite halves of the pool.
     vec2 g=q+ray*5.66;
     float light=abs(g.y)<17.?1.-smoothstep(.03,.18,abs(abs(g.x)-2.6)):0.;
     for(int i=0;i<2;i++){
       float a=i==0?-13.:2.6;
       float slope=i==0?4.9/10.4:.5;
       float h=((i==0?.86:5.76)+(q.x-a)*slope)/max(.005,1.-ray.x*slope);
       vec2 rail=q+ray*h;
       if(h>0.&&rail.x>=a&&rail.x<=a+10.4)
         light+=1.-smoothstep(.02,.16,abs(abs(rail.y-(i==0?1.:7.))-2.));
     }
     float post=abs(fract(q.x*.23)-.5);
     float track=1.-smoothstep(.02,.094,post);
     vec3 c=mix(water,reflected,.57*smoothstep(.21,.95,1.-abs(normalize(eye).y)));
     c*=1.-.49*track;
     c+=vec3(.69,.36,.15)*light*(.11+.26*a.y);
     c+=vec3(.42,.62,.67)*smoothstep(.63,.93,f.x);
     c+=vec3(.13,.19,.31)*smoothstep(7.,50.,length(eye));
     gl_FragColor=vec4(c,1.);
   }`
 })
 const water=new T.Mesh(new T.PlaneGeometry(42,42),mat)
 water.rotation.x=-PI*.5;water.position.set(0,-2,224)
 water.name='Drowned Exchange · blackwater'
 scene.add(water)
 // A fan of softly edged shafts shares one draw. Shorter planes cut
 // around the intact roof beams. The lamp below fades independently.
 const vert=[],color=[],indices=[]
 function pt(p,c){
   const i=vert.length/3
   vert.push(...p);color.push(...c);return i
 }
 const dim=[0,0,0]
 function shaft(x,z,dx,dz,w,power){
   const p=(a,b)=>[x+a*dx+w*b,18.3-a*19.9,z+a*dz+w*b*.64]
   const warm=[power,power*.611,power*.258]
   const start=pt(p(0,0),warm),end=pt(p(1,0),dim)
   for(const a of [-1,1]){
     const l=pt(p(0,a),dim),m=pt(p(1,a*2.1),dim)
     indices.push(start,l,m,m,end,start)
   }
 }
 for(let j=0;j<42;j++){
   const x=r()*7.8-3.46,z=218+r()*5.4
   shaft(x,z,-6,-5.4,r()*.71+.09,.0032+r()**5*.0201)
 }
 const split=indices.length
 for(const [x,y,z,w,c] of [[12.94,3.78,208.5,1.46,[.57,.27,.08]],[12.9,3.484,208.5,1.36,[.18,.056,.009]]]){
   const center=pt([x,y,z],c)
   for(let j=0;j<21;j++){
     const q=a=>[x+w*cos(a),y+(w>1.4?w*sin(a):0),z+(w>1.4?0:w*sin(a))]
     indices.push(center,pt(q(2*PI*j/21),dim),pt(q(2*PI*(j+1)/21),dim))
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vert,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.setIndex(indices)
 const glow=new T.MeshBasicMaterial({vertexColors:true,depthWrite:false,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false})
 glow.forceSinglePass=true
 const halo=glow.clone()
 k.lampHalo(halo)
 geo.addGroup(0,split,0)
 geo.addGroup(split,indices.length-split,1)
 const rays=new T.Mesh(geo,[glow,halo])
 rays.name='Drowned Exchange · last light'
 scene.add(rays)
 return (t,cam)=>{
   clock.value=t
   water.visible=rays.visible=abs(cam.position.x)<72&&abs(cam.position.z-224)<90
 }
}

function station({group,slab,beam,line,face,mul},ivy){
 group('exchangePlant')
 // The transformer bank on the dry utility deck. Ribbed cores, porcelain
 // insulators and unbroken power lines continue into the surviving wall.
 for(const z of [217.13,225.93,234.73]){
   foreground(()=>{
     slab(16.46,20,7.8,8.27,z,z+5.15,coal)
     slab(16.53,19.87,8.27,12.79,z+.16,z+5,blue,'wall')
     slab(16.71,19.56,12.79,13.17,z+.22,z+4.96,steel)
     slab(16.49,19.9,13.17,13.42,z+.03,z+5.12,silt)
     for(let i=0;i<18;i++){
       const x=16.17,t=z+.23+i*.267
       slab(x,16.58,8.45,12.68,t,t+.147,i%3?0x43485d:steel,'wall')
       slab(x-.018,x,8.45,12.68,t,t+.147,0xa3aebb,'iron')
     }
     for(let i=0;i<3;i++){
       const t=z+.91+i*1.69
       slab(16.51,17.1,8.64,11.56,t,t+.65,coal)
       beam([17.38,13.42,t],[17.38,15.28,t],.157,black,'iron',8)
       for(let j=0;j<7;j++)beam([17.38,13.45+j*.233,t],[17.38,13.55+j*.233,t],.31,blue,'wall',8)
       beam([17.38,15.26,t],[17.38,15.62,t],.116,gold)
       line([[17.38,15.59,t],[17.47,15.66,t+.18],[19.54,15.29,t],[20.76,16.29,t]],.056,black)
     }
   })
   for(const a of [z+.61,z+4.69])beam([20.68,4.12,a],[13.11,7.49,a],.37,steel,'wall')
 }
 // Small refuge just past the sealed panel door.
 foreground(()=>{
   const x=12.94
   slab(12.3,13.56,3.07,3.21,209.28,212.13,0x8f7960,'wall')
   slab(12.39,13.56,3.21,3.29,209.41,212.11,0xbfb392,'wall')
   for(const u of [12.46,13.38]){
     beam([u,2.6,209.54],[u,3.08,210.32],.061,steel)
     beam([u,2.6,210.32],[u,3.08,209.54],.061,iron)
     beam([u,2.6,211.41],[u,3.08,211.99],.061,steel)
     beam([u,2.6,211.99],[u,3.08,211.41],.061,iron)
   }
   slab(12.45,13.42,3.29,3.47,209.46,209.97,cloud)
   slab(12.14,13.56,3.29,3.37,210.5,211.98,iron,'wall')
   slab(12.14,12.27,2.83,3.37,210.5,211.98,iron,'wall')
   for(const z of [210.63,210.79,211.63]){
     slab(12.11,13.58,3.37,3.38,z,z+.07,bone)
     slab(12.11,12.15,2.84,3.37,z,z+.07,bone)
   }
   slab(12.46,13.52,2.6,3.44,208,209.05,0x6f5244,'wall')
   slab(12.38,13.59,3.36,3.46,207.92,209.11,iron)
   for(const t of [208.18,208.76])slab(12.44,13.54,2.6,3.49,t,t+.099,coal,'iron')
   const pole=(y,Y,r,c,m='iron')=>beam([x,y,208.5],[x,Y,208.5],r,c,m,10)
   pole(3.49,3.61,.206,coal);pole(3.61,3.98,.16,0xffba32,'lamp');pole(3.98,4.06,.211,iron)
   pole(4.06,4.13,.118,coal)
   for(const d of [-1,1])line([[x,3.51,208.5+.181*d],[x,4.11,208.5+.18*d],[x,4.26,208.5]],.028,black)
 })
 // Broken steel grating and windblown leaves at the flood mark.
 for(const z of [207.21,213.02]){
   slab(8.25,9.76,2.61,2.625,z,z+1.16,black,'iron')
   for(let i=0;i<11;i++)slab(8.25,9.76,2.625,2.633,z+.105*i,z+.048+.105*i,steel,'iron')
   for(let i=0;i<6;i++)slab(8.34+.254*i,8.39+.254*i,2.626,2.634,z,z+1.16,iron,'iron')
 }
 const r=dice(210)
 for(let i=0;i<37;i++){
   const p=8.24+r()*5.49,z=207+r()*7.8
   face([[p,2.636,z],[p+.14,2.641,z+.066],[p+.13,2.651,z-.17]],i%2?red:gold,'lit')
 }
 // A sliver of living crimson hanging through a gap in the beam.
 const stem=[[20.74,7.22,210.4],[16.42,9.79,209.5],[13.02,10.87,210.74],[9.3,10.53,211.06],[6.15,11.55,210.4]]
 line([[21.25,3.76,210.06],[20.37,5.64,210.4],stem[0]],.46,0x402332,'wall',7)
 for(const s of [-1,1])line([[21,1.8,210.42+s*1.36],[20.48,3.8,210.41+s*.42],[20.37,5.64,210.4]],.18,0x532c25,'wall',5)
 for(let i=1;i<stem.length;i++){
   beam(stem[i-1],stem[i],.485-i*.092,0x402332,'wall',6)
   for(let j=0;j<4;j++){
     const a=stem[i],q=[a[0]+r()*3-1.9,a[1]+r()*1.19,a[2]+r()*4-2.05]
     beam(a,q,.081,iron)
     for(let h=0;h<23;h++){
       const u=q[0]+r()*1.8-.9,v=q[1]+r()*.5,w=q[2]+r()*1.8-.9
       const d=r()*.31+.24,c=mul(r()<.56?0xdc2638:0xe55025,.54+r()*.76)
       for(let j=0;j<5;j++){
         const t=h+j*PI*.4
         const f=t=>[u+d*cos(t),v-.18*(1+sin(t)),w+d*sin(t)]
         face([[u,v,w],f(t),f(t+.89)],c,'lit')
       }
     }
   }
 }
 for(const z of [210.5,230.26,241.56])ivy.push([20.16,16.46,z,2.13,5.42,'z',0,-1])
}

// A matching pair of scoreboards slipped on their hoists in different
// directions. Build the boxes and anchors from the same points as the art.
function displays(solid,k,rear){
 k?.group('exchangeMonitors')
 const cols=rear?4:5,rows=rear?2:3,W=.18+3.06*cols,H=.73+2.51*rows
 const r=dice(rear?7721:3425)
 function p(u,h,d=0){
   return rear?[-4-u,1.74+h+.265*u,229.97+.51*u+d+.185*h]
              :[-19.04+u,2.66+h+.086*u,213.37+.42*u-d-.135*h]
 }
 // Segment the tilted cabinet so walking under it and shooting past
 // its torn edges works independently of the direction of the rake.
 if(solid)for(let i=0;i<cols*2;i++){
   const a=W*i/(cols*2),b=a+W/(2*cols)
   const x=p(a,0)[0],X=p(b,0)[0]
   const z=p(a,H,.62)[2],Z=p(b,0,-1.61)[2]
   const l=p(a,0,-1.61)[2],u=p(b,H,.62)[2]
   solid(min(x,X),max(x,X),p(a,0)[1],p(b,H)[1],min(z,Z,l,u),max(z,Z,l,u))
 }
 // Each suspended vent unit is fixed by two straps and has a solid shell.
 const units=rear?[1.79,10.4]:[1.63,7.85,13.93]
 for(const [i,u] of units.entries()){
   const [x,y,z]=p(u,0,-.62),top=y-(rear?1.69:1.96)-.44*(i%2)
   const l=x-.62,b=top-1.31,n=z-.51
   solid?.(l,x+.62,b,top,n,z+.51)
   if(!k)continue
   k.slab(l,x+.62,b,top,n,z+.51,silt,'wall')
   k.slab(l-.015,x+.635,top-.13,top+.02,n-.024,z+.535,steel,'wall')
   for(const d of [-1,1]){
     const f=z+d*.519
     for(let j=0;j<8;j++)k.slab(x-.44,x+.31,b+.24+j*.106,b+.3+j*.106,f-.023,f+.023,coal,'iron')
     k.beam(p(u+d*.39,.04,-.62),[x+(rear?-1:1)*d*.39,top-.025,z+d*.16],.064,coal)
     k.slab(x-.085+d*.39,x+.085+d*.39,top-.04,top+.074,z-.25,z+.25,iron)
   }
 }
 if(!k)return
 const {beam,face,line,slab}=k
 function sheet(a,b,y,Y,d,c,m='wall'){
   face([p(a,y,d),p(a,Y,d),p(b,Y,d),p(b,y,d)],c,m)
 }
 function rim(a,b,y,Y,d,D,c){
   const layer=n=>[p(a,y,n),p(a,Y,n),p(b,Y,n),p(b,y,n)]
   const l=layer(d),h=layer(D)
   for(let j=0;j<4;j++)face([h[j],h[(j+1)%4],l[(j+1)%4],l[j]],c)
 }
 rim(0,W,0,H,.2,-1.61,iron)
 sheet(0,W,0,H,.2,steel)
 face([p(0,0,-1.61),p(W,0,-1.61),p(W,H,-1.61),p(0,H,-1.61)],coal)
 for(let i=0;i<cols;i++){
   const a=.135+i*3.06,b=a+2.91
   for(let j=0;j<rows;j++){
     const y=.56+j*2.51,Y=y+2.31
     rim(a,b,y,Y,.49,.2,iron)
     sheet(a,b,y,Y,.49,r()>.52?0xc1aea2:0x9f9ca1)
     const q=a+.18,Q=b-.43,t=y+.18,T=Y-.17
     sheet(q-.083,Q+.083,t-.074,T+.074,.506,coal)
     sheet(q,Q,t,T,.516,black)
     face([p(q,t,.522),p(q,T,.522),p(Q,T,.522),p(q+.55,t+.34,.522)],i===4&&j===1?0x487685:0x25334a,'iron')
     if(!rear&&i===2&&j===0)stairFeed(k,p,q,t)
     sheet(q,Q,T-.032,T,.523,0x573c37,'lit')
     sheet(b-.33,b-.31,t,T,.523,coal,'iron')
     if(r()<.6){
       const cx=q+.28+r()*1.48,cy=t+.25+r()*1.11
       for(let h=0;h<4;h++){
         const u=h%2?q:Q,v=h<2?t:T
         line([p(cx,cy,.533),p(cx+(u-cx)*.39,cy+(v-cy)*.5,.533),p(cx+(u-cx)*.72,cy+(v-cy)*.44,.533),p(u,v,.533)],.011,0x877f84)
       }
     }
     for(const v of [y+.37,y+.84]){
       beam(p(b-.21,v,.49),p(b-.21,v,.62),.105,coal,'iron',8)
       beam(p(b-.21,v,.616),p(b-.21,v,.631),.076,silt,'iron',8)
     }
     for(let t=0;t<3;t++)beam(p(a+.17,y-.171+t*.054,.509),p(a+1.35,y-.171+t*.054,.509),.022,steel)
     sheet(b-.24,b-.19,y+1.55,y+1.97,.502,j?red:gold,'lit')
   }
   for(let j=0;j<4;j++){
     const u=a+.14+j*.62
     face([p(u,.035,.235),p(u+.18,.48,.235),p(u+.51,.48,.235),p(u+.33,.035,.235)],j%2?coal:gold)
   }
 }
 // Steel ladder frame on the back. Two rigid hoists end in saddles on
 // the existing transverse trusses instead of hanging from empty sky.
 for(const h of [.2,H*.51,H-.16])beam(p(0,h,-1.69),p(W,h,-1.69),.138,steel)
 for(let i=0;i<=cols;i++){
   const u=.1+i*3.06
   beam(p(u,.12,-1.72),p(u,H,-1.72),.139,steel)
   if(i<cols)beam(p(u,i%2?.2:H-.18,-1.69),p(u+3.06,i%2?H-.18:.2,-1.69),.092,iron)
 }
 const hook=(u,h)=>p(u,H+h,-.73)
 for(const h of [0,.85])beam(hook(-.16,h),hook(W+.16,h),.178,iron)
 for(let i=0;i<cols*2;i++)beam(hook(i*W/(cols*2),i%2*.85),hook((i+1)*W/(cols*2),(1-i%2)*.85),.112,steel)
 for(const [u,z,Y] of rear?[[1.48,232,17.64],[W-1.48,239,17.64]]:[[1.48,211,17.64],[W-2.98,218,16.48]]){
   const a=hook(u,.84),x=a[0]
   slab(x-.43,x+.43,Y-.29,Y+.36,z-.44,z+.44,steel,'wall')
   beam([x,Y,z],a,.184,coal)
   for(const d of [-1,1]){
     const b=hook(u+d*1.03,.01)
     beam([x,Y-.24,z],b,.071,iron)
     beam(hook(u+d*1.03,-.08),hook(u+d*1.03,.19),.162,steel)
   }
 }
 // Keep a few heavy leads. Both ends disappear into real sockets on
 // the underside, and the loops hang between the equipment straps.
 for(let j=0;j<units.length-1;j++){
   const a=units[j]+.84,b=units[j+1]-.84
   for(const d of [-1,1]){
     const depth=-.77+d*.35,q=[]
     for(const u of [a,b])beam(p(u,.03,depth),p(u,-.19,depth),.142,steel,'iron',6)
     for(let i=0;i<=12;i++){
       const t=i/12
       q.push(p(a+t*(b-a),-.11-(2.19+.44*d)*4*t*(1-t),depth))
     }
     line(q,d>0?.087:.069,d>0?black:iron,'iron',6)
   }
 }
}
