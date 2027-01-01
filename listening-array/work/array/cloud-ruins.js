import {spall} from './spall.js'

const bronze=0xb58352,slate=0x293640,rust=0x8b492e

// The impact took the low parapet and folded the handrail out over the
// passage. Leave the deck itself and the headroom below it continuous.
export function rearParapet(guard,solid,k){
 guard(-5.26,.34,9,-151,-150.72)
 guard(4.92,9.6,9,-151,-150.72)
 // Only the surviving concrete shoulders project above the deck here.
 solid?.(.34,.85,9,9.56,-151,-150.72)
 solid?.(.85,1.29,9,9.19,-151,-150.72)
 solid?.(3.63,4.32,9,9.27,-151,-150.72)
 solid?.(4.32,4.92,9,9.58,-151,-150.72)
 if(!k)return
 const {line,beam,profile}=k
 profile([[.34,9],[.34,9.72],[.59,9.72],[.89,9.47],[.8,9.4],[1.2,9.14],[1.48,9.1],[1.55,9]],-151,-150.72,0xf6efdc)
 profile([[3.22,9],[3.62,9.18],[3.88,9.15],[4.09,9.39],[4.32,9.36],[4.61,9.72],[4.92,9.72],[4.92,9]],-151,-150.72,0xf6efdc)
 // A band of exposed aggregate, broken reinforcement and branching splits.
 profile([[.65,9.63],[1.22,9.12],[1.61,9],[3.24,9],[3.65,9.16],[3.9,9.14],[4.1,9.36],[4.33,9.34],[4.58,9.69],[4.45,9.24],[4.13,9.08],[3.76,8.85],[3.44,8.88],[3.12,8.58],[2.66,8.7],[2.53,8.61],[1.82,8.86],[1.34,8.8],[1.18,9.01],[.85,9.18]],-151.018,-150.97,0x998778,'wall')
 for(const path of [
   [[3.7,8.93],[3.95,8.66],[4.29,8.59],[4.41,8.37],[4.9,8.22]],
   [[4.28,8.59],[4.88,8.69],[5.12,8.55],[5.7,8.67]],
   [[1.45,8.86],[1.35,8.66],[.85,8.46],[.94,8.33],[.63,8.22]],
   [[4.4,9.26],[4.97,9.24],[5.05,9.42],[5.38,9.64]]
 ]){
   for(let i=1;i<path.length;i++){
     beam([...path[i-1],-151.023],[...path[i],-151.023],.033-.024*i/path.length,0x554134)
   }
 }
 line([[.71,9.43,-150.82],[1.35,9.32,-150.92],[1.81,9.48,-151.23],[2,9.41,-151.29]],.044,rust)
 line([[4.56,9.51,-150.93],[3.95,9.51,-151.03],[3.39,9.27,-151.14]],.038,rust)
 line([[2.86,8.74,-150.98],[2.87,9.19,-151.19],[3.06,9.36,-151.16]],.036,rust)
 line([[.34,10.12,-150.855],[.84,10.09,-150.88],[1.4,9.88,-151.26]],.061,bronze)
 line([[.34,9.737,-150.855],[.69,9.71,-150.9],[1.03,9.53,-151.1]],.04,slate)
 line([[4.92,10.12,-150.855],[4.39,10.07,-151.07],[3.32,9.18,-151.48],[2.38,8.09,-151.62]],.061,bronze)
 line([[4.92,9.737,-150.855],[4.28,9.53,-151.12],[3.04,8.94,-151.4],[2.43,8.32,-151.54],[2.15,8.22,-151.6]],.04,slate)
 beam([3.32,9.2,-151.48],[3.03,8.92,-151.4],.041,slate)
 spall(k,2.51,9.008,-150.29,2.07,.52,38,.27)
}

