import * as T from 'three'

// All dimensions are in metres, measured from under the saddle. +Z is the
// nose. Keep the complete rigid airframe in one draw, including the fasteners.
const {sin,cos,PI,abs}=Math
const black=0x211d22,rubber=0x382e30,iron=0x514542,steel=0x806962,edge=0xb18a66
const cream=0xffe3b1,yellow=0xffac13,oxide=0x973e25,copper=0xf07623,sea=0x75aba0
const sides=[-1,1],vec=p=>new T.Vector3(...p)
const color=(c,f)=>new T.Color(c).multiplyScalar(f)

// Pepper the enamels with worn dark edges, runs of rust and fine scuffs.
// A small, mipmapped swatch gives the moving model a stable pattern at range.
export function patina(){
 const size=512,data=new Uint8Array(size*size*4)
 let seed=314
 function rand(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
 for(let i=0;i<data.length;i+=4){
   const c=221+34*rand()
   data[i]=data[i+1]=data[i+2]=c;data[i+3]=255
 }
 for(let i=0;i<1180;i++){
   const w=i<42?3+rand()*5:1+rand()*1.6,h=w*(.28+rand()*.74)
   const u=rand()*size,v=rand()*size,wear=.09+.7*rand()
   for(let x=-Math.ceil(w);x<=w;x++)for(let y=-Math.ceil(h);y<=h;y++){
     if(x*x/(w*w)+y*y/(h*h)>.49+rand())continue
     const j=4*((u+x&511)+(v+y&511)*size)
     data[j]=252*wear;data[j+1]=153*wear;data[j+2]=118*wear
   }
 }
 const map=new T.DataTexture(data,size,size)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

export function batch(){
 const pos=[],rgb=[],uv=[],idx=[],normal=[]
 function face(points,c,tris){
   const start=pos.length/3,tint=new T.Color(c)
   const [a,b,d]=points
   const n=vec(b).sub(vec(a)).cross(vec(d).sub(vec(a))).normalize()
   const u=abs(n.x)>abs(n.z)&&abs(n.x)>abs(n.y)?2:0
   const v=abs(n.y)>abs(n.z)&&u===0?2:1
   for(const p of points){
     pos.push(...p);rgb.push(tint.r,tint.g,tint.b)
     normal.push(n.x,n.y,n.z)
     uv.push(p[u]+p[3-u-v]*.26,p[v]+p[3-u-v]*.14)
   }
   if(tris)for(const [i,j,k] of tris)idx.push(start+i,start+j,start+k)
   else for(let i=2;i<points.length;i++)idx.push(start,start+i-1,start+i)
 }
 function join(a,b,c,loop=true){
   for(let i=0;i<a.length-(loop?0:1);i++){
     const j=(i+1)%a.length
     face([a[i],a[j],b[j],b[i]],typeof c==='function'?c(i):c)
   }
 }
 function box(x,y,z,w,h,d,c){
   const ring=t=>[[x-w/2,y-h/2,t],[x+w/2,y-h/2,t],[x+w/2,y+h/2,t],[x-w/2,y+h/2,t]]
   const a=ring(z-d/2),b=ring(z+d/2)
   join(a,b,c);face(a,c);face(b,c)
 }
 // Side plates follow the frame profile. Thickness is measured toward the outside.
 function plate(x,thick,zy,c){
   const ring=s=>zy.map(([z,y])=>[s,y,z])
   const a=ring(x),b=ring(x+thick)
   const tris=T.ShapeUtils.triangulateShape(zy.map(([z,y])=>new T.Vector2(z,y)),[])
   face(a,c,tris);join(a,b,color(c,.64));face(b,c,tris)
 }
 // A continuous bent tube, with shared sections at elbows.
 function pipe(path,r,c,n=8){
   const p=path.map(vec)
   let ring,axis
   p.forEach((pt,i)=>{
     const along=p[Math.min(p.length-1,i+1)].clone().sub(p[Math.max(0,i-1)]).normalize()
     if(!axis)axis=abs(along.y)<.9?vec([0,1,0]):vec([1,0,0])
     const cross=along.clone().cross(axis).normalize()
     axis=cross.clone().cross(along).normalize()
     const next=Array.from({length:n},(_,k)=>{
       const a=2*PI*(k+.5)/n
       return pt.clone().addScaledVector(axis,r*cos(a)).addScaledVector(cross,r*sin(a)).toArray()
     })
     if(ring)join(ring,next,c)
     if(!i||i===p.length-1)face(next,c)
     ring=next
   })
 }
 // Revolve a list of [height, radius, colour of band to next ring].
 function turn(p,profile,n=16){
   let prev,band
   for(const [h,r,c] of profile){
     const ring=Array.from({length:n},(_,i)=>p(r*cos(i*PI*2/n),h,r*sin(i*PI*2/n)))
     if(prev)join(prev,ring,band)
     prev=ring;band=c
   }
 }
 function mesh(parent,name,material){
   const g=new T.BufferGeometry()
   for(const [key,values,count] of [['position',pos,3],['normal',normal,3],['color',rgb,3],['uv',uv,2]]){
     g.setAttribute(key,new T.Float32BufferAttribute(values,count))
   }
   g.setIndex(idx)
   const m=new T.Mesh(g,material)
   m.name=name;m.receiveShadow=!!material.isMeshLambertMaterial;parent.add(m)
   return m
 }
 return {box,plate,pipe,turn,face,join,mesh}
}

function chassis({plate,pipe,box}){
 plate(-.181,.362,[[1.24,.52],[1.18,.91],[.75,1.122],[.5,1.05],[.27,.92],
   [-.42,.891],[-.66,.965],[-1.34,.907],[-1.36,.75],[-.59,.565],[.67,.51]],black)
 // Through-frame, dismantlable side covers and parallel high-current lines.
 for(const s of sides){
   const rail=([z,y],a,b,r,c,n=8)=>pipe([[s*a,y,z],[s*b,y,z]],r,c,n)
   const bolt=(z,y,x)=>{rail([z,y],x-.008,x+.007,.017,iron);rail([z,y],x+.006,x+.012,.010,edge,6)}
   const side=(x,d,q,c)=>plate(s*x,s*d,q,c)
   side(.157,.08,[[.76,.82],[.54,1.076],[.33,.967],[.187,.898],[-.63,.924],
     [-.7,.847],[.261,.814],[.388,.878],[.58,.684]],steel)
   side(.231,.023,[[.68,.85],[.609,1.057],[.379,.964],[.287,.911],[.225,.855],[.425,.892]],yellow)
   side(.213,.068,[[.88,.555],[.662,.957],[.568,1],[.604,.849],[.657,.825],[.753,.537]],steel)
   rail([.592,.902],.258,.292,.035,black)
   side(.253,.03,[[.564,1.04],[.522,1.068],[.371,.995],[.356,.873],[.517,.9],[.52,.949],[.574,.967]],sea)
   for(const [z,y] of [[.535,1.028],[.392,.97],[.39,.91],[.49,.929]])bolt(z,y,.284)
   for(let i=0;i<2;i++){
     const y=.681+i*.054
     pipe([[.193*s,y+.089,.596],[.213*s,y+.089,.39],[.22*s,y,.303],[.22*s,y,-.644]],.024,copper)
   }
   box(.221*s,.704,-.059,.072,.156,.069,steel)
   for(const y of [.658,.742])bolt(-.059,y,.256)
   box(.237*s,.746,.493,.117,.185,.184,iron)
   box(.297*s,.746,.493,.019,.168,.149,steel)
   for(let i=-2;i<=2;i++)box(.312*s,.746,.493+.019*i,.013,.094,.011,i%2?iron:edge)
   for(const y of [.677,.81])bolt(.493,y,.31)
   pipe([[.27*s,.567,.9],[.273*s,.563,-.211],[.232*s,.59,-.299],[.21*s,.798,-.62],[.164*s,.809,-1.29]],.066,iron)
   side(.253,.038,[[-.195,.625],[-.367,.782],[-.482,.895],[-.72,.921],[-.799,.824],[-.737,.66],
     [-.484,.647],[-.325,.532],[-.222,.533]],steel)
   side(.281,.029,[[-.468,.74],[-.514,.855],[-.691,.884],[-.732,.845],[-.689,.684],
     [-.562,.684],[-.542,.724],[-.496,.713]],sea)
   for(const [z,y] of [[-.506,.745],[-.537,.83],[-.681,.852],[-.65,.717]])bolt(z,y,.312)
   for(const z of [.18,-.131,-.302])bolt(z,.861,.238)
   side(.31,.004,[[-.685,.801],[-.692,.804],[-.705,.821],[-.68,.819],[-.67,.806]],oxide)
   side(.31,.004,[[-.564,.71],[-.585,.728],[-.572,.729],[-.58,.747],[-.551,.721]],iron)
   side(.283,.004,[[.555,1.018],[.522,1.002],[.541,.999],[.521,.98],[.56,.998]],oxide)
   rail([.28,.56],.246,.379,.034,rubber)
   for(let j=0;j<5;j++)rail([.28,.56],.29+j*.021,.301+j*.021,.038,steel)
   rail([.28,.56],.377,.391,.041,edge)
 }
}

function fairing({face,join,pipe,turn,plate},lamps){
 // The leading end wraps between the two lamp bezels. Above this a second,
 // thinner shell curves over both exposed induction coils.
 let prev
 for(const [z,w,top,shoulder,base,c] of [
   [.32,.14,.962,.917,.81,iron],[.55,.226,1.099,1.034,.8,rubber],
   [.76,.247,1.119,1.072,.68,black],[1.16,.258,1.087,.95,.64,iron],
   [1.284,.289,1.04,.917,.64,cream],[1.424,.249,.98,.885,.62,cream],
   [1.478,.142,.919,.85,.613,cream],[1.487,0,.864,.806,.611]
 ]){
   const ring=[[-w,base,z],[-w,shoulder,z],[-.78*w,.55*top+.45*shoulder,z],
      [-.42*w,top-.008,z],[0,top,z],[.42*w,top-.008,z],[.78*w,.55*top+.45*shoulder,z],
      [w,shoulder,z],[w,base,z]]
   if(prev)join(prev.ring,ring,prev.c)
   prev={ring,c}
 }
 prev=null
 const hem=[],hood=[]
 for(const [z,y,w,drop] of [[.604,1.108,.291,.103],[.737,1.15,.322,.08],[.915,1.154,.357,.085],
    [1.057,1.143,.36,.112],[1.186,1.112,.349,.103],[1.255,1.085,.335,.151],
    [1.35,1.049,.29,.13],[1.421,1.003,.243,.092],[1.463,.95,.153,.036]]){
   const row=[-1,-.84,-.52,0,.52,.84,1].map(u=>[w*u,y-drop*(.35*u*u+.65*u**6),z])
   const lower=row.map(([x,h,t])=>[x,h-.012,t])
   if(prev){
     join(prev.row,row,yellow,false)
     join(lower,prev.lower,iron,false)
     for(const i of [0,6])join([row[i],lower[i]],[prev.row[i],prev.lower[i]],edge,false)
   }
   if(!prev||z===1.463)join(row,lower,edge,false)
   hem.push(row[0]);hood.push(row);prev={row,lower}
 }
 // Paint flaked off the crown and at the bolt line. Stay on the exact
 // planes of the pressed steel so the scuffs follow the curved hood.
 function flake(i,j,c,outline){
   const a=vec(hood[i][j]),u=vec(hood[i][j+1]).sub(a),v=vec(hood[i+1][j]).sub(a)
   const top=a.add(vec([0,.005,0]))
   face(outline.map(([x,y])=>top.clone().addScaledVector(u,x).addScaledVector(v,y).toArray()),c,
     T.ShapeUtils.triangulateShape(outline.map(([x,y])=>new T.Vector2(x,y)),[]))
 }
 flake(3,3,iron,[[.28,.39],[.42,.3],[.49,.38],[.61,.34],[.71,.56],[.55,.58],[.51,.7],[.26,.59]])
 flake(3,3,steel,[[.212,.38],[.43,.2],[.52,.28],[.59,.18],[.694,.34],[.54,.32],[.32,.33]])
 flake(2,4,oxide,[[.78,0],[.84,.07],[.89,.51],[.84,.33],[.84,.65],[.8,.29]])
 flake(5,2,oxide,[[0,.58],[.26,.69],[.17,.77],[.04,.73],[.01,.85]])
 const arch=half=>[...half.map(([x,y,z])=>[-x,y,z]),...half.slice().reverse()]
 pipe(arch([[.319,.613,1.127],[.29,.59,1.282],[.204,.576,1.397],[.093,.565,1.46]]),.074,yellow,10)
 pipe(arch([[.343,.555,1.103],[.374,.63,1.186],[.354,.659,1.338],
   [.257,.664,1.476],[.133,.616,1.534],[.079,.6,1.536]]),.027,steel)
 for(const s of sides){
   const at=(x,y,z)=>[x*s,y,z]
   pipe(hem.map(([x,y,z])=>at(-x,y-.01,z)),.009,rubber,5)
   // Yellow lower skirt, exposed mounting straps, wraparound crash bar.
   plate(.211*s,.143*s,[[.674,.514],[.714,.674],[.894,.714],[1.043,.722],[1.127,.69],
     [1.152,.604],[1.04,.597],[.989,.598],[.948,.579],[.918,.593],[.845,.545],[.802,.551]],yellow)
   plate(.354*s,.006*s,[[.838,.562],[.874,.59],[.857,.594],[.866,.622],[.827,.595]],iron)
   plate(.347*s,.023*s,[[.678,.549],[.698,.665],[.753,.686],[.726,.541]],steel)
   pipe([at(.335,.78,1.145),at(.292,.873,1.269)],.03,steel,5)
   pipe([at(.355,.641,1.034),at(.366,.641,1.034)],.036,rubber,12)
   for(const [z,y] of [[.71,.577],[.727,.639],[1.145,.78],[1.111,.653]]){
     pipe([at(.304,y,z),at(.375,y,z)],.018,iron)
     pipe([at(.371,y,z),at(.38,y,z)],.012,edge,6)
   }
   pipe([at(.253,.793,1.234),at(.213,.836,1.388)],.104,iron)
   for(const z of [1.205,.732])pipe([at(.319,.574,z),at(.312,1.036,z-.075)],.024,iron)
   const coil=(x,y,z)=>at(.298+x,y,.99+z+.125*(y-.858))
   turn(coil,[[.687,.09,steel],[.728,.096,rubber],[.741,.102,steel],[.75,.09,black],[.756,.082,oxide],
      [.94,.08,black],[.955,.1,steel],[.973,.11,black],[.988,.104,edge],[.996,.101,iron],[1.04,.071]],12)
   for(let i=0;i<8;i++){
     const x=.081*cos((i-3.5)*.438),z=.081*sin((i-3.5)*.438)
     pipe([coil(x,.754,z),coil(x,.942,z)],.012,copper,5)
   }
   pipe([at(.091,1.118,.585),at(.294,1.079,.68),at(.358,.765,.815),
     at(.341,.724,.795),at(.306,.578,.598)],.014,edge)
   const lamp=(u,h,v)=>[s*(.161+u+.28*h),.794+v+.08*h,1.43+h-.28*u-.08*v]
   turn(lamp,[[-.09,.112,rubber],[.027,.118,steel],[.041,.115,edge],[.047,.104,black],[.046,.095]],20)
   lamps.turn(lamp,[[.043,.098,0xf68731],[.069,.081,0xffba63],[.078,.059,0xffdd95],[.081,.001]],20)
   lamps.pipe([lamp(.031,.079,.042),lamp(.018,.082,.055)],.014,0xfffbe7,6)
 }
}

function controls({box,pipe,face,join},lamps){
 pipe([[0,1.041,.613],[0,1.187,.649]],.071,iron,10)
 box(0,1.208,.627,.195,.128,.123,rubber)
 box(0,1.213,.621,.204,.019,.141,steel)
 lamps.box(0,1.236,.555,.128,.026,.012,0x83ebcc)
 for(const s of sides){
   const p=(x,y,z)=>[s*x,y,z],rod=(a,b,r,c)=>pipe([p(a,1.36,.64),p(b,1.36,.64)],r,c,10)
   pipe([p(.055,1.187,.626),p(.193,1.187,.648),p(.223,1.219,.659),
     p(.273,1.331,.641),p(.316,1.36,.64),p(.411,1.36,.64)],.031,steel,10)
   pipe([p(.095,1.137,.637),p(.135,1.298,.696),p(.249,1.357,.683),p(.342,1.359,.652)],.009,black,6)
   rod(.341,.53,.035,rubber);rod(.301,.358,.046,iron)
   for(let i=0;i<7;i++)rod(.359+i*.028,.365+i*.028,.038,i===6?steel:black)
   box(.329*s,1.407,.64,.039,.017,.033,s<0?oxide:edge)
   pipe([p(.33,1.337,.656),p(.376,1.312,.718),p(.518,1.302,.73)],.009,edge)
 }
 // Only the left handguard survived.
 pipe([[.172,1.122,.69],[.264,1.264,.744],[.463,1.265,.753]],.016,iron)
 const front=[[.304,1.22,.788],[.343,1.331,.773],[.502,1.311,.778],
   [.528,1.278,.791],[.482,1.204,.8],[.323,1.199,.798]]
 const back=front.map(([x,y,z])=>[x,y,z-.018])
 join(front,back,steel);face(front,cream);face(back,cream)
 pipe([[.33,1.255,.797],[.508,1.25,.798]],.005,edge,5)
}

function saddle({join,pipe,face}){
 let prev
 const welts=[[],[]]
 for(const [z,w,h] of [[.287,.108,.967],[.237,.135,1.016],[.143,.143,1.025],
   [-.022,.165,1.014],[-.199,.188,1.034],[-.337,.205,1.076],[-.433,.196,1.089],[-.492,.157,1.031]]){
   const row=[[-w*.78,.902,z],[-w,.939,z],[-w*.96,h-.042,z],[-w*.76,h-.012,z],[0,h,z],
     [w*.76,h-.012,z],[w*.96,h-.042,z],[w,.939,z],[w*.78,.902,z]]
   if(prev)join(prev,row,i=>[rubber,0x573b38,0x6a4238,0x805346,0x805346,0x6a4238,0x573b38,rubber,black][i])
   if(!prev||z===-.492)face(row,rubber)
   welts[0].push(row[2]);welts[1].push(row[6]);prev=row
 }
 for(const seam of welts)pipe(seam,.006,0x38222a,5)
 // A ragged split in the left bolster, exposing ochre seat foam.
 const tear=[[-.391,1.058],[-.335,1.011],[-.277,1.005],[-.29,.997],[-.252,.979],
   [-.22,.974],[-.316,.968],[-.334,.984],[-.36,.986],[-.356,1.012]]
 const mid=[.211,.999,-.32]
 const edge=tear.map(([z,y])=>[.21-abs(z+.333)*.124,y,z])
 for(let i=0;i<edge.length;i++)face([mid,edge[i],edge[(i+1)%edge.length]],i%2?0xe79a41:0xffc355)
 pipe([...edge,edge[0]],.004,0x42241b,5)
}

function cargo({box,pipe,plate},lamps){
 box(0,.842,-1.039,.514,.184,.833,cream)
 box(0,.74,-1.291,.445,.039,.279,iron)
 // The rear face is in view for much of the ride. Recess the red lenses
 // either side of a louvred exhaust and add clasps to the strapped battery.
 box(0,.836,-1.46,.149,.12,.023,iron)
 for(let i=0;i<4;i++)box(0,.801+i*.024,-1.476,.123,.013,.02,black)
 for(const s of sides){
   const p=(x,y,z)=>[x*s,y,z]
   for(const [z,c] of [[-1.017,yellow],[-1.129,iron],[-1.238,yellow]]){
     plate(.255*s,.009*s,[[z,.751],[z-.109,.751],[z-.197,.935],[z-.088,.935]],c)
   }
   for(let i=0;i<3;i++){
     const z=-.765-.068*i
     plate(.255*s,.012*s,[[z,.792],[z-.033,.792],[z-.081,.891],[z-.048,.891]],black)
   }
   for(const z of [-.928,-1.314]){
     pipe([p(.211,.873,z-.105),p(.313,.963,z)],.028,steel,6)
     pipe([p(.25,.811,z+.072),p(.347,.978,z)],.023,steel,6)
   }
   for(const y of [.966,1.062]){
     pipe([[0,y,-.859],p(.293,y,-.859),p(.331,y,-.895),p(.331,y,-1.422),
       p(.299,y,-1.471),[0,y,-1.471]],.017,steel)
   }
   for(const z of [-.868,-1.46,-1.121])pipe([p(.317,.967,z),p(.317,1.063,z)],.017,iron)
   box(.17*s,.846,-1.462,.13,.102,.028,iron)
   lamps.box(.17*s,.847,-1.482,.098,.067,.022,0xff3818)
   lamps.box(.17*s,.857,-1.495,.078,.014,.007,0xff8e31)
   pipe([p(.275,.892,-1.399),p(.267,.831,-1.339),p(.198,.748,-1.388)],.018,steel)
 }
 box(0,.958,-1.149,.584,.035,.603,iron)
 box(0,1.092,-1.157,.435,.23,.302,steel)
 box(0,1.203,-1.157,.459,.048,.326,rubber)
 box(0,1.111,-1.157,.443,.081,.309,sea)
 box(0,1.116,-1.157,.447,.023,.313,cream)
 box(0,1.1,-1.106,.467,.268,.044,oxide)
 for(const s of sides){
   box(.236*s,1.136,-1.106,.012,.045,.061,edge)
   box(.236*s,1.135,-1.106,.022,.022,.031,rubber)
   box(.155*s,1.097,-1.315,.036,.234,.021,iron)
   box(.155*s,1.172,-1.325,.042,.057,.019,edge)
   pipe([[.155*s,1.17,-1.321],[.155*s,1.17,-1.346]],.01,iron,6)
   box(.127*s,1.237,-1.203,.079,.035,.048,iron)
   pipe([[.127*s,1.247,-1.201],[.129*s,1.25,-1.026],[.162*s,1.211,-.957],
     [.17*s,.937,-.951]],.012,s===1?oxide:black)
 }
 pipe([[.097,.762,-.631],[.1,.506,-.78],[.111,.477,-.882],[.132,.496,-.969],[.084,.801,-1.153]],.012,rubber)
}

function fan(frame,rotor,exhaust,front){
 const center=front?[0,.382,1.07]:[0,.467,-1.14]
 const tilt=front?0:.304,r=front?.352:.326
 const p=(x,y,z)=>[x,center[1]+y*cos(tilt)-z*sin(tilt),center[2]+z*cos(tilt)+y*sin(tilt)]
 frame.turn(p,[[-.063,r,cream],[.046,r+.017,edge],[.058,r+.01,iron],[.059,r-.031,black],
   [.119,r-.05,steel],[.127,r-.007,iron],[.157,r-.014,rubber],[.219,r-.078,black],[.23,.001]],24)
 frame.turn(p,[[-.063,r,edge],[-.063,r-.023,rubber],[.058,r-.046]],24)
 frame.turn(p,[[.044,.13,steel],[-.029,.103,iron],[-.061,.063,steel],[-.066,.001]],16)
 for(const s of sides){
   frame.pipe([p(.936*r*s,-.012,.144),p(.943*r*s,.166,.109),p(.22*s,.339,.04)],.029,steel,5)
   frame.pipe([p(.91*r*s,.008,.144),p((r+.026)*s,.008,.144)],.016,edge,6)
   if(!front)frame.pipe([p(.18*s,.173,-.148),p(.181*s,.397,-.221)],.036,iron,6)
 }
 for(let j=0;j<12;j++){
   const a=j*PI/6,blade=(u,h,d)=>[u*cos(a+d),h,u*sin(a+d)]
   rotor.face([blade(.1,.001,0),blade(r-.038,.013,.13),blade(r-.038,.038,.434),blade(.1,.026,.411)],steel)
 }
 exhaust.turn(p,[[-.057,r-.025,0xffbe5c],[-.051,r-.053,0xff6827],[.029,r-.068]],20)
 return {center,tilt}
}

function landingGear(frame,root,material,x,z){
 const s=Math.sign(x),leg=batch(),foot=batch()
 const dx=s*.18,dz=s?.13:-.14
 const post=(a,b,c)=>[x+a,.49+b,z+c]
 frame.turn(post,[[.104,.074,iron],[.044,.079,yellow],[.009,.065,edge],[0,.061,black],[0,.001]],12)
 if(!s)frame.box(0,.606,z,.286,.14,.178,iron)
 // The three hydraulic struts telescope into the stand sockets. Their
 // parallel bright rams and pivot pins stay aligned as the feet splay.
 leg.pipe([[0,.009,0],[dx*.56,-.239,dz*.56],[dx,-.426,dz]],.044,iron,6)
 const ram=(k,y)=>[dx*k,y,dz*k+(s?-.053:.053)]
 leg.pipe([ram(.1,-.058),ram(.56,-.237)],.022,steel)
 leg.pipe([ram(.56,-.235),ram(.91,-.376)],.014,cream)
 for(const [k,y] of [[.098,-.044],[.56,-.233],[.92,-.39]]){
   leg.pipe([[k*dx-.051,y,dz*k],[k*dx+.051,y,dz*k]],.026,edge)
 }
 foot.pipe([[0,0,0],[0,.036,0]],.081,rubber,12)
 foot.pipe([[0,.035,0],[0,.058,0]],.059,steel)
 foot.pipe([[-.05,.076,0],[.05,.076,0]],.036,yellow)
 const shaft=leg.mesh(root,'Landing strut',material)
 shaft.position.set(x,.49,z)
 const shoe=foot.mesh(root,'Landing shoe',material)
 return gear=>{
   shaft.visible=shoe.visible=gear>.005
   shaft.scale.set(.1+.9*gear,gear,.1+.9*gear)
   shoe.scale.setScalar(Math.min(1,gear*6))
   shoe.position.set(x+dx*shaft.scale.x,.49-.49*gear,z+dz*shaft.scale.z)
 }
}

function rag(root,metal){
 // A rag caught around the left rail, torn between two deep folds.
 const cloth=batch()
 let last
 for(let i=0;i<=12;i++){
   const z=-.054+.017*i,w=.012*sin(i*1.51),tip=.36+.028*sin(i*7)-.085*sin(i*.252)
   const row=[[.245,.61,z],[.296,.64+w,z],[.349,.611+w,z],
     [.361+w,.53,z],[.367+1.08*w,tip,z-.014*sin(i*1.85)]]
   if(last)cloth.join(last,row,i%3===0?0xa72c21:0xd34331,false)
   last=row
 }
 const m=cloth.mesh(root,'Oil rag',metal)
 m.position.set(.327,.6,.05)
 m.geometry.translate(-.327,-.6,-.05)
 return m
}

export function makeBike(){
 const root=new T.Group()
 root.name='Salvaged hover bike'
 const frame=batch(),lamps=batch(),lenses=batch(),exhaust=batch()
 const metal=new T.MeshLambertMaterial({vertexColors:true,map:patina(),side:T.DoubleSide})
 const light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const glass=light.clone()
 glass.color.setScalar(.14)
 const fire=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 chassis(frame);fairing(frame,lenses);controls(frame,lamps)
 saddle(frame);cargo(frame,lamps)
 const cloth=rag(root,metal)
 const rotors=[true,false].map(front=>{
   const blades=batch(),{center,tilt}=fan(frame,blades,exhaust,front)
   const m=blades.mesh(root,'Lift turbine',metal)
   m.position.set(...center)
   m.rotation.order='XYZ';m.rotation.x=tilt
   return m
 })
 const gearLegs=[[.31,.46],[-.31,.46],[0,-.54]].map(([x,z])=>landingGear(frame,root,metal,x,z))
 frame.mesh(root,'Enamel and worn metal',metal)
 lenses.mesh(root,'Headlight lenses',glass)
 lamps.mesh(root,'Running lamps',light)
 exhaust.mesh(root,'Lift coils',fire)
 function update(t,gear,power,boost,speed){
   for(const setGear of gearLegs)setGear(gear)
   const flicker=.04*sin(53*t)+.055*sin(37*t)
   light.color.setScalar(.14+power*(.95+flicker))
   fire.color.setScalar(.041+power*(.75+flicker+Math.min(abs(speed)*.018,.2))+boost*1.45)
   const wind=T.MathUtils.clamp(speed*.062,-.21,.8)
   cloth.rotation.x=wind*(1+.066*sin(23*t))
   cloth.rotation.z=abs(wind)*(.18+.08*sin(13*t))
   if(power>0){
     rotors[0].rotation.y=t*41
     rotors[1].rotation.y=t*-37
   }
 }
 update(0,0,0,0,0)
 return {root,update,glass}
}
