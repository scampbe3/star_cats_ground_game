import {hatch} from './doors.js'

// All dimensions below are relative to the lower gallery. The open food
// hatch and the foot of the stairs share one uninterrupted tiled floor.
const up=3.6, east=-22, west=-58, north=-16, south=43
const pair=[-1,1], turn=Math.PI/2

function mass(room,a,b,c,d,y,t,m='wall',kind){
 room.box((a+b)/2,(y+t)/2,(c+d)/2,b-a,t-y,d-c,m)
 room.solid(a,b,y,t,c,d,kind)
}
function deck(room,a,b,c,d,y){
 mass(room,a,b,c,d,y-.32,y,'floor','deck')
 const nx=Math.round((b-a)/1.5),nz=Math.round((d-c)/1.5)
 for(let i=1;i<nx;i++)room.box(a+(b-a)*i/nx,y+.002,(c+d)/2,.013,.004,d-c,'seal')
 for(let i=1;i<nz;i++)room.box((a+b)/2,y+.002,c+(d-c)*i/nz,b-a,.004,.013,'seal')
}
function lamp(room,x,y,z,w){
 room.box(x,y,z,w+.18,.135,.47,'graphite')
 room.box(x,y-.072,z,w,.032,.33,'light')
 room.box(x,y-.09,z,w-.07,.012,.2,'white')
 room.flare(x,y-.13,z,w*1.6,1.48,0xff8027,.4,true)
}
function signal(room,x,y,z){
 room.box(x,y,z,.29,.97,.122,'graphite')
 room.box(x,y,z+.068,.105,.696,.046,'light')
 room.flare(x,y,z+.108,1.18,1.92,0xff7925,.36)
}
// A sloping canopy, its projecting lip and the band of clerestory glazing
// above it share the same profiles and enamel as the main cabin rows.
function eave(room,w,h){
 const {poly,box}=room
 const n=Math.max(2,Math.round(w/2.2)),pitch=w/n
 box(0,h-.11,.49,w,.21,1.08,'seal')
 for(let i=0;i<n;i++){
   const x=-w/2+(i+.5)*pitch
   const o=poly([[1.27,h],[1.25,h+.18],[-.04,h+1.32],[-.26,h+1.32],[-.26,h]],-x-pitch/2+.014,-x+pitch/2-.014,'wine',.007)
   o.rotation.y=-turn
   box(x,h+.722,.627,pitch-.037,.066,1.66,'red').rotation.x=.72
 }
 box(0,h+1.34,.025,w,.092,.24,'blade')
 box(0,h+.028,1.278,w,.056,.027,'copper')
}
function glazing(room,w,h,n){
 const {box,flare}=room
 box(0,h,.029,w,1.33,.24,'graphite')
 const step=(w-.32)/n
 for(let i=0;i<n;i++){
   const x=step*(i-(n-1)*.5),a=i%3
   box(x,h,.149,step-.087,1.073,.057,'tint')
   box(x,h-.24,.18,step-.105,.506,.028,'window')
   box(x,h+.27,.181,step*(.42+.07*a),.04,.033,'filament')
   box(x+.14,h-.436,.204,step*.46,.17+a*.048,.02,'case')
   flare(x,h-.145,.225,step*1.44,1.32,0xff721b,.34)
 }
 for(const s of pair)box(0,h+s*.651,.151,w+.09,.111,.127,'metal')
 box(0,h-.622,.224,w,.034,.035,'copper')
}
// The ration counter is recessed, with separate dispensing cavities,
// indicator bars, a return chute, and a stack of stamped trays.
function galley(r){
 const {box,poly,flare,shadow}=r
 mass(r,-5.25,5.25,-6.8,-1.86,-.03,6.97)
 mass(r,-5.25,5.25,-1.86,0,3.38,6.97,'side')
 for(const s of pair){
   mass(r,s<0?-5.25:4.24,s<0?-4.24:5.25,-1.86,.09,0,3.38,'metal')
   box(s*4.73,1.81,.128,.91,3.19,.16,'seal')
   for(let i=0;i<11;i++)box(s*4.73,.387+i*.283,.21,.813,.263,.123,'wine').rotation.x=-.094
   box(s*4.27,1.74,.251,.042,3.31,.044,'copper')
   box(s*4.86,.145,.23,1.086,.29,.417,'graphite')
 }
 mass(r,-4.28,4.28,-1.86,.305,0,.19,'metal','deck')
 box(0,.104,.318,8.53,.143,.042,'seal')
 box(0,.187,.328,8.55,.019,.042,'copper')
 mass(r,-4.238,4.238,-1.84,-.875,.19,1.01,'side')
 mass(r,-4.23,4.23,-1.56,.078,1.01,1.121,'alloy')
 box(0,1.031,.078,8.46,.033,.025,'copper')
 for(let i=-3;i<=3;i+=2){
   const p=poly([[-.87,.31],[-.87,1.01],[-.162,1.01]],i-.06,i+.06,'graphite',.01)
   p.rotation.y=-turn
   lamp(r,i,3.355,-.677,1.42)
 }
 for(let i=-1;i<=1;i++)box(.16*i,3.839,.035,.088,.259,.043,'light')
 flare(0,3.84,.126,1.47,.85,0xff761d,.51)
 for(let i=0;i<4;i++){
   const x=-1.875+i*1.513
   box(x,2.126,-1.327,1.493,1.986,1.115,'graphite')
   box(x,2.532,-.768,1.447,1.075,.163,i%2?'metal':'locker')
   for(let j=-1;j<=1;j++)box(x+.125*j,2.34,-.677,.065,.181,.043,'light')
   flare(x,2.34,-.629,.97,.77,0xff8929,.42)
   box(x,1.633,-.799,1.301,.819,.125,'metal')
   box(x,1.627,-.729,1.066,.668,.041,'deep')
   for(const s of pair)box(x+.578*s,1.625,-.65,.075,.731,.24,'blade')
   box(x,1.3,-.593,1.219,.068,.46,'alloy')
   box(x,1.918,-.604,.924,.032,.049,'ember')
 }
 box(-3.429,2.087,-1.241,1.472,1.92,1.113,'seal')
 box(-3.427,2.112,-.677,1.371,1.8,.109,'blade')
 box(-3.429,2.281,-.613,1.117,.58,.073,'deep')
 box(-3.429,2.347,-.565,1.047,.431,.051,'metal').rotation.x=-.3
 box(-3.429,1.976,-.508,1.118,.056,.252,'alloy')
 for(let i=0;i<8;i++){
   const x=-2.862+.008*Math.cos(i),h=1.145+i*.045
   box(x,h,-.311,.753,.037,.451,i%2?'alloy':'edge')
   box(x,h+.013,-.083,.765,.014,.022,'bronze')
 }
 for(const x of [-3.65,3.65]){
   box(x,.105,.351,.69,.091,.032,'light')
   flare(x,.053,.65,2.65,2.14,0xff8329,.28,true)
 }
 eave(r,10.77,4.215)
 glazing(r,9.43,6.24,6)
 box(0,6.98,-3.37,10.84,.26,7.1,'blade')
 shadow(0,0,.211,14.1,3.07)
 // Broad pools in front of the hatch keep point reflections off its
 // satin doors. A warm strip along the toe of the counter picks up trays.
 r.point(-2.12,3.07,1.31,6.85,6.1,0xffb76b)
 r.point(2.12,3.07,1.31,6.85,6.1,0xffb76b)
 box(0,.958,-.78,8.4,.048,.039,'ember')
 for(let i=0;i<4;i++){
   const x=-1.875+i*1.513
   box(x,2.813,-.673,.813,.139,.035,'graphite')
   for(let k=-1;k<=1;k++)box(x+k*.218,2.813,-.644,.157,.034,.018,'edge')
   box(x,1.332,-.634,.924,.021,.045,'copper')
 }
}

