import {foreground} from './foreground.js'
// One set of tread dimensions for the visible auditorium and the movement
// solver. The banks have two transverse aisles to reach the west gallery.
export const banks=[]
// The west landing continues behind the three readers, with room for the
// chase camera. Share its abutment with the roof, the neck and the seal.
export const galleryWall=-16,westEdge=galleryWall-1.5
const tread=(l,r,a,b,i,axis)=>banks.push({l,r,a,b,h:1.4+i*.30,i,axis})
for(let j=0;j<10;j++){
 const d=.5*j
 const a=-62.5-.55*(j+1),b=-50.4+.44*(j+1)
 tread(4+d,4.5+d,a,b,j+1,'east')
 if(j<5)tread(-7.5-d,-7-d,a,b,j+1,'west')
 else{
   tread(-7.5-d,-7-d,a,-62.5,j+1,'west')
   tread(-7.5-d,-7-d,-51.5,b,j+1,'west')
 }
 for(const [l,r] of [[-7-d,-3],[0,4+d]])tread(l,r,a,-62.5-.55*j,j+1,'back')
 for(const [l,r] of [[-7-d,-4.71],[1.71,4+d]])tread(l,r,-50.4+.44*j,b,j+1,'front')
}
tread(galleryWall,-12,-68,-46,10,'landing')
tread(-12,-9.5,-62.5,-51.5,10,'landing')
tread(9,10,-68,-46,10,'landing')
export const consoles=[-52.9,-56.9,-60.9]
export const pilasters=[-67.25,-62.1,-51.9,-46.75]

export function chamberSolids(solid){
 const step={step:true}
 // The neck shares the hall's floor plane and is closed off to the meadow.
 solid(-8,5,-2,1.4,-46,-42,step)
 solid(westEdge,-4.71,-2,8.1,-45,-42)
 solid(1.71,5,-2,8.1,-45,-42)
 solid(-4.71,1.71,6.52,8.1,-45,-42)
 solid(westEdge,11,-3,1.4,-69,-46,step)
 solid(westEdge,11,13.7,15.2,-69.65,-45)
 // The rear wall and moving leaves share the entrance plan.
 solid(westEdge,galleryWall,-3,13.7,-68,-46)
 // Keep the chase camera in front of the gallery cornices and louvres.
 solid(galleryWall,galleryWall+.44,4.4,11.63,-68,-46)
 solid(9.58,10,4.4,7.29,-68,-46)
 solid(westEdge,-4.71,-3,13.7,-46,-45)
 solid(1.71,11,-3,13.7,-46,-45)
 solid(5,11,-2.8,8.16,-45,-44.85)
 solid(5.87,9.13,-2.8,8.28,-44.85,-44.38)
 solid(-4.71,1.71,6.52,13.7,-46,-45)
 solid(10,11,-3,7.48,-68,-46)
 solid(10,11,10.24,13.7,-68,-46)
 for(const [a,b] of [[-68,-65.8],[-48.2,-46]])solid(10,11,7.48,10.24,a,b)
 // Leave the large break in the glass open to projectile rays.
 for(const [a,b] of [[-65.8,-56.44],[-52.45,-48.2]])solid(10.14,10.18,7.48,10.24,a,b)
 solid(10.14,10.18,9.84,10.24,-56.44,-52.45)
 solid(11,11.22,-2.74,2.51,-68.97,-45.05)
 solid(11,11.55,5.66,7.47,-68.86,-45.35)
 for(const z of pilasters)solid(11,12.16,-3,7.48,z-.64,z+.64)
 for(const {l,r,a,b,h} of banks)solid(l,r,1.38,h,a,b,step)
 solid(-9.96,-9.5,4.4,4.94,-62.5,-51.5)
 for(const z of consoles)foreground(()=>solid(-10.96,-9.96,4.4,5.72,z-.65,z+.65))
 solid(-3.6,.6,1.4,1.7,-57.94,-56.06,step)
 for(const s of [-1,1])for(let j=0;j<5;j++){
   const half=2.1-(j+.5)*.232
   const z=-57+s*(.94+(j+.5)*.232)
   solid(-1.5-half,-1.5+half,1.4,1.7,z-.116,z+.116,step)
 }
 solid(-3.35,.35,6.65,13.7,-59.8,-55.4)
 for(const x of [-7,4])solid(x-1.65,x+1.65,6.85,13.7,-62.5,-59)
}
