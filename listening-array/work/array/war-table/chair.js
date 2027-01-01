import {toolkit} from '../crosscut/kit.js'

// Centred on the map axis. Local -Z looks out over the plotting desk.
const centre=19.54, arm=.724, seat=.71, crown=2.98, rake=.146
const spine=.389, shoulder=.638, pitch=.51
const baseX=.552, baseZ=.54, baseOffset=.01, baseTop=.37, taper=.068/baseTop

export function chairSolids(block,deck){
 const part=(x,w,y,h,z0,z1,cuts=[])=>block(x-w,x+w,deck+y,deck+h,centre+z0,centre+z1,cuts,'deck')
 const inset=taper*(deck+baseTop)
 part(0,baseX,0,baseTop,baseOffset-baseZ,baseOffset+baseZ,[-1,1].flatMap(s=>[
   [s,-taper,0,baseX-inset],[0,-taper,s,baseZ-inset+s*(centre+baseOffset)]
 ]))
 part(0,.577,baseTop,seat,-.662,.574)
 for(const s of [-1,1])part(s*arm,.151,.82,1.026,-.823,.559)
 // Cut the peak and the two raked faces from the same profile as the shell.
 const back=centre+spine-rake*deck
 part(0,shoulder,.31,crown,spine,spine+crown*rake+.19,[
   [0,rake,-1,-back+.017],[0,-rake,1,back+.19],
   [pitch,1,0,deck+crown],[-pitch,1,0,deck+crown]
 ])
 part(0,.42,seat,2.02,spine-.17,spine+2.02*rake,[[0,rake,-1,-back+.17]])
}

export function commandChair({T,arch,mat,shadow},deck){
 const root=new T.Group(),back=new T.Group()
 root.name='Crosscut · Obelisk'
 root.position.set(0,deck,centre)
 arch.add(root)
 root.add(back)
 back.matrixAutoUpdate=false
 back.matrix.makeShear(0,0,0,rake,0,0).setPosition(0,0,spine)
 const {poly,flare}=toolkit(root,mat),plate=toolkit(back,mat).poly
 const gold=new T.MeshPhongMaterial({color:0xda9244,specular:0xffdfa0,shininess:23,emissive:0x542709,flatShading:true})
 const hide=new T.MeshPhongMaterial({color:0x932927,specular:0x875643,shininess:16,flatShading:true})
 // Side profiles are drawn in fore-aft distance and height.
 function side(x,width,pts,m,r=.012){
   const o=poly(pts.map(([z,y])=>[-z,y]),x-width/2,x+width/2,m,r)
   o.rotation.y=Math.PI/2
 }
 function bar(x,y,z,w,h,d,m,r=.006){
   return poly([[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]],z-d/2,z+d/2,m,r)
 }
 // Inset all four faces towards the floor, retaining the bevel at the foot.
 const bevel=.022
 const base=bar(0,bevel,baseOffset,2*(baseX-bevel),baseTop,2*baseZ,'side',bevel).geometry
 const p=base.attributes.position
 for(let i=0;i<p.count;i++){
   const inset=taper*Math.max(0,baseTop-p.getY(i))
   const x=p.getX(i),z=p.getZ(i)
   p.setX(i,x-Math.sign(x)*inset)
   p.setZ(i,z-Math.sign(z-baseOffset)*inset)
 }
 base.computeVertexNormals()
 side(0,1.156,[[-.67,.45],[-.6,.37],[.56,.37],[.56,.54],[-.67,.54]],'seal')
 const pad=[[-.66,.522],[-.68,.55],[-.68,.628],[-.664,.668],[-.63,.69],[-.568,seat-.008],[.41,.673],[.437,.53]]
 for(let i=-1;i<=1;i++)side(.38*i,.377,pad,hide,.009)

 // Shield back, with a bronze ridge wrapping over its peak onto the rear.
 const top=crown-shoulder*pitch
 const shell=[[-.625,.27],[.625,.27],[shoulder,top],[0,crown],[-shoulder,top]]
 plate(shell,0,.181,'seal',.016)
 for(const s of [-1,1]){
   const facet=(pts,f,b,m,r=.004)=>plate(pts.map(([x,y])=>[x*s,y]),f,b,m,r)
   const face=[[.048,2.19],[.395,1.912],[.395,1.69],[.57,1.048],[.608,top-.019],[.048,crown-.049]]
   facet(face,-.026,.004,'side',.009)
   facet([[.054,.45],[.57,.446],[.604,top-.041],[.054,crown-.074]],.177,.201,'side')
   facet([[0,crown-.025],[shoulder,top-.025],[shoulder,top+.013],[0,crown+.013]],-.032,.206,gold)
   facet([[0,crown+.005],[shoulder,top+.005],[shoulder,top+.018],[0,crown+.018]],-.034,.021,'bronze',.002)
   facet([[.419,.69],[.359,1.711],[.395,1.736],[.619,.91],[.619,.579]],-.073,.017,'metal',.012)
   facet([[0,2.12],[.341,1.852],[.341,1.684],[.388,1.684],[.388,1.883],[.036,2.166],
     [.036,crown-.016],[0,crown+.004]],-.056,-.012,gold)
 }
 plate([[-.009,2.17],[.009,2.17],[.009,crown],[-.009,crown]],-.062,0,'bronze',.002)
 plate([[-.024,.47],[.024,.47],[.024,crown],[-.024,crown]],.171,.211,gold,.005)
 plate([[-.426,.606],[.426,.606],[.316,1.684],[-.316,1.684]],-.088,.012,'deep')
 for(let i=-2;i<=2;i++){
   const l=i-.41,r=i+.41
   plate([[l*.171,.647],[r*.171,.647],[r*.124,1.643],[l*.124,1.643]],-.16,-.072,hide,.01)
 }
 plate([[-.278,1.706],[.278,1.706],[.29,1.886],[.161,2.008],[-.161,2.008],[-.29,1.886]],-.181,-.012,hide,.034)

 for(const s of [-1,1]){
   const x=s*arm
   side(x,.282,[[-.789,.844],[.539,.844],[.539,1.002],[-.746,1.002]],'seal')
   bar(x,.978,-.127,.298,.023,1.31,gold)
   bar(x,1.002,-.114,.268,.018,1.26,'side')
   side(x,.297,[[-.819,.836],[-.688,.836],[-.688,1.017],[-.774,1.017]],gold)
   bar(x,.889,-.808,.179,.061,.027,'copper',.003)
   bar(x,.902,-.827,.146,.034,.013,'light',.002)
   bar(x,.911,-.835,.118,.016,.006,'white',.001)
   flare(x,.919,-.844,.59,.344,0xff730e,.68)
 }
 shadow(0,deck,centre,3.57,3.16,0,.95)
 shadow(0,deck,centre,2.18,2.19,0,.98)
}
