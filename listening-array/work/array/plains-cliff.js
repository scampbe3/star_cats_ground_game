// Water Gate side of the plains. Heights and the vegetation line share
// this profile, so the grass stops on the actual outcrops. All distances
// are metres. Positive depth runs from the meadow toward the sea.
const {cos,sin,min,max}=Math
export function smooth(a,b,x){
 const t=min(1,max(0,(x-a)/(b-a)))
 return t*t*(3-2*t)
}

// Keep the eastern end against the headwall at the Tide Lens. The new
// shoreline sweeps away from it in a broad arc, then follows the fields.
export function escarpment(x){
 const d=-x-44,open=smooth(0,75,d)
 const bay=39+4.4*sin(d*.036)+2.2*cos(d*.083)
 return 22.72-63*open+open*(3.5*sin(.090*d)+3.1*cos(.056*d)+1.6*sin(.183*d))+
   smooth(257,347,d)*(-6+4.7*sin(.044*d))-bay*smooth(12,96,d)
}

export function ridge(x,z,toe){
 const depth=toe-z
 if(depth< -30||x> -41)return 0
 return smooth(41,48,-x)*limestone(x,z,depth)
}

// The first bed rounds the end of the hall cliff. Carry it under the
// cliff on one side and feather it into the bank above the pass on the other.
export function passShoulder(x,z){
 if(x>=-34||x<=-52||z<=5||z>=27)return 0
 const toe=26.3+.56*cos(.64*x)+.12*sin(1.81*x)
 return smooth(34,40,-x)*smooth(52,47,-x)*smooth(5,9,z)*smooth(toe,18.8,z)
}

export function limestone(x,z,depth){
 // Broad grass banks climb into alternating saddles and short scarps.
 // Let one course of stone run out before the next one breaks through.
 const saddle=sin(.071*x+.8*cos(.043*x))+.55*cos(.153*x)+.27*sin(.278*x)
 const shelf=3.05+1.22*sin(.103*x)+.63*sin(.26*x)
 const bank=shelf*smooth(-24+4*cos(.125*x),3,depth)
 const seam=.91*sin(.45*x)+.46*cos(1.14*x)+.21*sin(2.35*x)
 const first=smooth(-2.5+1.6*sin(.14*x)+seam,5.7+.5*seam,depth)
 const second=smooth(6+1.8*cos(.22*x)-seam,15+seam,depth)
 const grit=.18*sin(x*1.65+z*.45)+.23*cos(x*.72-z*.65)
 const shoulder=3.8+1.93*cos(.116*x)+.78*sin(.36*x)
 const crown=4.4+2.54*saddle+.63*cos(.64*x)
 const lip=.53*smooth(1.1,2.2,depth-seam)*smooth(7,3.4,depth-seam)
 const ledge=.67*smooth(10,11.6,depth+.8*seam)*smooth(16,12,depth+.8*seam)
 return bank+first*(shoulder+grit)+second*crown+lip+ledge
}

// Shade the exposed seams between grassy shelves. Use the mesh slope
// for the stone itself, including the far side at the waterline.
export function exposure(x,z){
 if(z>30&&x< -35&&x> -811){
   const depth=channelDepth(x,z)
   return seams(x-63,-z,depth)*channelWeight(-x)
 }
 const seam=x> -44?0:seams(x,z,escarpment(x)-z)*smooth(660,560,-x)
 return max(seam,passShoulder(x,z))
}
export function seams(x,z,depth){
 if(depth< -6||depth>19)return 0
 const band=.48*cos(.117*x)+.31*sin(.33*x)+.22*cos(x*1.037+z*.24)
 const face=depth+1.44*sin(x*.4)+.6*cos(x*1.22)
 const low=smooth(-4,1,face)*smooth(8,4,face)*smooth(-.66,.28,band)
 const high=smooth(3,9,face)*smooth(18,12,face)*smooth(-.86,.34,sin(.071*x+.8*cos(.043*x))+.62*cos(.153*x)+.44*band)
 return max(low,high)
}

// Positive survey Z faces the stadium. Make room for the slopes on
// this side of the trail, including the narrow stretch behind the barns.
// The first stretch below the stairs keeps the original beach contour.
export function channelShore(x){
 const s=-x,d=s-25
 const beach=69+32*smooth(18,0,d)+smooth(13,94,d)*(6+6*cos(d*.091)+3*sin(d*.18)+1.31*cos(.45*d))
 if(s<=32||s>=816)return beach
 const coast=80+3.2*cos(.075*d)+2.1*sin(.142*d)+1.3*cos(.246*d)
 const room=max(smooth(32,48,s)*smooth(93,68,s),smooth(121,147,s)*smooth(191,164,s),smooth(346,394,s)*smooth(565,533,s))
 const bay=coast+(88+1.65*sin(.11*s)+.96*cos(.227*s)-coast)*room
 return beach+(bay-beach)*smooth(32,50,s)*smooth(816,766,s)
}

const channelWeight=s=>smooth(34,53,s)*smooth(811,730,s)
function channelDepth(x,z,shore=channelShore(x)){
 const s=-x
 const clear=max(smooth(75,52,s),smooth(122,146,s)*smooth(191,166,s),
   smooth(341,390,s)*smooth(573,536,s))
 const apron=42.5+1.85*cos(.057*s)
 const start=apron+(56.5-apron)*clear
 return 30*(z-start)/(shore-10.5-start)-14
}

// Use the same two limestone courses as the Water Gate bank, offset
// along the trail so the saddles and seams don't mirror one another.
export function channelHill(x,z,base,shore){
 if(z<37||x>=-35||x<=-811)return base
 const depth=channelDepth(x,z,shore)
 if(depth<=-14)return base
 const bed=8.6+1.3*smooth(67,104,-x)
 const lift=max(0,bed-base)*smooth(-12,14,depth)
 const stand=smooth(152,196,-x)*smooth(382,337,-x)
 const screen=(19.25+.63*cos(x*.24)+.31*sin(x*.61)-base)*smooth(-13,15,depth)*stand
 const relief=max(limestone(x-63,-z,depth)+lift,screen)
 // Round the higher tufts of grass into the skyline.
 const shoulder=21.1+.63*cos(x*.21+z*.33)-base
 const rise=relief<shoulder?relief:shoulder+3*(1-Math.exp((shoulder-relief)/3))
 return base+rise*smooth(-14,-3,depth)*channelWeight(-x)
}