function stairs(room){
 const {box,solid,ramp,local,flare,shadow}=room
 const h=.2,n=18,d=6/n
 for(let i=0;i<n;i++){
   const y=h*(i+.5),z=22-(i+.5)*d
   box(-30,y/2,z,5.6,y,d+.001,'side')
   box(-30,y-.023,z,5.618,.046,d+.002,'floor')
   box(-30,y-.013,z+d/2,5.64,.029,.031,'copper')
 }
 ramp(-32.8,-27.2,16,22,up,0)
 for(const s of pair){
   const x=-30+s*2.823
   const rim=local(x,0,0,turn)
   rim.poly([[-22,0],[-22,.36],[-16,3.96],[-15.73,3.96],[-15.73,0]],-.178,.178,'blade',.012)
   rim.poly([[-22,.392],[-16,3.992],[-15.73,3.992],[-15.73,3.94],[-16,3.94],[-22,.34]],-.19,.19,'bronze',.008)
   for(let i=0;i<n;i++)solid(x-.18,x+.18,0,h*(i+1)+.36,22-d*(i+1),22-d*i)
   for(const [z,y] of [[21.94,0],[15.84,up]]){
     const b=local(x,y,z)
     b.poly([[-.31,0],[.31,0],[.31,.37],[.225,1.17],[-.225,1.17],[-.31,.37]],-.27,.27,'metal',.021)
     b.box(0,.701,.274,.312,.796,.072,'seal')
     b.box(0,.751,.323,.164,.584,.043,'light')
     b.box(0,.203,.26,.622,.064,.081,'copper')
     b.flare(0,.749,.392,1.09,1.61,0xff6d19,.41)
     b.solid(-.31,.31,0,1.17,-.27,.31)
   }
 }
 shadow(-30,0,22.13,8.35,.911)
 flare(-30,.016,22.68,5.64,2.5,0xffab5a,.14,true)
 room.point(-29.86,4.88,19.24,16,9.31,0xffc482)
}

