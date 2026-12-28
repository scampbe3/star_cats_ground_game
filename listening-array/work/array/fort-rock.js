import * as T from 'three'

// Recess depths along the survey station axis. Offset, overlapping
// fracture planes leave wedges missing from the cliff, with a sharper
// break overhead and a shallow shelf of freshly exposed rock below.
const hits=[
 // across, elevation, half width, half height, depth, dip
 [-22.45,29.75,2.58,1.83,1.13,-.16],
 [-29.85,32.32,3.56,2.68,2.46,.24],
 [-33.13,30.74,2.39,1.79,1.69,-.21],
 [-30.43,29.2,1.43,.93,.83,.17],
 [-38.66,35.19,1.64,1.27,.84,-.31],
 [-41.31,29.65,2.58,1.83,1.68,.18]
]
function impactDepth(t,h){
 const {sin,cos,abs,max,min}=Math
 let depth=0
 for(const [x,y,w,r,d,slope] of hits){
   if(abs(t-x)>w*1.45)continue
   const v=(h-y-slope*(t-x))/r
   const u=(t-x)/w+.21*v
   const edge=max(abs(u),v,-v*.94,.77*abs(u)+.62*abs(v),-.8*u+.74*v)
   if(edge>1.24)continue
   const joint=.084*sin(3.9*t+2.7*h)+.062*cos(5.1*h-.92*t)+.053*sin(5.8*t-1.4*h)
   const cut=min((1-edge+joint)*(2.4+.91*v),1-.21*abs(u-.28*v)+joint*.73)
   depth=max(depth,d*cut)
 }
 return depth
}

// Long, nearly vertical triangles at the gate and beside the return stair
// have room for intermediate beds. Pin both ends of every rib to the
// survey, so the foot, stair clearance and crest stay exactly where they are.
export function cliffBeds(pos,plan,uv,colors,seams,indices){
 const ribs=new Map()
 function interpolate(a,b,f){
   const copy=(data,stride)=>{
     for(let k=0;k<stride;k++)data.push(data[a*stride+k]*(1-f)+data[b*stride+k]*f)
   }
   copy(pos,3);copy(plan,2);copy(uv,2);copy(colors,3);copy(seams,1)
 }
 // Refine only the blasted bays. Sample each shared edge once in
 // the original wall, before setting the broken faces back into it.
 const cuts=new Map()
 function sample(i,j=i){
   if(j<i)return sample(j,i)
   const key=i+':'+j
   if(cuts.has(key))return cuts.get(key)
   const t=(plan[i*2+1]+plan[j*2+1])*.5,h=(pos[i*3+1]+pos[j*3+1])*.5
   const depth=impactDepth(t,h)
   if(i===j&&!depth)return i
   const v=pos.length/3
   interpolate(i,j,.5)
   pos[v*3+2]+=depth
   // Leave the survey station at the original skin. The land shader
   // measures this recess directly from the displaced vertex.
   cuts.set(key,v)
   return v
 }
 function fracture(a,b,c){
   const u=sample(a,b),v=sample(b,c),w=sample(c,a)
   indices.push(sample(a),u,w, u,sample(b),v, w,v,sample(c), u,v,w)
 }
 const plain=(a,b,c)=>indices.push(a,b,c)

 function rib(top,bottom,outer,edge){
   if(ribs.has(top))return ribs.get(top)
   const line=[top],drop=pos[3*top+1]-pos[3*bottom+1]
   if(!edge&&drop>3){
     const along=outer?plan[top*2+1]:-plan[top*2]
     const count=Math.ceil(drop/.83)
     for(let j=1;j<count;j++){
       const f=j/count,i=pos.length/3
       interpolate(top,bottom,f)
       const h=pos[3*i+1],dip=h+.37*Math.cos(along*.4)
       const worn=.52*Math.sin(along*.43+.19*h)+.26*Math.sin(along*1.12-.34*h)
       const bed=.39*Math.cos(1.58*dip)+.17*Math.sin(2.6*dip+along*.16)
       const ledge=(worn+bed)*Math.sin(f*Math.PI)*(outer?.55:.33)
       pos[3*i+(outer?2:0)]+=outer?-ledge:ledge
       plan[2*i+(outer?0:1)]+=ledge
       line.push(i)
     }
   }
   line.push(bottom)
   ribs.set(top,line)
   return line
 }
 return (a,b,c,d,outer,first,last)=>{
   const u=rib(a,b,outer,first),v=rib(c,d,outer,last)
   const t=plan[a*2+1]
   const emit=outer&&t>=-46&&t<=-19?fracture:plain
   let i=0,j=0
   while(i+1<u.length||j+1<v.length){
     if((i+1)/(u.length-1)<=(j+1)/(v.length-1))
       emit(u[i],v[j],u[++i])
     else emit(u[i],v[j],v[++j])
   }
 }
}

