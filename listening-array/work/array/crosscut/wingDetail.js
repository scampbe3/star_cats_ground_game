// Split cooling between the canted outer cheeks of the moving overhang.
// Blade locks ride the higher side plates, offset along the wing.
export function wingDetail({T,mesh,poly,beam},main) {
 const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 // A station has its transverse datum at the seam being worked on.
 function station(a,b,lift){
   const d0=-a[2],len=a[2]-b[2]
   const p=lift||((x,d,h)=>[x+a[0]+(b[0]-a[0])*d/len,a[1]+(b[1]-a[1])*d/len-h,-d0-d])
   function panel(pts,z,h,m,r=.012,pitch=0){
      const obj=poly(pts,z,h,m,r)
      const g=obj.geometry,pos=g.attributes.position
      for(let i=0;i<pos.count;i++){
        const d=pos.getY(i)
        pos.setXYZ(i,...p(pos.getX(i),d,pos.getZ(i)+pitch*(d-pts[0][1])))
      }
      g.computeVertexNormals()
      return obj
   }
   function pin(x,d,h,w,t,m){
      const obj=mesh(new T.CylinderGeometry(w,w,t,10),m)
      obj.position.set(...p(x,d,h))
      const n=new T.Vector3(...p(x,d,h+.25)).sub(obj.position).normalize()
      obj.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),n)
      return obj
   }
   return {p,panel,pin}
 }
 const A=main[2],B=main[3]
 // Reproject a cartridge across the tapered shoulder. The mounting bed
 // penetrates both triangles of its parent skin while the working face
 // is a continuous ruled surface between the two creases.
 function cheek(near,far,j,i,origin,span,offset,cross,clearance){
    const a=near.sides[j][i],b=far.sides[j][i],c=far.sides[j][i+1],d=near.sides[j][i+1]
    const s=j?1:-1
    const n=new T.Vector3(...a).sub(new T.Vector3(...d)).normalize()
    const nx=-s*n.y,ny=Math.abs(n.x)
    const map=(x,y,h)=>{
       const u=origin+span*y,v=offset-cross*s*x
       const p=lerp(lerp(a,b,u),lerp(d,c,u),v)
       p[0]-=(h+clearance)*nx
       p[1]-=(h+clearance)*ny
       return p
    }
    return station(a,b,map)
 }
 const C=main[4]
 for(const side of [0,1]){
   const {p,panel,pin}=side ? cheek(A,B,1,5,.036,.064,.529,.137,.112) : cheek(A,B,0,4,.126,.071,.699,.084,.129)
   const lower=[[-2.72,2.4],[-1.23,.74],[1.23,.74],[2.72,2.4],[2.54,7.98],[1.62,9.34],[-1.62,9.34],[-2.54,7.98]]
   panel(lower,-.425,.075,'dark',.027)
   panel([[-2.1,2.17],[-1.1,1.28],[1.1,1.28],[2.1,2.17],[2.1,7.92],[1.48,8.62],[-1.48,8.62],[-2.1,7.92]],.055,.124,'void')
   // The fixed fins sit behind the swept, linked vanes. One short travel
   // rod on each side synchronizes the five blade pivots.
   for(let i=-14;i<=14;i++){
     const x=i*.107
     beam(p(x,2.15,.158),p(x,7.94,.158),.029,.074,i%5?'joint':'hull')
   }
   for(let i=0;i<5;i++){
      const y=2.38+i*1.095
      const vane=[[-1.68,y],[1.48,y],[1.65,y+.13],[1.56,y+.57],[1.07,y+.81],[-1.62,y+.81],[-1.74,y+.59]]
      panel(vane,.175,.276,'plate',.017,.48)
      panel([[-1.62,y+.79],[1.06,y+.79],[.93,y+.81],[-1.61,y+.81]],.657,.673,'iron',.003)
      panel([[-1.60,y+.63],[-1.12,y+.63],[-1.08,y+.653],[-1.60,y+.655]],.578,.598,'rub',.002)
      for(const s of [-1,1]){
         const x=s*1.83
         beam(p(x,y+.18,.31),p(x*.84,y+.18,.31),.145,.16,'iron')
         const a=[x,y+.18],b=[x+.175*s,y+.64]
         for(const [from,to] of [[a,b],[b,[x,y+1.275]]]){
            const l=from[0],h=to[0],u=from[1],v=to[1]
            panel([[l-.048,u],[l+.048,u],[h+.048,v],[h-.048,v]],.316,.414,'iron',.008)
         }
         for(const [X,Y] of [a,b]){
           pin(X,Y,.364,.101,.15,'pipe')
           pin(X,Y,.441,.068,.025,'bronze')
           pin(X,Y,.46,.039,.019,'iron')
         }
      }
   }
   // Scarfed latches under the front and back lips of the exchanger.
   panel([[-1.92,2.06],[-1.26,1.16],[1.26,1.16],[1.92,2.06],[1.67,2.29],[-1.67,2.29]],.04,.476,'hull',.04)
   panel([[-1.19,1.24],[1.19,1.24],[.87,1.72],[-.87,1.72]],.449,.538,'shoulder',.025)
   panel([[-1.26,2.15],[-.94,1.828],[.94,1.828],[1.26,2.15]],.465,.518,'void',.012)
   for(let i=-1;i<=1;i++){
     const X=i*.445
     panel([[X-.19,1.92],[X+.19,1.92],[X+.15,2.032],[X-.23,2.032]],.505,.529,'light',.002)
   }
   panel([[-2.12,8.09],[2.12,8.09],[1.45,9.02],[-1.45,9.02]],.05,.413,'hull',.039)
   panel([[-1.62,8.32],[1.62,8.32],[1.38,8.77],[-1.38,8.77]],.4,.451,'dark',.019)
   panel([[-1.62,8.99],[1.62,8.99],[1.45,9.17],[-1.45,9.17]],.026,.313,'mantle',.035)
   for(const [j,s] of [[0,-1],[1,1]]){
     const edge=(pts,...args)=>panel(pts.map(([x,y])=>[x*s,y]),...args)
     edge([[1.93,1.99],[2.81,2.91],[2.47,7.68],[1.97,8.87],[1.86,8.48],[2.15,7.69],[2.15,2.8]],.035,.534,'hull',.034)
     edge([[2.21,2.57],[2.82,3.12],[2.56,6.24],[2.24,6.86]],.51,.609,'plate',.015)
     edge([[2.27,3.36],[2.69,3.78],[2.655,4.06],[2.26,3.68]],.60,.622,'joint',.005)
     edge([[2.27,3.41],[2.59,3.76],[2.58,3.84],[2.27,3.52]],.614,.632,'bronze',.002)
     edge([[2.12,7.98],[2.46,7.23],[2.44,7.93],[2.08,8.5]],.46,.602,'iron',.019)
     edge([[1.97,7.85],[2.47,7.38],[1.71,9.01],[.54,9.28],[.91,8.77]],.03,.513,'plate',.025)
     edge([[2.18,2.44],[2.87,3.05],[2.6,4.68],[2.27,4.97]],-.08,.34,'hull',.035)
     // Tapering the forward shield into the runner keeps the rear
     // manifold covered when seen at a shallow angle from the shelf.
     edge([[.05,8.29],[1.09,8.29],[1.51,8.84],[1.26,9.68],[.05,11.54]],-.28,.114,'dark',.02)
     edge([[.086,8.42],[.76,8.42],[1.24,8.93],[.94,9.6],[.086,10.97]],.092,.262,'shoulder',.024)
     edge([[.102,8.54],[.68,8.54],[.84,8.85],[.102,9.88]],.248,.471,'iron',.027)
     edge([[.27,8.66],[.55,8.66],[.66,8.85],[.27,9.32]],.456,.487,'joint',.008)
     edge([[.34,8.76],[.54,8.76],[.56,8.84],[.34,9.07]],.48,.501,'bronze',.005)
   }
 }
 for(const [j,s] of [[0,-1],[1,1]]){
   // The jaw grips the outboard stretcher just beyond its shoulder.
   // The end is closed, the travelling contact, locking wedges and
   // the pair of side keys are visible only through the split in the cover.
   const jaw=cheek(B,C,j,3,j?.397:-.044,.071,.569,.208,.065)
   const clamp=(pts,...args)=>jaw.panel(pts.map(([x,d])=>[x*s,d]),...args)
   clamp([[-1.12,3.36],[-.55,1.75],[.54,1.75],[1.14,2.53],[.92,6.8],[.25,7.85],[-.62,7.85],[-1.06,7.25]],-.266,.164,'dark',.039)
   clamp([[-.66,2.0],[.36,2.0],[.74,2.67],[.64,6.69],[.09,7.65],[-.56,7.65],[-.76,7.2]],.14,.232,'void',.016)
   for(const x of [-.35,.22]){
     clamp([[x,2],[x+.142,2],[x+.142,7.4],[x,7.4]],.194,.349,'iron',.016)
     clamp([[x+.027,3.3],[x+.107,3.3],[x+.107,6.06],[x+.03,6.06]],.32,.36,'bronze',.004)
   }
   for(const y of [3.72,4.32,4.92]){
     clamp([[-.67,y],[.68,y+.31],[.68,y+.65],[-.67,y+.34]],.188,.439,'pipe',.02)
     clamp([[-.42,y+.125],[.3,y+.29],[.3,y+.478],[-.42,y+.32]],.43,.48,'iron',.008)
   }
   clamp([[-.77,2.63],[-.49,1.52],[.63,1.52],[1.23,2.3],[.91,4.13],[.13,3.31],[-.8,3.11]],-.08,.553,'hull',.043)
   clamp([[-.62,2.82],[-.33,1.96],[.68,1.96],[1.18,2.52],[.9,4.18],[.05,3.23]],.51,.616,'plate',.021)
   clamp([[-1.11,4.24],[-.28,5.63],[.84,6.21],[.52,7.23],[-.08,7.98],[-1.05,7.5]],-.039,.594,'shoulder',.03)
   clamp([[-1.23,3.97],[-.45,5.44],[.26,6.25],[-.29,7.51],[-.94,7.18]],.55,.674,'plate',.019)
   clamp([[-.93,5.68],[-.36,6.32],[-.55,6.84],[-.93,6.61]],.658,.694,'dark',.012)
   clamp([[-.882,5.87],[-.49,6.32],[-.55,6.47],[-.882,6.16]],.673,.719,'bronze',.005)
   clamp([[.19,4.08],[.83,4.24],[.78,5.62],[.45,5.51]],.16,.516,'hull',.016)
   for(const [x,d] of [[.53,4.59],[.64,5.26]]){
     jaw.pin(x*s,d,.513,.104,.077,'dark')
     jaw.pin(x*s,d,.549,.067,.048,'iron')
   }
   // An overlapping armor cuff covers the expansion joint between
   // the drive unit and the forward blade. The split follows its taper.
   const cuff=station(lerp(B.base,C.base,.64),C.base)
   const fold=(pts,...args)=>cuff.panel(pts.map(([x,y])=>[x*s,y]),...args)
   fold([[.06,.18],[3.32,.18],[2.84,4.68],[1.67,3.6],[1.4,2.04],[.06,1.41]],-.056,.119,'joint',.04)
   fold([[.12,.27],[3.23,.27],[2.87,3.85],[1.93,3.06],[1.58,1.74],[.12,1.12]],.1,.201,'shoulder')
   fold([[.16,.48],[2.03,.48],[2.08,.66],[.16,.66]],.19,.244,'dark')
   fold([[.47,.51],[1.81,.51],[1.84,.599],[.47,.599]],.226,.253,'bronze',.004)
   const rail=station(lerp(A.sides[j][7],A.sides[j][8],.48),lerp(B.sides[j][7],B.sides[j][8],.48))
   const rib=(pts,...args)=>rail.panel(pts.map(([x,y])=>[x*s,y]),...args)
   for(const u of [-1,1]){
      rib([[u*.23,1.48],[u*.325,1.74],[u*.32,7.47],[u*.174,7.2],[u*.188,1.9]],-.028,.206,'plate',.017)
      rib([[u*.355,1.81],[u*.54,2.07],[u*.56,6.84],[u*.35,7.15]],-.029,.118,'dark',.008)
      for(const y of [2.21,6.38]) rib([[u*.342,y],[u*.61,y+.19],[u*.61,y+.49],[u*.342,y+.30]],.112,.19,'iron',.014)
   }
   // Project the lens below its retaining slides. The low return keeps
   // the original running lights visible from the shelf at grazing angles.
   rib([[-.165,1.57],[.165,1.65],[.165,7.35],[-.165,7.36]],-.08,.364,'pipe',.024)
   rib([[-.137,1.65],[.137,1.73],[.137,7.29],[-.137,7.32]],.342,.416,'bronze',.008)
   rib([[-.114,1.8],[.114,1.87],[.114,7.19],[-.114,7.24]],.40,.472,'light',.008)
   rib([[-.027,1.86],[.027,1.9],[.027,7.15],[-.027,7.15]],.469,.479,'white',.001)
   for(const y of [2.69,4.26,5.83]){
     rib([[-.21,y],[.21,y+.12],[.21,y+.205],[-.21,y+.085 ]],.126,.496,'pipe')
   }
   for(const [i,y] of [[1,1.6],[-1,7.33]]){
      const cover=(pts,...args)=>rib(pts.map(([x,d])=>[x,y-i*d]),...args)
      cover([[-.59,.23],[-.31,-.19],[.46,-.19],[.62,.09],[.51,.86],[-.38,1.01]],-.057,.379,'shoulder',.022)
      cover([[-.4,.21],[-.22,.029],[.32,.029],[.43,.16],[.33,.65],[-.28,.73]],.33,.407,'dark',.014)
      cover([[-.21,.14],[.23,.14],[.23,.27],[-.21,.27]],.40,.442,'bronze',.005)
      cover([[-.39,.62],[.39,.55],[.29,1.51],[-.27,1.72]],.19,.462,'plate',.02)
      cover([[-.17,1.05],[.144,.99],[.104,1.29],[-.18,1.39]],.44,.489,'joint',.008)
      for(const x of [-.36,.36])rail.pin(x*s,y-i*.37,.401,.072,.094,'iron')
   }
 }
}