function post(room){
 const {box,solid,local}=room
 // The lower street runs past the post beneath the overhead crossing.
 mass(room,-34,-22,-16,16,-.09,up-.32,'side')
 deck(room,-34,-22,-16,16,up)
 mass(room,-34,-33.59,-16,12.41,up,12.7)
 mass(room,-34,-22,-16,-15.55,up,12.7)
 mass(room,-34,-31.9,11.97,12.41,up,7.92)
 mass(room,-28.1,-22,11.97,12.41,up,7.92)
 mass(room,-31.9,-28.1,11.97,12.41,6.84,7.92)
 mass(room,-34,-22,-16,12.41,7.92,8.24,'roof')
 const front=local(-30,up,12.41)
 hatch(front,3.8,3.24,true)
 eave(local(-28,up,12.41),11.99,4.31)
 mass(room,-34,-22,-15.6,12.41,8.24,12.66,'side')
 glazing(local(-28,0,12.41),10.42,10.24,7)
 box(-28.095,12.62,-1.4,12.19,.36,28.08,'metal')
 box(-28.8,13.74,2.8,7.32,2.16,11.66,'wall')
 glazing(local(-28.8,0,8.63),6.3,13.91,4)
 for(const s of pair){
   const b=local(-30+s*2.37,up,12.415)
   b.box(0,2.05,.087,.35,4.1,.215,'blade')
   signal(b,0,1.66,.239)
   b.solid(-.18,.18,0,4.08,0,.34)
 }
 // Armoured hillside on either side of the ascent. The sloping left
 // return is visible from the service lane and carries a pair of vents.
 const left=local(-34,0,0,-turn)
 left.poly([[11.98,0],[21.83,0],[15.6,7.56],[11.98,7.56]],-1.02,.06,'side')
 left.poly([[10.04,4.43],[17.99,4.43],[15.52,7.41],[10.04,7.41]],.077,.14,'wine')
 // Inboard face of the retaining plate, following the rake of the steps.
 left.poly([[14,4.78],[17.97,4.78],[15.75,7.42],[14,7.42]],-1.064,-1.016,'wine')
 left.beam([14,4.76,-1.061],[17.93,4.76,-1.061],.04,.04,'copper')
 left.box(14.05,4.39,.129,8,.05,.058,'copper')
 for(let i=2;i<12;i++)left.solid(10+i,11+i,0,Math.min(7.56,(12-i)*1.22),-1.02,.069)
 for(const u of [12.27,15.32]){
   left.box(u,2.99,.094,2.41,.913,.081,'graphite')
   for(let i=-2;i<=2;i++)left.box(u,2.99+i*.147,.163,2.27,.073,.147,'metal').rotation.x=-.23
 }
 const slope=local(-27,0,0,-turn)
 slope.poly([[12,0],[22,0],[22,4.36],[15.6,7.56],[12,7.56]],-5,0,'wall',0)
 slope.poly([[12.41,6.61],[15.61,6.61],[22,3.42],[22,4.33],[15.61,7.53],[12.41,7.53]],.014,.111,'wine')
 slope.beam([12.41,6.6,.106],[15.61,6.6,.106],.043,.05,'copper')
 slope.beam([15.61,6.6,.106],[22,3.41,.106],.043,.05,'copper')
 for(const x of [16.13,19.04]){
   slope.box(x,2.818,.017,2.51,.821,.097,'graphite')
   for(let i=0;i<4;i++)slope.box(x,2.564+.167*i,.075,2.37,.095,.12,'blade').rotation.x=-.21
 }
 solid(-27,-22,0,7.56,12,22)
 box(-24.5,3.11,22.02,4.96,.12,.152,'copper')
 box(-24.5,2.69,22.04,4.96,.643,.13,'wine')
 // Recessed water station.
 const water=local(-25.45,0,22)
 mass(water,-.44,.44,0,.415,0,2.03,'locker')
 water.box(0,1.42,.42,.633,.725,.078,'deep')
 water.box(0,1.91,.416,.472,.073,.036,'light')
 water.box(0,.994,.59,.9,.159,.537,'alloy')
 water.box(0,1.073,.59,.716,.018,.378,'graphite')
 water.box(0,1.68,.552,.13,.19,.19,'alloy')
 water.solid(-.45,.45,.854,1.11,.37,.866)
 // Hard hull bench between the kiosk and stairs.
 const seat=local(-34.88,0,19.35,-turn)
 seat.box(0,.49,.011,2.95,.123,.66,'edge')
 seat.box(0,.823,-.262,2.96,.5,.127,'blade').rotation.x=-.16
 for(const s of pair)seat.box(s*1.09,.24,.03,.141,.48,.52,'seal')
 seat.solid(-1.47,1.47,0,1.08,-.43,.351)
 seat.shadow(0,0,.095,3.793,1.48)
 room.point(-30,6.78,13.31,8.5,6.48)
}

