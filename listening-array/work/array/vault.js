import {foreground} from './foreground.js'
import {cloudPine} from './cloud-pine.js'
import {spall} from './spall.js'
import {patch} from './botany.js'

const shell=0xdfccab,scarlet=0xcc4926,light=0xffb447,bronze=0xaa6b32,iron=0x3b3d42,
      ink=0x191e25,dust=0x98826f,moss=0x757c32
const {sin,cos}=Math
const entrance={step:true}

// The two heels of the torn west wall and a separated tooth of concrete.
// Keep the central spill channel clear from both sides of the archive.
function brokenSill(solid,k,ivy){
 // The fragments still retain the raised water. Sloping shoulders on
 // both sides let Rose cross the low, weathered centre without jumping.
 const cracks=[-426,-423.85,-422.16,-420.56,-419.85,-418.42,-417.26,-416.1,-414.91,-412.76,-410]
 for(let i=1;i<cracks.length;i++){
   const a=cracks[i-1],b=cracks[i],x=39.9+.11*sin(4*i),h=.455+.027*cos(5*i)
   const toe=x-.68+.19*cos(i*2)
   solid?.(toe,x,-.08,.224,a,b,entrance)
   solid?.(x,40.63,-.08,h,a,b,entrance)
   solid?.(40.63,41.2,-.08,.235,a,b,entrance)
   if(k)k.profile([[toe,-.12],[toe,.07],[x-.18,.28],[x,h-.05],[40.09,h],[40.47,h+.02],[40.77,.35],[41.2,.14],[41.2,-.12]],a,b,i%2?0x9a8971:0xb6a180)
 }
 const pieces=[
   [[-426.2,2.83],[-425.57,2.56],[-425.42,1.64],[-424.84,1.77],[-424.36,1.28],
    [-423.76,1.39],[-423.58,.69],[-422.83,.58],[-422.47,.23]],
   [[-421.95,.46],[-421.7,.92],[-421.08,.83],[-420.79,.38]],
   [[-415.42,.26],[-414.96,.57],[-414.36,.52],[-414.15,1.14],[-413.58,1.48],
    [-413.03,1.31],[-412.9,1.75],[-412.18,1.56],[-411.66,1.96],[-411.38,2.63],[-409.9,3.11]]
 ]
 for(const piece of pieces){
   let prev
   for(const [z,h] of piece){
     const u=.14*cos(z*15),v=.11*sin(11*z)
     const section=[[39.9,-.16,z],[39.97+u,h*.66,z],[40.19+v,h-.09,z],
       [40.52+u,h+.08,z],[40.83+v,h-.16,z],[41.03+u,h*.57,z],[41.1,-.16,z]]
     if(prev){
       const [start,H]=prev
       solid?.(39.96,41.04,-.16,(h+H)/2,start,z,{noClimb:false})
       if(k)for(let j=0;j<6;j++){
         const a=prev[2],c=j===0||j===5?shell:j===1||j===4?dust:j===2&&v>0?moss:0xbcaa8d
         k.face([a[j],section[j],section[j+1]],c)
         k.face([a[j],section[j+1],a[j+1]],j>0&&j<5?0xb19b78:c)
       }
     }else k?.face(section,dust)
     prev=[z,h,section]
   }
   k?.face(prev[2].reverse(),dust)
 }
 // Fallen blocks spill across the old wall line onto shore and into the
 // water. Broad facets follow the broken wall, with one torn painted face.
 for(const [x,z,w,d,h] of [[39.42,-425.36,.82,.65,1.14],[39.17,-424.39,.59,.51,.61],
    [41.34,-423.37,.86,.82,.94],[39.73,-421.67,.67,.44,.37],[41.37,-413.58,.57,.94,.82],
    [39.41,-412.61,.86,1.18,1.1],[38.56,-411.54,.74,.66,.53],[39.43,-414.45,.69,.73,.44]]){
   solid?.(x-.82*w,x+.82*w,-.1,h*.84,z-.79*d,z+.79*d,{noClimb:false})
   if(!k)continue
   const base=[[-1,.49],[-.21,1],[.8,.75],[1,-.45],[.14,-1],[-.96,-.71]]
   const bottom=base.map(([a,b])=>[x+w*a,-.16,z+d*b])
   const top=base.map(([a,b])=>[x+w*a*.76,h*(.84+.19*a-.22*b),z+d*(b*.72+.07)])
   k.face(top,shell)
   for(let i=0;i<6;i++){
     const j=(i+1)%6
     k.face([bottom[i],bottom[j],top[j],top[i]],i===5&&h>1?scarlet:i%2?dust:0xcdb894)
   }
 }
 if(!k)return
 spall(k,38.93,0,-421.97,1.4,1.39,27,.32)
 spall(k,38.61,0,-413.67,1.64,2.6,37,.42)
 for(const [z,h,s] of [[-424.86,1.58,1],[-423.98,1.23,1],[-421.41,.67,1],[-413.2,1.16,-1],[-412.92,1.41,-1]]){
   k.line([[40.55,h-.35,z],[40.48,h+.38,z],[40.3,h+.69,z+.22*s],[40.22,h+.63,z+.59*s]],.036,bronze,'iron',5)
 }
 ivy.push([39.92,1.52,-424.65,1.07,1.19,'z',0,-1],[41.06,1.71,-411.99,1.12,1.06,'z',0,1])
}

