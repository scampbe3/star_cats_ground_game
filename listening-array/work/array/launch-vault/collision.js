import {MathUtils,Vector3} from 'three'
import {solidRange} from '../lower-collar/collision.js'

const {abs,min,max,sign,hypot,SQRT1_2}=Math,{clamp}=MathUtils
const sides=[-1,1]

// Cache the room and a single copy of each rack configuration before batching.
// In the racks' own coordinates even small gaps between hull and platform are
// real for the camera, shots and grenades.
function staticRange(hall,floorRoot,frames){
 const room=solidRange(hall),floor=solidRange(floorRoot),racks=[]
 const model=frames.find(f=>f.initial).ships[0].clone()
 model.position.set(0,0,0)
 const hull=solidRange(model)
 // The artwork is instanced after this step. Build all four rack shapes
 // once and select the correct one when the gripper locks a new platform.
 for(let count=0;count<=3;count++){
   const rack=frames[0].root.clone()
   rack.position.set(0,0,0)
   for(const o of rack.children){
     if(o.name.startsWith('Ship '))o.visible=false
     if(o.name.startsWith('Platform '))o.visible=Number(o.name.slice(9))<=count
   }
   racks.push(solidRange(rack))
 }
 const local=new Vector3(),origin=new Vector3()
 return (p,d,limit=120,pad=0,out)=>{
   limit=room(p,d,limit,pad,out)
   limit=floor(p,d,limit,pad,out)
   const u=p.x+d.x*limit,v=p.z+d.z*limit,h=p.y+d.y*limit
   if(min(p.y,h)>13.6+pad||max(p.y,h)<-pad)return limit
   for(const {x,z,count,capped,ships} of frames){
     if(max(p.x,u)<x-.8-pad||min(p.x,u)>x+12.3+pad||min(p.z,v)>z+3.5+pad||max(p.z,v)<z-3.5-pad)continue
     local.set(p.x-x,p.y,p.z-z)
     limit=racks[capped](local,d,limit,pad,out)
     for(let k=0;k<count;k++)limit=hull(origin.subVectors(local,ships[k].position),d,limit,pad,out)
   }
   return limit
 }
}

