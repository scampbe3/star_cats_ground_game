import * as T from 'three'
import {inShelter} from './field-stations.js'
import {basinStones} from './basin.js'
import {headland,campus,spillwaySpurs,archiveShore,archiveReturn,nurseryRock,nurseryCrown,shore,bluffHeight as ground,pathAt,landingRocks} from './bluff-plan.js'
import {headwall} from './headwaters.js'
import {riverStones,riverWear} from './river-stone.js'
import {channelStacks,stoneStacker,coastSeed} from './shore.js'
import {breakers} from './breakers.js'
import {exposedBed,stairReturn} from './bluff-rock.js'
import {patch} from './botany.js'
const {sin,cos,PI,max,min,abs,floor}=Math

// A broken flagstone course follows the contours. Leave the chipped edges
// unpainted so soil, gravel and grass come through between stones.
function flags(rand){
 const c=document.createElement('canvas')
 c.width=512;c.height=2048
 const ctx=c.getContext('2d')
 function polygon(q,col){
   ctx.fillStyle=col;ctx.beginPath()
   for(const [x,y] of q)ctx.lineTo(x,y)
   ctx.closePath();ctx.fill()
 }
 for(let i=0;i<18;i++){
   const y=2048*i/18,top=2048*(i+1)/18
   const x=56+rand()*38,b=431+rand()*29,g=160+rand()*184
   const sizes=i%4===0?[x,b]:i%4===2?[x,188,325,b]:[x,g,b]
   for(let j=1;j<sizes.length;j++){
     const l=sizes[j-1],r=sizes[j]-3,m=(l+r)/2
     const q=[[l+rand()*22,y+2],[m+8*rand(),y+rand()*7],[r-14,y+3],
       [r,14+y],[r-5*rand(),top-19],[r-rand()*21,top-1],[m-6,top-4*rand()],
       [l+14,top-2],[l,top-18],[l+rand()*9,y+42]]
     polygon(q,'#534638')
     const bevel=q.map(([x,v])=>[x+(m-x)*.022,v+(y+56-v)*.055])
     polygon(bevel,'#eddbaf')
     polygon(bevel.map(([x,v])=>[x+(m-x)*.038,v+(y+56-v)*.049]),
       ['#d6c49c','#c7b190','#bfab8e','#e1cda9','#caba9f'][floor(rand()*5)])
     for(let h=0;h<245;h++){
       ctx.fillStyle=rand()<.54?'#4f483427':'#fffde947'
       ctx.fillRect(l+rand()*(r-l),y+rand()*107,1+3*rand(),.6+rand()*2)
     }
     if(rand()>.42){
       const a=l+rand()*(r-l)
       polygon([[a,y],[a+13,y+25],[a+6,y+32],[a+18,y+73],[a+3,y+32],[a+9,y+25],[a-4,y]],'#615743')
     }
   }
 }
 const map=new T.CanvasTexture(c)
 map.wrapT=T.RepeatWrapping;map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
 return map
}
function land(scene,rand,weather,grid,stone){
 const pos=[],uv=[],ix=[],colors=[],isle=grid===campus
 const {l,r,n,s}=grid,w=r-l+1
 for(let z=n;z<=s;z++)for(let x=l;x<=r;x++){
   const y=ground(x,z),i=pos.length/3,d=z-pathAt(x)
   pos.push(x,y,z)
   uv.push(isle?2:.5+d/(4.45+.48*cos(.42*x)),isle?riverWear(x,z):x/17)
   const beach=y< -12.57,fern=x>78&&x<118
   const c=new T.Color(beach?0xdfbc86:isle?0x959746:x>=-16&&abs(d)<1.44?0x9d804e:fern?0x889440:0xc4aa43)
   c.multiplyScalar(.88+.11*sin(.58*x+.35*z)+rand()*.18+.12*sin(x*.185-z*.36))
   colors.push(c.r,c.g,c.b)
   if(x<=l||z<=n)continue
   const a=ground(x-1,z-1),b=ground(x-1,z),back=ground(x,z-1)
   if(max(y,a,b,back)<=-16.3)continue
   // The stair return and causeway headland both expose steep bedrock
   // between stacks, especially in the recess below the kitchen.
   const limestone=x<45&&z>=-308||x>=151&&x<=170&&z>=-324
   if(!isle&&limestone&&max(a,b,back,y)-min(a,b,back,y)>.97){
     const A=[x-1,a,z-1],B=[x-1,b,z],C=[x,back,z-1]
     if(!exposedBed(stone,A,B,C))ix.push(i-w-1,i-1,i-w)
     if(!exposedBed(stone,B,[x,y,z],C))ix.push(i-1,i,i-w)
   }else ix.push(i-w-1,i-1,i-w,i-1,i,i-w)
 }
 const g=new T.BufferGeometry()
 for(const [key,arr,n] of [['position',pos,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n))
 g.setIndex(ix);g.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({map:flags(rand),vertexColors:true})
 mat.onBeforeCompile=o=>{
   o.uniforms.stoneGrain={value:weather}
   o.vertexShader='varying vec3 bluffP;\n'+o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbluffP=position;')
   o.fragmentShader='varying vec3 bluffP;uniform sampler2D stoneGrain;\n'+o.fragmentShader.replace('#include <map_fragment>','')
   .replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 p=bluffP;
     vec3 rock=texture2D(stoneGrain,p.xz*.157+p.y*vec2(.076,-.088)).rgb;
     vec4 paving=texture2D(map,vMapUv);
     paving.a*=(1.-smoothstep(149.,152.,p.x+(rock.b-.5)*1.22))*smoothstep(-16.24,-15.77,p.x+(rock.b-.48)*.44);
     float stone=smoothstep(.06,.48,1.-abs(normalize(cross(dFdx(p),dFdy(p))).y));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.61,.461,.309),stone);
     diffuseColor.rgb=mix(diffuseColor.rgb,paving.rgb,paving.a);
     // The old dam tracks have worn into bare earth on the island.
     if(p.z < -360.){
       float wear=smoothstep(.18,.84,vMapUv.y+.63*(rock.b-.5));
       vec3 soil=mix(vec3(.28,.14,.066),vec3(.56,.37,.175),rock.g);
       diffuseColor.rgb=mix(diffuseColor.rgb,soil,wear);
     }
     diffuseColor.rgb*=.64+rock.b*.22+rock.r*.5+smoothstep(.52,.58,rock.g)*.11;
   `)
 }
 const m=new T.Mesh(g,mat)
 m.name='Cracked Cove · shore walk';m.castShadow=m.receiveShadow=true
 m.userData.lowerCoast=true
 scene.add(m)
}

// The bluff is cut flat where the rear wall of Cableway Court meets it.
// Stitch one continuous rock shelf into the existing spurs, including the
// return below the terrace rail. Each section gives x, shore z and crown.
function courtSpur({face,tri},trace){
 const cuts=[[-11.1,-262.5,3.2],[-10.5,-264,6.4],[-8.7,-265.1,7.1],
   [-7.9,-264.8,9.3],[-5.8,-264.3,9.68],[-4.96,-265.2,11.7],
   [-3.54,-266.4,11.94],[-2.57,-267,11.14],[.2,-266.2,12.36],
   [3.6,-268.8,10.77],[6.9,-269.7,11.83],[11.8,-271.2,8.25],
   [15,-273.3,8.69],[18.2,-272.92,5.21],[21.5,-273.5,3.79],
   [24,-272.76,4.11],[29,-269.5,7.14],[34,-269.9,9.61],
   [37.4,-270.26,11.37],[40.1,-271,10.76],[43.25,-271.9,8.82],
   [43.96,-269.1,5.7]]
 const base=[],rock=0x9b8270
 let last
 for(const [i,[x,z,h]] of cuts.entries()){
   const rear=x< -3?-258.11:-257.82
   const crest=[x,h,z+.86]
   const section=[[x,-16.4,-257.84]]
   for(const [t,inset] of [[0,0],[.1,.26],[.41,1],[.44,.14],[.66,.91],
     [.69,.19],[.86,.78],[.89,.23],[.97,.47]]){
     section.push([x-.32*cos(x+7*t),-16.4+t*(h+16.4)+.18*sin(x+4*t),z+inset+.28*cos(9*t+x)])
   }
   base.push(section[1])
   section.push(crest,[x,h+.25*sin(x*.84),z*.48+rear*.52],
     [x,h-(x< -3?.88:.23),rear-(x< -3?.44:0)])
   if(x< -3)section.push([x,min(h-1.2,7.84),-258.36])
   else section.push([x,h-.74,rear])
   section.push([x,min(h-1.55,7.4),-257.87])
   if(last)for(let j=1;j<section.length;j++){
     const a=last[j-1],b=section[j-1],c=section[j],d=last[j]
     const color=j===1||j===2?0x55716c:j===4||j===6||j===8?0x555057:
       j===11||j===12?(abs(h-last[10][1])>.91?0xb79573:i%5===0?0xc1a876:0xa5a243):j===10?0xd6b786:rock
     face(a,b,c,d,color,.66+.21*sin(i*4+j),1.04)
   }
   // Below deck height the heel disappears into the concrete.
   if(i===0||i===cuts.length-1){
     const hub=[x+(i?.49:-.45),h-5,z*.47+rear*.53]
     for(let j=0;j<section.length;j++)
       tri(section[j],section[(j+1)%section.length],hub,j===4||j===6?0x635b56:rock,.72,1,.87)
   }
   last=section
 }
 trace([...base,[44,-16,-257.9],[-11,-16,-257.9]])
}

// A rectangular excavation behind the high-water mark. Clip only the three
// inland stacks, retaining both the natural eaves and the outer rock faces.
function pumpCut(stone){
 const planes=[[1,-8.55,-1],[0,50,1],[0,66,-1],[2,-275.5,-1]]
 function cut(a,b,c,col,u=1,v=u,w=u){
   let poly=[[...a,u],[...b,v],[...c,w]]
   for(const [axis,x,s] of planes){
     const keep=[],inside=[]
     for(let j=0;j<poly.length;j++){
       const p=poly[j],q=poly[(j+1)%poly.length]
       const f=s*(p[axis]-x),g=s*(q[axis]-x)
       if((f>=0)!==(g>=0)){
         const edge=p.map((n,i)=>n+(q[i]-n)*f/(f-g))
         keep.push(edge);inside.push(edge)
       }
       ;(g>=0?inside:keep).push(q)
     }
     for(let i=2;i<keep.length;i++){
       const [p,q,r]=[keep[0],keep[i-1],keep[i]]
       stone.tri(p.slice(0,3),q.slice(0,3),r.slice(0,3),col,p[3],q[3],r[3])
     }
     if(inside.length<3)return
     poly=inside
   }
 }
 return cut
}
function pumpLedge({face}){
 // Tilted, broken beds lap onto the cut lintel and both side walls.
 const rows=[[-8.87,-280.14],[-8.42,-280.94],[-7.18,-280.32],[-7.04,-279.59],[-5.04,-279.2],[-4.69,-277.62],[-3.5,-274.56]]
 const xs=[45,47.5,49.7,51,53.4,57.72,59.1,62.1,64.5,65.72,69.3,71.7]
 const pts=rows.map(([y,z],j)=>xs.map((x,i)=>[x+.31*sin(i+j*.4),
    y+.23*sin(i*1.4+j*.52)+.14*cos(x*2),z+.37*cos(2.4*i+j*.27)+max(0,abs(x-58)-8)*.55]))
 for(let i=1;i<xs.length;i++){
   const a=pts[0][i-1],b=pts[0][i]
   face(a,b,[b[0],-8.55,-274.5],[a[0],-8.55,-274.5],0x574843,.84,.48)
   for(let j=1;j<rows.length;j++)
     face(pts[j-1][i-1],pts[j-1][i],pts[j][i],pts[j][i-1],
       j===1?0x544745:j===3?0xc29f70:i%3?0x997960:0xb29071,.63+.13*sin(i),1.02)
 }
 for(const side of [-1,1]){
   const x=58+side*8,outer=x+side*3
   let prev
   for(const [i,y] of [-15.32,-13.28,-12.15,-11.94,-10.37,-8.57,-7.71].entries()){
     const z=-281.26+.51*cos(i*2.35+side),u=x-side*(.36+.35*sin(i*1.24))
     const row=[[outer,y+.45,-275],[outer-side*.51,y+.24,z+2.64],[u+side*.58,y+.1,z],[u,y,z+.41],[u,y,-275]]
     if(prev)for(let j=1;j<row.length;j++)face(prev[j-1],prev[j],row[j],row[j-1],
       i===3?0x62504b:j===4?0x7d6253:j===2?0x9d7a5e:0xa18b6d,.7,1)
     prev=row
   }
 }
}
// One broad piece of limestone lodged across the notch. The lower
// courses sink into the bank, leaving two sloping fractures exposed.
function nurseryBlock({face,tri}){
 const y=nurseryCrown
 let prev
 for(const [rise,spread,tilt] of [[-16.8,2.1,0],[-3.2,1.4,.5],[.28,.58,.4],
    [.63,.12,.44],[.77,.39,.42],[1.28,.26,.33],[y,0,.057]]){
   const ring=nurseryRock.map(([x,z],i)=>{
     const r=spread*(1+.42*sin(i*2.3+rise))
     return [x+r*(x-114)/5,rise+tilt*sin(i*1.83),z+r*(z+472)/7]
   })
   if(prev)for(let i=0;i<ring.length;i++){
     const j=(i+1)%ring.length,a=prev[i],b=prev[j]
     const col=rise===.77?0x665952:rise===y?0xdcc398:
        i<3?0x887567:i<8?0xad916e:i===9?0xe9c78b:0xd3ae7e
     face(a,b,ring[j],ring[i],col,rise<.4?.29:.64+.12*cos(i),.89+.17*sin(i+rise))
   }
   prev=ring
 }
 for(let i=0;i<prev.length;i++)
   tri(prev[i],prev[(i+1)%prev.length],[114,y+.04,-472],0xc6b085,.76+.18*cos(i),.93,1.06)
}
// Tilted strata share a silhouette but their ledges split independently.
// Faces toward the sea darken at the high water mark and under overhangs.
function stacks(stone,trace,rand,perimeter){
 riverStones(stone.tri)
 basinStones(stone.tri)
 const cut=pumpCut(stone)
 const stack=stoneStacker(stone,trace,rand)
 // A serrated stone vault spanning the walk, beach and blowhole.
 // The two masses diverge towards sea level, exposing the undercut.
 stack(58,-312.5,14,9.2,-17,34,1,21,.36)
 stack(54,-317,10,6,-17,26,-3,14,.91)
 stack(65,-311,6,8,-17,29,-1.1,14,.1)
 stack(63,-305,4.8,4,-17,25,-1.3,12,.92)
 stack(48,-309,6.2,5.7,-17,20,1.3,12,1.4)
 stack(59,-272.5,15,6.2,-17,41,-3,19,1.87,cut)
 stack(48,-273,11,6,-17,33,1.28,13,.05,cut)
 stack(70,-274,10,7,-17,32,-1.86,17,1.22,cut)
 pumpLedge(stone)
 stack(60,-294,10.6,22,14,6.6,.04,22,1.45)
 stack(60,-283,11.2,12,13.2,10,-1.47,17,1.09)
 stack(59,-303,10.1,10,12,6.4,1.67,16,.91)
 stack(58,-298,8,17,17,5,-1,17,.44)
 for(let i=0;i<9;i++){
   const z=-281-i*3.49
   const y=10.5+3.5*cos((i-3)*.65)
   stack(52+sin(i),z,3.4,4.51,y,5.8+rand()*3,.78,10,i*.44)
 }
 // A high ridge beside the descent, but open clifftop lawns beyond.
 for(let j=0;j<9;j++){
   const x=-6+j*6
   stack(x,pathAt(x)+11+sin(j*.5),5.4,5.4,-16.55,21+rand()*5+5*sin(j*.9),1,12,j*.74)
 }
 for(let j=0;j<13;j++){
   const x=80+j*6.5
   stack(x,-274+sin(j*.51)*5,7,6.9,-16.55,24+rand()*5+6*sin(j*.67),1,11,j*.76)
 }
 for(let j=0;j<243;j++){
   const x=rand(-17,161),z=pathAt(x)+(rand()<.52?-1:1)*rand(2.24,9.8)
   const a=.09+rand()**3*.5
   if(x>138&&z< -299)continue
   stack(x,z,a,.85*a,ground(x,z)-a,1.56*a,0,6,j*.36)
 }
 for(let j=0;j<48;j++){
   const x=rand(-7,134),z=pathAt(x)-shore(x)-rand(11,21)
   if(abs(x-59)<19)continue
   const w=rand(.4,2.26)
   stack(x,z,w,w*.87,-17.8,3.91+w*(.4+rand()),.47*w,7,j)
 }
 for(let i=0;i<19;i++){
   const a=i*PI*2/19
   stack(57+17*cos(a),-314+9*sin(a),rand(.5,2.2),rand(.8,2.5),-16.8,rand(3,5.8),.3,10,i)
 }
 channelStacks(ground,null,stone,trace)
 const spur=stoneStacker(stone,trace,perimeter)
 // Perimeter spurs frame the campus without intruding into the open courts.
 for(const [x,z,w,d,h] of [[87,-396,9,8,26],[71,-394,9,7,33],[63,-440,6,8,21],
   [92,-475,14,10,37],[106,-480,8,10,29],[114,-494,6,13,39],[133,-516,12,7,25],
   [161,-516,17,8,42],[242,-463,9,18,37],[245,-438,10,14,31],[232,-405,7,13,19],
   [230,-382,5,8,13],[173,-363,6,4,14],[119,-363,5,4,9]]){
     for(let j=0;j<3;j++)spur(x+perimeter(-.44,.44)*w,z+perimeter(-.35,.35)*d,w*perimeter(.6,.97),d*perimeter(.6,.96),-17,h*perimeter(.66,1.04),perimeter(-1,1),11,j)
 }
 courtSpur(stone,trace)
 headwall(stone,trace)
 // A separate seed keeps the coast vegetation stable as the inlet changes.
 let seed=89311
 const noise=()=>(seed=Math.imul(seed,16807)>>>0)/4294967296
 for(const [i,[x,z,w,d,h]] of spillwaySpurs.entries())
   stack(x,z,w,d,-2.4,h+2.4,.36,13,i*.44,stone.tri,noise,false,true)
 for(const [i,[x,z,w,d,h]] of archiveShore.entries())
   stack(x,z,w,d,-17,h+17,.36*sin(i),9+i%3,i*.72,stone.tri,noise,true)
 const bedding=coastSeed(419637)
 for(const [i,[x,z,w,d,h]] of archiveReturn.entries())
   stack(x,z,w,d,-17,h+17,.48*sin(2*i),9+i%3,i*.83,stone.tri,bedding,true)
 // A weathered pocket of stone under the wind-pruned trail pine.
 const pineZ=pathAt(27)-2.56,pineY=ground(27,pineZ)
 stack(27.09,pineZ-.08,.69,.61,pineY-1.74,1.73,-.07,8,2.6,stone.tri,noise)
 stack(27.53,pineZ-.42,.41,.37,pineY-1.86,1.37,-.02,7,3.8,stone.tri,noise)
 nurseryBlock(stone)
 // Chips from the same bed have collected at the foot of the block.
 for(const [u,v] of [[109.2,-466.4],[111.1,-464.4],[114.7,-464.7],[118.4,-467.32]]){
   for(let i=0;i<10;i++){
     const x=u+2.4*(noise()-.5),z=v+1.6*(noise()-.5),r=.06+.62*noise()**3
     stack(x,z,r,.7*r,ground(x,z)-r,r*1.48,.06,7,i*.72,stone.tri,noise)
   }
 }
 stone.finish()
}
export function bluff(scene,batch,weather,trace){
 const rock=coastSeed(23491),rand=coastSeed(3743102869)
 const stone=batch(scene,'Cracked Cove',weather)
 for(const grid of [headland,campus]){
   land(scene,rock,weather,grid,stone)
   // Trace each connected slice of the -14m contour into the shared foam mask.
   for(let x=grid.l;x<grid.r;x+=2){
     let start
     for(let z=grid.n;z<=grid.s;z++){
       if(ground(x,z)>-14){start??=z;continue}
       if(start!==undefined){
         trace([[x,0,start],[x+2,0,start],[x+2,0,z-1],[x,0,z-1]])
         start=undefined
       }
     }
   }
 }
 stairReturn(stone,headland)
 const landing=patch()
 landingRocks(null,stone,trace,landing)
 stacks(stone,trace,rock,rand)
 const spray=breakers(scene,rand,weather)
 const belts=[]
 for(let j=0;j<8;j++){
   const start=-21+j*24,grass=j===0?landing:patch()
   if(j===0){
     // Low grass on the turn. Leave a shorter swath round the foot
     // of the stairs towards the first remaining flags.
     const lawn=coastSeed(512879)
     for(let i=0;i<170;i++){
       const x=lawn(-23.86,-16.06),z=lawn(-275.92,-272.29)
       const verge=min(-x-16,abs(z+274)+max(0,-21-x))
       const h=verge>1.53?lawn(.26,.61):lawn(.08,.24)
       if(h<.18||x> -21&&z> -274&&h<.35)continue
       grass.tuft(x,ground(x,z),z,lawn(.51,.95),h,lawn(0,PI),i%4?4:1,1.02,ground)
       if(i%19===0&&verge>1.6)grass.poppies(x,0,z,.66,lawn,ground)
     }
     const edge=coastSeed(22983)
     for(let i=0;i<120;i++){
       const x=edge(-24.24,-21.3),z=edge(-277,-268.96)
       if(x> -23.12&&abs(z+274)<1.74||x> -22.95&&z> -273)continue
       const y=ground(x,z)
       grass.tuft(x,y,z,edge(.68,1.32),edge(.39,.86),edge(0,3.14),i%3?4:0,1.04,ground)
       if(i%17===3)grass.poppies(x,y,z,.83,edge,ground)
     }
   }
   for(let i=0;i<2370;i++){
     const x=start+rand()*24,d=(rand()<.44?-1:1)*rand(1.53,14)
     const z=pathAt(x)+d,h=ground(x,z)
     if(x>49&&x<67&&z>-285||z>-269||h< -12.97||abs(h-ground(x-.5,z))>.68||abs(ground(x,z+.65)-h)>.7||
        x>149.5&&x<161&&z>-311&&z<-295||x>=141&&x<=149&&z<-305||
        x>159&&x<164.15&&z>-307.1&&z<-297.22)continue
     const k=(abs(d)<1.89?.54:1)*rand(.61,1.4)
     const fern=x>77&&x<119
     if(fern&&d>3&&rand()<.07){
       const f=rand(.26,.57)
       for(let j=0;j<7;j++){
         const a=j*2.399,X=x+f*cos(a),Z=z+f*sin(a),Y=ground(X,Z)
         const top=Y+rand(.32,.6)
         grass.card([X-.011,Y,Z],[X+.011,Y,Z],[X+.011,top,Z],[X-.011,top,Z],15,.04,.89)
         const u=.088
         grass.card([X-u,top-u,Z],[X+u,top-u,Z],[X+u,top+u,Z],[X-u,top+u,Z],11,.04,1.29)
       }
     }
     const ht=k*rand(.39,.97),yaw=rand(-2,2),tex=fern&&rand()<.52?rand()<.5?6:8:floor(rand(0,5.9))
     // Only the low growth rooted in the caps survives on the exposed
     // limestone. Keep the tall seed heads in the shelter of the path.
     if(inShelter(x,z)||x>13&&x<40&&d< -3.73+.49*sin(x*1.43))continue
     grass.tuft(x,h,z,k*1.11,ht,yaw,tex,1.1,ground)
   }
   for(let i=0;i<34;i++){
     const x=start+rand()*24,z=pathAt(x)+(rand()<.46?-1:1)*rand(2.12,5)
     if(ground(x,z)> -12.65&&(x<140||x<149&&z>-302)&&
        Math.hypot(ground(x+.65,z)-ground(x-.65,z),ground(x,z+.65)-ground(x,z-.65))<1.32)
       grass.poppies(x,0,z,rand(.61,1.16)*(inShelter(x,z)?.18:1),rand,ground)
   }
   knollMeadow(grass,start)
   belts.push(grass.finish(scene,'Bluff · sea oats and poppies'))
 }
 return (t,cam)=>{
   spray(t,cam)
   for(let i=0;i<belts.length;i++)if(belts[i])belts[i].visible=Math.hypot(cam.position.x+9-i*24,cam.position.z+290)<107
 }
}

// The far path bends away from the ridge. Continue the 14 m trail verge
// across the open knolls, sharing its atlas, draw and distance fade.
function knollMeadow(grass,start){
 const end=min(start+24,165.5)
 if(end<=76)return
 let seed=98127+start
 const rnd=(a=0,b=1)=>a+(b-a)*(seed=Math.imul(seed,16807)>>>0)/4294967296
 const step=.5
 for(let u=max(start,76);u<end;u+=step){
   // Carry the last rows into the uneven foot of the ridge so there is
   // grass in its recesses. The kitchen and stairs sit inside the verge.
   const ridge=-277.5+5*sin((u-80)*.51/6.5)
   for(let v=pathAt(u)+13.5;v<ridge;v+=step){
     const x=u+rnd()*step,z=v+rnd()*step,y=ground(x,z)
     if(z<pathAt(x)+13.93||y< -12.65)continue
     const grade=Math.hypot(ground(x+.5,z)-ground(x-.5,z),ground(x,z+.5)-ground(x,z-.5))
     if(grade>1.38)continue
     // Broad leaves in shaded pockets, taller seed heads over the sunny
     // crowns. Let short green tufts run between patches of taller grass.
     const drift=.47*sin(x*.67+z*.48)+.33*cos(x*.34-z*.65)+.2*sin(z*1.25+x*.22)
     const shade=max(0,min(1,(z-ridge+10)/7))
     const exposure=min(1,max(0,(x-110)*.06+.5))-.63*shade+drift*.55
     const leaf=rnd()<.11+.34*shade-.23*exposure
     const oats=!leaf&&rnd()<.22+.45*exposure
     const tex=leaf?8:oats?floor(rnd(0,3)):rnd()<.67-.51*exposure?6:floor(rnd(3,6))
     const size=rnd(.83,1.22)*(1+.19*drift)
     const w=size*(1.32-.29*grade),h=size*(leaf?.84:oats?.88:.56)
     const a=rnd()*PI
     grass.tuft(x,y,z,w,h,a,tex,1.03+.13*rnd(),ground)
     if(leaf&&drift>.32)grass.tuft(x,y,z,.84*w,h*.8,a+PI/2,6,.94,ground)
     if(grade<.8&&shade<.55&&drift>.1&&rnd()<.018)grass.poppies(x,y,z,rnd(.72,1.09),rnd,ground)
   }
 }
}