// A single non-repeating relief map. Draw fractured bedding planes in
// metres, with worn bright lips and a tapered shadow in the broken rock.
export function fortJoints(){
 const canvas=document.createElement('canvas')
 canvas.width=5120;canvas.height=768
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#c8c8c8';ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.setTransform(32,0,0,-32,0,44*32)
 let seed=391
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const lines=[]
 function fissure(w,points){
   const path=[points[0]]
   function split(a,b){
     const dx=b[0]-a[0],dy=b[1]-a[1]
     if(dx*dx+dy*dy<.014){path.push(b);return}
     const bend=.32*(rand()-.5),t=.3+.4*rand()
     const mid=[a[0]+dx*t-dy*bend,a[1]+dy*t+dx*bend]
     split(a,mid);split(mid,b)
   }
   for(let i=1;i<points.length;i++)split(points[i-1],points[i])
   for(let i=1;i<path.length;i++){
     const f=i/path.length
     const size=w*(.36+.86*rand())*Math.min(1,.25+f*4,.1+(1-f)*3.8)
     lines.push([path[i-1],path[i],size])
   }
 }
 // Outer wall. The large split forks at a long slanting seam.
 fissure(.155,[[6,41],[7.8,36],[7,34],[10.2,31],[11,26],[13,24]])
 fissure(.08,[[7,34],[5.1,33],[2,29]])
 fissure(.13,[[13,28],[18,29],[20.2,30.3],[24.2,30],[27,30.8],[33.6,30.3]])
 fissure(.18,[[21.1,39.4],[20.4,36],[22,34.5],[20.2,30.3],[20.9,28.1],[18.9,24]])
 fissure(.074,[[20.9,28.1],[23,27],[26,26.8],[27.2,25.3]])
 fissure(.115,[[29,35],[27,30.8],[29.4,29],[30,25.6]])
 fissure(.14,[[36.4,37],[36.8,33.1],[34,30.5],[34.9,27.7],[32.2,24.5]])
 fissure(.074,[[34.9,27.7],[37,26.6],[39.7,26.6]])
 // The fracture groups along the climb descend with the floor.
 fissure(.092,[[52,41],[55.3,38],[59,38.5],[66,37.4]])
 fissure(.13,[[66.7,43],[64.8,39.9],[65.8,36.7],[64.4,33.4]])
 fissure(.109,[[74.4,41.5],[73.4,37.6],[76,35.6],[74.8,32.3],[72.3,29]])
 fissure(.084,[[76,35.6],[79.4,35.1],[81.3,33.6],[84,33.4]])
 fissure(.15,[[86.1,41.6],[87,36.9],[85.4,33.4],[86.2,31.3],[84.6,28]])
 fissure(.07,[[86.2,31.3],[89,30.7],[91.5,28.5]])
 fissure(.11,[[97,43],[96.2,39.6],[93.8,38.1],[92.7,34.7],[94.3,33],[91.5,28.5],[92,25]])
 fissure(.135,[[87.5,31.7],[90,32.8],[94.3,33],[98.6,32.6],[101,33.5],[106.3,33.9]])
 fissure(.15,[[100.8,38.6],[101,33.5],[99.4,30.4],[100.2,28],[98.6,24]])
 fissure(.074,[[99.4,30.4],[96.5,29.8],[95.1,28.2],[91.5,28.5]])
 fissure(.11,[[109,40],[105.6,35.6],[106.3,33.9],[104.1,28.4],[104.5,26.9],[102.3,24.5]])
 // Rock returning around the cookhouse.
 fissure(.114,[[114,35],[115.3,31],[114,29],[115.4,26.4],[114.5,24]])
 fissure(.071,[[111,28.4],[114,29],[116.7,28.6],[119,29.2]])
 fissure(.108,[[123.6,34.1],[121.3,31],[122,28.6],[120.8,25.5]])
 // Splits running out of the broken lips under the lookout.
 fissure(.099,[[17.2,34.7],[18.8,33.2],[20.1,32],[21.35,31.32]])
 fissure(.07,[[18.8,33.2],[17.44,32.8],[16.55,31.95]])
 fissure(.11,[[23,32.8],[25.3,34.34],[25.84,36.3]])
 fissure(.075,[[25.3,34.34],[26.63,34.09],[28.4,34.5]])
 fissure(.092,[[22.42,30.35],[24.56,29.13],[25.47,27.1]])
 fissure(.083,[[31.1,30.46],[32.41,31.65],[32.91,33.67]])
 fissure(.074,[[11.66,30.76],[13.24,32.1],[13.03,33.52],[14.21,35.2]])
 // The wall around the corner has its own projection along the wash.
 // Trace long bedding seams interrupted by diagonal shear fractures.
 fissure(.14,[[130.8,29.3],[135.15,29.64],[138.9,31.73],[142.48,31.1],[146.3,32.28],[148.21,32.01]])
 fissure(.165,[[136.4,35],[136.02,33.5],[138.9,31.73],[138.34,28.17],[140.2,25.7],[139.55,22.64]])
 fissure(.085,[[138.34,28.17],[136.25,27.32],[134.08,24.2]])
 fissure(.071,[[140.2,25.7],[142.8,25.84],[144.81,24.49]])
 fissure(.095,[[142.48,31.1],[144.68,34.13],[143.84,37.8]])
 fissure(.18,[[151.33,38.3],[150.22,35.18],[151.12,33.92],[148.89,30.13],[149.56,27.9],[148.9,25.1],[150.1,22]])
 fissure(.1,[[151.12,33.92],[153.2,34.44],[154.7,36.3]])
 fissure(.122,[[143.26,27.52],[146.38,28.62],[149.56,27.9],[152.57,28.37],[154.92,27.31],[158.03,27.95]])
 fissure(.081,[[146.38,28.62],[146.56,30.08],[145.79,31.98]])
 fissure(.13,[[156.94,36.26],[155.19,33.44],[156.55,31.14],[154.92,27.31],[155.28,24.07]])
 fissure(.087,[[156.55,31.14],[158.51,31.37],[159.43,32.44]])
 fissure(.085,[[153.03,23.1],[152.57,25.15],[154.92,27.31]])
 fissure(.075,[[140.2,25.7],[138.61,24.46],[136.37,24.21],[134.63,22.69]])
 ctx.lineCap='round'
 for(const [color,scale,dx,dy] of [['#afafaf',3.65,0,.04],['#f7f7f7',1.65,.046,-.059],['#808080',1.38,0,0],['#363636',.74,0,0]]){
   ctx.strokeStyle=color
   for(const [a,b,w] of lines){
     ctx.lineWidth=w*scale
     ctx.beginPath();ctx.moveTo(a[0]+dx,a[1]+dy);ctx.lineTo(b[0]+dx,b[1]+dy);ctx.stroke()
   }
 }
 const texture=new T.CanvasTexture(canvas)
 texture.anisotropy=4
 return texture
}

