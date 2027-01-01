import {Box3,MathUtils,Ray,Triangle,Vector3} from 'three'
import {boothX,glassZ,halfRoom,rear,deck,ceilingH,boothFloor,inBooth,pitBack,stairX,corner,bevelSlope,
        onLedge,galleryHeight,path,upperGate,boothGate} from './layout.js'
import {hi,wall,mid,inside,outside,rimBay} from './room.js'
import {bay,half,grade,run,H,hallFacet} from './passage.js'
import {turn,bendHalf,end,rise,climbStart,climbEnd,climbAt,climbGrade,walkY,
        onFarWalk,outerWall,landingEnd,onLanding,farGate,rampEnd,pipeRanks} from './outer.js'
import {pointY,shoulderY,crown} from './hammer.js'

const {min,max,abs,hypot,SQRT1_2:k}=Math,{clamp}=MathUtils
const voidY=-48, width=outside*Math.tan(Math.PI/8)
const mouth=hi-outside, nearTurn=turn-bendHalf, back=turn+bendHalf, roof=mid+rise+H
const oct=(x,z)=>max(abs(x),abs(z),(abs(x)+abs(z))*k)
const faces=Array.from({length:8},(_,i)=>[Math.sin(i*Math.PI/4),-Math.cos(i*Math.PI/4)])
const bayX=Math.sin(rimBay.face*Math.PI/4),bayZ=-Math.cos(rimBay.face*Math.PI/4)
const incline=s=>mid+grade*clamp(s,0,run)

// Build a small tree over the room's fixed triangles once. The camera,
// crosshair and bouncing grenades then see the actual cutouts and bevels.
// Discard the non-solid flares, leaf cards and the invisible sun mask.
export function solidRange(arch){
 const tris=[]
 arch.updateMatrixWorld(true)
 arch.traverseVisible(o=>{
   if(!o.isMesh||(o.material.transparent&&!o.userData.glazing)||o.material.map?.isTexture||o.userData.sunMask)return
   const {attributes:{position},index}=o.geometry
   const vertex=i=>new Vector3().fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(o.matrixWorld)
   for(let i=0,n=index?.count??position.count;i<n;i+=3){
     const t=new Triangle(vertex(i),vertex(i+1),vertex(i+2))
     if(t.getArea()<1e-8)continue
     t.centre=t.getMidpoint(new Vector3())
     tris.push(t)
   }
 })
 function partition(list){
   const bounds=new Box3(),centres=new Box3()
   for(const {a,b,c,centre} of list){
     bounds.expandByPoint(a).expandByPoint(b).expandByPoint(c)
     centres.expandByPoint(centre)
   }
   if(list.length<=12)return {bounds,list}
   const {x,y,z}=centres.getSize(new Vector3())
   const axis=x>y&&x>z?'x':y>z?'y':'z'
   const cut=centres.getCenter(new Vector3())[axis],left=[],right=[]
   for(const t of list)(t.centre[axis]<cut?left:right).push(t)
   if(!left.length||!right.length)return {bounds,list}
   return {bounds,a:partition(left),b:partition(right)}
 }
 const root=partition(tris),ray=new Ray(),box=new Box3(),point=new Vector3(),near=new Vector3(),delta=new Vector3()
 for(const t of tris)t.centre=null
 return function range(p,d,limit=120,pad=0,out){
   ray.set(p,d)
   const x=p.x+d.x*limit,y=p.y+d.y*limit,z=p.z+d.z*limit
   const x0=min(x,p.x)-pad,x1=max(x,p.x)+pad,y0=min(y,p.y)-pad,y1=max(y,p.y)+pad
   const z0=min(z,p.z)-pad,z1=max(z,p.z)+pad
   function visit(node){
     const {min:a,max:b}=node.bounds
     if(x1<a.x||x0>b.x||y1<a.y||y0>b.y||z1<a.z||z0>b.z)return
     box.copy(node.bounds).expandByScalar(pad)
     if(!box.containsPoint(p)&&(!ray.intersectBox(box,point)||point.distanceToSquared(p)>limit*limit))return
     if(!node.list){visit(node.a);visit(node.b);return}
     for(const t of node.list){
       if(!pad){
         if(!ray.intersectTriangle(t.a,t.b,t.c,false,point))continue
         const hit=point.distanceTo(p)
         if(hit>=limit)continue
         limit=hit
         if(out&&t.getNormal(out).dot(d)>0)out.negate()
         continue
       }
       // Sweep a sphere by advancing to the separating plane of the
       // closest feature. This also catches grazing an edge or a corner.
       let hit=0
       for(let n=0;n<8&&hit<limit;n++){
         ray.at(hit,point)
         t.closestPointToPoint(point,near)
         delta.subVectors(point,near)
         const speed=-delta.dot(d)
         if(speed<=1e-9)break
         const distance=delta.length()
         if(distance<=pad+.00001){
           limit=hit
           out?.copy(delta).normalize()
           break
         }
         hit+=distance*(distance-pad)/speed
       }
     }
   }
   visit(root)
   return limit
 }
}