function duty(room){
 const {box,local,point}=room
 for(const z of [9,4,-1,-6,-11]){
   box(-27.84,7.84,z,11.58,.24,.73,'side')
   lamp(room,-29.02,7.67,z,3.38)
   for(const s of pair){
     const x=-28+5.51*s
     box(x,5.69,z,.246,4.18,.4,'blade')
     box(x-s*.13,5.73,z,.049,.873,.115,'ember')
     room.beam([x,6.65,z],[x-s*1.26,7.84,z],.252,.39,'metal')
   }
 }
 // Stop the skirting on either side of the upper passage.
 for(const [x,a,b] of [[-33.48,-15.164,11.644],[-22.49,-15.164,-11.91],[-22.49,-7.79,11.644]]){
   box(x,3.77,(a+b)/2,.11,.327,b-a,'metal')
   box(x,3.95,(a+b)/2,.111,.028,b-a,'copper')
 }
 const desk=local(-25.95,up,4.5)
 mass(desk,-1.77,1.77,-.592,.59,0,1.12,'graphite')
 desk.box(0,.673,.593,3.33,.727,.058,'wine')
 desk.box(0,1.121,0,3.79,.105,1.31,'alloy')
 desk.box(0,1.178,0,3.67,.028,1.22,'blade')
 desk.box(0,1.46,-.072,1.72,.67,.169,'seal').rotation.x=-.25
 for(let i=-2;i<=2;i++){
   for(const x of [-.375,.4]){
     desk.box(x,1.49+i*.088,.033-i*.022,.434+.111*Math.sin(i+x),.021,.036,i===1?'light':'bronze')
   }
 }
 for(const i of [-1,0,1])desk.box(i*.135,.681,.649,.065,.207,.037,'light')
 desk.shadow(0,0,.165,5.2,3.43)
 // Flush armour panels behind the duty station.
 for(let i=0;i<3;i++){
   const wall=local(-22.41,up,3.4+2.77*i,-turn)
   wall.box(0,2.04,.004,2.71,3.15,.052,'metal')
   wall.box(0,2.04,.039,2.61,3.04,.048,'side')
   wall.box(0,2.78,.077,2.59,.51,.039,'wine')
   for(let k=0;k<3;k++)wall.box(0,1.04+.109*k,.078,1.91,.061,.041,'graphite')
 }
 for(let i=0;i<6;i++){
   const b=local(-22.55,up,-5.42+i*1.23,-turn)
   mass(b,-.6,.6,-.19,.435,0,2.96,'metal')
   b.box(0,1.51,.453,1.08,2.682,.076,i%2?'console':'locker')
   b.box(.34,1.37,.523,.062,.413,.08,'bronze')
   for(let j=0;j<4;j++)b.box(0,2.22+j*.105,.495,.737,.047,.061,'seal')
 }
 for(let j=0;j<5;j++){
   const x=-32.5+2.27*j
   box(x,5.83,-15.48,2.207,3.31,.19,'metal')
   box(x,5.93,-15.36,2.017,2.78,.065,'side')
   box(x,5.02,-15.317,2.169,.41,.078,'wine')
 }
 const board=local(-33.56,up,-4.4,turn)
 board.box(0,2.12,.039,6.4,2.18,.108,'metal')
 board.box(0,2.12,.109,6.17,2,.09,'deep')
 for(let i=0;i<10;i++)for(let j=0;j<4;j++)
   board.box(-2.73+i*.6,1.47+j*.42,.186,.384,.213,.036,(j*3+i)%6?'copper':'ember')
 point(-26.42,6.8,5.3,12,8.4)
 point(-30.17,6.46,-2.39,9,7.8)
 point(-29,6.58,-9.3,10,8.6)
}