// West wing of the station. The last few instruments were left high and dry
// when the sea broke through the far end of the memory vault.
export function vault(solid,k,ivy,scene){
 k?.group('vault')
 const block=(a,b,c,d,e,f,C=shell,m='shell',flags)=>{
   solid?.(a,b,c,d,e,f,flags)
   k?.slab(a,b,c,d,e,f,C,m)
 }
 // The reader's balcony, one long service walk and a landing by the breach.
 for(let j=0;j<5;j++){
   const h=1.05-.21*j
   block(78+.5*j,78.5+.5*j,-.18,h,-415.47,-409.54,shell,'floor',entrance)
   block(72.5-.5*j,73-.5*j,-.16,h,-415.58,-412.38,dust,'floor',entrance)
   block(45,49,-.16,h,-416+j*.5,-415.5+j*.5,dust,'floor',entrance)
 }
 block(73,78,-.05,1.05,-428.5,-405.5,shell,'floor',entrance)
 block(49,73,.72,1.05,-425,-421,dust,'floor',entrance)
 block(45,49,.49,1.05,-425,-416,shell,'floor',entrance)
 for(let j=0;j<6;j++)for(const z of [-424.75,-421.25]){
   const x=47+j*4.7
   block(x-.24,x+.24,-.12,.72,z-.24,z+.24,iron)
 }
 const rail=(a,b,v,z)=>{
   solid?.(a-.064,b+.064,1.04,2.12,v-.064,z+.064,{cameraPass:true})
   if(!k)return
   const n=Math.ceil((b-a+z-v)/2)
   for(let i=0;i<=n;i++){
     const x=a+(b-a)*i/n,w=v+(z-v)*i/n
     k.beam([x,1.03,w],[x,2.12,w],.057,bronze,'iron',6)
     k.slab(x-.113,x+.113,1.05,1.15,w-.113,w+.113,iron)
   }
   for(const h of [1.42,2.11])k.beam([a,h,v],[b,h,z],h>2?.068:.035,h>2?scarlet:iron,'iron',7,true)
 }
 rail(45.11,72.91,-424.9,-424.9)
 rail(48.9,72.9,-421.1,-421.1)
 rail(45.11,45.11,-424.9,-416.1)
 rail(48.9,48.9,-421.1,-416.1)
 rail(73.09,73.09,-421,-415.79)
 // The case sits on the dry side of the deck with room to pass at the jamb.
 const caseX=73.28, caseZ=-411.66
 foreground(()=>{
   solid?.(caseX,caseX+2.22,1.05,2,caseZ,caseZ+4.1)
   solid?.(caseX+.15,caseX+2.07,2,2.36,caseZ+3.14,caseZ+3.91)
 })
 // The light entrance wall owns the exposed corners. Butt the dark walls
 // against it and the roof so no overlapping faces shimmer across the cove.
 const jamb=77.05,soffit=13.9
 for(const z of [-429,-406]){
   block(40,jamb,-.54,soffit,z,z+1,0x464443,'wall')
   block(jamb,78,-.54,-.36,z,z+1,0x464443,'wall')
 }
 block(jamb,78,-.36,soffit,-429,-415.47)
 block(jamb,78,-.36,soffit,-409.54,-405)
 block(jamb,78,7.23,soffit,-415.47,-409.54)
 block(40,41,-.3,14,-429,-426)
 block(40,41,-.3,14,-410,-405)
 brokenSill(solid,k,ivy)
 solid?.(40,41,9.51,14,-426,-410)
 solid?.(37.94,38.69,-.16,5.1,-423.83,-423.05,{tree:true})
 for(const [a,b,z,Z] of [[40,46,-429,-405],[57,78,-429,-405],[46,57,-416,-405],[46,57,-429,-425]])
   block(a,b,soffit,14.67,z,Z,dust,'wall')
 if(!k)return
 const {slab,face,line,beam,profile}=k
 // A recessed, forked headpiece above the records entrance.
 slab(77.98,78.41,7.28,7.84,-416.3,-408.6,iron)
 slab(78.38,79.82,7.58,7.85,-416.5,-408.58,shell)
 for(const z of [-416.29,-409.57]){
   slab(78,78.47,1,7.26,z,z+.8,iron)
   slab(78.41,78.61,1,6.94,z+.29,z+.48,bronze)
   for(let j=0;j<8;j++)slab(78.58,78.66,2+j*.29,2.19+j*.29,z+.22,z+.54,light,'lit')
 }
 for(let i=0;i<5;i++){
   const z=-415.21+1.12*i
   slab(78.61,79.52,7.49,7.58,z,z+.81,i===1?iron:light,i===1?'iron':'lamp')
 }
 for(const [z,Z] of [[-429,-416.5],[-408.49,-405]])slab(78,78.08,6.17,6.64,z,Z,scarlet)
 slab(78,78.1,9.76,12.57,-428.51,-405.74,ink)
 for(let i=0;i<17;i++){
   const z=-428.38+i*1.34
   slab(78.12,78.24,9.92,12.48,z,z+1.24,i%7===2?0x915632:0x394955)
   if(i%7===2)slab(78.26,78.3,10.39,10.59,z,z+1.18,light,'lamp')
 }
 for(const z of [-427.41,-420.73,-408.27]){
   profile([[77.83,0],[80.35,0],[78.63,8.59],[79.17,14.98],[77.84,14.98]],z,z+1.36,shell)
   slab(78.83,79.15,12.83,14.74,z-.07,z+1.42,scarlet)
   ivy.push([79.13,14.98,z+.54,2.76,4.12,'z',0,1])
 }
 // Recessed cooling slots on the concrete outer buttresses.
 for(const s of [-1,1]){
   const z=-417+s*12
   for(let i=0;i<6;i++){
     const x=40+6*i
     slab(x,x+6.02,-.4,7,z-.19,z+.19,shell)
     slab(x,x+6.02,7,7.55,z-.19,z+.19,scarlet)
     slab(x,x+6.02,7.55,11.5,z-.19,z+.19,shell)
     slab(x,x+6.02,13.24,14.72,z-.28,z+.28,shell)
     slab(x,x+.84,-.24,14.91,z-.48,z+.48,dust)
     for(let j=0;j<7;j++)slab(x+.97+j*.73,x+1.14+j*.73,11.46,13.25,z-.3,z+.3,iron)
     if((i+s)%3===0)ivy.push([x+2.3,14.67,z+.42*s,5.08,5.24,'x',0,s])
   }
 }
 // An irregular silhouette of concrete and exposed reinforcement.
 const edge=[[-426,0],[-426.21,2.21],[-425.31,3.2],[-425.56,4.73],[-424.9,5.2],
  [-424.38,7.78],[-423,9.05],[-421.12,10.95],[-419.94,10.43],[-418.14,10.61],
  [-417,9.4],[-416.08,9.61],[-414.94,7.69],[-413.53,6.93],[-413.91,6.3],
  [-412.74,5.11],[-411.15,3.43],[-411.42,2.9],[-410,1.56],[-410,0]]
 for(let i=1;i<edge.length;i++){
   const [z,y]=edge[i-1],[Z,Y]=edge[i],a=41.08+.35*sin(i),b=41.08+.35*sin(i+1)
   const lip=[[a,y,z],[b,Y,Z],[40,Y,Z],[40,y,z]]
   face(lip,dust);face(lip.reverse(),dust)
   const pivot=i<8?-426:i>=13?-410:null
   for(const x of [40,41.02]){
     const q=[[x,y,z],[x,Y,Z]]
     if(pivot==null)q.push([x,14.22,Z],[x,14.22,z])
     else{
       if(Z!==pivot)q.push([x,Y,pivot])
       if(z!==pivot)q.push([x,y,pivot])
     }
     if(q.length>=3){face(q,shell);face(q.reverse(),shell)}
   }
   if(i%2){
     line([[40.6,y+.15,z],[40.5,y-.73,z+.23],[40.89,y-1.34,z+.26]],.04,bronze)
     if(y>4)ivy.push([41.1,y+.06,z,1.7,1.9+sin(i),'z',0,1])
   }
 }
 for(const [z,Z,h] of [[-426,-421.12,10.95],[-414.94,-410,7.69]])slab(40,41,h,14.19,z,Z,shell)
 // The alignment stripe stops abruptly at the torn concrete.
 slab(41.04,41.08,6.21,6.57,-413.43,-406.06,scarlet)
 slab(41.04,41.08,6.21,6.57,-427.94,-425.11,scarlet)
 for(let i=0;i<7;i++){
   const z=-426+i*3.19
   ivy.push([41.16,14.02,z,3.2,1.8+2.74*sin(i)**2,'z',0,1])
 }
 for(const z of [-428.1,-409.48]){
   const end=z<-413?-415.47:-406
   slab(76.94,77.06,6.21,6.57,z,end,scarlet)
   for(let j=0;j<(end-z)/1.5-.6;j++){
     const Z=z+j*1.5
     slab(76.87,77.06,2.05,5.71,Z,Z+1.38,iron)
     for(let l=0;l<8;l++)slab(76.81,76.87,2.29+l*.38,2.39+l*.38,Z+.16,Z+1.23,ink)
   }
 }
 for(let i=0;i<10;i++){
   const x=42.8+3.53*i
   slab(x,x+.26,13.5,13.91,-415.98,-406,iron)
   slab(x,x+.26,13.5,13.91,-428,-425,iron)
   if(x<45||x>57)slab(x,x+.26,13.5,13.91,-425,-415.98,iron)
 }
 for(let i=0;i<8;i++){
   const x=46.47+i*1.43,y=14.39
   beam([x,y,-416],[x+.21,y-.33,-417-.38*sin(i)],.063,bronze)
   ivy.push([x,y+.19,-424.9,1.4,1.5+sin(i*5)**2*3.31,'x',0,1])
   if(i%2===1)ivy.push([56.93,y+.07,-423+i,1.96,2.57,'z',0,-1])
 }
 // A pine rooted just beyond the breach. Rotate the crown into the opening.
 cloudPine({group(){},face:(q,c,m)=>face(q.map(([x,y,z])=>[38.35-z,y,-423.43+x]),c,m)},0,0,0,9.5,6)
 k.group('vaultNear')
 for(const s of [-1,1]){
   const z=-417+s*11,d=-s
   // Wall banks use one plane per drawer and one per light, with cases
   // and roots only where blocks have pulled away from their housings.
   const badge=(x,y,w,h,f,c,m='iron')=>{
     const Z=z+f*d,q=[[x,y,Z],[x+w,y,Z],[x+w,y+h,Z],[x,y+h,Z]]
     face(d<0?q.reverse():q,c,m)
   }
   for(let i=0;i<6;i++){
     const x=41.07+i*6
     slab(x,x+.71,.15,13.94,z-.44,z+.44,shell)
     slab(x+.7,x+6,5.35,7.54,z-.24,z+.24,shell)
     slab(x+.7,x+6,12.43,13.91,z-.26,z+.26,dust)
     slab(x+.7,x+6,.29,.68,z-.35,z+.35,dust)
     slab(x+.04,x+.69,6.21,6.57,z-.46,z+.46,scarlet)
     badge(x+.7,6.21,5.33,.36,.25,scarlet,'wall')
     badge(x+.14,2.47,.43,1.61,.46,ink)
     for(let j=0;j<6;j++)badge(x+.22,2.62+.225*j,.26,.135,.47,light,'lit')
     for(const H of [.68,7.52]){
       badge(x+.71,H,5.27,4.86,.025,ink)
       for(let j=0;j<7;j++)for(let m=0;m<7;m++){
         const a=x+.78+j*.74,h=H+.7*m+.035,v=sin(i*7+j*11+m*18+H+s)
         if(v>.961)continue
         badge(a,h,.657,.599,.057+.02*v,v>.59?0x47505c:v<-.51?0x303541:0x38404c)
         badge(a+.294,h+.29,.078,.076,.102,v<-.75?iron:v>.54?light:0xca7344,'lit')
       }
     }
     const q=(u,h)=>[x+u,h,z+.53*d]
     if((i+s)%2===1){
       line([q(2,7.47),q(1.7,4.85),q(2.36,3.19),q(2.04,1.31),q(1,.2)],.093,0x75472e)
       line([q(2.36,3.19),q(3.07,2.21),q(3.93,2.05),q(4.27,1.27)],.053,0xa76e42)
       ivy.push([x+1.56,7.58,z+.6*d,2.26,4.37,'x',0,d])
     }
     if(i%2===0)ivy.push([x+2.8,13.08,z+.65*d,4.34,6.44,'x',0,d])
   }
 }
 // Light grates and a broken line along the edge of the service deck.
 for(let j=0;j<12;j++){
   const x=49+2*j
   slab(x,x+1.9,1.053,1.069,-423.72,-422.31,iron)
   for(let i=0;i<10;i++)slab(x+.18*i+.07,x+.18*i+.17,1.07,1.09,-423.63,-422.41,dust)
   for(const z of [-424.43,-421.71]){
     slab(x+.21,x+.92,1.05,1.073,z-.15,z+.15,ink)
     slab(x+.26,x+.87,1.074,1.085,z-.09,z+.09,j%4?light:bronze,'lit')
   }
 }
 for(const z of [-420.7,-415.68,-412.17])slab(73.03,76.97,1.051,1.07,z-.103,z+.103,scarlet)
 // A ribbed alloy transit case. Keep the hardware inside the original
 // 2.22 x 4.10 m footprint. The lid, skids and corner guards are separate.
 foreground(()=>{
   const steel=0x657e81,rim=0x8c9d93,enamel=0x365059
   const part=(a,b,c,d,e,f,t,m='iron')=>slab(caseX+a,caseX+b,c,d,caseZ+e,caseZ+f,t,m)
   part(.04,2.18,1.09,1.87,.04,4.06,enamel)
   part(.01,2.21,1.8,1.85,.01,4.09,ink)
   part(.012,2.208,1.86,1.99,.012,4.088,steel)
   part(.078,2.142,1.99,2,.078,4.022,0x64777c)
   for(const x of [.056,2.164])for(const z of [.16,1.35,2.75,3.94]){
     beam([caseX+x,1.99,caseZ+z],[caseX+x,2.008,caseZ+z],.037,ink,'iron',6,true)
   }
   for(const z of [.096,1.627,3.09,3.964])part(.098,2.12,2,2.005,z,z+.023,enamel)
   for(const x of [0,2.02]){
     part(x,x+.2,1.05,1.18,.02,4.08,iron)
     for(const z of [0,3.87])part(x,x+.2,1.14,1.98,z,z+.23,rim)
     for(let i=0;i<9;i++){
       const z=.38+i*.397
       part(x+.022,x+.178,1.23,1.73,z,z+.1,steel)
     }
     for(const z of [.81,3.06]){
       part(x+.012,x+.188,1.16,1.92,z,z+.23,ink)
       part(x,x+.2,1.67,1.89,z+.026,z+.204,bronze)
     }
   }
   for(const z of [.008,4.032]){
     part(.24,1.98,1.25,1.36,z,z+.06,steel)
     part(.82,1.4,1.48,1.72,z,z+.06,ink)
     part(.88,1.34,1.6,1.67,z-.008,z+.068,rim)
   }
   for(let i=0;i<3;i++){
     const x=.15+i*.67
     part(x,x+.58,2,2.36,3.14,3.91,iron)
     for(let j=0;j<4;j++)part(x+.06+j*.117,x+.132+j*.117,2.11,2.23,3.126,3.14,light,'lit')
   }
   const coord=(u,y,v)=>[caseX+u,y,caseZ+v]
   line([[.15,2.17,3.52],[-.045,2.12,3.54],[-.105,1.71,3.22],[-.09,1.18,2.86],[.014,1.49,2.42]].map(t=>coord(...t)),.048,ink,'iron',6)
   // Two loose rows, resting on the lid. Angles pivot around each plate's
   // centre so the full length stays within its allotted space.
   for(const [u,v,a] of [[.41,.88,.105],[1.02,.79,-.18],[1.74,.86,-.12],
                         [.47,2.39,-.23],[1.23,2.27,.22],[1.81,2.41,.065]]){
     const p=(w,h,l)=>coord(u+w*cos(a)-l*sin(a),2+.124*Math.SQRT1_2+h,v+l*cos(a)+w*sin(a))
     beam(p(0,0,-.605),p(0,0,.605),.124,0x3bbfb4,'lit',4,true)
     beam(p(0,.023,-.566),p(0,.023,.562),.104,0x297278,'iron',4,true)
     for(let j=0;j<6;j++)beam(p(-.043,.099,-.475+j*.14),p(.044,.099,-.475+j*.14),.014,light,'lit')
   }
 })
 const grass=patch()
 for(const [x,z,y] of [[38.38,-423.52,.02],[42,-410.8,.4],[73.77,-407.26,1.05],[45.31,-424.38,1.05]]){
   for(let j=0;j<47;j++){
     const a=j*2.396,r=.12+.81*sin(j*.21)**2
     grass.tuft(x+r*cos(a),y-.05,z+r*sin(a),.63+.48*r,1.19-.81*r,a,j%3?6:8,1.03)
   }
 }
 grass.finish(scene,'Archive · bank ferns')
 clerk(k)
}