export function vaultCollision({getY,frames,lanes,pitX,arrival,service,hall,floorRoot}){
 const range=staticRange(hall,floorRoot,frames)
 const blocks=[],decks=[]
 function add(x0,x1,y0,y1,z0,z1,type='wall',cuts=[],part){
   const b={x0,x1,y0,y1,z0,z1,cuts,part}
   blocks.push(b)
   if(type!=='wall')decks.push(b)
 }
 arrival.solids(add)
 service.solids(add)
 add(217.15,220,0,54,-61,61)
 add(216.45,218,0,36,-.22,.22)
 for(const s of sides){
   function side(x0,x1,y0,y1,a,b,type,cuts){
     add(x0,x1,y0,y1,min(s*a,s*b),max(s*a,s*b),type,cuts)
   }
   side(4,220,0,55,59.6,61)
   side(88.9,95.1,0,5.7,58.9,60)
   side(4,190.6,12.7,15.24,52.86,60,'deck')
   side(10,190.6,15.24,16.3,53.1,53.28,'rail')
   side(4,190.6,15.24,22,58.5,60)
   side(190.49,195.6,15.24,22,52.8,60)
   // Return at the end of the gallery and the stepped jamb of the hangar gate.
   side(192,220,0,45,40,62,'wall',[[-1,0,-s,-252]])
   for(const [x,z] of [[216.9,39.4],[216.16,39.68],[213.56,40.4],[207.41,41.92],[202.69,43.79]])
     side(x,220,0,34,z,60)
   for(const x of [18,47.6,77.2,106.8,136.4,166,195.6]){
     side(x-4.9,x+4.9,0,3.25,47.2,60,'deck',sides.map(k=>[k,0,-s,k*x+4.9-48.11]))
     side(x-3.1,x+3.1,3.25,14.2,48.7,59.5)
     side(x-2.6,x+2.6,14.2,23.7,48.7,53)
   }
 }
 for(const {x,z,decks:steps,ships} of frames){
   for(const s of sides){
     const a=z+s*2.84,b=z+s*2.45
     add(x-.5,x+.5,0,13.315,a-.47,a+.47,'deck')
     for(let k=1;k<steps.length;k++)
       add(x+9.32,x+10.04,steps[k-1].position.y,steps[k].position.y,b-.235,b+.235,'wall',[],steps[k])
   }
   for(const deck of steps){
     const y=deck.position.y
     add(x-.38,x+12.06,y-.141,y+.209,z-2.64,z+2.64,'deck',[],deck)
     add(x-.53,x+.44,y-.25,y+.25,z-2.84,z+2.84,'deck',[],deck)
   }
   for(const ship of ships){
     const y=ship.position.y
     add(x+.04,x+12.04,y,y+2.47,z-2.265,z+2.265,'deck',
       sides.map(s=>[.42,0,s,.42*(x+12.04)+s*z+.44]),ship)
   }
 }
 const up=new Vector3(0,1,0)
 function floor(x,z,out){
   let y=0
   out?.copy(up)
   if(abs(x-pitX)<9.5)for(const lane of lanes){
     const dx=abs(x-pitX)-8.8,dz=abs(z-lane)-4.5
     const edge=max(dx,dz,(dx+dz+2.4)*SQRT1_2)
     if(edge<0)return -16
     y=max(y,min(.11,(.66-edge)*.6))
   }
   const reach=getY()+.36
   next:for(const b of decks){
     if(b.part&&!b.part.visible)continue
     if(x<b.x0||x>b.x1||z<b.z0||z>b.z1||b.y1<=y||b.y0>reach)continue
     let h=b.y1,slope
     for(const plane of b.cuts){
       const [a,v,c,d]=plane,t=d-a*x-c*z
       if(!v){if(t<0)continue next}
       else if(v>0&&t<h*v){h=t/v;slope=plane}
     }
     if(h>y&&h<=reach){
       y=h
       if(out){
         if(slope)out.set(slope[0],slope[1],slope[2]).normalize()
         else out.copy(up)
       }
     }
   }
   return y
 }
 function normal(x,z,out){floor(x,z,out);return out}
 function ceiling(x,z){
   const head=getY()+1.8
   let h=54
   for(const b of blocks){
     if(b.part&&!b.part.visible)continue
     if(b.y0>=head&&b.y0<h&&x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)h=b.y0
   }
   return h
 }

 // Keep falling players inside the true octagonal shaft. Above the lip the
 // same space is clear for jumping across the opening or stepping back.
 function pitWalls(p,margin){
   for(const lane of lanes){
     if(abs(p.z-lane)>6)continue
     const u=min(abs(p.x-pitX),8.8-margin),v=min(abs(p.z-lane),4.5-margin)
     const excess=max(0,(u+v-10.9+margin*Math.SQRT2)/2)
     p.x=pitX+sign(p.x-pitX)*(u-excess)
     p.z=lane+sign(p.z-lane)*(v-excess)
   }
 }
 function collide(p,r=.365,y=p.y,falling=false,planted=true){
   if(y<-.001&&abs(p.x-pitX)<10)pitWalls(p,min(r,-y*2))
   const feet=y+(planted?.35:.004),head=p.y+1.92
   next:for(const b of blocks){
     if(b.part&&!b.part.visible&&!b.part.userData.reserved)continue
     if(feet>=b.y1||head<=b.y0||p.x<b.x0-r||p.x>b.x1+r||p.z<b.z0-r||p.z>b.z1+r)continue
     const x=clamp(p.x,b.x0,b.x1),z=clamp(p.z,b.z0,b.z1)
     const margin=falling?r*min(1,(b.y1-y)/.34):r
     const dx=p.x-x,dz=p.z-z
     let depth,nx=0,nz=0
     if(dx||dz){
       const distance=hypot(dx,dz)
       if(distance>=margin)continue
       depth=margin-distance;nx=dx/distance;nz=dz/distance
     }else{
       const ax=min(x-b.x0,b.x1-x),az=min(z-b.z0,b.z1-z)
       if(ax<az){depth=margin+ax;nx=x-b.x0<b.x1-x?-1:1}
       else{depth=margin+az;nz=z-b.z0<b.z1-z?-1:1}
     }
     for(const [a,v,c,d] of b.cuts){
       if(v){
         // Sample the pitched stair at the centre of the foot, rather
         // than pushing the body off the slope by its capsule radius.
         if(a*x+c*z+v*(v>0?max(feet,b.y0):min(head,b.y1))>=d)continue next
       }else{
         const length=hypot(a,c),gap=margin+(d-a*p.x-c*p.z)/length
         if(gap<=0)continue next
         if(gap<depth){depth=gap;nx=a/length;nz=c/length}
       }
     }
     p.x+=depth*nx;p.z+=depth*nz
   }
 }
 function ledge(p,dir,reach=.68){
   if(p.y>.17||p.y<-.98)return null
   function lip(axis,sign,face,h){
     const across=axis==='x'?'z':'x',gap=(face-p[axis])*sign
     if((dir[axis]??0)*sign<.53||gap<=0||gap>reach)return null
     return {axis,across,sign,face,gap,cross:p[across],b:{h}}
   }
   for(const {count,x,z,ships} of frames){
     if(count||ships[0].userData.reserved||p.x<x-1.5||p.x>x+13||abs(p.z-z)>3.6)continue
     if(abs(p.z-z)<1.97)return p.x<x?lip('x',1,x-.53,.57):lip('x',-1,x+12.06,.529)
     if(p.x>x+1&&p.x<x+11.3){
       const s=sign(p.z-z)
       return lip('z',-s,z+s*2.64,.529)
     }
   }
   return null
 }
 return {floor,normal,ceiling,collide,range,ledge}
}
