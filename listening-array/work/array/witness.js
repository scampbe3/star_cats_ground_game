import {banks,pilasters,galleryWall,westEdge} from './chamber-plan.js'
import {witnessDais} from './witness-dais.js'
import {witnessEyes} from './witness-eyes.js'
import {witnessGallery} from './witness-gallery.js'
import {clerestory} from './witness-light.js'

const bone=0xfff5df,ash=0x958678,ink=0x1f2226,red=0xc74024,brass=0xcd8d48

function passage(kit){
 const {slab,profile,line,group}=kit
 group('neck')
 slab(-8,5,-2,1.4,-46,-42,0xab9988,'floor')
 // The last metre belongs to the chamber's south wall. Keep the reveal
 // open without doubling that face when seen through the two far doors.
 slab(westEdge,-4.71,-2,6.52,-45,-42,0x574e45,'wall')
 slab(1.71,5,1.4,6.52,-45,-42,0x574e45,'wall')
 slab(westEdge,5,6.52,8.1,-45,-42,ash,'wall')
 slab(-4.87,1.58,1.401,1.438,-40.78,-40.54,0x2d2928,'iron')
 for(let i=0;i<24;i++){
   const x=-4.7+.26*i
   slab(x,x+.18,1.438,1.442,-40.72,-40.61,i>=11&&i<14?0xf5b65c:brass,i>=11&&i<14?'lit':'iron')
 }
 // The three bus bars in the old floor continue into the contact plate.
 for(const x of [-1.76,-1.5,-1.24]){
   slab(x-.095,x+.095,1.402,1.416,-46,-40.72,0x271d18,'iron')
   slab(x-.063,x+.063,1.416,1.426,-46,-40.72,0xe7a33f,'lit')
 }
 for(const s of [-1,1]){
   const path=points=>points.map(([x,y])=>[-1.5+s*x,y])
   const edging=path([[3.21,1.4],[2.89,1.4],[2.89,4.9],[2.11,5.92],[0,5.92],[0,6.52],[3.21,6.52]])
   for(const z of [-45.86,-44.06,-42.26]){
     profile(edging,z-.13,z+.13,0x726357,'wall')
     profile(path([[2.88,1.41],[2.82,1.41],[2.82,4.83],[2.05,5.84],[0,5.84],[0,5.92],[2.11,5.92],[2.88,4.9]]),z-.14,z+.14,ink)
     for(const y of [1.65,4.55])profile(path([[2.82,y],[2.79,y],[2.79,y+.19],[2.82,y+.19]]),z-.11,z+.11,0xffbd56,'lamp')
   }
   for(const y of [1.84,2,4.96]){
     const x=-1.5+s*3.16
     line([[x,y,-45.9],[x,y,-42]],.063,brass)
   }
   for(const z of [-43.18,-44.96]){
     const x=-1.5+s*3.11
     slab(x-.04,x+.04,2.23,4.67,z-.67,z+.67,ink)
     for(let j=0;j<11;j++)slab(x-.07,x+.07,2.41,4.49,z-.57+j*.112,z-.54+j*.112,0x6e6158)
   }
   profile(path([[3.18,1.4],[3.74,1.4],[3.74,5.3],[2.7,7.05],[0,7.05],[0,6.49],[2.35,6.49],[3.18,5.11]]),-46.23,-45.97,ash)
 }
 slab(-3.33,.33,6.38,6.45,-46.25,-46.02,0xffd67a,'lamp')
}