const [[ax,az],[bx,bz],[cx,cz],[,dz]]=path
const beyond=(x,z)=>z< -wall||x>wall&&z<=5.5||x-z>(bx-bz)-.15
function doorway(x,z,{x:cx,z:cz,nx=1,nz=0,thick}){
 return abs((x-cx)*nx+(z-cz)*nz)<thick+.01 && abs((z-cz)*nx-(x-cx)*nz)<1.56
}
export function collarCollision(arch,getY=()=>0,press,gates){
 const fixedRange=solidRange(arch)
 // Each sleeve only translates along Y. Keep its triangle tree at the
 // top stop and translate the query instead of rebuilding it every tick.
 const moving=press.pistons.map(({body})=>({body,probe:solidRange(body)}))
 // Moving hatch panels use the same rigid-body query as the press.
 const doors=gates.flatMap(({leaves,site})=>leaves.map(body=>({body,site,probe:solidRange(body)})))
 const local=new Vector3()
 function range(p,d,limit=120,pad=0,out){
   limit=fixedRange(p,d,limit,pad,out)
   for(const {body,probe} of moving){
     local.copy(p).y-=body.position.y
     limit=probe(local,d,limit,pad,out)
   }
   for(const {body,site,probe} of doors){
     local.copy(p)
     local.x-=body.position.x-site.x
     local.z-=body.position.z-site.z
     limit=probe(local,d,limit,pad,out)
   }
   return limit
 }
 const rampNormal=new Vector3(-grade*k,1,-grade*k).normalize()
 const climbNormal=new Vector3(-climbGrade*k,1,climbGrade*k).normalize()

 // Match the chamfered top plate and the narrow raised caps over its
 // front and rear lights. The round piston remains solid between them.
 function pressTop(x,z){
   x=abs(x);z=abs(z)
   if(x>crown.x+.05||z>2.05||x+z>crown.x+crown.z-crown.cut+.07)return -Infinity
   if(x<=.86&&z>=1.52)return shoulderY+.53
   return z<=crown.z+.05?crown.y:-Infinity
 }
 function onPress(p){
   return abs(p.y-(pressTop(p.x,p.z)+press.tool.position.y))<.002
 }
 function carry(p,g,previous){
   const surface=pressTop(p.x,p.z)
   const old=surface+previous,now=surface+press.tool.position.y
   // Test the old footprint before the motor moves past the boots.
   // Follow the downstroke only when planted. A jump clears the moving
   // platform as soon as Rose leaves it, even on the fast upstroke.
   if(g.grounded)g.pressJump=abs(p.y-old)<.002
   if(!g.leap&&!g.grounded||surface===-Infinity)g.pressJump=false
   if(g.pressJump&&(g.grounded||now>old)){
     p.y+=now-old
     g.floor=now
   }else if(p.y>=old&&p.y<now){
     // The shoulder can intercept a jump between simulation frames.
     p.y=now
     g.speedY=0
   }
 }
 function fell(p){
   // A rider can descend below the ordinary recovery plane. Once below
   // the head or outside the central opening there is no landing left.
   return p.y< -18&&(oct(p.x,p.z)>inside||p.y<crown.y+press.tool.position.y-.4)
 }

 // The return passage is underneath the upper deck in plan. Only choose
 // the upper deck for actors approaching from the top of the shaft.
 function floor(x,z,y=getY()){
   const r=oct(x,z)
   if(y>=-1){
     if(r>=hi-.001&&r<=wall)return 0
     if(inBooth(x,z))return boothFloor(x,z)
     if(onLedge(x,z))return galleryHeight(x,z)
     if(doorway(x,z,upperGate))return 0
   }
   // Allow a falling physics substep to cross the plate. Side contact
   // still rejects approaches that began below it.
   const top=pressTop(x,z)+press.tool.position.y
   if(top!==-Infinity&&y>=top-.32&&hypot(x,z)>=1.72)return top
   if(y<mid-.89)return voidY
   if(r>=inside&&r<=outside)return mid
   // Same flare as the landing in front of the flush door.
   if(z<=-outside&&z>=-hi-.09&&abs(x)<=width+max(0,-z-hi+1.28)*1.12/1.37)return mid
   const s=(x+z)*k-outside,t=(x-z)*k
   if(s>=0&&s<=nearTurn&&abs(t)<=half+.03)return incline(s)
   if(s>=nearTurn&&s<=back&&t>=-half&&t<=rampEnd(s-turn)+.001)return mid+climbAt(t)
   if(y>=walkY-.32&&(onLanding(x,z)||onFarWalk(x,z)))return walkY
   return voidY
 }
 function normal(x,z,out){
   if(onLedge(x,z)){
     const h=galleryHeight(x,z),grade=deck/(2*(cx-bx))
     if(h>0&&h<deck)return out.set(grade,1,grade).normalize()
   }
   const s=(x+z)*k-outside
   if(s>0&&s<run&&abs((z-x)*k-bay)<half+.03&&floor(x,z)<0)return out.copy(rampNormal)
   const t=(x-z)*k
   if(abs(s-turn)<=bendHalf&&t>climbStart&&t<climbEnd)return out.copy(climbNormal)
   return out.set(0,1,0)
 }
 function ceiling(x,z,y=getY()){
   for(const {site} of gates)if(doorway(x,z,site))return site.y+2.77
   if(inBooth(x,z))return deck+ceilingH-.1
   if(onLedge(x,z))return 5.78
   const s=(x+z)*k-outside,t=(x-z)*k
   if(onFarWalk(x,z))return walkY+5.1
   if(onLanding(x,z))return walkY+H-.18
   if(abs(s-turn)<=bendHalf&&t>=-half&&t<=rampEnd(s-turn))return mid+climbAt(t)+H-.18
   return y<roof&&s>=mouth-.24&&s<nearTurn&&abs(t)<=half?roof-.18:9.8
 }

 // Closed casings along the outside of parts of the ring. Edges with
 // only a bronze line on the floor deliberately remain open to the pit.
 const rails=[]
 function rail(i,l,r,lo,hi,top){
   const [nx,nz]=faces[i]
   rails.push({nx,nz,l,r,lo,hi,top})
 }
 for(const i of [7,1,2])rail(i,-width,width,0,.47,()=>mid+.8)
 rail(hallFacet,-width,bay-half,0,.47,()=>mid+.8)
 rail(hallFacet,bay+half,width,0,.47,()=>mid+.8)
 for(const side of [-1,1]){
   rail(0,side<0?-width-.24:width,side<0?-width:width+.24,0,mouth-1.29,
     s=>mid+.8-.62*max(0,s-2.92)/(mouth-1.29-2.92))
   rail(hallFacet,bay+half*side-(side<0?.21:.19),bay+half*side+(side>0?.21:.19),0,mouth,
     s=>incline(s)+.88+clamp((s-mouth+1.42)/1.21,0,1)**3*3.6)
 }
 // Project a horizontal capsule out of one oriented rectangular wall.
 // Only the short ends need rounded contacts.
 function push(p,r,nx,nz,l,h,a,b){
   const u=-nz*p.x+nx*p.z,v=nx*p.x+nz*p.z
   let x=u-clamp(u,l,h),z=v-clamp(v,a,b)
   const m=x*x+z*z
   if(m>=r*r)return
   if(m>1e-12){
     const scale=r/Math.sqrt(m)-1
     x*=scale;z*=scale
   }else{
     const d=min(u-l,h-u,v-a,b-v)
     if(d===u-l)x=-d-r
     else if(d===h-u)x=d+r
     else z=d===v-a?-d-r:d+r
   }
   p.x+=nx*z-nz*x;p.z+=nz*z+nx*x
 }
 // All new walls follow the outside of the upper octagon. Keep a
 // missed jump in the outer chasm, never project it into the lower shaft.
 function gateway(p,r,y,gate){
   const {site,clearance}=gate
   const open=y<site.y-.1?0:clearance(y-site.y+1.92)
   const {x,z,nx=1,nz=0}=site,d=site.thick+.13
   const u=nx*z-nz*x,v=nx*x+nz*z
   for(const s of [-1,1]){
     const l=u+(s<0?-2.06:open),h=u+(s<0?-open:2.06)
     push(p,r,nx,nz,l,h,v-d,v+d)
   }
 }
 function galleryEntrance(p,r,y){
   const {x,z,thick}=farGate
   push(p,r,0,-1,cx,x-1.56,-z-thick,-z+thick)
   push(p,r,0,-1,x+1.56,outerWall.x,-z-thick,-z+thick)
   gateway(p,r,y,gates[2])
 }
 function outerWalls(p,r,y){
   // The new deck is unguarded. Only the masonry, regulator and pipe
   // columns can stop a jump or a fall across the well.
   const margin=.25+r
   p.x=clamp(p.x,ax+.47+r,outerWall.x-margin)
   p.z=max(p.z,outerWall.z+margin)
   const cut=max(0,(p.x-p.z)*k-outerWall.diagonal+margin)
   p.x-=cut*k;p.z+=cut*k
   galleryEntrance(p,r,y)
   for(const {x,z,nx,nz,columns} of pipeRanks){
     const u=nx*z-nz*x,v=nx*x+nz*z
     for(const {projection,offset} of columns){
       const c=u-offset
       push(p,r,nx,nz,c-2.34,c+2.34,v,v+projection+2.94)
       push(p,r,nx,nz,c-1.25,c+1.25,v-.33,v)
     }
   }
 }
 function annex(p,r,y){
   if(p.x<=ax&&p.z< -wall){
     const left=boothX-halfRoom
     p.x=max(p.x,left+.105+r)
     p.z=clamp(p.z,glassZ-rear+.09+r,glassZ-.11-r)
     const box=(l,h,a,b)=>push(p,r,1,0,a,b,l,h)
     box(left,left+.46,boothGate.z-1.12,boothGate.z+1.12)
     box(left,left+.25,glassZ-10.8,glassZ-7.14)
     box(boothX-3.65,boothX+3.65,glassZ-rear,glassZ-rear+.72)
     box(boothX-5.2,boothX+5.2,glassZ-2.55,glassZ-.9)
     for(const s of [-1,1]){
       const x=boothX+s*2.6
       box(x-.5,x+.5,glassZ-4.06,glassZ-3.04)
     }
     // Below the return deck the full capsule must clear its vertical
     // face. Slide along the mitres all the way to the stair landings.
     if(y<deck-.001){
       // Round the contact at boot height so stepping down does not
       // snap Rose a whole radius into the well on the first frame.
       const drop=min(deck-y,r),reach=Math.sqrt(drop*(2*r-drop))
       const lip=glassZ-pitBack,dx=p.x-boothX
       p.z=max(p.z,lip+reach)
       const inset=lip+bevelSlope*(abs(dx)-stairX+corner)+reach*hypot(1,bevelSlope)-p.z
       if(inset>0){
         const dz=inset/(1+bevelSlope*bevelSlope)
         p.x-=Math.sign(dx)*bevelSlope*dz
         p.z+=dz
       }
     }
   }
   // The booth side wall is solid on both sides except at its door.
   if(p.z< -wall){
     const z=boothGate.z
     push(p,r,1,0,-45,z-1.56,ax-.26,ax+.26)
     push(p,r,1,0,z+1.56,glassZ,ax-.26,ax+.26)
     gateway(p,r,y,gates[1])
   }
   if(p.x>=ax){
     push(p,r,0,-1,ax,bx,-az-2,-az+.18)
     push(p,r,k,-k,(bx+bz)*k,(cx+cz)*k,(bx-bz)*k-2,(bx-bz)*k+.19)
     push(p,r,1,0,cz,upperGate.z-1.56,cx-.65,cx+.17)
     push(p,r,1,0,upperGate.z+1.56,dz+7,cx-.65,cx+.17)
     gateway(p,r,y,gates[0])
   }
 }
 function collide(p,r=.365,y=p.y){
   const head=p.y+1.92
   // Upper and lower octagons share normals, but their diameters differ.
   // Keep the shaft solid except for the opening through facet three.
   const upper=y>=-.001
   const s=(p.x+p.z)*k-outside,u=(p.z-p.x)*k-bay
   // A jump already inside meets ceiling(), even on the upstroke.
   // A fall against the steel beside the opening stays in the shaft.
   const top=s>=nearTurn?mid+climbAt(-u)+H:roof
   const open=y>=mid-.04&&y<top&&(s>=mouth-.24||head<=roof-.06)
   const withinPassage=s>=mouth-.24&&s<=back+.1&&u<=half+.1&&u>=(s>=nearTurn?-rampEnd(s-turn):-half-.1)
   if(open&&(withinPassage||onLanding(p.x,p.z))){
     // Chamber walls stop at the aperture. Continue with the interior
     // faces of the passage instead, including the corner at the bend.
     const v=min(s,back-.22-r),w=min(u,half-.19-r)
     p.x=(outside+v-bay-w)*k;p.z=(outside+v+bay+w)*k
     push(p,r,k,k,bay-rampEnd(-half),bay-half+.19,outside+mouth-.18,outside+nearTurn+.22)
     // The sloping wall and the straight return meet at a 45° mitre.
     p.x=min(p.x,farGate.x+half-.22-r)
     const insideX=farGate.x-half
     push(p,r,1,0,farGate.z,landingEnd(-half),insideX-.3,insideX+.22)
     galleryEntrance(p,r,y)
   }else if(beyond(p.x,p.z)){
     if((p.x-p.z)*k>=end)outerWalls(p,r,y)
     else annex(p,r,y)
     return
   }else for(let i=0;i<8;i++){
     const [nx,nz]=faces[i]
     let limit
     if(upper){
       limit=wall-.31
       if(i===2&&abs(p.z-upperGate.z)<1.55){
         gateway(p,r,y,gates[0])
         continue
       }
       if(i===0&&abs(p.x+1.93)<5.48+r)limit=wall-.396
     }else{
       if(i===hallFacet&&open&&abs(u)<half&&s<mouth-.24)continue
       limit=hi-.065
       if(i===hallFacet&&!open&&abs(u)<half+r)limit=hi-.24
       if(i===7&&head>-4.5&&y< -3.18&&abs((p.x-p.z)*k)<3.3)limit=hi-.35
     }
     const depth=p.x*nx+p.z*nz+r-limit
     if(depth>0){p.x-=depth*nx;p.z-=depth*nz}
   }
   if(upper){
     const across=-bayZ*p.x+bayX*p.z-rimBay.offset
     const front=abs(across)<2.06+r ? .57 : .25
     const depth=p.x*bayX+p.z*bayZ+r+front-rimBay.radius
     if(depth>0){p.x-=depth*bayX;p.z-=depth*bayZ}
   }
   if(!upper&&head>mid-.86){
     for(const {nx,nz,l,r:h,lo,hi:to,top} of rails){
       const d=p.x*nx+p.z*nz-outside
       if(d<lo-r||d>to+r||y>=top(clamp(d,lo,to))-.001)continue
       push(p,r,nx,nz,l,h,outside+lo,outside+to)
     }
   }
   const offset=press.tool.position.y
   if(abs(p.x)>3.4||abs(p.z)>2.7||head<pointY+offset)return
   // The cutting head narrows below the shoulder. Resolve the widest
   // section overlapping Rose, then the cylindrical sleeves above it.
   if(y<crown.y+offset-.001){
     const t=clamp((head-offset-pointY-.08)/(shoulderY-pointY-.08),0,1)
     const w=.245+2.655*t,d=.236+1.484*t+(head-offset< -9?.06:.28),bevel=.081+.324*t
     const a=w-abs(p.x),b=d-abs(p.z),c=(a+b-bevel)*k
     const pushOut=min(a,b,c)+r
     if(pushOut>0){
       if(a<=b&&a<=c)p.x+=Math.sign(p.x||1)*pushOut
       else if(b<=c)p.z+=Math.sign(p.z||1)*pushOut
       else{p.x+=Math.sign(p.x||1)*k*pushOut;p.z+=Math.sign(p.z||1)*k*pushOut}
     }
   }
   if(head>=crown.y+offset){
     let radius=y<shoulderY+.52+offset?1.72:y<shoulderY+.62+offset?1.61:0
     for(const stage of press.pistons){
       if(head>=stage.base+stage.body.position.y){
         radius=max(radius,stage.radius)
         break
       }
     }
     radius+=r
     const dist=hypot(p.x,p.z)
     if(dist<radius){p.x=dist?p.x*radius/dist:radius;p.z=dist?p.z*radius/dist:0}
   }
 }

 // The game's E pull-up is axis-based. Look for a real ledge beneath
 // the approach and check that the destination is still on that deck.
 function ledge(p,dir,reach){
   const top=p.y< -2?mid:0
   if(p.y>top-.09||p.y<top-1.52)return null
   const axis=abs(dir.x)>abs(dir.z)?'x':'z',across=axis==='x'?'z':'x',sign=Math.sign(dir[axis])
   if(!sign)return null
   function deck(gap){
     const x=p.x+(axis==='x'?gap*sign:0),z=p.z+(axis==='z'?gap*sign:0)
     return top===0?oct(x,z)>=hi&&oct(x,z)<=wall:oct(x,z)>=inside&&oct(x,z)<=outside
   }
   if(deck(0)||!deck(reach))return null
   let lo=0,gap=reach
   for(let i=0;i<12;i++){
     const test=(lo+gap)*.5
     if(deck(test))gap=test
     else lo=test
   }
   if(gap<.01||!deck(gap+.62))return null
   return {axis,across,sign,face:p[axis]+gap*sign,gap,cross:p[across],b:{h:top}}
 }
 return {floor,normal,collide,ledge,range,ceiling,onPress,carry,fell}
}

