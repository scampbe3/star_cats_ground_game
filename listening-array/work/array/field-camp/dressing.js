import {random} from './kit.js'
import {campSites} from './camp-solids.js'
import {line,base,bays} from './plan.js'
import {supplyLine} from './fixtures.js'
const {PI,sin}=Math
export function cargo(k,tint=0x3b5355){
 const {box}=k
 box(0,.231,0,.72,.421,.517,tint)
 box(0,.428,0,.745,.087,.546,0x332d2a)
 box(0,.466,0,.706,.044,.517,tint)
 for(const s of [-1,1]) {
   for(const q of [-1,1]){
     for(const y of [.061,.407])box(.328*s,y,q*.24,.111,.107,.094,0xbaac91)
     box(.233*s,.336,q*.269,.086,.139,.038,0x292326)
     box(.231*s,.347,q*.294,.047,.083,.017,0x9e8463)
   }
   box(.362*s,.255,0,.039,.099,.211,0x201e1d)
   box(.373*s,.25,0,.044,.031,.168,0xa58a64)
 }
 box(0,.229,.266,.187,.069,.042,0x18181d)
 box(0,.238,.29,.129,.022,.009,0xc87d38)
 box(0,.491,0,.226,.018,.086,0x322a25)
}

function openCase(m){
 const wood=0x3d5556,rim=0x242222,tin=0xb4a88e
 m.box(0,.04,0,.72,.08,.51,wood)
 for(const s of [-1,1]){
   m.box(s*.337,.219,0,.044,.418,.517,wood)
   m.box(0,.219,s*.231,.72,.418,.049,wood)
   m.box(s*.34,.425,0,.046,.044,.51,rim)
   m.box(0,.425,s*.234,.749,.044,.063,rim)
   for(const q of [-1,1])for(const y of [.061,.38])m.box(.323*s,y,q*.24,.106,.09,.094,tin)
 }
 const lid=m.at(0,.435,-.255,0,-.29)
 lid.box(0,.26,0,.752,.52,.073,rim)
 lid.box(0,.26,.038,.682,.47,.022,wood)
 m.rod([.177,.08,-.02],[.177,.52,-.02],.086,tin,9)
 m.rod([.177,.52,-.02],[.177,.583,-.02],.048,0x403a32)
 m.rod([-.261,.384,-.05],[.044,.384,-.05],.13,0x855e40,9,'cloth')
 for(let i=0;i<6;i++){
   const x=-.206+i*.058
   const p=(j,y,z)=>[x+.058*j,y,z+.018*sin(4*(i+j))]
   const fold=[[.345,.117],[.483,.236],[.179,.316]]
   for(let j=1;j<3;j++)m.face([p(0,...fold[j-1]),p(1,...fold[j-1]),p(1,...fold[j]),p(0,...fold[j])],i%2?0xa38863:0xb49b75,'cloth')
 }
}

function shovel(m){
 const iron=0x4c4640
 m.rod([0,.21,0],[0,1.27,0],.031,0x916545,7,'wood')
 m.rod([0,.24,0],[0,.43,0],.039,iron)
 m.rod([-.084,1.382,0],[.084,1.382,0],.027,0x755237,7,'wood')
 for(const s of [-1,1]){
   m.rod([0,1.2,0],[.084*s,1.39,0],.022,iron)
   m.face([[0,.34,.012],[s*.125,.339,.046],[s*.12,.084,.054],[0,0,.041]],iron)
 }
}

export function dress(k,B,C,W,stain){
 const rand=random(88)
 supplyLine(k)
 const shadow=(m,x,z,w,d,opacity=.8)=>{
   const p=m.point(x,0,z)
   stain(p.x,p.y,p.z,w,d,opacity)
 }
 for(const {origin,x,angle,stack} of campSites.forwardCases){
   const m=k.at(...origin)
   cargo(m.at(x,0,.471,angle))
   if(stack)cargo(m.at(x+.036,.482,.493,-angle*.64),0xad5c29)
   shadow(m,x,.471,1.39,1.27)
 }
 const frames={bunks:B,signals:C,water:W}
 for(const [name,x,y,z,a,col] of campSites.cargo){
   const parent=frames[name],frame=parent.at(x,y,z,a)
   if(name==='bunks'&&x< -2.5)openCase(frame)
   else cargo(frame,col)
   if(!y)shadow(parent,x,z,1.37,1.24)
 }
 const [dx,dz]=campSites.dish
 shadow(C,dx,dz,1.36,1.53)
 shadow(C,...campSites.operator.slice(0,2),2,2.3)
 for(const x of [-2.03,-.17,1.3])shadow(W,x,-2.25,3.8,4,.9)
 for(const bay of bays){
   const m=k.at(...bay.origin),r=bay.half-.55
   const deep=bay.depth>6
   for(const s of [-1,1]){
     shadow(m,s*(r-.7),-bay.depth/2,bay.depth*1.16,3.3,.78)
     if(deep)shadow(m,s*1.91,-1.88,4.62,2.9,.88)
   }
   if(deep&&bay.kind!=='signals'){
     for(let i=0;i<19;i++){
       if(i%7===4||i%7===5||rand()<.14)continue
       const a=m.at(.125*rand()-.06,.023,-.296-i*.338,(rand()-.5)*.081)
       a.box(0,0,0,1.22+.19*rand(),.057,.257+rand()*.049,i%3?0x755238:0x8e6647,'wood')
       for(const s of [-1,1])a.rod([.475*s,.028,0],[.475*s,.037,0],.021,0x473629,5)
     }
   }
 }
 shovel(B.at(-3.58,.014,.46,.07,-.13,-.075))
 const bucket=B.at(2.81,.003,.486)
 bucket.rod([0,0,0],[0,.37,0],.163,0x625953,10)
 bucket.rod([0,.341,0],[0,.383,0],.174,0x928470,10)
 bucket.rod([0,.383,0],[0,.386,0],.154,0x252429,10)
 // Soil and small offcuts accumulate in the timber joints. Keep the path free.
 k.detail(true)
 for(let i=0;i<510;i++){
   const z=(rand()-.5)*184
   if(base(z)>-2)continue
   const s=rand()>.5?1:-1,x=line(z)+s*(1.1+rand()*.59)
   const g=k.at(x,base(z)+.019,z,rand()*PI,rand()*.09,rand()*.13)
   g.box(0,0,0,.036+rand()**4*.218,.034,.038+rand()*.05,[0x68472c,0x4c3427,0x74573c,0x553924][i%4],'wood')
   if(i%4===1)stain(x,base(z),z,1.36,2.58,.61)
 }
 k.detail(false)
 // A handful of spent cartridges below the worn firing steps.
 for(const z of [-7,11,-59,78])for(let j=0;j<8;j++){
   const u=z+1.21+.68*rand()
   const q=k.at(line(u)-.97-.59*rand(),base(u)+.024,u,rand()*PI)
   q.rod([-.052,0,0],[.065,0,0],.021,0xbc8338,6)
   q.rod([-.058,0,0],[-.044,0,0],.024,0xe4b367,6)
 }
}