function seats(kit,ivy){
 const {group,slab,face,line,mul}=kit
 group('witness')
 // Dark risers beneath the honed concrete nosing of each step.
 for(const {l,r,h,a,b,i,axis} of banks){
   const along=axis==='east'||axis==='west'
   const c=mul(0xc4af99,.85+.1*Math.sin(7.1*i))
   slab(l,r,1.37,h-.079,a,b,0x675d54,'wall')
   slab(l,r,h-.079,h,a,b,c,'floor')
   if(axis==='landing')continue
   const x=axis==='east'?l:r,z=axis==='front'?a:b
   const edge=u=>along?[[x,h-u,a],[x,h-u,b]]:[[l,h-u,z],[r,h-u,z]]
   line(edge(.086),.016,0x302e2e)
   line(edge(.016),.019,0xdaae76)
   if(i%3===1){
     const n=Math.floor((along?b-a:r-l)/1.65)
     for(let k=0;k<n;k++){
       const px=along?x:l+1+k*1.65,pz=along?a+1+k*1.65:z
       slab(px-.037,px+.037,h-.23,h-.16,pz-.037,pz+.037,0x372e28,'iron')
     }
   }
 }
 // An observation ledge cuts across the west bank.
 slab(-9.96,-9.5,4.39,4.93,-62.5,-51.5,ash)
 slab(-9.99,-9.46,4.89,4.97,-62.5,-51.5,0xe6cdb0)
 ivy.push([-9.44,4.95,-61.87,1.35,2.14,'z'],[-9.45,4.94,-60.64,.91,.84,'z'],
   [-9.45,4.95,-58.32,.49,1.17,'z'],[-9.44,4.95,-53.89,1.94,1.78,'z'],
   [-9.45,4.95,-52.55,.72,.68,'z'],[-10.01,4.94,-51.82,.54,1.33,'z',0,-1])
 // Dark ventilated bands just above the top rows.
 for(const s of [-1,1]){
   const x=s<0?galleryWall:10
   const ledge=(d,n,b,t,a,z,c,m)=>slab(Math.min(x-s*d,x-s*n),Math.max(x-s*d,x-s*n),b,t,a,z,c,m)
   ledge(0,.09,4.42,5.73,-67.97,-46.04,ink,'wall')
   for(let j=0;j<48;j++){
     const z=-67.89+j*.454
     ledge(.09,.19,4.46,5.73,z,z+.035,j%4?0x62554c:brass,'iron')
   }
   ledge(0,.32,5.71,5.96,-68,-46,ash)
   ledge(0,.29,4.44,4.61,-68,-46,0x806e60)
   ledge(.12,.22,4.99,5.06,-68,-46,0x353538)
   for(const z of [-66.3,-62.25,-57,-51.75,-47.7]){
     ledge(0,.42,5.91,7.25,z-.19,z+.19,0xa38c76)
     ledge(.39,.43,6.29,7.18,z-.12,z+.12,0x695648)
   }
 }
 // Fractures branch across a few floor joints, with one bright lip.
 for(const [x,z] of [[-4.53,-55],[.79,-51.2],[2.47,-61],[-6.35,-58.9],[3.34,-53.47]]){
   let p=[x,1.408,z]
   for(let j=0;j<12;j++){
     const q=[p[0]+.086+.18*Math.cos(x*7+j*1.9),1.408,p[2]-.12+.22*Math.sin(j*1.72+z)]
     face([p,[p[0]+.039,p[1],p[2]],[q[0]+.03,q[1],q[2]],q],0x493931,'iron')
     if(j%4===0)line([p,[p[0]-.18,1.41,p[2]-.24]],.014,0x4b3b2f)
     p=q
   }
 }
}

function envelope(kit,ivy){
 const {slab,profile,group,line}=kit
 // Keep everything that occludes the outdoors in a separate shell batch.
 group('chamber')
 slab(westEdge,11,-3,1.4,-69,-46,0xa5917e,'floor')
 slab(westEdge,galleryWall,1.4,13.7,-68,-46,0x685b50,'wall')
 slab(westEdge,11,13.7,15.2,-69.65,-45,0x544f47,'wall')
 slab(westEdge,-4.71,-3,13.7,-46,-45,0xa89782,'wall')
 slab(1.71,11,-3,13.7,-46,-45,0xa89782,'wall')
 slab(-4.71,1.71,6.52,13.7,-46,-45,0x8d8273,'wall')
 slab(10,11,1.4,7.48,-68,-46,0xaf9c88,'wall')
 slab(10,11,10.24,13.7,-68,-46,0x988778,'wall')
 for(const [a,b] of [[-68,-65.8],[-48.2,-46]])slab(10,11,7.48,10.24,a,b,0x807874,'wall')
 group('witness')
 // Coffers frame the three optical machines without filling the void.
 for(const z of [-66.89,-63.67,-60.4,-57,-53.65,-50.32,-47.08]){
   profile([[galleryWall,10.64],[galleryWall+2.56,13.08],[7.88,13.08],[10,11.22],[10,13.72],[galleryWall,13.72]],z-.34,z+.34,0xd2b999)
   slab(galleryWall+2.49,7.86,13.04,13.11,z-.27,z-.19,0x393125)
   slab(galleryWall+2.49,7.86,13.04,13.11,z+.19,z+.27,0x393125)
   slab(galleryWall,galleryWall+.46,5.86,11.63,z-.41,z+.41,0xac9274)
   slab(galleryWall+.45,galleryWall+.52,7.56,11.32,z-.076,z+.076,0x4f3925)
 }
 for(const x of [galleryWall+2,-11,-8.62,-5.45,-1.5,2.45,5.62,8.2])slab(x-.16,x+.16,13.27,13.7,-68,-46,0x2d2825)
 for(let k=0;k<6;k++){
   const z=-65.29+k*3.3
   slab(galleryWall,galleryWall+.11,6.47,10.77,z-1.04,z+1.04,0x282829,'wall')
   for(let j=0;j<6;j++)slab(galleryWall+.09,galleryWall+.17,6.57,10.64,z-.92+j*.34,z-.84+j*.34,0x605344)
 }
 // Long trails follow one wet coffer down to the louvres. Keep an open
 // stretch behind the centre console, where the west wall is sheltered.
 ivy.push([galleryWall+.49,11.23,-66.39,1.12,2.51,'z'],
   [galleryWall+.47,11.31,-63.84,1.42,4.61,'z'],[galleryWall+.17,10.76,-62.29,1.78,2.12,'z'],
   [galleryWall+.36,5.95,-63.34,2.62,1.28,'z'],[galleryWall+.49,11.24,-50.22,.92,2.19,'z'],
   [galleryWall+.17,10.77,-49.06,1.43,3.65,'z'],[galleryWall+.32,5.96,-48.14,.76,.91,'z'],
   [9.97,7.47,-52.15,1.24,1.15,'z',0,-1])
 // The entry lintel echoes the broken chevron at the other end.
 for(const s of [-1,1]){
   const mirrored=pts=>pts.map(([x,y])=>[-1.5+s*x,y])
   profile(mirrored([[0,7.21],[1.33,7.21],[6.72,12.6],[5.33,12.6]]),-46.06,-46,red)
   profile(mirrored([[4.01,4.35],[4.01,5.6],[9.69,11.29],[10.66,11.02]]),-46.37,-46,0xbfa68c)
   for(const off of [0,.2,.4])line(mirrored([[.19+off,7.15],[.19+off,9.86],[2.44+off,12.11],[2.44+off,13.47]]).map(([x,y])=>[x,y,-46.1]),.045,brass)
 }
 ivy.push([-10.1,13.27,-47.6,1.95,4.69,'x'],[8.68,12.98,-63.1,1.19,2.65,'x'])
}