// The upper watch passage only crosses the lane. Its windows are inset
// in two armoured sills and the short underside bays light the bend below.
function watch(room){
 const p=room.local(-38.69,0,9.44)
 mass(p,-5.37,5.37,-1.56,1.56,8.17,10.83,'roof')
 for(const s of pair){
   const face=p.local(0,0,1.56*s,s<0?Math.PI:0)
   glazing(face,10.61,9.81,7)
   for(let i=-1;i<=1;i++)face.poly([[-1.7,8.38],[1.31,8.38],[1.71,8.962],[-1.27,8.962]]
     .map(([x,y])=>[x+3.46*i,y]),.004,.078,'wine',.01)
   face.box(0,10.71,.059,10.74,.16,.259,'metal')
   p.box(s*5.1,8.13,0,.81,1.45,3.44,'wall')
 }
 lamp(p,0,8.11,0,3.16)
}
function street(r){
 const {box,local,shadow}=r
 function store(x,a,b,h,door){
   const side=local(x,0,(a+b)/2,turn)
   const w=b-a
   mass(r,west,x,a,b,-.14,h)
   side.box(0,.29,.081,w,.544,.197,'metal')
   side.box(0,.56,.172,w,.033,.065,'copper')
   if(door)hatch(side.local(0,0,.207),2.4,2.88)
   for(const s of pair){
     const u=s*(w/2-.33)
     side.box(u,2.027,.152,.383,4.052,.333,'blade')
     signal(side,u,1.917,.343)
     side.solid(u-.19,u+.19,0,4.047,0,.39)
   }
   eave(side,w-.019,4.07)
   glazing(side,w-.59,6.172,Math.round(w/1.49))
   side.box(0,6.996,.047,w,.221,.342,'blade')
   if(h>9){
     side.box(0,h-.531,.072,w-.64,.238,.15,'deep')
     side.box(0,h-.531,.161,w*.42,.111,.038,'window')
     side.box(0,h,-3.15,w+.45,.38,6.79,'metal')
     side.box(0,h+.59,-3.31,w*.644,1.01,4.75,'wall')
   }
   side.shadow(0,0,.28,w*1.4,2.16)
 }
 store(-40.84,-15.5,-4,9.8,true)
 store(-42.74,-4,5.12,8.95,true)
 store(-43.82,5.12,16.35,12.16,true)
 // Service district rear frontage, also visible when returning to the tunnel.
 store(-44.5,26.85,36,9.83,true)
 store(-42.34,36,42.8,8.25,false)
 mass(r,-58,-48.38,16.35,26.85,-.2,8.3)
 galley(local(-41.6,0,21.6,turn))
 for(const [a,b,x] of [[-15.55,-8,-36.61],[-8,-1.44,-35.74],[-1.44,6,-36.12],[6,11.86,-34.2]]){
   const h=x===-34.2?11:7.74
   const side=local(x,0,(a+b)/2,-turn)
   mass(r,x,-33.94,a,b,0,h,'side')
   side.box(0,3.66,.025,b-a-.226,.99,.154,'wine')
   side.box(0,4.23,.025,b-a-.226,.068,.167,'copper')
   glazing(side,b-a-.79,h-1.107,4)
   if(x!==-34.2)hatch(side.local(0,0,.095),2.33,2.68)
 }
 const end=local(-38.88,0,-15.45)
 hatch(end,2.5,2.86)
 end.box(0,4.13,.16,4.62,.49,.394,'wine')
 for(const x of [-40,-37.6]){
   box(x,4.65,-15.46,.64,.072,.139,'light')
   box(x,5.32,-15.39,.4,1.164,.325,'metal')
 }
 // Inlaid wayfinding turns, tracked through the lower lane.
 const line=[[-22,28.88],[-32.61,28.88],[-34.12,27.37],[-38.61,27.37],[-39.75,26.23],[-39.75,16.98],[-40.8,15.93],[-40.8,-2.6],[-39.94,-3.46],[-39.94,-15.45]]
 for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i]
   r.beam([x,.007,z],[u,.007,v],.059,.009,'copper')
   if(i%2){
     r.beam([x+.05*(u-x),.012,z+.05*(v-z)],[x+.13*(u-x),.012,z+.13*(v-z)],.06,.009,'light')
   }
 }
 for(let j=0;j<5;j++){
   const z=-12+6.2*j
   box(-38.65,.013,z,.953,.024,.134,'seal')
   box(-38.65,.027,z,.86,.012,.076,'ember')
   r.flare(-38.65,.049,z,1.88,.983,0xff7728,.27,true)
 }
 shadow(-38.83,0,9.43,14,6,.04,.73)
 // A roofline visible past the cabin wings from the captain’s window.
 const rear=local(-33.1,0,42.52,Math.PI)
 for(let i=-1;i<=1;i++){
   const x=i*6.94
   const bay=rear.local(x,0,.39)
   mass(bay,-3.46,3.46,-.46,2.21,0,7.69,'wall')
   const facade=bay.local(0,0,2.21)
   hatch(facade.local(0,0,.095),2.84,2.94)
   eave(facade,6.89,4.03)
   glazing(facade,6.6,6.34,4)
   bay.box(0,7.63,.83,6.92,.29,3.26,'blade')
 }
 rear.box(0,11.5,.52,14,7.748,1.64,'side')
 glazing(rear.local(0,0,1.34),13.797,13.48,8)
 rear.box(0,15.46,.56,14.6,.311,1.927,'blade')
 for(const s of pair)rear.box(.67*s,15.18,1.44,.772,.114,.145,'light')
 // Rear vents and a recessed strip face the arrival balcony.
 const back=local(-33.1,0,43)
 back.box(0,13.8,.16,13.69,2.48,.36,'blade')
 back.box(0,13.84,.369,13.28,1.9,.13,'graphite')
 for(let k=-2;k<=2;k++){
   for(let j=-1;j<=1;j++)back.box(2.592*k,13.84+j*.388,.558,2.398,.19,.29,'metal')
 }
 for(const s of pair){
   back.box(s*6.91,10.95,.26,.49,9.14,.65,'metal')
   back.box(s*6.91,13.9,.638,.145,1.07,.125,'ember')
 }
}

