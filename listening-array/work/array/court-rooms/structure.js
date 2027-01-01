import {handrail,incline} from '../incline.js'
import {random} from '../highland-stone.js'
import {QuadraticBezierCurve3,Vector3} from 'three'

const {abs,ceil,min,max}=Math
export const cream=0xdacdb9
const shadow=0x1d282e,iron=0x36434a,rust=0x824332,railGold=0xd7a25c

// Flaking enamel collects in patches along a seam. The surface mapping
// lets the same broken edge follow a flat lip or a curved tank.
export function rustEdge({face},at,length,seed){
 const pick=random(seed)
 for(let u=pick(.02,.18);u<length-.03;u+=pick(.06,.35)){
   let h=pick(.005,.022)
   const width=pick(.035,.21),depth=pick(.018,.094),end=min(length,u+width)
   while(u<end){
     const v=min(end,u+pick(.012,.044)),t=1-(end-v)/width
     const H=depth*(.08+Math.sin(Math.PI*t)*pick(.19,1.03))
     face([at(u,0),at(v,0),at(v,H),at(u,h)],pick(0,1)<.78?0x814530:0x965939,'iron')
     if(v-u>.021&&pick(0,1)<.33){
       const y=max(h,H)+pick(.01,.032)
       face([at(u,y),at(u+.017,y-.007),at(u+.012,y+.009)],0x794432,'iron')
     }
     h=H
     u=v
   }
 }
}

// Share one mitered octagon at every elbow so a pipe never opens at a bend.
export function conduit({face},points,r,color){
 const pipe=points.map(p=>new Vector3(...p))
 const axis=pipe[1].clone().sub(pipe[0]).normalize()
 const across=new Vector3(0,abs(axis.y)<.9?1:0,abs(axis.y)<.9?0:1).cross(axis).normalize()
 const up=axis.clone().cross(across)
 let ring=Array.from({length:8},(_,i)=>{
   const a=(i+.5)*Math.PI/4
   return pipe[0].clone().addScaledVector(across,r*Math.cos(a)).addScaledVector(up,r*Math.sin(a))
 })
 for(let i=1;i<pipe.length;i++){
   const dir=pipe[i].clone().sub(pipe[i-1]).normalize()
   const normal=dir.clone()
   if(pipe[i+1])normal.add(pipe[i+1].clone().sub(pipe[i]).normalize())
   const next=ring.map(p=>p.clone().addScaledVector(dir,(pipe[i].dot(normal)-p.dot(normal))/dir.dot(normal)))
   for(let j=0;j<8;j++){
     const h=(j+1)%8
     face([ring[j],ring[h],next[h],next[j]].map(v=>v.toArray()),color,'wall')
   }
   ring=next
 }
}

export function hangingCable(face,start,end,sag,r,segments=28){
 const a=new Vector3(...start),b=new Vector3(...end)
 const mid=a.clone().lerp(b,.5)
 mid.y-=2*sag
 const curve=new QuadraticBezierCurve3(a,mid,b)
 const across=new Vector3(b.z-a.z,0,a.x-b.x).normalize()
 let prev
 for(let i=0;i<=segments;i++){
   const p=curve.getPoint(i/segments),up=curve.getTangent(i/segments).cross(across)
   const ring=Array.from({length:6},(_,n)=>{
     const angle=n*Math.PI/3
     return p.clone().addScaledVector(across,r*Math.cos(angle)).addScaledVector(up,r*Math.sin(angle)).toArray()
   })
   if(prev)for(let n=0;n<6;n++){
     const next=(n+1)%6
     face([prev[n],prev[next],ring[next],ring[n]],0x161f25,'iron')
   }
   prev=ring
 }
}