export const fortWeather=`
 if(-turf.x>1529. && -turf.x<1633. && turf.z> -52. && turf.z< -4. && turf.y>22. && turf.y<43.){
   float s=-turf.x,t=turf.z;
   float u=t+52.;
   float strength=smoothstep(1553.,1557.,s)*(1.-smoothstep(1561.,1564.,s));
   if(t< -48.&&s<1560.){
     u=s-1400.;
     strength=smoothstep(1530.,1534.,s)*(1.-smoothstep(1557.,1560.,s));
     strength*=smoothstep(48.,49.,-t)*smoothstep(.3,.76,axis.z);
   }else if(s>1565.){
     if(t< -16.){
       u=s-1520.;
       strength=smoothstep(1567.,1572.,s)*(1.-smoothstep(1627.,1632.,s))*smoothstep(-20.,-18.,t);
     }else{
       u=110.+(s-1566.)*.55;
       strength=smoothstep(1566.,1571.,s)*(1.-smoothstep(1595.,1599.,s))*smoothstep(-13.,-11.,t);
     }
   }
   vec2 fault=(vec2(u,turf.y-20.)+.045*(grit.rg-.5))/vec2(160.,24.);
   float joint=texture2D(fortJoints,fault).r*1.275-1.;
   if(setback>.001){
     // Bright newly cleaved ledges, with less sky visible behind the lip.
     float split=smoothstep(.005,.13,setback);
     float occlusion=exp(-1.07*setback);
     float light=.375+.85*max(0.,N.y)+.19*N.x+.11*N.z;
     vec3 broken=vec3(.58,.512,.406)*grain*(.84+.33*grit.g);
     diffuseColor.rgb=mix(diffuseColor.rgb,broken*light*(.26+1.21*occlusion),split);
   }
   diffuseColor.rgb*=1.+joint*strength*(.72+.32*grain)*(1.-smoothstep(.34,.73,axis.y));
   // Soft falloff under the lip, with reflected lamplight on the back wall.
   if(s>1564.8&&s<1574.2&&t< -7.&&t> -15.6&&turf.y<29.){
     float opening=smoothstep(1564.8,1565.8,s)*(1.-smoothstep(1573.,1574.2,s));
     float depth=opening*(1.-smoothstep(-12.,-7.7,t-.23*(s-1569.)));
     vec3 lamp=vec3(s-1571.515,t+11.755,turf.y-25.7);
     diffuseColor.rgb*=1.-.51*depth*(1.-smoothstep(27.6,29.,turf.y));
     diffuseColor.rgb+=lampPower*vec3(.36,.163,.045)*exp(-dot(lamp,lamp)*.51);
   }
   float bay=smoothstep(1579.6,1581.,s)*(1.-smoothstep(1591.8,1593.2,s));
   bay*=smoothstep(-11.3,-10.,t)*(1.-smoothstep(-6.4,-4.7,t));
   diffuseColor.rgb*=1.-.34*bay*(1.-smoothstep(27.,28.5,turf.y));
 }
`
