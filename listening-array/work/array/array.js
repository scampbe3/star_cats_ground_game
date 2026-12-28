import {bays,ends,floor,soffit,roof} from './layout.js'
const bone=0xfff9ed,pale=0xe7e4d8,red=0xd44326,dusk=0x6f726a,ink=0x1b2224
export function shell(kit,ivy,flowers){
 const {slab,profile,face,line,beam,group,mul}=kit
 // Bronze channels are recessed in the concrete and loop into the hall.
 function tracks(path,z,side){
   for(const off of [-.105,.105]){
     const run=(lift,d)=>path.map(([x,y])=>[x,y+off+lift,z+side*d])
     line(run(0,.024),.102,0x482d20)
     line(run(.006,.072),.055,0xee9b49,'lit')
     line(run(.026,.085),.011,0xffe397,'lit')
   }
 }
 const up=x=>11.10+x*.319
 for(const [i,z] of bays.entries()){
   group('wings')
   const w=1.08,z0=z-w,z1=z+w
   // Two stone chords are separated by a deeply recessed glass ribbon.
   // Both edges converge into the painted navigation tip.
   const top=[[-8.25,up(-8.25)],[12.35,up(12.35)],[19.8,17.13],[11.15,13.91],[-6.15,8.42],[-8.25,7.15]]
   const lower=[[-8.25,7.55],[-6.15,8.42],[-4.7,7.45],[9.54,12.21],[11.15,13.91],[19.8,17.13],[14.58,13.17],[3.98,7.22],[2.85,6.65],[-8.25,5.42]]
   profile(top,z0,z1,bone)
   profile(lower,z0,z1,bone,'shell',.73)
   profile([[-6.25,8.5],[11.37,14.11],[9.8,12.03],[-4.62,7.26]],z-.72,z+.72,0x14202a,'wall')
   for(const side of [-1,1]){
     const f=z+side*w
     const plane=(q,c,mat='shell',depth=.012)=>{
       const pts=q.map(([x,y])=>[x,y,f+side*depth])
       face(side===1?pts:pts.reverse(),c,mat)
     }
     const draw=(p,r,c,offset=.02,m='iron')=>line(p.map(([x,y])=>[x,y,f+side*offset]),r,c,m)
     const glass=(v,t)=>{
       const x=-4.7+v*14.24,y=7.45+v*4.76
       return [x+(-1.45+3.06*v)*t,y+(.97+.73*v)*t,z+side*.746]
     }
     for(let k=0;k<14;k++){
       const corners=[glass(k/14,0),glass((k+1)/14,0),glass((k+1)/14,1),glass(k/14,1)]
       if((k+2*i)%11!==3)face(side===1?corners:corners.reverse(),[0x2d4044,0x24323b,0x3e484b,0x1c272d][(k+i)%4],'wall')
       beam(glass(k/14,0),glass(k/14,1),.075,0x131c22)
       beam(glass(k/14,0),glass(k/14,1),.025,0xc79665)
     }
     draw([[-6.15,8.42],[11.15,13.91],[9.54,12.21],[-4.7,7.45],[-6.15,8.42]],.061,0x403d37)
     draw([[-8.2,up(-8.2)],[12.35,up(12.35)],[19.8,17.13],[14.58,13.17],[3.98,7.22]],.043,0x655545)
     draw([[-8.2,up(-8.2)-.092],[12.32,up(12.32)-.092],[19.45,16.98]],.035,0xffe3a1,.017,'lamp')
     // Red navigation blaze, chipped at the margins.
     plane([[13.28,14.10],[17.47,15.6],[19.28,16.86],[15.34,15.68]],0xe34120)
     draw([[13.28,14.10],[17.47,15.60],[19.28,16.86]],.024,0x782316,.047)
     for(let k=0;k<16;k++){
       const t=(k*7%17)/17,x=13.62+t*1.78,y=14.27+t*1.48
       plane([[x-.09,y-.02],[x+.05,y+.023],[x+.07,y+.101]],pale,'shell',.03)
     }
     for(const x of [-4.9,-1.35,2.41,6.19,9.99,13.4]){
       draw([[x,up(x)-.04],[x-.44,up(x)-.72]],.017,0x756758)
       draw([[x-.44,up(x)-.72],[x-.35,up(x)-.71]],.044,0x5d534a)
     }
     tracks([[-4.62,6.02],[-2.43,6.91],[-1.3,8.1],[2.14,9.22],[2.86,9.94],[6.91,11.32],[8.21,11.3],[10.32,12.08],[11.43,13.29],[13.48,14.07]],f,side)
     for(const [x,y] of [[3.82,7.56],[7.04,9.38],[9.95,11.01]]){
       draw([[x,y],[x-.64,y+.84]],.026,0x6c5d4b)
       draw([[x-.62,y+.19],[x-.51,y+.25]],.039,0x493a2a)
     }
     draw([[6.83,11.43],[7.57,12.11],[8.25,12.34]],.045,0xf0ad53,.055,'lit')
     for(const [x,y] of [[13.48,14.07],[8.25,12.34]])beam([x,y,f],[x,y,f+side*.145],.086,ink,'iron',7)
   }
   // Dark structural grooves below the cantilever, visible from the coast.
   for(const offset of [-.79,.79])beam([4,7.17,z+offset],[14.56,13.09,z+offset],.12,0x554f43)
   if(i!==3){
     for(let n=0;n<(i%2?1:2);n++){
       const x=-5.95+4.1*n+i*.32
       ivy.push([x,up(x),z1+.04,1.8+n,2.62+.19*i,'x'])
     }
   }
 }
 group('hull')
 slab(-8,5,-.42,1.27,-42,0,dusk,'wall')
 slab(-8,5,1.27,floor,-42,0,0xf9f6ec,'floor')
 // Both portals own their full 1.25 m corner returns. The long walls and
 // roof butt up to them, leaving just one exposed face at every joint.
 const front=-1.25,back=-40.75
 slab(-8,-6.84,floor,soffit,back,front,0x76736c,'wall')
 slab(3.87,5,floor,2.32,back,front,pale)
 slab(3.87,5,4.68,soffit,back,front,pale)
 slab(3.74,5.14,2.32,2.48,back,front,0x827869)
 slab(3.74,5.12,4.46,4.68,back,front,0x363936)
 for(const [l,r] of [[back,-36.9],[-5.1,front]])slab(3.87,5,2.48,4.46,l,r,pale)
 for(const [j,z] of bays.entries()){
   // Each blade transfers into a battered pier, with a recessed expansion joint.
   for(const s of [-1,1]){
     const a=z+.08*s,b=z+1.02*s
     profile([[6.01,-.36],[4.6,-.36],[4.6,8.04],[5.04,7.9],[5.32,4.7],[5.23,2.26]],Math.min(a,b),Math.max(a,b),bone)
   }
   profile([[5.78,-.32],[4.92,-.32],[4.92,7.62],[5.21,4.7],[5.10,2.25]],z-.08,z+.08,0x2c3635,'wall')
   if(j<4){
     slab(5.01,5.05,4.85,5.34,z-7.98,z-1.02,0x242e32,'wall')
     profile([[4.9,2.1],[4.9,.03],[5.52,.03],[5.1,2.1]],z-7.98,z-1.02,pale)
     slab(5.13,5.24,1.65,1.95,z-7.94,z-6.1,red)
     ivy.push([5.24,5.28,z-3.85,1.37+j*.22,2.8-j*.43,'z'])
   }
 }
 // Recessed roof lights alternate with opaque bays. The openings are real
 // so a single sun casts long pools of light onto the walking surface.
 let edge=front
 for(let j=0;j<4;j++){
   const near=-4.8-j*9,far=near-3.15
   slab(-8,5,soffit,roof,near,edge,0xafa99a,'wall')
   slab(-8,-2.25,soffit,roof,far,near,0x827e76,'wall')
   slab(3.76,5,soffit,roof,far,near,pale,'wall')
   for(const t of [near,far])slab(-2.28,3.77,soffit-.14,roof+.055,t-.062,t+.062,0x383b39)
   slab(-2.25,3.78,roof-.25,roof-.14,far+.28,far+.36,0xb4a888)
   edge=far
 }
 slab(-8,5,soffit,roof,back,edge,0xaaa398,'wall')
 // Slotted flank shell below the five blades.
 for(let j=0;j<5;j++){
   const start=-8.4*j
   profile([[5.03,4.95],[5.22,5.1],[4.41,8.46],[3.32,8.46],[3.72,7.13]],start-8.36,start-.04,bone)
 }
 for(const [z,s] of ends){
   const at=v=>z+s*v
   const cut=(q,l,r,c=bone,m='shell')=>profile(q,Math.min(at(l),at(r)),Math.max(at(l),at(r)),c,m)
   const box=(x0,x1,y0,y1,l,r,c=bone,m='shell')=>slab(x0,x1,y0,y1,Math.min(at(l),at(r)),Math.max(at(l),at(r)),c,m)
   // Recess the concrete behind the black runner to leave it exposed.
   const rebate=s>0?.06:0
   cut([[-8,1.4],[-4.15-rebate,1.4],[-4.98-rebate,5.4],[-8,5.4]],-1.25,0)
   cut([[1.47+rebate,1.4],[5,1.4],[5,5.4],[.64+rebate,5.4]],-1.25,0)
   box(-8,5,5.4+rebate,roof,-1.25,0)
   if(rebate){
     box(-8,5,5.4,5.4+rebate,-1.25,-.91)
     for(const [l,r] of [[-8,-5.25],[1.05,5]])box(l,r,5.4,5.4+rebate,-.91,0)
   }
   // The far jamb opens into the enclosed passage to the Witness Chamber.
   if(s<0)continue
   // Black recessed door runners, broken ochre accent stripes, inset threshold.
   cut([[-8.5,0],[-4.3,0],[-5.6,5.92],[-8.5,6.54]],0,.26)
   cut([[1.86,0],[5.29,0],[4.36,6.23],[.61,5.92]],0,.26)
   cut([[-8.51,6.54],[-5.6,5.92],[.61,5.92],[4.36,6.23],[4.25,7.68],[-8.51,8.34]],0,.26)
   cut([[-8.5,6.7],[4.27,6.31],[4.16,6.57],[-8.5,7.03]],.265,.28,0x645848)
   cut([[-8.49,6.51],[4.33,6.15],[4.25,6.38],[-8.48,6.81]],.28,.41,0xfff4d6)
   cut([[-8.46,7.98],[4.62,7.65],[4.62,8.09],[-8.5,8.51]],-.11,.46,bone)
   cut([[-7.83,7.4],[-6.1,7.33],[-5.68,7.89],[-7.49,7.92]],.27,.29,red)
   cut([[-8.47,-.14],[-7.28,-.14],[-7.81,2.2],[-8.43,2.03]],.26,.74,0x97856a)
   cut([[4.08,.0],[5.54,0],[4.68,5.88],[4.16,6.06]],0,.69,pale)
   for(let k=0;k<3;k++){
     const x=-5.91+k*.32
     cut([[x,7.33],[x+.16,7.33],[x+.58,7.86],[x+.42,7.86]],.27,.29,0x554e43)
   }
   for(let i=0;i<2;i++){
     const a=i?1.47:-4.15,b=i?1:-1
     cut([[a,1.4],[a-.83,5.4],[a-.83+b*.44,5.4],[a+b*.44,1.4]],-.94,.32,0x3a3830,'wall')
     cut([[a,1.4],[a-.83,5.4],[a-.83+b*.09,5.4],[a+b*.09,1.4]],.32,.35,0xbca476)
     cut([[a+.5*b,1.4],[a-.44+.5*b,3.55],[a-.44+.67*b,3.55],[a+.67*b,1.4]],.268,.28,red)
   }
   box(-5.25,1.05,5.4,5.87,-.91,.33,0x332f2c,'wall')
   box(-3.6,-.86,5.52,5.62,.34,.36,0xffd384,'lamp')
   box(2.12,3.94,2.16,3.68,.26,.33,0x45423b,'wall')
   for(let i=0;i<10;i++)box(2.2,3.86,2.2+i*.145,2.26+i*.145,.34,.42,0x787567)
   for(let j=0;j<8;j++){
     const h=floor*(8-j)/8
     box(-4,1,-.19,h,j*.5,(j+1)*.5,j%2?pale:bone,'floor')
     box(-4,1,h-.065,h-.04,(j+1)*.5,(j+1)*.5+.013,0x857865)
     for(const x of [-4.38,1])box(x,x+.38,-.25,h+.21,j*.5,(j+1)*.5,pale)
   }
   for(const x of [-7.2,3.34]){
     ivy.push([x,x<0?8.39:8.16,at(.51),x<0?2.86:1.64,x<0?3.91:2.62,'x',-.03])
     flowers.push([x,.04,at(.55),1.18])
   }
 }
}