export function structure(solid,k,volume){
 // u runs along a facade, d points out towards the public gallery.
 function facade(axis,pos,depth=.44){
   const pt=(u,y,d)=>axis==='x'?[u,y,pos+d]:[pos-d,y,u]
   const span=(a,b,y,h,n,s,c,m,f)=>{
     if(b<=a||h<=y)return
     if(axis==='x')f(a,b,y,h,pos+n,pos+s,c,m)
     else f(pos-s,pos-n,y,h,a,b,c,m)
   }
   const trim=(...args)=>{if(k)span(...args.slice(0,7),args[7]||'iron',k.slab)}
   const fill=(a,b,y,h,c=cream,m='shell')=>span(a,b,y,h,-depth,0,c,m,volume)
   function door(l,r,y,top,u,width,fixture=true,paint=0x315369,wall=iron){
     const a=u-width/2,b=u+width/2,h=y+3.24
     const material=wall===iron?'wall':'shell'
     fill(l,a,y,top,wall,material)
     fill(b,r,y,top,wall,material)
     fill(a,b,h,top,wall,material)
     if(!k)return
     for(const t of [a-.18,b]){
       trim(t,t+.18,y,h,-depth-.06,.13,cream,'shell')
       trim(t+.025,t+.15,y,y+.38,.13,.17,rust)
       trim(t+.045,t+.12,y+.44,h,.13,.152,0x736450)
     }
     trim(a-.22,b+.22,h,h+.24,-depth-.07,.2,cream,'shell')
     trim(a-.21,b+.21,y+.004,y+.021,-depth,.18,iron)
     if(wall!==iron){
       // The loft kept its old hinged door, wedged partly open.
       const leaf=(v,h,d=0)=>pt(a+v*.49+d*.87,y+h,.062+v*.87-d*.49)
       const quad=(p,q,r,s,c)=>{k.face([p,q,r,s],c,'wall');k.face([s,r,q,p],c,'wall')}
       for(const d of [-.046,.046]){
         quad(leaf(0,.012,d),leaf(2.32,.012,d),leaf(2.32,3.16,d),leaf(0,3.16,d),paint)
         for(const h of [.13,1.24,2.68])k.beam(leaf(0,h,d),leaf(2.32,h,d),.051,shadow)
         k.line([leaf(2.14,1.13,d),leaf(2.14,1.13,4*d),leaf(2.14,1.54,4*d),leaf(2.14,1.54,d)],.037,rust)
       }
       for(const v of [0,2.32])k.beam(leaf(v,0),leaf(v,3.16),.078,iron)
       k.slab(u-.56,u+.56,h-.19,h-.075,pos-1.27,pos-1,0x65747a,'prop')
       return
     }
     // The shutter is rolled up. Its last few slats remain.
     for(let j=0;j<3;j++)trim(a,b,h-.11*(j+1),h-.11*j-.009,-depth+.08,-.065,paint,'wall')
     trim(a,b,h-.36,h-.33,-depth+.04,-.04,rust)
     trim(a-.18,b+.18,h+.25,h+.46,-.04,.39,shadow)
     if(fixture){
       trim(u-.79,u+.79,h+.17,h+.31,.2,.55,0x192029)
       trim(u-.68,u+.68,h+.13,h+.25,.45,.56,0xd29c5e,'lamp')
       k.line([pt(a-.12,h+.36,.2),pt(a-.42,h+.36,.17),pt(a-.42,y+1.48,.17)],.029,shadow)
       trim(a-.52,a-.32,y+1.14,y+1.5,.04,.21,rust)
     }
     // A slid-back, ribbed sheet of metal beside the opening.
     const sign=r-b>a-l?1:-1
     const edge=sign===1?b+.26:a-.26
     const w=min(width*.83,(sign===1?r-b:a-l)-.36)
     if(w>.64){
       const start=sign>0?edge:edge-w,end=start+w
       trim(start,end,y+.07,h-.08,0,.12,paint,'wall')
       for(const d of [.08,.89,2.81])trim(start,end,y+d,y+d+.08,.12,.16,shadow)
       for(const t of [start+.1,end-.14])trim(t,t+.05,y+.11,h-.12,.12,.17,iron)
       k.line([pt(edge,y+1.17,.14),pt(edge,y+1.17,.25),pt(edge,y+1.59,.25),pt(edge,y+1.59,.14)],.036,0xb2a38d)
     }
   }
   function windows(l,r,y,h,sill,cap,count,seed=1,inset=.57){
     const a=l+inset,b=r-inset,d=-depth*.53
     fill(l,r,y,sill)
     fill(l,r,cap,h)
     fill(l,a,sill,cap)
     fill(b,r,sill,cap)
     // The surviving mullions keep this a window, with sightlines through it.
     if(axis==='x')solid?.(a,b,sill,cap,pos+d-.05,pos+d+.05,{glass:true,cameraPass:true})
     else solid?.(pos-d-.05,pos-d+.05,sill,cap,a,b,{glass:true,cameraPass:true})
     if(!k)return
     trim(a,b,sill-.048,sill+.035,-depth-.034,.068,rust)
     trim(a,b,cap-.073,cap,d-.08,d+.09,iron)
     const span=(b-a)/count,rnd=random(seed*797+count)
     const both=(p,c)=>{k.face(p,c,'prop');k.face([...p].reverse(),c,'prop')}
     for(let j=0;j<=count;j++){
       const u=a+span*j
       trim(u-.043,u+.043,sill,cap,d-.075,d+.075,j%3?iron:rust)
       if(j===count)break
       const v=u+span,i=(j*5+seed)%9
       if(i===3||i===7){
         both([pt(u,sill,d),pt(v,sill,d),pt(v,cap,d),pt(u,cap,d)],0x1a334a)
         for(const side of [-.008,.008])both([pt(u,sill,d+side),pt(u+span*.23,sill,d+side),
           pt(v,cap,d+side),pt(v-span*.23,cap,d+side)],0x314b60)
         continue
       }
       for(const low of [false,true]){
         const edge=low?sill:cap,amp=(low?rnd(.058,.22):-rnd(.075,.38))*(cap-sill)
         const count=4+Math.floor(rnd(0,5))
         const pattern=Array.from({length:count},(_,n)=>n%3===0?rnd(.58,1):rnd(.02,.39))
         if(i%3===0)pattern.splice(1,2,0,0)
         if(low&&(i===1||i===5))continue
         const points=pattern.map((f,n)=>pt(u+span*(n+(n&&n<count-1?rnd(-.34,.34):0))/(count-1),edge+amp*f,d))
         for(let n=0;n<count-1;n++){
           const p=points[n],q=points[n+1],corners=[]
           if(pattern[n])corners.push([p[0],edge,p[2]])
           corners.push(p,q)
           if(pattern[n+1])corners.push([q[0],edge,q[2]])
           if(corners.length>=3)both(corners,i%2?0x19334b:0x284961)
         }
         k.line(points,.011,0x83a7b5,'prop')
       }
     }
   }
   return {fill,windows,door,trim,pt}
 }
 function stack(x,z,y,t,r=.14){
   if(!k)return
   k.beam([x,y,z],[x,t,z],r,0xae462f,'wall',9)
   for(let v=y+.32;v<t-.17;v+=2.48)k.beam([x,v,z],[x,v+.15,z],r+.042,0x898275,'iron',9)
 }
 function flight(axis,start,end,l,r,y,h,damaged=false){
   const along=axis==='x',count=Math.round((h-y)*5),flags=incline(axis,start,end,y,h)
   const pt=(t,v,u)=>along?[t,v,u]:[u,v,t]
   const box=(a,b,c,d,e,f,fn,...args)=>along?fn(min(a,b),max(a,b),c,d,e,f,...args):fn(e,f,c,d,min(a,b),max(a,b),...args)
   const dir=Math.sign(end-start),height=(h-y)/count
   for(let i=0;i<count;i++){
     const a=start+(end-start)*i/count,b=start+(end-start)*(i+1)/count,top=y+height*(i+1)
     if(solid)box(a,b,top-height-.31,top,l,r,solid,flags)
     if(!k)continue
     // Keep the sides of the broken flight slightly uneven.
     const edge=damaged&&i%8<3?.058*(i%8+1):0
     box(a,b,top-height-.31,top,l+edge,r,k.slab,0xc7bca6)
     box(a-.013*dir,a+.06*dir,top-.06,top+.004,l+.055+edge,r-.04,k.slab,iron,'iron')
     if(damaged&&i%3){
       const p=pt(a+.15,top+.025,r-.13-i%4*.065)
       k.beam(p,[p[0]-.12,p[1]+.023,p[2]+.065],.05,0xada695,'shell',5)
     }
   }
   if(!damaged)return
   const seg=ceil(abs(end-start)/1.35)
   const at=(i,v)=>pt(start+(end-start)*i/seg,y+(h-y)*i/seg+v,l+.18)
   handrail(solid,at(0,1.09),at(seg,1.09))
   if(k)for(let i=0;i<=seg;i++){
     const bow=i===4?-.31:i===3?-.11:0
     k.beam(at(i,.02),at(i,1.13+bow),.06,rust)
     if(!i)continue
     for(const v of [.53,1.12])k.beam(at(i-1,v+(i===5?-.31:i===4?-.11:0)),at(i,v+bow),.05,v>1?railGold:rust)
   }
 }
 return {facade,stack,flight}
}
