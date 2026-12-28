// Both the detailed hull and its collision volumes shrink about the
// fold where the armor meets the turf, in summit-local coordinates.
export const keelMount={scale:.75,lipY:-.48,lipZ:-41.53}

// Inverted armor under the lip of the summit. The keel closes against
// a buried spine at its back, with a continuous skin behind the join.
export function keel({T,mesh,beam,poly}){
 const left=[-22.4,-5.65,-.9,24.1],right=[1.08,17.72,5.33,41.8],depth=20.4
 const plates=new Map()
 function skin(m,...points){
   if(!plates.has(m))plates.set(m,[])
   const verts=plates.get(m)
   for(let i=1;i+1<points.length;i++)verts.push(...points[0],...points[i],...points[i+1])
 }
 const mix=(a,b,t)=>a.map((p,i)=>p+(b[i]-p)*t)
 const inset=(l,r,y)=>l+(r-l)*y
 // A sloped, closed central lap joint. The cut edges follow the
 // changing distance between the blades as they converge or diverge.
 const leftEdge=y=>inset(left[1],left[2],(y-1)/(left[3]-1))
 const rightEdge=y=>inset(right[0],right[2],(y-1)/(right[3]-1))
 const joint=(u,y)=>[inset(leftEdge(y),rightEdge(y),u),-y]
 const core=(u,v,t,b)=>[joint(u,t),joint(v,t),joint(v,b),joint(u,b)]
 poly([[-15,-1.54],[15,-1.54],joint(1.36,depth-.26),joint(.56,depth+2.4),joint(-.27,depth)],-44.97,-29,'dark',.055)
 poly(core(-.12,1.11,1.38,depth),-45.31,-44.73,'void',.045)
 poly([joint(.12,1.4),joint(.92,1.4),joint(.67,depth-3.6),joint(.09,depth)],-45.46,-45.26,'wine',.02)
 poly([joint(.71,1.4),joint(1.14,1.4),joint(1.06,depth),joint(.55,depth-2.02)],-45.58,-45.15,'hull',.04)
 for(const [j,t] of [.065,.33,.68].entries()){
   const y=2.08+(depth-5)*t
   const latch=(a,b,off,h,m,z)=>poly([joint(a,y+off),joint(b,y+off-1.26),
     joint(b+.04,y+off+h-1.26),joint(a+.04,y+off+h)],z,-45.25,m,.028)
   latch(-.07,1.05,.01,1.35,'dark',-46.01)
   latch(.03,.98,.14,.76,'plate',-46.24)
   latch(.12,.9,.26,.19,j===1?'trim':'hull',-46.31)
 }
 function fin([a,b,x,h],s){
   const corner=s<0?a:b,inner=s<0?b:a
   const ridge=inset(corner,inner,s<0?.692:.512)
   const A=[corner,-1.16,-46.31],B=[ridge,-1.82,-49.83],C=[inner,-1.07,-46.92]
   const tip=[x,-h,-47.31],tail=[x+.12*s,-h+.8,-44.43]
   const foot=[corner*.93,-.45,-29],back=[inner*.54,-.45,-29]
   const D=[corner*.965,-.48,-39.37],E=[ridge,-.45,-40.83],F=[inner,-.54,-39.82]
   // Creased top folds into the rock rather than leaving a flat ledge.
   skin('hull',foot,back,F,E)
   skin('hull',foot,E,D)
   skin('plate',D,E,B,A)
   skin('hull',E,F,C,B)
   skin('plate',A,B,tip)
   skin('hull',B,C,tip)
   skin('dark',A,D,foot,tail,tip)
   skin('void',C,F,back,tail,tip)
   skin('dark',back,foot,tail)
   // Gasket on the inside edge and one oxide inlay set into the
   // upper bevel. Project coordinates onto the slant of the skin.
   const mark=(u,v,d=.08)=>{
     const p=mix(mix(B,C,u),tip,v)
     p[2]-=d
     return p
   }
   skin('dark',mark(.82,.01),mark(.982,.01),mark(.982,.94),mark(.81,.94))
   skin('dark',mark(.1,.036),mark(.71,.07),mark(.53,.32),mark(.17,.49))
   skin('wine',mark(.174,.068,.15),mark(.635,.095,.15),mark(.48,.307,.15),mark(.213,.424,.15))
   beam(B,tip,.079,.082,'trim')
   beam(mark(.82,.09,.105),mark(.82,.34,.105),.067,.065,'trim')
   return {back,F,C}
 }
 // The two inner folds share the fins' actual vertices. Keep the
 // spine inside the blades and tuck the latch bank under the nose.
 const L=fin(left,-1),R=fin(right,1)
 const center=mix(L.F,R.F,.49),nose=mix(L.C,R.C,.49)
 center[1]=-.46;center[2]=-40.83
 nose[1]=-1.28;nose[2]=-46.68
 const front=p=>[p[0],-1.57,-45.69]
 const rear=p=>[p[0],-1.57,-44.82]
 skin('hull',L.back,R.back,R.F,center,L.F)
 for(const {C,F} of [L,R]){
   const edge=mix(F,C,.852)
   skin('hull',F,center,nose,edge)
   skin('hull',edge,nose,front(nose),front(edge))
   skin('dark',front(edge),front(nose),rear(nose),rear(edge))
 }
 for(const [m,p] of plates){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.computeVertexNormals()
   mesh(g,m)
 }
}
