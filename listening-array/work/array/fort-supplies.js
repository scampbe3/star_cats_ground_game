import * as T from 'three'
import {tire} from './common-garage.js'

const {sin,cos,PI}=Math
const ink=0x1d2527,iron=0x40494a,steel=0x899692,teal=0x38817b,
  ochre=0xd88a31,rust=0x9b4d30,red=0xbe432b,canvas=0xc5a271,leather=0x68432e

// Pressed ribs, a bridge handle and a screw cap. The broad face of
// each can points into the yard, even where the stockade turns.
function can({rod,box,block},x,z,c,side){
 const p=(u,h,v)=>side?[x+v,h,z-u]:[x+u,h,z+v]
 const body=(w,d,y,h,tint,draw)=>{
   if(side)[w,d]=[d,w]
   draw(x-w,x+w,y,h,z-d,z+d,tint,'iron')
 }
 body(.276,.151,0,.609,c,block)
 body(.287,.16,.01,.058,iron,box)
 body(.281,.158,.539,.579,c,box)
 for(const s of [-1,1]){
   rod(p(-.21,.302+s*.19,-.154),p(.21,.302-s*.19,-.154),.033,c)
   rod(p(.07+s*.14,.59,0),p(.07+s*.123,.742,0),.049,iron)
 }
 rod(p(-.084,.741,0),p(.22,.741,0),.05,c)
 rod(p(-.183,.6,0),p(-.183,.657,0),.072,ink,8)
 rod(p(-.183,.651,0),p(-.183,.679,0),.079,steel,8)
}

// The winch cable has run off the reel. Lay the loose end back along
// the wall so the narrow path between the shed and parapet stays open.
function winchReel({k,solid,bounds,rod}){
 const x=12.19,z=13.93
 solid?.(...bounds(x-.399,x+.399,0,1.01,z-.45,z+.45))
 if(!k)return
 const p=(u,h=0,v=0)=>[x+u,.516+h,z+v]
 const disc=(a,b,r,c)=>rod(p(a),p(b),r,c,14)
 disc(-.33,.33,.343,ink)
 for(let i=0;i<7;i++){
   const u=-.315+.09*i
   disc(u,u+.076,.361,i%2?0x303638:iron)
 }
 for(const s of [-1,1]){
   disc(s*.319,s*.392,.53,ochre)
   disc(s*.389,s*.405,.434,rust)
   disc(s*.401,s*.451,.194,iron)
   disc(s*.449,s*.46,.111,ink)
   for(let i=0;i<5;i++){
     const h=.287*cos(i*2*PI/5),v=.287*sin(i*2*PI/5)
     rod(p(.403*s,h,v),p(.429*s,h,v),.034,steel,6)
   }
 }
 const cable=[p(-.24,-.19,-.28),[11.9,.06,13.34],[11.66,.034,12.97],
   [11.24,.034,12.86],[10.81,.034,13.06],[10.73,.034,13.45],[10.85,.034,13.76]]
 for(let i=1;i<cable.length;i++)rod(cable[i-1],cable[i],.036,ink,6)
 rod(cable.at(-1),[10.98,.06,13.98],.065,steel,7)
 rod([10.93,.056,13.9],[11.04,.062,14.08],.073,ochre,7)
}

function spares({k,solid,bounds,face,rod}){
 // One bare tyre leans on the coping. The other still has its hub.
 solid?.(...bounds(11.62,12.11,0,.99,35.04,35.91))
 solid?.(...bounds(10.82,11.61,0,.347,36.02,36.81),{step:true})
 if(!k)return
 const kit={F:face,L:rod}
 tire(kit,(u,h,v)=>[11.88+.94*u+.34*h,.515+.94*h-.34*u,35.48+v],.5,false)
 tire(kit,(u,h,v)=>[11.22-h,.175+u,36.42+v],.45)
 rod([10.51,.031,35.28],[11.28,.037,35.67],.035,steel)
 rod([10.51,.031,35.28],[10.61,.057,35.1],.054,iron,6)
 rod([11.09,.041,35.57],[11.39,.041,35.72],.051,red)
}