// Sealed hull beyond the lane, with cutouts for the two port connections.
function perimeter(r){
 const {box,local}=r
 mass(r,west,east,north,-15.56,-.22,8.42,'roof')
 mass(r,west,east,42.54,south,-.22,12.44,'roof')
 for(const [a,b] of [[north,-11.55],[-8.15,28.3],[31.7,south]])
   mass(r,-22.39,east,a,b,0,9.6,'side')
 mass(r,-22.39,east,-11.55,-8.15,up+3.12,9.6,'side')
 mass(r,-22.39,east,28.3,31.7,3.12,9.6,'side')
 const wall=local(-22.39,0,0,-turn)
 for(const z of [23.16,27.21,32.86,36.56,39.3]){
   wall.box(z,4.79,.154,.356,9.58,.38,'metal')
   signal(wall,z,1.79,.34)
   wall.solid(z-.19,z+.19,0,9.6,0,.38)
 }
 for(const [a,b] of [[23.39,26.96],[33.14,36.32],[36.81,39.11]]){
   wall.box((a+b)/2,2.132,.028,b-a,3.521,.128,'panel')
   wall.box((a+b)/2,.7,.101,b-a,.458,.039,'wine')
   for(let j=0;j<4;j++)wall.box((a+b)/2,2.83+j*.169,.138,b-a-.54,.092,.167,'metal').rotation.x=-.24
 }
 glazing(wall.local(30.61,0,0),15.6,6.06,10)
 for(let i=0;i<4;i++){
   const x=-54+i*6.99
   r.beam([x,13.75,-15.24],[x+8,35,-15.24],.99,.92,'wall')
   r.beam([x+.69,13.75,-14.74],[x+8.69,35,-14.74],.097,.085,'edge')
   for(let j=0;j<6;j++){
     const a=14.38+j*3.36,b=a+3.04
     r.beam([x+1.33+(a-13.75)*8/21.25,a,-15.65],[x+1.33+(b-13.75)*8/21.25,b,-15.65],.52,.159,'filament')
   }
 }
 // Return the raked clerestory into the hull. Its inboard edge and
 // supports are visible above the cabins from the entrance gallery.
 box(-40,24.67,-15.94,36,21.1,.41,'roof')
 box(-40,35.27,-15.37,36.3,.68,1.69,'metal')
 for(const x of [-55.4,-29.76]){
   r.beam([x,13.75,-15.19],[x+8,35,-15.19],1.48,1.08,'blade')
   r.beam([x,13.75,-14.61],[x+8,35,-14.61],.76,.162,'wine')
 }
 for(let i=1;i<=2;i++)box(-40,14.23+i*6.72,-15.49,35.81,.22,.65,'graphite')
 box(-22.38,17.66,-16.86,.89,35.37,3.11,'blade')
 box(-22.37,34.93,-16.86,1.21,1.06,3.41,'metal')
 box(-22.34,19.2,-15.29,.66,22,.137,'wine')
 box(-40,11.32,-15.72,35.74,5.88,.54,'roof')
 box(-40,14.23,-15.69,35.74,.26,.61,'blade')
 // The command cabin looks across the main court at these raised windows.
 for(const [z,w,h] of [[1,10,12.6],[33.68,13,15.6]]){
   const roof=local(-22,0,z,turn)
   roof.box(0,(9.2+h)/2,-1.82,w,h-9.2,3.71,'wall')
   roof.box(0,h,-1.82,w+.41,.332,4.27,'metal')
   roof.box(0,h-2.01,.061,w,.461,.187,'wine')
   glazing(roof.local(0,0,.068),w-.23,h-1.02,7)
   for(const s of pair)roof.box(s*(w/2-.122),h-1.08,.207,.26,2.16,.39,'blade')
 }
}