// The roof is split into shells that follow the three optical mounts.
// Their high edges cant out to sea and shade the amber glass below.
function exterior(kit,ivy){
 const {group,slab,profile,line,face}=kit
 group('mantle')
 for(const [i,z] of [-65.55,-57.34,-49.13].entries()){
   const lift=i===1?2.68:.54
   const l=z-4.04,r=z+4.04
   const rib=[[westEdge+.22,14.86],[westEdge+.79,16.21+lift],[3.36,18.66+lift],[12.87,15.03+lift],[13.26,13.01],[10.9,11.13],[9.83,13.97],[8,14.91]]
   profile(rib,l,r,bone)
   profile([[westEdge+.88,16.19+lift],[3.38,18.61+lift],[12.92,15.01+lift],[12.86,15.27+lift],[3.36,18.96+lift],[westEdge+.76,16.49+lift]],l-.061,r+.061,0xcbb79f)
   // Spine slit and dark rain gutters at each joint.
   profile([[westEdge+.56,14.86],[westEdge+.74,15.68],[3.25,17.64],[12.23,14.55],[12.17,12.86],[8,14.86]],l-.08,r+.08,0x282c2d,'wall')
   for(const s of [-1,1]){
     const f=z+4.14*s
     const mark=(points,col,depth=.012)=>{
       const q=points.map(([x,y])=>[x,y,f+s*depth])
       face(s===1?q:q.reverse(),col)
     }
     mark([[6.15,15.59+lift*.49],[9.26,14.47+lift*.43],[11.86,15.23+lift],[8.79,16.42+lift]],red)
     for(const o of [0,.19])line([[-7,16.13+o,f],[-1.28,16.92+o,f],[.21,16.13+o,f],[5.84,15.29+o,f],[7.09,14.36+o,f],[10.65,13.57+o,f]],.056,brass)
   }
   // Lamellar cooling vanes inside the brow, visible from the grass.
   slab(10.98,11.48,10.42,11.85,l,r,ink,'wall')
   for(let j=0;j<18;j++){
     const u=l+.27+j*.442
     profile([[11.18,10.51],[11.87,10.58],[12.48,12.46],[11.08,11.88]],u-.065,u+.065,0x827361)
   }
   for(const j of [-1,0,1]){
     profile([[13.24,13.01],[13.3,13.05],[12.95,15.05+lift],[12.87,15.03+lift]],z+1.23*j-.42,z+1.23*j+.42,j===0&&i===1?0x862d20:red)
   }
   if(i!==1)ivy.push([13.31,13.51,z+.93,2.37,i?4.15:2.85,'z'])
 }
 // The outer sea wall is carried by four deep, tapering concrete knees.
 slab(10.96,11.19,-2.72,2.29,-68.97,-45.05,0x766a59,'wall')
 slab(11,11.38,2.19,2.51,-69,-45,ink)
 slab(10.93,11.49,6.94,7.48,-68.9,-45.05,bone)
 slab(10.98,11.19,7.38,7.53,-65.83,-48.17,0x39332e)
 slab(10.98,11.26,10.23,10.51,-66.42,-47.58,0x352d25)
 for(const z of pilasters){
   profile([[10.86,-2.81],[12.17,-2.81],[12.17,1.71],[11.65,3.92],[11.65,5.73],[12.44,7.43],[10.86,7.43]],z-.64,z+.64,bone)
   profile([[12.11,1.72],[12.19,1.71],[11.93,2.85],[11.81,2.85]],z-.67,z+.67,red)
   for(const side of [-1,1]){
     const d=z+.66*side
     line([[11.65,-.14,d],[11.65,1.82,d],[11.29,3.8,d],[11.29,5.89,d],[11.91,7.09,d]],.05,brass)
   }
   slab(11.63,11.72,4.1,5.54,z-.26,z+.26,0x3a332b)
   for(let j=0;j<5;j++)slab(11.71,11.75,4.3+j*.21,4.39+j*.21,z-.19,z+.19,0x796451)
 }
 for(const z of [-64.7,-59.4,-54.55,-49.3]){
   slab(11,11.05,3.03,5.69,z-1.66,z+1.66,0x333638,'wall')
   for(let j=0;j<9;j++){
     const u=z-1.51+j*.361
     profile([[11.05,3.03],[11.21,3.25],[11.49,5.63],[11.04,5.71]],u,u+.168,0x928271)
   }
   slab(11,11.58,5.66,6.93,z-1.94,z+1.94,bone)
   slab(11.58,11.61,6.27,6.65,z-1.94,z+1.94,red)
 }
 // The south cornice connects to the hall. The north has its own court.
 for(const [z,s] of [[-45,1]]){
   const ext=(q,l,h,c,m)=>profile(q,Math.min(z+s*l,z+s*h),Math.max(z+s*l,z+s*h),c,m)
   const rect=(x,y,w,h,l,r,c,m)=>ext([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],l,r,c,m)
   rect(-14.14,8.19,25.16,5.52,0,.14,0x202528,'wall')
   for(let k=0;k<44;k++){
     const x=-13.95+.566*k
     ext([[x,8.3],[x+.105,8.3],[x+.46,13.68],[x+.35,13.68]],.12,.29,0x6e6960)
   }
   ext([[-14.42,12.72],[-9.34,12.72],[-6.69,10.69],[3.69,10.69],[6.34,12.72],[11.11,12.72],[12.96,14.83],[-14.42,15.59]],.11,1.08,bone)
   for(const a of [-1,1]){
     const q=p=>p.map(([x,y])=>[-1.5+a*x,y])
     ext(q([[5.54,10.99],[8.24,13.07],[13.01,13.07],[13.56,13.74],[8.16,13.74],[4.53,10.99]]),1.08,1.12,red)
     ext(q([[2.81,8.13],[5.05,8.13],[9.13,12.74],[6.85,12.74]]),.19,.83,ash)
     if(a>0){
       ext(q([[7.51,-2.88],[9.75,-2.88],[12.39,8.26],[10.29,8.26]]),0,.62,bone)
       ext(q([[8.3,1.1],[10.58,1.1],[10.8,2.01],[8.54,2.01]]),.625,.661,red)
     }
   }
   // Three recessed bronze-ringed shutters echo the optics indoors.
   for(const j of [-1,0,1]){
     const x=-1.5+j*2.35,y=9.4,r=j?.63:.86
     for(const [n,scale,c] of [[0,1.15,ink],[1,1,brass],[2,.86,0x3d3127],[3,.68,0x171f23],[4,.53,0x485051]]){
       const t=z+s*(.34+.061*n)
       const q=Array.from({length:16},(_,i)=>[x+Math.cos(i*Math.PI/8)*r*scale,y+Math.sin(i*Math.PI/8)*r*scale,t])
       face(s>0?q:q.reverse(),c,n===1?'lit':'wall')
     }
   }
   rect(5.01,-2.38,5.96,10.54,0,.15,0xd2c8b7)
   ivy.push([6.38,8.28,z+.68,2.26,3.52,'x',0])
 }
}

export function witness(scene,kit,ivy){
 passage(kit)
 envelope(kit,ivy)
 seats(kit,ivy)
 witnessEyes(kit)
 witnessDais(kit)
 const leaves=witnessGallery(kit,scene)
 exterior(kit,ivy)
 const glazing=clerestory(scene)
 return {light:glazing.light,update(t,visible){
   leaves(t,visible)
   glazing.update(t,visible)
 }}
}
