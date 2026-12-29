import * as T from 'three'
const V=(...p)=>new T.Vector3(...p)
const {cos,sin,PI,max,min,abs}=Math
function random(seed){
 return (a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
}
// Flakes of bleached bark and the dark seams where their edges lift.
function paper(){
 const c=document.createElement('canvas'),r=random(23124)
 c.width=512;c.height=768
 const g=c.getContext('2d')
 g.fillStyle='#fffdf8';g.fillRect(0,0,512,768)
 const tones=['#ffefde','#fffaff','#eee6da','#dac7b4','#e3dce0','#fffdfd','#fff','#fff','#b19e95']
 for(let i=0;i<2500;i++){
   const x=r(0,512),y=r(0,768),w=i>1200?r(.35,2.1):r(2,22),h=w*r(1,3.5)
   const p=new Path2D(),n=i>1200?4:9
   for(let k=0;k<n;k++){
     const a=2*PI*k/n,d=r(.65,1.2),v=h*sin(a)*d
     p.lineTo(w*cos(a)*d+v*.14,v)
   }
   p.closePath()
   g.fillStyle=tones[Math.floor(r(0,tones.length))];g.globalAlpha=r(.2,.61)
   for(let a of [x,x<50?x+512:x-512])for(let b of [y,y<90?y+768:y-768]){
     if(a>562||a< -50||b>858||b< -90)continue
     g.setTransform(1,0,0,1,a,b);g.fill(p)
   }
 }
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}

export function addTree(scene,ivy,floorY){
 const rnd=random(5849),pos=[],rgb=[],norm=[],uv=[],idx=[]
 const group=new T.Group();group.name='Grotto • sycamore';scene.add(group)
 const white=new T.Color(0xfff8f3),dark=new T.Color(0x58342b),snap=new T.Color(0xd49958)
 const push=(p,n,c,k,u,v)=>{
   pos.push(p.x,p.y,p.z);norm.push(n.x,n.y,n.z);rgb.push(c.r*k,c.g*k,c.b*k);uv.push(u,v)
   return pos.length/3-1
 }
 // A transported frame keeps tapered rings continuous at the elbows.
 function limb(data,n=9,sub=2,kind='',tint=1){
   const path=data.map(a=>V(...a)),curve=new T.CatmullRomCurve3(path)
   const steps=sub*(path.length-1),start=rnd(),root=kind==='root',fork=kind==='break',trunk=kind==='bole'
   const tintCol=kind==='vine'?dark:white,tw=rnd(0,PI)
   let axis,prev,len=0,base
   const wrap=max(1,Math.round(data[0][3]*3))
   for(let i=0;i<=steps;i++){
     const t=i/steps,j=min(data.length-2,Math.floor(i/sub)),q=i/sub-j
     const center=curve.getPoint(t),fwd=curve.getTangent(t),rad=T.MathUtils.lerp(data[j][3],data[j+1][3],q)
     if(!axis)axis=abs(fwd.z)<.9?V(0,0,1):V(1,0,0)
     axis.addScaledVector(fwd,-axis.dot(fwd)).normalize()
     const side=fwd.clone().cross(axis)
     if(prev)len+=prev.distanceTo(center)
     prev=center;base=pos.length/3
     const last=i===steps&&fork
     for(let k=0;k<=n;k++){
       const a=(k%n)*2*PI/n+.11*sin(4*t+tw)
       const dir=axis.clone().multiplyScalar(cos(a)).addScaledVector(side,sin(a))
       const groove=sin(4*a+tw+t*6)*.04+sin(7*a-t*3)*.028+cos(2*a+tw+t*4)*.056
       const flute=trunk?Math.exp(-max(0,center.y)*1.9)*.073*cos(9*a):0
       const p=center.clone().addScaledVector(dir,rad*(1+groove+flute))
       if(root){p.y=center.y+dir.y*rad*1.25}
       if(last)p.addScaledVector(fwd,rad*([1.82,.58,-.17,.32,-.31,.72,-.15,1.04,-.24,.19,.66,.18][k%n]))
       const slope=(data[j][3]-data[j+1][3])/max(.0001,path[j].distanceTo(path[j+1]))
       const normal=dir.addScaledVector(fwd,slope*.72).normalize()
       const shadow=trunk||root?T.MathUtils.smoothstep(p.y,-.08,.85):1
       const gain=tint*(.65+.35*shadow)*(.976+groove*.8+.04*sin(21*a+t*17))
       const b=push(p,normal,last?snap:tintCol,gain,k/n*wrap,len/2.4+start)
       if(i&&k)idx.push(b-n-2,b-n-1,b,b-n-2,b,b-1)
     }
     if(last){
       const mid=push(center,fwd,snap,.51,0,0)
       for(let k=0;k<n;k++){
         const a=V().fromArray(pos,(base+k)*3),b=V().fromArray(pos,(base+k+1)*3)
         const face=a.clone().sub(center).cross(b.clone().sub(center)).normalize()
         const gain=rnd(.65,1.24)
         idx.push(mid,push(a,face,snap,gain,0,0),push(b,face,snap,gain,0,0))
       }
     }
   }
 }
 // Crown paths are laid out in front elevation. The fourth coordinate
 // is half-thickness. Depth is independent for each major bough.
 const at=([x,y,z,r])=>[(x-882)/68+Math.sign(x-882)*Math.max(0,Math.abs(x-882)-150)*.00276,(681-y)/60+z*.11,z,r]
 const bough=(a,n=9,sub=3,kind='',tint=1)=>limb(a.map(at),n,sub,kind,tint)
 const body=[[882,690,0,1.00],[883,678,0,.93],[886,660,.01,.88],[889,635,0,.77],[887,594,-.05,.685],[881,544,-.03,.654],[880,502,.01,.625],[882,466,.07,.642],[883,433,.12,.677],[891,407,.08,.612],[901,375,.01,.535],[896,345,-.06,.41],[899,298,-.18,.328],[906,260,-.23,.28],[905,237,-.36,.223],[924,205,-.52,.182],[945,175,-.75,.127],[973,159,-.81,.096],[1007,141,-.59,.083],[1030,128,-.47,.061],[1043,108,-.21,.046],[1064,94,0,.026]]
 bough(body,24,3,'bole')
 for(let i=0;i<13;i++){
   const a=2*PI*i/13+rnd(-.11,.11),d=rnd(1.28,2.26),lean=rnd(-.27,.27)
   const P=(f,y,r,off=0)=>[cos(a+f*lean+off)*f*d,y,sin(a+f*lean+off)*d*f,r]
   const k=rnd(.64,1.08)
   limb([[.086+.33*cos(a),rnd(1.1,1.72),.33*sin(a),.19],P(.63/d,.77,.251*k),P(.8/d,.36,.245*k),P(.94/d,.19,.221*k,.025),P(.8,.061,.142*k),P(1,.026,.079*k,.025),P(1.21,-.034,.015,lean*.4)],11,3,'root')
   if(i%3!==0)limb([P(.78,.08,.096*k),P(.88,.045,.063,.12),P(1.02,.018,.026,.19),P(1.115,-.018,.012,.25)],7,2,'root')
 }
 bough([[884,470,.1,.37],[903,443,.32,.29],[924,426,.52,.207],[950,414,.72,.165],[964,406,.79,.15]],12,4,'break')
 // The right arm, upper Y, and the two left-forward limbs.
 bough([[883,428,.12,.49],[913,382,.26,.417],[954,344,.38,.289],[983,315,.67,.215],[1025,282,1.12,.181],[1076,258,1.32,.136],[1084,223,1.4,.082],[1082,210,1.4,.067],[1105,190,1.52,.058],[1139,172,1.63,.05],[1166,164,1.77,.036],[1191,168,1.85,.021]],15)
 const armEnd=idx.length
 bough([[904,250,-.25,.23],[881,210,-.49,.174],[844,179,-.67,.122],[799,167,-.89,.099],[770,153,-1.24,.075],[725,148,-1.6,.057],[695,134,-1.98,.041],[659,131,-2.1,.026]],11)
 bough([[892,389,0,.41],[866,349,-.04,.267],[844,310,.31,.163],[799,274,.56,.126],[782,249,.95,.102],[730,228,1.46,.083],[689,220,1.78,.063],[650,198,1.69,.047],[615,199,1.57,.029]],12)
 bough([[882,445,.1,.437],[848,413,.38,.286],[812,394,.62,.20],[766,381,.93,.182],[721,361,1.29,.166],[683,363,1.42,.148],[631,378,1.38,.142],[586,368,1.11,.132],[547,382,.65,.106],[503,405,.16,.094],[473,401,-.2,.082],[433,384,-.59,.079],[381,394,-.91,.073],[354,385,-1.12,.063],[337,370,-1.18,.054],[286,352,-1.24,.047],[245,354,-1.5,.037],[207,343,-1.56,.024]],13)
 // Shorter off-axis branches remain visible from the side walkways.
 bough([[891,386,-.08,.31],[910,332,-1.25,.224],[957,303,-2.17,.184],[1003,300,-3.32,.093],[1044,286,-4.24,.052],[1099,263,-4.81,.026]],11)
 bough([[898,304,.01,.205],[868,254,.77,.125],[835,215,1.46,.089],[823,188,2.26,.057],[829,151,2.76,.023]],10)
 bough([[876,445,.02,.35],[843,413,-.24,.255],[796,392,-.61,.163],[737,372,-1.45,.117],[695,351,-2.62,.091],[633,329,-3.16,.056],[591,302,-4.06,.024]],10)
 // Draw the last bend of each limb by hand, then vary the fine fans
 // along those paths. Each little lateral grows in its own plane.
 function finger(base,dir,len,r,gen=2,floor=.04){
   const a=base.clone(),nodes=[[...a.toArray(),r*1.38]],d=dir.clone().normalize()
   for(let j=1;j<5;j++){
     d.add(V(rnd(-.21,.21),rnd(-.18,.26),rnd(-.19,.19))).normalize()
     a.addScaledVector(d,len*.248)
     a.y=min(10.66,max(floor,a.y))
     nodes.push([...a.toArray(),r*[1.38,1.23,1.01,.84,.57][j]])
     if(gen&& (j===2||j===3||j===4&&rnd()<.45)){
       const side=V(d.y,-d.x,rnd(-1,1)).normalize().multiplyScalar((j%2?-1:1)*rnd(.64,1.54))
       finger(a,d.clone().add(side),len*rnd(.33,.56),r*rnd(.44,.64),gen-1,floor)
     }
   }
   limb(nodes,gen?5:4,1,'',.86)
 }
 function sprig(start,...pts){
   const line=[start,...pts],steps=pts.length
   const rad=min(.084,.034+.009*steps)
   const data=line.map((p,i)=>at([...p,.02+(rad-.02)*(1-i/steps)]))
   limb(data,7,2)
   for(let i=1;i<=steps;i++){
     const a=V(...data[i]),d=a.clone().sub(V(...data[i-1])).normalize(),b=V(d.y,-d.x,rnd(-.74,.74))
     if(i>1||steps===1||rnd()<.48)finger(a,d.clone().addScaledVector(b,i%2?.71:-.73),rnd(.45,.99),.022,2)
     if(i===steps)finger(a,d,rnd(.42,.82),.021,2)
   }
 }
 sprig([245,354,-1.5],[207,343,-1.56],[184,341,-1.35])
 sprig([354,385,-1.12],[337,367,-1.11],[323,330,-1.43],[286,312,-1.7])
 sprig([323,330,-1.43],[326,308,-1.57],[345,287,-1.38])
 sprig([381,394,-.91],[341,400,-.68],[309,409,-.58],[268,400,-.31])
 sprig([341,400,-.68],[311,430,-.33])
 sprig([433,384,-.59],[397,405,-.23],[374,438,-.27])
 sprig([503,405,.16],[478,432,.31],[450,437,.41])
 sprig([586,368,1.11],[543,362,1.45],[499,330,1.87],[464,315,1.93],[430,318,1.97])
 sprig([543,362,1.45],[504,349,2.17],[458,357,2.58],[435,374,2.45],[393,371,2.25])
 sprig([721,361,1.29],[707,319,1.64],[674,292,1.67],[640,277,2.1])
 sprig([707,319,1.64],[707,290,1.22],[677,270,1.03])
 sprig([721,361,1.29],[756,329,1.14],[786,311,1.23])
 sprig([799,274,.56],[790,222,.3],[744,197,.1])
 sprig([790,222,.3],[820,196,.38])
 sprig([615,199,1.57],[581,193,1.37])
 sprig([730,228,1.46],[692,193,1.89],[670,165,2.23])
 sprig([844,179,-.67],[824,143,-1],[801,117,-1.3])
 sprig([695,134,-1.98],[664,102,-1.75])
 sprig([659,131,-2.1],[627,132,-2.7])
 sprig([881,210,-.49],[893,162,-.6],[879,142,-.95])
 sprig([945,175,-.75],[950,136,-.67],[959,96,-.27])
 sprig([1007,141,-.59],[1035,134,-.58],[1070,130,-.44])
 sprig([1025,282,1.12],[1021,240,.88],[1048,218,.48])
 sprig([1082,210,1.4],[1053,171,1.32],[1017,156,1.33])
 sprig([1191,168,1.85],[1203,145,1.46])
 sprig([1076,258,1.32],[1115,253,1.81],[1152,266,1.8],[1208,253,1.93],[1244,258,2.12],[1277,235,2.2])
 sprig([1115,253,1.81],[1131,214,1.82],[1163,202,1.94])
 sprig([1076,258,1.32],[1093,278,1.22],[1128,291,1.22],[1163,320,1.52],[1193,331,1.58],[1225,319,1.68],[1263,313,1.97],[1293,326,2.22])
 sprig([1128,291,1.22],[1114,324,1.41],[1113,354,1.64])
 sprig([1193,331,1.58],[1184,318,1.82],[1182,309,1.95])
 sprig([1225,319,1.68],[1243,311,1.77],[1262,297,1.87])
 sprig([1099,263,-4.81],[1116,230,-5.53])
 sprig([1003,300,-3.32],[999,249,-3.86],[1029,206,-4.08])
 sprig([868,254,.77],[832,246,1.16],[795,209,1.69])
 sprig([829,151,2.76],[813,126,3.12])
 sprig([591,302,-4.06],[551,304,-4.27])
 sprig([695,351,-2.62],[707,292,-3.36],[700,281,-3.72])
 // Broken section. Splintered ends face one another.
 limb([[5.05,.144,.06,.051],[4.74,.22,.25,.079],[4.28,.403,.45,.093],[3.87,.412,.62,.107],[3.4,.186,.85,.135],[2.86,.146,1.01,.141],[2.06,.118,1.16,.16]],12,4,'break')
 limb([[4.73,.22,.25,.074],[5.24,.19,.08,.06],[5.64,.23,-.27,.048],[6.25,.152,-.33,.037],[6.61,.08,-.66,.016]],7,3)
 limb([[4.77,.209,.23,.057],[5.39,.11,.39,.051],[5.85,.093,.53,.04],[6.23,.186,.38,.037],[6.72,.201,.46,.021]],7,3)
 for(let k=0;k<9;k++)finger([V(6.72,.201,.46),V(6.23,.186,.38),V(6.61,.08,-.66),V(6.25,.152,-.33),V(5.64,.23,-.27),V(5.39,.11,.39),V(4.28,.403,.45),V(6.23,.186,.38),V(5.24,.19,.08)][k],V(1,rnd(-.3,.65),k%2?.82:-.82),rnd(.6,1.04),.028,1)
 function bake(a,name,material){
   const geom=new T.BufferGeometry()
   for(const [n,d,s] of [['position',pos,3],['normal',norm,3],['color',rgb,3],['uv',uv,2]])geom.setAttribute(n,new T.Float32BufferAttribute(d,s))
   geom.setIndex(idx.slice());geom.computeBoundingSphere()
   const m=new T.Mesh(geom,material);m.castShadow=m.receiveShadow=true;m.name=name;a.add(m)
   idx.length=pos.length=norm.length=rgb.length=uv.length=0
   return m
 }
 sprig([354,385,-1.12],[322,406,-1.04],[270,415,-1.4])
 sprig([499,330,1.87],[495,299,1.74],[479,269,1.83])
 sprig([650,198,1.69],[628,167,1.53],[598,152,1.84])
 sprig([725,148,-1.6],[698,167,-1.28],[669,154,-.93])
 sprig([770,153,-1.24],[747,114,-1.79],[723,108,-1.91])
 sprig([1007,141,-.59],[1023,118,-.15],[1025,95,-.03])
 sprig([1139,172,1.63],[1128,133,1.76],[1103,117,1.97])
 sprig([1208,253,1.93],[1222,218,2.2],[1239,191,2.35])
 sprig([1193,331,1.58],[1196,363,1.56],[1227,387,1.48])
 sprig([983,315,.67],[960,278,.79],[943,268,.62])
 const tree=bake(group,'Sycamore',new T.MeshPhongMaterial({vertexColors:true,map:paper(),specular:0x1a1714,shininess:12,side:T.DoubleSide}))
 tree.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 bark;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbark=position.xy;')
    shader.fragmentShader='varying vec2 bark;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       float crown=smoothstep(4.,9.,bark.y+.43*abs(bark.x));
       vec3 rimLight=vec3(.42,.166,.036)*pow(1.-abs(dot(normal,normalize(vViewPosition))),1.4);
       outgoingLight=outgoingLight*(1.-.20*smoothstep(.66,2.0,outgoingLight.r))+crown*(rimLight+vec3(.108,.037,.008));
       #include <opaque_fragment>
    `)
 }
 // Project a single forked vine onto the bark, excluding the distant crown.
 tree.geometry.setDrawRange(0,armEnd)
 const ray=new T.Raycaster(),forward=V(0,0,-1),ir=random(85962)
 let leafID=2401
 function vein(points,scale=1){
   const line=new T.CatmullRomCurve3(points.map(([x,y])=>V(x,y,0)))
   const nodes=[]
   let prev,gap=0
   const steps=Math.ceil(line.getLength()*24)
   for(let i=0;i<=steps;i++){
     const p=line.getPointAt(i/steps)
     ray.set(V(p.x,p.y,6),forward)
     const hit=ray.intersectObject(tree,false)[0]
     if(!hit)continue
     const a=hit.point,n=hit.normal.clone().normalize()
     const size=ir(.329,.411)*scale
     const pt=a.clone().addScaledVector(n,.015)
     nodes.push([...pt.toArray(),.018*scale])
     if(prev)gap-=prev.distanceTo(a)
     prev=a
     if(gap>0)continue
     gap=ir(.174,.294)*scale
     const u=V(n.z,0,-n.x).normalize(),v=n.clone().cross(u)
     const angle=ir(.16,.95)*(leafID%2?-1:1)
     pt.addScaledVector(u,sin(angle)*size*.205).addScaledVector(v,-cos(angle)*size*.205)
     ivy.leaf([pt.x,pt.y+floorY,pt.z],n.toArray(),size,angle,leafID++)
   }
   limb(nodes,5,1,'vine')
 }
 vein([[-.65,.23],[-.48,.52],[-.31,.95],[-.25,1.25],[-.35,1.88],[-.42,2.77],[-.37,3.25],[-.22,3.74],[-.05,4.18],[.23,4.71],[.32,5.02],[.30,5.52],[.16,6.05],[.27,6.46],[.31,7.01],[.47,7.61],[.63,7.84],[.84,8.18]])
 vein([[.32,5.02],[.68,5.33],[1.13,5.73],[1.48,6.065],[1.77,6.30],[2.0,6.64]],.87)
 tree.geometry.setDrawRange(0,Infinity)
 bake(group,'Dead ivy stem',new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 group.position.y=floorY
 return group
}