// Broken pools from the upper glazing fall across the paving at the
// foot of the flight. Keep the joints and the inlaid route visible.
function courtLight({T,mesh,point,mat}){
 const light=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{tint:{value:mat.filament.color}},
   vertexShader:`
     varying vec2 tile;
     void main(){
       tile=position.xy;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     uniform vec3 tint;
     varying vec2 tile;
     void main(){
       float across=tile.y-.24*tile.x;
       float run=tile.x+.27*tile.y;
       float lamp=abs(mod(across+1.5,3.)-1.5);
       float seam=abs(mod(run+.85,1.7)-.85);
       float extent=1.-smoothstep(3.75,4.8,abs(across));
       extent*=1.-smoothstep(4.,7.6,abs(run));
       float glow=(1.-smoothstep(.53,.93,lamp))*(1.-smoothstep(.61,.97,seam));
       gl_FragColor=vec4(tint,(.046+.158*glow)*extent);
       #include <colorspace_fragment>
     }`
 })
 const pool=mesh(new T.PlaneGeometry(20,15),light)
 pool.position.set(-32,.003,27.47)
 pool.rotation.x=-Math.PI/2
 pool.castShadow=pool.receiveShadow=false
 point(-33,5.47,26.77,31,12,0xffcb95)
 point(-39.54,3.65,9.43,17.3,8,0xffb468)
 point(-38.83,4.01,-7.92,12.8,8.9)
}

export function rationCourt(ctx){
 const room=ctx.local(0,-up,0)
 deck(room,west,east,north,south,0)
 perimeter(room)
 post(room)
 stairs(room)
 duty(room)
 street(room)
 watch(room)
 courtLight(room)
}

