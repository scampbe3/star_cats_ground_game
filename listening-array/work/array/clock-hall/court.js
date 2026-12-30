import {goldenTree} from '../golden-tree.js'
import {ground} from '../heights.js'

const ox=1.47,oz=-26
const {cos,sin,abs,PI}=Math
export function court(solid,k,ivy){
 // Leave both the path between doors and the seaward breach walkable.
 if(solid){
   solid(.32,2.62,1.4,2.25,-29.65,-22.35,{cameraPass:true})
   for(const z of [-28.05,-23.95])solid(-.075,.38,1.4,1.88,z-1.24,z+1.24,{cameraPass:true})
   solid(.99,2,2.25,4,oz-.48,oz+.48,{tree:true})
   solid(1.27,2.6,4,6.15,oz-1.53,oz+.1,{tree:true})
   // The fallen concrete haunch is embedded in the bank outside.
   for(let j=0;j<6;j++)solid(5.1+j*.43,6.24+j*.43,-.55,2.1+j*1.08,-32.72,-31.45)
   return
 }
 k.group('clockHall')
 const {slab,face,beam,line,profile}=k
 let seed=614
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(roll()*a.length)]
 const limestone=[0xb7a792,0xd3c1a6,0x74675e,0x978572]
 const leaf=[0xffdc26,0xffc01c,0xffe265,0xd27a12,0xcb8d0e]
 const y=1.416
 slab(.39,2.55,1.406,2.21,-29.57,-22.43,0x55422f,'wall')
 for(const sign of [1,-1]){
   const x=ox+sign*1.16
   for(let j=0;j<5;j++){
     const a=-29.65+j*1.46
     profile([[x-.14,1.4],[x+.14,1.4],[x+.14-sign*.25,2.32],[x-.14-sign*.25,2.32]],a+.008,a+1.455,pick([0xe4ddce,0xf5ead7,0xcdc1b2]))
   }
   const base=sign===1?-22.35:-29.94
   slab(.21,2.73,1.42,2.31,base,base+.29,0xe5daca)
   slab(.194,2.745,1.62,1.88,base-.005,base+.295,0xb43524)
 }
 // Just two low slat seats, bolted directly to the planter wall.
 for(const z of [-28.05,-23.95]){
   for(const q of [-.89,.89]){
     slab(-.03,.58,1.716,1.794,z+q-.045,z+q+.045,0x242937,'iron')
     beam([.37,1.52,z+q],[.04,1.751,z+q],.043,0x242937)
   }
   for(let j=0;j<3;j++){
     const x=-.075+.16*j
     slab(x,x+.15,1.794,1.88,z-1.24,z+1.24,[0xc17c3d,0xe5a249,0xa56538][j],'wall')
     for(const q of [-.89,.89])beam([x+.07,1.878,z+q],[x+.07,1.889,z+q],.022,0x46382b,'iron',5,true)
   }
 }
 for(let i=0;i<164;i++){
   const x=.705+roll()*1.53,z=-29.24+roll()*6.48,h=.25+roll()*.52
   for(let j=-1;j<=1;j++){
     const a=roll()*6.28,b=.24*j
     const grass=[[x-.048,2.18,z],[x+.05,2.18,z+.04],[x+cos(a)*b,2.18+h,z+sin(a)*b]]
     const c=pick([0xb7b440,0x888b28,0x69621f,0xc2b538])
     face(grass,c,'iron');face(grass.reverse(),c,'iron')
   }
 }
 goldenTree(k,ox,2.25,oz,7.1,1.68)
 // Stagger the drift towards the doors. A leaf has a curled centre vein
 // and three distinct points, so it catches the light as Rose walks by.
 for(let i=0;i<408;i++){
   const a=roll()*PI*2,r=1.3+roll()**1.8*9.7
   const x=ox+cos(a)*r*.8,z=oz-1.2+sin(a)*r*1.71
   if(x>4.41||x< -6.4||x>-.22&&x<2.8&&abs(z-oz)<4.05)continue
   const d=roll()*PI*2,s=.052+roll()*.102
   const pt=(l,w,h)=>[x+s*(l*cos(d)-w*sin(d)),y+h*s,z+s*(l*sin(d)+w*cos(d))]
   const outline=[[1,0],[.34,-.19],[.48,-.77],[-.11,-.41],[-.39,-.65],[-.32,0],[-.39,.65],[-.11,.41],[.48,.77],[.34,.19]]
   const c=pick(leaf)
   for(let j=0;j<10;j++)face([pt(0,0,.25),pt(...outline[j],0),pt(...outline[(j+1)%10],0)],j<5?c:k.mul(c,.79),'iron')
 }
 const rock=(x,z,s,h,c)=>{
   const Y=x>5?ground(x,z):1.41
   const pts=[]
   for(let j=0;j<5;j++){
     const a=j*1.257+.41,r=s*(.46+roll()*.66)
     pts.push([x+cos(a)*r,Y-.045,z+sin(a)*r])
   }
   const p=[x+s*.31,Y+h,z-s*.12]
   for(let j=0;j<5;j++)face([pts[(j+1)%5],pts[j],p],k.mul(c,.69+.45*roll()),'shell')
 }
 for(let j=0;j<187;j++){
   const x=1.8+roll()*3.16,z=-1-roll()*40
   if(x<2.7&&abs(z-oz)<4)continue
   const glass=roll()<.6
   rock(x,z,.04+roll()**2*.38,glass?.03:.04+roll()*.19,glass?pick([0x699291,0xaccace,0x496b72]):pick(limestone))
 }
 // A fractured red pinstripe and bends of rebar identify the failed arch.
 profile([[4.62,1],[5.69,.2],[7.88,6.64],[7.31,7.59],[6.79,6.94],[6.49,7.1]],-32.75,-31.45,0xbdb19c)
 profile([[4.88,1.04],[5.22,1.06],[7.44,7],[7.16,7.35],[6.89,7.12]],-32.77,-31.43,0xba3925)
 for(let i=0;i<6;i++){
   const z=-32.64+roll()
   line([[7,6.2,z],[7.24,7.52,z],[7.43+roll(),7.6+roll()*1.7,z+.3],[7.6+roll(),8.1+roll(),z+roll()]],.043,0x713619)
 }
 for(let i=0;i<41;i++)rock(4.78+roll()*3,-31.84+roll()*3-1.5,.25+.59*roll(),.15+.89*roll(),pick(limestone))
 for(const z of [-34.63,-21.78]){
   const d=z< -30?1:-1
   line([[4.82,2.36,z],[4.75,2.44,z+d*1.4],[4.41,3.1,z+d*1.86],[4.6,3.13,z+d*2.16]],.115,0x234344)
   line([[4.8,16.45,z],[4.8,16.3,z+d*1.7],[4.1,15.2,z+d*2.25],[3.96,14.7,z+d*2.96]],.132,0x234344)
 }
 // Leaves trail over the surviving edge of the stairwell-side ledge.
 ivy.push([-14.24,8.63,-4.3,1.67,3.24,'z',0,1,{seed:341}])
}

