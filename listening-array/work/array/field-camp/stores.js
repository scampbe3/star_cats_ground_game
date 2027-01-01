import {campSites} from './camp-solids.js'
import {cargo} from './dressing.js'
import {random} from './kit.js'

const timber=0x73523a,iron=0x363738,ochre=0xa55b30,tin=0xada28b,strap=0x493b2b
function rack(m,r,spares){
 for(const s of [-1,1])for(const t of [-1,1]){
   m.box(1.86*s,.96,.45*t,.085,1.92,.084,iron)
   m.box(1.86*s,.065,.45*t,.155,.13,.136,tin)
 }
 for(let j=0;j<3;j++){
   const y=.11+.626*j
   m.box(0,y,0,3.8,.088,1,timber,'wood')
   m.box(0,y,.492,3.8,.07,.046,iron)
   for(let i=-1;i<=1;i++){
     if(r()<.18)continue
     const q=m.at(i*1.14,y+.044,r()*.2-.08,.16*(r()-.5))
     if(spares&&(i+j)%2){
       // Insulated cable wound over a wooden reel.
       q.rod([0,0,0],[0,.38,0],.209,0x232121,10)
       for(const h of [.018,.36])q.rod([0,h-.018,0],[0,h+.018,0],.283,timber,12,'wood')
       for(const h of [.09,.17,.25])q.rod([0,h,0],[0,h+.038,0],.217,0x16191b,10)
     }else if(r()<.59){
       cargo(q,[0x3b5355,ochre,0x795942,0x46493b][Math.floor(r()*4)])
     }else{
       q.box(0,.192,0,.858,.384,.583,0x85623e,'wood')
       for(const s of [-1,1]){
         q.box(.27*s,.204,0,.068,.412,.609,strap)
         q.box(.27*s,.26,.313,.11,.082,.022,tin)
       }
     }
   }
 }
}
function bench(m){
 for(const x of [-1.76,0,1.76])for(const z of [-.38,.38])m.box(x,.421,z,.1,.842,.12,iron)
 for(let j=-1;j<=1;j++)m.box(0,.832,j*.344,3.84,.101,.334,0x805a3f,'wood')
 m.box(0,.358,-.378,3.67,.12,.074,timber,'wood')
 cargo(m.at(-.94,0,.05,.06),ochre)
 // Small bench vise, a dismantled portable power unit and two hand tools.
 const v=m.at(-1.34,.883,.196)
 v.box(0,.059,0,.448,.118,.44,0x354c50)
 for(const s of [-1,1]){
   v.box(s*.117,.159,0,.125,.203,.32,0x446063)
   v.box(s*.081,.255,0,.071,.069,.35,tin)
 }
 v.rod([0,.14,0],[.38,.14,0],.033,iron)
 v.rod([.365,.039,0],[.365,.296,0],.018,tin)
 const q=m.at(.38,.885,0,.08)
 q.box(0,.087,0,.73,.174,.466,iron)
 for(let i=-2;i<=2;i++){
   q.rod([i*.132,.17,-.16],[i*.132,.17,.135],.057,i===1?ochre:0x536568,8)
   q.rod([i*.132,.17,.135],[i*.132,.17,.159],.046,tin,8)
 }
 q.at(0,.16,-.211,0,-.28).box(0,.198,0,.742,.421,.035,ochre)
 for(const x of [-.37,1.12]){
   m.rod([x,.909,.09],[x+.15,.909,.403],.02,tin)
   m.rod([x,.909,.09],[x+.067,.909,.229],.037,ochre)
 }
}
export function serviceBays(k){
 const r=random(1682)
 for(const kind of ['stores','workshop']){
   const m=k.at(...campSites[kind])
   for(const s of [-1,1]){
     const row=m.at(s*2.28,0,-3.64,-s*Math.PI/2)
     if(kind==='workshop'&&s<0)bench(row)
     else rack(row,r,kind==='workshop')
   }
   // Keep the through-aisle clear. Hang spare belts or saws on the far wall.
   m.box(0,1.64,-7.194,3.61,.132,.093,timber,'wood')
   for(let j=-2;j<=2;j++){
     const hook=m.at(j*.72,1.64,-7.1,0,0,.25*(r()-.5))
     hook.rod([0,0,-.06],[0,0,.092],.024,tin)
     if(kind==='stores'){
       hook.box(0,-.475,0,.124,1.034,.038,j%2?strap:ochre,'cloth')
       hook.box(0,-.75,.023,.155,.104,.023,tin)
     }else{
       hook.rod([0,.035,0],[0,-.796,0],.044,timber,6,'wood')
       hook.box(0,-.742,0,.447,.13,.104,iron)
     }
   }
 }
}