function clerk(k){
 const {slab,beam,line}=k
 for(const z of [-413.31,-416.69]){
   slab(41,77.35,12.48,13.93,z-.31,z+.31,iron)
   slab(41,77.35,12.31,12.49,z-.43,z+.43,bronze)
   slab(58.62,63.37,11.46,12.31,z-.5,z+.5,shell)
   slab(58.62,63.37,11.94,12.18,z-.52,z+.52,scarlet)
   for(const x of [59.3,62.7])beam([x,11.5,z],[x,8.57,z],.25,iron,'iron',8)
 }
 // One runner has let go. Both tool arms and the carriage share its tilt.
 const p=([u,h,l])=>[61+l,8.61+h+.234*u,-415-u+.234*h]
 const b=(a,v,w,c,m='iron',n=4)=>beam(p(a),p(v),w,c,m,n,true)
 b([-3.17,0,0],[3.17,0,0],1.51,shell,'wall')
 b([0,.52,0],[0,-1.47,0],1.87,ink)
 for(const s of [-1,1]){
   const a=(u,h,v=0)=>[s*u,h,v]
   b(a(1.3,0),a(1.85,0),1.61,dust,'wall')
   b(a(1.92,0),a(3.12,0),1.57,shell,'wall')
   b(a(1.19,.16,1.156),a(3.1,.16,1.156),.159,scarlet)
   b(a(3.13,.68,1.158),a(3.13,-.43,1.158),.084,bronze)
   for(let j=0;j<4;j++)b(a(2+j*.26,-.82,1.159),a(2.13+j*.26,-.82,1.159),.052,light,'lit')
   b(a(2.39,1.04),a(1.71,2.99),.53,shell,'wall')
   for(let j=0;j<4;j++){
     const z=.83-.46*j
     line([a(2.7,1.01,z),a(3.56,1.02,z),a(3.38,-1.16-.26*j,z),a(2.67,-1.36-.22*j,z),a(2.51,-.71,z)].map(p),.069,j===3?bronze:ink,'iron',6)
   }
   const upper=a(1.89,-.89),knee=a(s>0?2.82:2.61,-2.66,.11),wrist=a(s>0?2.51:1.37,-3.95,.88)
   b(upper,knee,.276,shell,'wall');b(knee,wrist,.218,shell,'wall')
   line([p(upper),p(a(2,-1.94,.17)),p(knee),p(wrist)],.048,bronze,'iron')
   for(const [x,y,z] of [upper,knee,wrist]){
     b([x,y,z-.32],[x,y,z+.34],.293,iron,'iron',9)
     b([x,y,z+.35],[x,y,z+.38],.176,bronze,'iron',9)
   }
   for(const sign of [-1,1]){
     const [x,y,z]=wrist
     line([p(wrist),p([x+sign*.42,y-.46,z]),p([x+sign*.21,y-1.07,z])],.081,ink,'iron',5)
   }
 }
 b([0,0,1.03],[0,0,1.54],1.24,shell,'wall')
 b([0,-.37,1.54],[0,-.37,1.63],.91,ink)
 for(let i=-4;i<=4;i++)b([i*.12,-.41,1.64],[i*.12,-.27,1.64],.045,light,'lit')
 b([0,-1.22,0],[0,-1.62,0],.95,bronze,'iron',12)
 b([0,-1.61,0],[0,-1.67,0],.8,light,'lit',12)
}