// Wide extractor on the rear service wall. The housing sits on the
// existing solid wall, with the rotor between the backplate and louvers.
export function wreckedVent(k){
 const {slab,beam,line,profile,face}=k
 const left=-15.76,right=-11.24,steel=0x586776
 slab(left,right,4.28,12.67,-154.07,-154,0x19232b,'wall')
 slab(left+.12,right-.12,4.32,7.49,-154.1,-154.07,0x465971,'wall')
 for(const x of [left,right-.09])slab(x,x+.09,7.77,12.67,-154.36,-154.07,slate,'iron')
 // A seized fan with one blade sheared off and the others folded at the root.
 const polar=(a,r,z)=>[-13.54+r*Math.cos(a),9.97+r*Math.sin(a),z]
 function disc(r,back,front,color){
   beam(polar(0,0,back),polar(0,0,front),r,color,'iron',24,true)
 }
 disc(1.89,-154.08,-154.14,0x926044)
 disc(1.82,-154.14,-154.17,0x52606a)
 disc(1.69,-154.17,-154.18,0x0a111a)
 for(let i=0;i<7;i++){
   const a=.18+i*Math.PI*2/7,r=i===4?.64:1.59
   const p=polar(a,.23,-154.27),q=polar(a+.46,.29,-154.27)
   const b=polar(a+.19,r,-154.2),c=polar(a+.59,r-.08,-154.29)
   const u=polar(a+.21,r-.17,-154.21),v=polar(a+.57,r-.19,-154.29)
   face([p,q,v,u],i===4?rust:0x738081,'iron')
   face([u,v,c,b],i%3?0xb17c53:rust,'iron')
   face([p,u,b,polar(a+.08,r*.88,-154.22)],0x404d56,'iron')
 }
 disc(.42,-154.18,-154.3,slate)
 disc(.33,-154.3,-154.345,bronze)
 disc(.16,-154.345,-154.391,0x424450)
 // Each row retains a different amount of its original span. Kink the
 // torn ends away from the intake and leave the top rows attached.
 const cuts=[[1.28,1.81],[.93,2.21],[.37,1.64],[0,.47],[0,.29],[.24,0],[.36,0],[.35,0],[1.29,.33],[.81,.79],[1.56,1.12],[2.11,1.81]]
 for(let i=0;i<14;i++){
   const h=8.13+i*.32
   if(!cuts[i]){
     slab(left+.06,right-.06,h,h+.128,-154.44,-154.32,steel,'iron')
     continue
   }
   for(const s of [1,-1]){
     const x=s===1?left+.06:right-.06,w=cuts[i][s===1?0:1]
     if(!w)continue
     const bend=i===1&&s<0?.51:i===2&&s<0?.47:i===8&&s>0?-.51:(i%3-1)*.17*s
     const tip=x+s*w,knee=x+s*w*.54
     profile([[x,h],[knee,h],[tip,h+bend],[tip-.073*s,h+bend+.128],[knee,h+.128],[x,h+.128]],-154.44,-154.32,steel,'iron')
   }
 }
 profile([[left-.08,7.52],[-13.87,7.52],[-13.51,7.31],[-13.41,7.54],[-13.93,7.77],[left-.08,7.77]],-154.31,-154.07,bronze,'wall')
 profile([[right+.08,7.52],[-11.99,7.52],[-12.95,6.47],[-13.12,6.65],[-12.04,7.77],[right+.08,7.77]],-154.33,-154.09,0x945b39,'wall')
 // A peeled strip still hangs by its last fixing above the access panel.
 profile([[-15.51,8.56],[-15.14,8.42],[-14.62,7.32],[-14.7,5.62],[-14.84,5.78],[-14.78,7.28],[-15.23,8.33],[-15.51,8.41]],-154.49,-154.35,steel,'iron')
 line([[-12.83,8.36,-154.11],[-12.91,7.51,-154.47],[-12.57,6.69,-154.58],[-12.81,6.21,-154.54],[-13.45,5.93,-154.48],[-13.68,6.24,-154.54],[-13.8,7.59,-154.27]],.044,0x201d22,'iron',6)
 // The nearest copper run has torn free of its clips.
 for(const y of [4.41,9.94])slab(-10.28,-9.5,y,y+.12,-154.19,-154.03,0x61412e,'iron')
 line([[-10.12,3.94,-154.09],[-10.12,6.19,-154.09],[-10.51,6.82,-154.44]],.078,bronze)
 line([[-10.8,7.85,-154.52],[-10.86,8.4,-154.61],[-10.12,9.51,-154.09],[-10.12,10.71,-154.09],[-8.97,11.93,-154.09],[-8.97,13.22,-154.09]],.078,bronze)
}