// Three cut lengths of conduit, bound together at the last intact
// panels before the drop. Follow the diagonal with short contacts.
function conduit({k,solid,bounds,rod}){
 const p=(u,h,v)=>[7.8+.707*(v-u),h,40.77+.707*(v+u)]
 for(const t of [-.62,0,.62]){
   const [x,,z]=p(t,0,0)
   solid?.(...bounds(x-.367,x+.367,0,.526,z-.367,z+.367))
 }
 if(!k)return
 for(const [v,h,l,r,c] of [[-.161,.158,-1.17,1.04,rust],[.161,.158,-.87,1.2,iron],[0,.432,-1.07,.79,teal]]){
   const tube=(a,b,d,tint)=>rod(p(a,h,v),p(b,h,v),d,tint,10)
   tube(l,r,.162,c)
   tube(l-.009,l+.006,.122,ink)
   tube(r-.006,r+.009,.122,ink)
   tube(l+.09,l+.199,.17,steel)
   tube(r-.24,r-.138,.17,ochre)
 }
 for(const u of [-.57,.42]){
   for(const s of [-1,1])rod(p(u,.081,s*.326),p(u,.558,s*.093),.045,leather)
   rod(p(u,.558,-.105),p(u,.558,.105),.046,leather)
 }
}

// A canvas pack with a bedroll lashed across the flap. Turn its face
// toward the opening, and set the enamel flask just off the corner.
function fieldPack({k,solid,bounds,rod,face}){
 const p=(u,h,v)=>[-4.72+.8*u-.6*v,h,53.46+.6*u+.8*v]
 solid?.(...bounds(-5.15,-4.29,0,.78,53.08,53.84))
 if(!k)return
 const rows=[[.39,0,.22],[.435,.13,.27],[.406,.407,.24],[.345,.525,.203]]
 let last
 for(const [w,y,d] of rows){
   const row=[[-w,-d*.66],[-w*.74,-d],[w*.79,-d],[w,-d*.73],[w,d],[-w,d]].map(([u,v])=>p(u,y,v))
   if(last)for(let i=0;i<6;i++)face([last[i],row[i],row[(i+1)%6],last[(i+1)%6]],0x627668)
   last=row
 }
 face(last.reverse(),teal)
 face([p(-.32,.206,-.273),p(-.31,.46,-.25),p(.3,.45,-.25),p(.345,.19,-.277)],0x859278)
 const roll=(l,r,d,c)=>rod(p(l,.709,0),p(r,.709,0),d,c,10)
 roll(-.516,.516,.204,canvas)
 for(const s of [-1,1]){
   const u=s*.27
   roll(u-.039,u+.039,.218,leather)
   roll(.51*s,.527*s,.143,leather)
   roll(.522*s,.534*s,.105,canvas)
   rod(p(u,.065,-.256),p(u,.737,-.19),.047,leather)
   rod(p(u,.225,-.279),p(u,.302,-.273),.055,ochre)
 }
 rod(p(.68,0,-.25),p(.68,.314,-.25),.121,teal,9)
 rod(p(.68,.306,-.25),p(.68,.38,-.25),.067,steel,8)
 rod(p(.68,.373,-.25),p(.68,.421,-.25),.077,ink,8)
}

function toolTray({block,box,rod}){
 block(-10.56,-9.48,0,.318,55.95,56.45,red,'iron',{step:true})
 box(-10.52,-9.52,.314,.328,55.99,56.41,ink)
 for(const x of [-10.52,-9.52]){
   box(x-.03,x+.03,.028,.342,55.93,56.47,rust)
   rod([x,.29,56.2],[x,.59,56.2],.04,red)
 }
 rod([-10.53,.59,56.2],[-9.51,.59,56.2],.043,steel)
 rod([-10.22,.59,56.2],[-9.82,.59,56.2],.065,ink,7)
 for(const [x,dx,h,c] of [[-10.37,.17,.39,teal],[-10.15,.106,.44,ochre],[-9.76,-.1,.39,red]]){
   rod([x,.31,56.04],[x+dx,.359,56.32],.039,steel,6)
   rod([x+dx*.7,.346,56.24],[x+dx*1.5,h,56.51],.059,c,6)
 }
 for(const x of [-9.73,-9.61])rod([x,.322,56.12],[x,.417,56.12],.057,steel,7)
 // A dropped hammer in front of the tray.
 rod([-9.74,.067,55.38],[-10.38,.037,55.64],.041,canvas)
 rod([-9.68,.071,55.55],[-9.82,.071,55.21],.096,iron)
}

