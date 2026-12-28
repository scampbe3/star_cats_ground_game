import * as T from 'three'
import {crown as C} from './highland-plan.js'
import {random,strata} from './highland-stone.js'
const {sin,cos,PI,max,min,atan2}=Math
const mix=(a,b,t)=>a+(b-a)*t

// Use the mountain's weather field at three scales. The strata and
// seepage follow world height right around the rock, including the two
// broken faces at the open ends of the vault.
function limestone(map){
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map})
 mat.customProgramCacheKey=()=>'karst'
 mat.onBeforeCompile=o=>{
   const vary='varying vec3 ledge;\n'
   o.vertexShader=vary+o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nledge=position;')
   o.fragmentShader=vary+o.fragmentShader.replace('#include <map_fragment>','')
   .replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 p=ledge-vec3(202.,84.51,-681.);
     vec3 N=abs(normalize(cross(dFdx(p),dFdy(p))));
     vec3 w=N*N*N*N;
     w/=w.x+w.y+w.z;
     vec3 v=p*vec3(.142,.231,.142);
     vec3 stone=texture2D(map,v.zy).rgb*w.x + texture2D(map,v.xz).rgb*w.y + texture2D(map,v.xy).rgb*w.z;
     vec2 uv=vec2(p.x+.69*p.z+.14*p.y,p.y+.108*p.x-.145*p.z);
     vec3 veins=texture2D(map,uv*vec2(.043,.24)+.028*stone.r).rgb;
     vec3 ore=texture2D(map,(uv+.26*stone.r)*vec2(.114,.042)).rgb;
     float bed=veins.r+.23*stone.r-.1;
     float grit=dot(stone-vec3(.5),vec3(.93,.37,.39))+.53*(bed-.5)+.31*(ore.g-.5);
     float light=clamp(.98+grit,.37,1.65);
     float line=smoothstep(.56,.59,bed)-smoothstep(.591,.605,bed);
     float chalk=smoothstep(.593,.61,bed)-smoothstep(.61,.634,bed);
     vec3 base=diffuseColor.rgb;
     vec3 color=base*(vec3(light+.19*chalk-.21*line)+vec3(.23,.08,-.13)*(ore.r-.5));
     float slip=ore.r*.50+stone.r*.29+stone.g*.21;
     float moss=smoothstep(.559,.63,slip+.062*w.y+.035*veins.r);
     float fleck=smoothstep(.56,.63,stone.g+.32*ore.g-.16);
     color=mix(color,vec3(.53+.12*fleck,.44+.12*fleck,.15)*light*min(.32,base.g),moss*.94);
     color+=base.g*vec3(.29,.29,.19)*fleck*smoothstep(.59,.67,slip);
     diffuseColor.rgb=color;
   `)
 }
 return mat
}

// A single open sweep. Each section runs along the wall, under the
// shelves and back up through the surviving edge of the old skylight.
// The extra samples between piers let beds split and rejoin locally.
function crescent(geo,piers,leaves,vine,rnd,fern){
 const {quad,tri}=geo
 const count=3*(piers.length-1)
 const inner=[],outer=[]
 // Height, inward projection, colour, light at base and top of each bed.
 const beds=[
   [-4,0],[.26,.42,0x42595b,.43,.67],[1.73,.8,0x748485,.59,.92],
   [2.24,-.09,0x91a18a,.68,1.1],[2.59,-.51,0x364b50,.37,.63],
   [2.86,.18,0x40514f,.55,.74],[5.14,.6,0x83928c,.71,1.06],
   [5.59,-.66,0x98ac69,.89,1.25],[6.78,-.97,0x776f5f,.73,.62],
   [7.07,.42,0x3a4b4b,.53,.73],[8.88,.76,0x788880,.71,1.1],
   [9.27,1.22,0x546061,.67,.75],[9.64,1.36,0x89958a,.83,.96],
   [9.97,.55,0x7c924e,.83,1.12],[11.98,.85,0x727d78,.61,.96],
   [12.46,1.81,0x455759,.61,.71],[13.86,1.27,0x78867d,.83,1.13],
   [14.36,.05,0x729059,.71,1.06],[14.68,1.19,0x394849,.52,.72],
   [16.26,1.46,0x8d9180,.68,.99],[16.84,1.12,0x79816a,.8,1.01],
   [17.14,.39,0x728768,.89,.73],[17.58,1.48,0x4e6160,.58,.78],
   [18.46,1.17,0x828677,.69,.98],[20.18,.36,0xa19780,.68,.96],
   [20.47,-.31,0x8e9a62,.85,1.09],[20.86,.51,0x515f5d,.65,.76],
   [22.19,.45,0xa4a38c,.8,1.1],[23.48,0,0xc0b694,.86,1.27],
   [24.06,-.25,0x8f9e4d,.87,1.12],[25.66,-1.15,0xa8b852,.79,1.22]
 ]
 for(let k=0;k<=count;k++){
   const j=k/3,i=Math.min(25,Math.floor(j)),f=j-i,a=(j-13)*.6*PI/13
   const X=mix(piers[i][0],piers[i+1][0],f),Z=mix(piers[i][1],piers[i+1][1],f)
   const r=1+.06*sin(7*a+.3)+.077*cos(4*a)+.025*sin(12*a)
   const ex=201.2+10.6*r*sin(a),ez=-681.86+7.13*r*cos(a)+.71*sin(2*a)
   const crownY=.9*sin(j*1.22)+.47*cos(.37*j)
   const joint=rnd(-.33,.45)+.47*sin(j*3.3)
   const thickness=.94+.29*sin(2.44*j)+.14*cos(1.5*j)
   const inside=[],outside=[]
   for(const [n,[h,d]] of beds.entries()){
     const u=max(0,min(1,(h-9.8)/13.68)),t=u*u*(3-2*u)
     const under=1-t
     const ripple=.58*sin(j*1.94+h*.23)+.53*sin(h*.28-j*.92)+.13*cos(3.89*j)
     const fracture=under*(joint+.47*cos(2.21*j+.62*h)+rnd(-.11,.1))
     const inset=fracture+d*(thickness+.28*sin(.51*h+.89*j))
     const fault=.66*sin(.26*k+.41*h)+.34*cos(.94*k-.56*h)+.19*joint
     const y=C+h+mix(ripple+fault,crownY,t)
     const x=mix(X,ex,t)-sin(a)*inset,z=mix(Z,ez,t)-cos(a)*inset
     inside.push([x,y,z])
     // Fanned upper shelves. Their ends are joined to the inner face
     // below, leaving clear air across the whole width of the balcony.
     const fan=1.13+.055*cos(5*a)+.025*cos(11*a)
     const q=(h-9.8)/15.86
     const taper=max(0,q)**5
     const shift=joint+.21*d+.53*cos(h*.66+j)
     outside.push(n===beds.length-1?inside[n]:[
       mix(200+(X-200)*fan+sin(a)*shift,x,taper),y+max(0,q)*(.8+.44*sin(3*j)),
       mix(-690+(Z+690)*fan+cos(a)*shift,z,taper)
     ])
   }
   inner.push(inside);outer.push(outside)
 }
 for(let k=0;k<count;k++){
   const q=inner[k],v=inner[k+1],l=outer[k],b=outer[k+1]
   for(let n=1;n<beds.length;n++){
     const [h,,col,lo,hi]=beds[n]
     const hue=.91+.11*cos(k*.72+n*.33)+.11*sin(k*.27+n*.5)+rnd(-.09,.085)
     const light=hue*(.81+.3*(1-sin(PI*k/count)))
     // The thin deposits peter out across a fault.
     const fade=.5+.39*sin(.283*k+.42*n)+.11*cos(.79*k-.18*n)
     const weak=lo<.69&&fade<.52&&h>1
     quad(q[n-1],v[n-1],v[n],q[n],weak?0x79847c:col,(weak?.62:lo)*light,(weak?.87:hi)*light)
     quad(l[n-1],b[n-1],b[n],l[n],h<22?0xa7977d:0x87a044,hue*.76,hue)
     if(![7,13,17,25,29].includes(n)||k%2||rnd()>.45)continue
     const [x,y,z]=q[n-1],a=atan2(v[n-1][2]-z,v[n-1][0]-x)
     // Start in front of the cut instead of inside the next layer.
     vine(leaves,x+.05*sin(a),y+.16,z-.05*cos(a),rnd(.63,2.22),rnd(1.13,h>18?7.02:4.14),rnd,a+PI,.72+.014*h)
     for(let i=-1;i<2;i++)leaves.tuft(x+.43*i*cos(a),y-.18,z+.43*i*sin(a),.99,.58,a+.82*i,8,.94)
     if(k%6===2&&n<28)fern(x,y-.14,z,rnd(.58,1.11),true)
   }
 }
 ribs(geo,leaves,inner,vine,fern)
 for(const k of [0,count]){
   const q=inner[k],v=outer[k]
   let prev=q
   for(let j=1;j<=6;j++){
     const t=j/6
     const row=j===6?v:q.map(([x,y,z],n)=>{
       if(n===q.length-1)return q[n]
       const r=sin(t*PI)*(1.6+.55*sin(4*j)+.49*cos(.69*n+1.31*j)+.48*beds[n][1])
       return [mix(x,v[n][0],t),mix(y,v[n][1],t)+.35*sin(j*1.3),mix(z,v[n][2],t)-r]
     })
     for(let n=1;n<q.length;n++){
       const c=beds[n][2],low=beds[n][3]<.66,light=rnd(.72,1.06)
       const tint=n>q.length-3?c:low?0x5a625d:j%3===2?0x938d79:0xb7a185
       if(n===q.length-1)tri(prev[n-1],row[n-1],row[n],tint,light)
       else quad(prev[n-1],row[n-1],row[n],prev[n],tint,light*.79,light*1.1)
     }
     if(j!==6){
       const [x,y,z]=row[26]
       const a=atan2(z-prev[26][2],x-prev[26][0])
       const angle=cos(a)<0?a:a+PI
       vine(leaves,x,y+.16,z-.14,rnd(1.33,2.73),rnd(4.42,10.54),rnd,angle,1.05)
       for(let m=0;m<4;m++)leaves.tuft(x+.39*(m-2)*cos(a),y-.25,z+.39*(m-2)*sin(a),1.14,.8,m,8,.99)
     }
   }
 }
}

// Broken ribs bridge several beds at once. Each is buried at its back
// inside the continuous sweep. The projecting noses support little mats
// of maidenhair, so the shelf planting has physical roots from below.
function ribs(geo,leaves,inner,vine,fern){
 const r=random(94174),{quad,tri}=geo
 function shelf(k,n,w,H,depth,lush){
   const a=(k/3-13)*.6*PI/13,dx=cos(a),dz=-sin(a)
   const [x,y,z]=inner[k][n],tilt=r(-.35,.32)
   if(n===6)H=y-C+1.59
   const P=(u,h,d)=>[x+w*u*dx+depth*d*dz,y+h+u*tilt,z+w*u*dz-depth*d*dx]
   const shape=[[-1,-1.55],[-.95,.06],[-.72,.62],[-.31,.89],
      [.08,1],[.47,.83],[.86,.65],[1,.13],[1,-1.61]]
   const outline=shape.map(([u,v])=>[u*r(.85,1.05),v*r(.79,1.15),r(-.12,.12),r(.67,1.1)])
   const tone=[0x8d9584,0x748988,0x8e8774,0x99937e,0x7e8b80][k%5]
   const bands=[[1,.75],[.87,.91,0x465755],[.71,.96,tone],[.38,.88,tone],
       [.32,.97,0x4e605d],[.11,1.03,tone],[.05,.97,lush?0x70843f:tone],
       [0,.78,lush?0x94af4b:0xb0a183]]
   let prev
   for(let j=0;j<bands.length;j++){
     const [f,m,c]=bands[j]
     const row=outline.map(([u,v,t],i)=>{
       const y=-H*(f+t*(.15+.61*sin(f*PI)))
       return P(m*u+.18*f,y,v*(m+.06*sin(j+i))-(n===6?-.08:.45)*f)
     })
     for(let i=0;i<row.length;i++){
       const i1=(i+1)%row.length,A=row[i],B=row[i1],l=outline[i][3]
       if(!j)tri(A,B,P(.12,-H*1.1,-.27),0x4e5d5b,.83,.65,.32)
       else quad(prev[i],prev[i1],B,A,c,l*(.43+.36*(1-f)),l*(.66+.47*(1-f)))
       if(j!==bands.length-1)continue
       tri(A,B,P(.03,.017,-.24),lush?0x7a973a:0xaca28b,l,1.03,.82)
       if(!lush||i<2||i>6)continue
       const [u,v]=outline[i],size=r(.42,.92)
       leaves.tuft(...P(u*.68,-.13,.61*v),size*1.48,size*.88,r(0,6.28),8,.96)
       if(i===3)fern(...P(u*.67,-.18,.67*v),r(.99,1.68),true)
       if(i===4||i===6&&r()<.53)vine(leaves,...P(.97*u,-H*.065,1.06*v),r(.81,1.85),min(H*.84,r(1.6,4.89)),r,PI-a,.87)
     }
     prev=row
   }
 }
 for(let k=3;k<77;k+=Math.floor(r(4,9))){
   const high=r()<.54
   const n=high?16:12
   shelf(k,n,r(1.48,3.54),r(4.55,7.3),r(1.18,2.4),true)
   if(k%3!==1)shelf(k+1,n-3,r(1.17,2.32),r(2.87,4.23),r(1.6,2.98),false)
 }
 for(let k=4;k<77;k+=Math.floor(r(6,12))){
   shelf(k,24,r(1.52,3.26),r(3.71,5.21),r(1.31,2.54),k%3!==0)
 }
 for(const k of [5,14,22,35,46,55,60,72])shelf(k,6,r(1.4,3.1),3.04,1.52,true)
}

// Broken plates and mossy flanks around the surviving balcony.
function plates(geo,leaves,rocks,rnd){
 const {tri,quad}=geo
 function bed(x,z,w,d,h,b,small){
   const count=small?8:15,start=rnd(-.84,.95)
   const shape=Array.from({length:count},(_,i)=>{
     const a=start+(i+rnd(-.16,.16))*2*PI/count
     const notch=i%5===0?.82:1
     return [cos(a)*rnd(.93,1.08)*notch,sin(a)*rnd(.94,1.08)*notch,rnd(.67,1.23)]
   })
   const courses=small?[[0,.91],[.58,1],[1,.68]]:[
      [0,1],[.38,.96],[.48,.85],[.54,.93],[.74,.99],[.82,.93],[.95,.87],[1,.74]]
   let prev
   const lush=.4+.19*sin(start*19)
   for(const [j,[t,m]] of courses.entries()){
     const layer=shape.map(([a,u,bump],i)=>{
       const r=m+.04*sin(j+i+start*2)
       const tilt=.127*sin(2*i/count*PI+start)*sin(.78*PI*t)
       return [x+w*r*a,mix(b,h,t+(t===1?0:tilt))-(t===1?.08*(bump-.67):0),z+d*r*u]
     })
     if(!prev&&h<C+1)for(let i=0;i<count;i++){
       const g=(i+1)%count,foot=([x,y,z])=>[x,C-1.63,z]
       quad(foot(layer[i]),foot(layer[g]),layer[g],layer[i],0x685746,.41,.84)
     }
     if(prev)for(let i=0;i<count;i++){
       const g=(i+1)%count,L=prev[i],R=prev[g],A=layer[i],B=layer[g]
       const green=!small&&j>=6&&cos(start+i*1.31)>-lush
       const c=green?j===6?0x5e833d:0x96aa50:j===3?0x414e4e:0xa09983
       const light=(.79+.22*shape[i][0]-.08*shape[i][1])*shape[i][2]
       quad(L,R,B,A,c,light*(.47+.32*t),light*1.24)
       if(t===1){
         tri(A,B,[x,h,z],small?0xa3a080:green?0x8caa41:0x929950,light,light,1.17)
         if(green&&i%3===1&&w>1.7){
           leaves.tuft(A[0],A[1]-.084,A[2],rnd(.44,.84),rnd(.26,.56),start+i,8,.87)
         }
       }
     }
     prev=layer
   }
 }
 for(const [x,z,w,d,h] of rocks){
   const b=C-.27
   bed(x,z,w,d,h,b,false)
   if(w<1.55)continue
   for(let i=0;i<6;i++){
     const a=rnd(0,2*PI),r=rnd(.81,1.08),s=rnd(.12,.29)
     bed(x+r*w*cos(a),z+r*d*sin(a),w*s,d*s*.87,C+min(.36,(h-C)*s*.96),b,true)
   }
 }
 // Keep the scattered stones on the exposed sides of the dry basin.
 for(let i=0;i<67;i++){
   const a=rnd(0,2*PI),r=rnd(.94,1.036),u=rnd(.13,.48)
   if(sin(a)>.05||sin(a)<-.71||sin(a*6)<-.33)continue
   bed(202+10.81*r*cos(a),-681+9.5*r*sin(a),u,u*.78,C+u*.49,C-.13,true)
 }
}

// Cut just the enclosed Crosscut entry passage out of the rock. Several
// buttress triangles extend from the passage to the exposed summit. Split
// them on each face, keeping the exterior fragments and their original light.
function clearVestibule(bank){
 const bounds=new T.Box3(new T.Vector3(197.7,83.98,-670.4),new T.Vector3(201.3,88.12,-664.68))
 const test=new T.Triangle()
 const planes=[]
 for(let k=0;k<3;k++)planes.push([k,1,bounds.min.getComponent(k)],[k,-1,bounds.max.getComponent(k)])
 function tri(a,b,c,tint,f=1,g=f,h=f,exposed=false){
   test.a.fromArray(a);test.b.fromArray(b);test.c.fromArray(c)
   if(!bounds.intersectsTriangle(test))return bank.tri(a,b,c,tint,f,g,h,exposed)
   let poly=[[...a,f],[...b,g],[...c,h]]
   for(const [axis,sign,end] of planes){
     if(poly.length<3)break
     const outside=[],inside=[]
     let prev=poly.at(-1),d=(prev[axis]-end)*sign
     for(const point of poly){
       const e=(point[axis]-end)*sign
       if(d*e<0){
         const cut=prev.map((x,i)=>mix(x,point[i],d/(d-e)))
         outside.push(cut);inside.push(cut)
       }
       if(e<=0)outside.push(point)
       if(e>=0)inside.push(point)
       prev=point;d=e
     }
     for(let i=2;i<outside.length;i++){
       const p=outside[0],q=outside[i-1],r=outside[i]
       bank.tri(p.slice(0,3),q.slice(0,3),r.slice(0,3),tint,p[3],q[3],r[3],exposed)
     }
     poly=inside
   }
 }
 function quad(a,b,c,d,tint,u=1,v=u,exposed=false){
   tri(a,b,c,tint,u,u,v,exposed)
   tri(c,d,a,tint,v,v,u,exposed)
 }
 return {tri,quad,finish:bank.finish}
}

export function grottoStone(geology,leaves,piers,buttresses,boulders,vine,fern){
 const stone=clearVestibule(geology.bank())
 // Preserve the outline at the last jump, where collision is fitted
 // to the two bevels of the actual pillar.
 const pillar=strata(stone,random(1431374507))
 for(const [x,z,w,d,h] of buttresses)pillar(x,z,w,d,-18,h,1)
 crescent(stone,piers,leaves,vine,random(98262),fern)
 plates(stone,leaves,boulders,random(332516))
 const mesh=stone.finish('spring limestone')
 mesh.material=limestone(geology.field)
 return mesh
}