function spareValve({k,rod,solid,bounds}){
 solid?.(...bounds(-20.97,-19.3,0,.64,55.93,56.54))
 if(!k)return
 const p=(u,h,v)=>[-20.13+u,h,56.24+v]
 rod(p(-.78,.323,0),p(.78,.323,0),.199,teal,10)
 for(const s of [-1,1]){
   rod(p(s*.7,.323,0),p(s*.837,.323,0),.343,rust,12)
   rod(p(s*.83,.323,0),p(s*.85,.323,0),.169,ink,12)
   rod(p(s*.29,.323,0),p(s*.38,.323,0),.23,iron,10)
 }
 rod(p(0,.32,.05),p(0,.46,-.33),.24,teal,10)
 rod(p(0,.457,-.32),p(0,.547,-.56),.09,steel,8)
 const rim=i=>p(.332*cos(i*PI/6),.546+.31*sin(i*PI/6),-.561+.116*sin(i*PI/6))
 for(let i=0;i<12;i++){
   rod(rim(i),rim(i+1),.049,red,6)
   if(i%3===0)rod(p(0,.546,-.561),rim(i),.038,red)
 }
 rod(p(0,.524,-.51),p(0,.583,-.657),.084,ochre,6)
 // The spare coupling is lying flat with its oxidised face up.
 rod(p(1.31,0,-.28),p(1.31,.16,-.28),.224,iron,10)
 rod(p(1.31,.14,-.28),p(1.31,.21,-.28),.292,rust,10)
 rod(p(1.31,.204,-.28),p(1.31,.22,-.28),.162,ink,10)
}

// The static shadow map excludes small ironwork. Give the stores on
// this level pad a soft contact shadow in one shared, unlit mesh.
function contacts({k,X,Y,Z,yardShadows=[]}){
 const pos=[],rgba=[],idx=[]
 for(const [x,z,w,d,turn=0] of [
   [12.65,.78,.38,.99],[12.08,7.74,.21,1.12,.33],[12.19,13.93,.76,.51],
   [11.76,35.48,.45,.54],[11.22,36.42,.66,.64],[7.8,40.77,1.64,.52,-PI/4],
   [-4.72,53.46,.82,.53,.64],[-10.02,56.2,.85,.49],[-20.13,56.24,1.3,.56],
   [-18.82,55.96,.44,.44],[-27.78,56.32,.53,.32],...yardShadows
 ]){
   const first=pos.length/3
   pos.push(x,.004,z)
   rgba.push(1,1,1,.65)
   for(let i=0;i<12;i++){
     const u=w*cos(i*PI/6),v=d*sin(i*PI/6)
     pos.push(x+u*cos(turn)-v*sin(turn),.004,z+u*sin(turn)+v*cos(turn))
     rgba.push(1,1,1,0)
     idx.push(first,first+1+(i+1)%12,first+1+i)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 geo.setIndex(idx)
 const mat=new T.MeshBasicMaterial({color:0x301f16,vertexColors:true,transparent:true,depthWrite:false,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const shade=new T.Mesh(geo,mat)
 shade.position.set(X,Y,Z)
 k.scene.add(shade)
}

export function perimeterSupplies(a){
 const {rod,box}=a
 // Leave the shoulder-camera walk 1.1 m off the wall unobstructed.
 can(a,12.67,.42,teal,true)
 can(a,12.64,1.12,ochre,true)
 // The broken bays between the tower and shed are a walking route.
 // Only a fallen stripe pole and its bent foot lie across that line.
 const post=t=>[12.31-.47*t,.082,7.07+1.46*t]
 rod(post(0),post(1),.092,iron,6)
 for(const t of [.52,.77])rod(post(t),post(t+.137),.097,ochre,6)
 rod(post(0),[12.53,.116,6.81],.084,rust)
 box(12.29,12.63,0,.085,6.62,6.91,iron)
 winchReel(a)
 spares(a)
 conduit(a)
 fieldPack(a)
 toolTray(a)
 spareValve(a)
 can(a,-27.78,56.32,rust,false)
 if(a.k?.scene)contacts(a)
}
