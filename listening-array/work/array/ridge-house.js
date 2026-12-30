import {foreground} from './foreground.js'
// Cinna's ridge relay. The glazed ceramic panels sit in the same ribbed
// frame as the island stations. Coordinates are local to the porch floor.
import * as T from 'three'
import {ridge,driveDistance,vergeClearance,highlandGround as ground} from './highland-plan.js'
import {random} from './highland-stone.js'
import {cloudPine} from './cloud-pine.js'
import {patch} from './botany.js'
const {sin,cos,PI,abs,hypot,min,max}=Math
const [X,Y,Z]=ridge
const at=(x,y,z)=>[X+x,Y+y,Z+z]
const bone=0xddd2b5,enamel=0xefdeb4,cream=0xffe8ae,umber=0x843e31,
 red=0xbc4d32,orange=0xea773d,mustard=0xe9a739,
 jade=0x367475,patina=0x538782,teal=0x235053,iron=0x354246,
 charcoal=0x202c32,ink=0x162126,black=0x0d1618,honey=0xffc165,glow=0xffdf94
const roof=[[-6.7,3.21],[-5.56,3.29],[-4.33,3.73],[-1.42,6.21],[-.64,6.21],[3.99,3.92],[5.49,3.37],[6.72,3.24]]
const wallTop=3.44
const crops=[[-4.5,7.28],[-1.45,7.28],[-4.5,8.85]]
const trees=[[-9.38,6.22,6.13],[9.16,-3.64,7.2],[5.16,-9.06,4.34]]

// The end plates have been spliced several times. Follow the changing
// roof pitch so each zinc strap returns over the lip of its own panel.
function roofRepairs(P,L){
 for(const [i,x,w] of [[1,-6.42,.19],[3,-3.72,.21],[3,-1.74,.14],
                        [5,.01,.16],[5,2.18,.68],[5,3.72,.17],[7,6.38,.2]]){
   const [a,h]=roof[i-1],[b,H]=roof[i]
   const y=u=>h+(H-h)*(u-a)/(b-a)
   const l=x-w/2,r=x+w/2
   for(const [lo,hi] of [[5.55,5.784],[-4.688,-4.47]]){
     P([[l,y(l)-.218],[r,y(r)-.218],[r,y(r)+.245],[l,y(l)+.245]],
        lo,hi,w>.4?0x887764:0x52605b,'iron')
     const z=lo>0?hi:lo
     for(const u of w>.4?[l+.064,r-.064]:[x]){
       for(const v of [-.139,.149])L([u,y(u)+v,z-.019],[u,y(u)+v,z+.019],.035,iron)
     }
   }
 }
}

// The repaired length of handrail has a bare wooden splint and two
// mismatched diagonal pickets.
function porchRepairs(B,L,F){
 B(-4.21,-2.46,.83,.961,5.18,5.226,0x927052,'wall')
 for(const x of [-4.08,-2.61]){
   B(x-.052,x+.052,.812,.986,4.98,5.244,0x59645d)
   L([x,.899,5.23],[x,.899,5.26],.029,iron)
 }
 for(const [a,b,c] of [[-4.09,-3.57,0x7f6450],[-2.66,-3.18,0x58716a]]){
   L([a,.20,5.08],[b,.875,5.08],.069,c,4,'wall')
 }
 const wear=random(6904)
 // The top coat is rubbed through where hands and boots pass the edge.
 function scuff(x,y,z,w,color){
   for(let i=0;i<9;i++){
     const a=x+w*wear(-.5,.45),b=a+w*wear(.055,.31),h=wear(.005,.029)
     F([[a,y-.28*h,z],[a+(b-a)*.3,y-h,z],[b,y-.56*h,z],
        [b-.013,y,z],[a+.014,y,z]],color)
   }
 }
 for(const [x,w] of [[-4.61,.36],[-1.6,.57],[-.44,.7],[4.34,.59]])scuff(x,.965,5.185,w,0xbc9268)
 for(let j=0;j<2;j++){
   for(const x of [1.24,2.45])scuff(x,-.2*(1+j),5.836+.47*j,.93,0xb99f79)
 }
 foreground(()=>{
   for(const x of [-5.03,.17,3.86,5.03]){
     B(x-.14,x+.14,.061,.128,4.94,5.224,0x55534b)
     for(const dx of [-.078,.078])L([x+dx,.25,5.205],[x+dx,.25,5.23],.026,iron)
   }
 })
}

// Small root mats in the low folds of the gutters. Use a separate seed
// so the beds, trees and rock outcrops keep their original placement.
function gutterGarden(leaves){
 const rnd=random(63751)
 function clump(x,y,z,width,drop,side){
   const point=(u,h,d)=>side?at(x+side*d,y+h,z+u):at(x+u,y+h,z+d)
   for(let i=0;i<width/.18;i++){
     const u=rnd(-.5,.5)*width
     const h=drop*(i?rnd(.2,.91):1),w=rnd(.12,.26),v=u+rnd(-.14,.14)
     const d=rnd(.045,.15),p=point(u,-.012,-.056)
     leaves.tuft(...p,.38,rnd(.098,.24),rnd(-2,2),8,rnd(.58,.91))
     leaves.card(point(v-w,-h,d),point(v+w,-h,d+.044),
       point(u+w,.04,.011),point(u-w,.04,.024),i%2?13:12,.006,rnd(.59,.86))
   }
 }
 clump(-5.89,3.493,5.75,1.29,1.11,0)
 clump(5.92,3.548,5.75,.67,.62,0)
 clump(-6.71,3.403,4.74,1.54,.81,-1)
 clump(-6.71,3.403,-1.65,2.17,1.25,-1)
 clump(6.73,3.433,3.49,1.43,1.05,1)
 clump(6.73,3.433,-3.76,.93,.56,1)
}
// The rear and eastern reveals are open all the way through. Share the
// jambs, sill and high transom between the visible shell and collision.
function lookoutWindows(B,hit){
 for(const side of [false,true]){
   const [l,r,d,w,a,b]=side?[-3.78,3.78,5.16,.17,-1.36,1.36]:[-5.22,5.22,-3.625,.155,-2.04,2.09]
   function part(u,v,lo,hi,depth,color,mat='iron'){
     const bounds=side?[d-depth,d+depth,lo,hi,u,v]:[u,v,lo,hi,d-depth,d+depth]
     if(B)B(...bounds,color,mat)
     if(hit)hit(...bounds,{noClimb:true})
   }
   part(l,a-.12,0,wallTop,w,bone,'shell')
   part(b+.12,r,0,wallTop,w,bone,'shell')
   part(a-.12,b+.12,0,.87,w,bone,'shell')
   part(a-.12,b+.12,2.81,wallTop,w,bone,'shell')
   part(a-.12,a,.99,2.69,.235,teal,'wall')
   part(b,b+.12,.99,2.69,.235,teal,'wall')
   part(a-.12,b+.12,.87,.99,.29,patina,'wall')
   part(a-.12,b+.12,2.69,2.81,.275,teal,'wall')
   part(a,b,2.39,2.46,.214,teal)
   part(a,b,2.46,2.69,.045,ink)
   if(!B)continue
   // Amber glass remains above the raised sash. Bronze rails in the
   // recessed jambs and an enamel drip edge follow the porch trim.
   const n=side?5:7
   for(let i=0;i<n;i++)part(a+i*(b-a)/n+.024,a+(i+1)*(b-a)/n-.024,2.48,2.67,.054,
     [0xffc979,0xeeba70,0xf8cf89,0xe7a361][i%4],'window')
   for(const u of [a-.08,b+.04]){
     part(u,u+.04,1,2.68,.245,red)
     for(const h of [1.08,2.22])part(u-.018,u+.058,h,h+.075,.252,mustard)
   }
   part(a-.14,b+.14,.912,.944,.298,red)
 }
}
const boxes=(solid)=>{
 const hit=(l,r,b,t,n,s,opt)=>solid(X+l,X+r,Y+b,Y+t,Z+n,Z+s,opt)
 const step={step:true}
 hit(-5.36,5.36,-1,0,-3.85,5.32,step)
 for(let i=0;i<2;i++)hit(.36,3.64,-.82,-.2*(i+1),5.32+.47*i,5.79+.47*i,step)
 hit(-5.33,-4.99,0,3.42,-3.78,3.77)
 lookoutWindows(null,hit)
 hit(-5.2,.66,0,3.48,3.46,3.78)
 hit(3.34,5.2,0,3.48,3.46,3.78)
 hit(.66,3.34,2.83,3.47,3.46,3.82,{noClimb:true})
 foreground(()=>{
   for(const x of [-5.03,.17,3.86,5.03])hit(x-.087,x+.087,0,3.28,4.98,5.18)
 })
 for(const [a,b] of [[-5.16,.18],[3.84,5.16]])hit(a,b,0,.92,5.04,5.17,{cameraPass:true})
 // Subdivide the roof so the chase camera follows the sloping eaves.
 for(let i=1;i<roof.length;i++){
   const [a,b]=roof[i-1],[c,d]=roof[i],steps=Math.ceil((c-a)/.64)
   const slope=x=>b+(d-b)*(x-a)/(c-a)
   for(let j=0;j<steps;j++){
     const l=a+(c-a)*j/steps,r=a+(c-a)*(j+1)/steps
     hit(l,r,min(slope(l),slope(r))-.17,max(slope(l),slope(r))+.17,-4.48,5.57,
       {noClimb:true,incline:x=>Y+slope(x-X)+.17})
   }
   if(a>=-4.33&&c<=3.99)
     for(const z of [-3.76,3.48])hit(a,c,3.4,max(b,d)-.09,z,z+.28,{noClimb:true})
 }
 // Bunk, range, radio bench and the stove flue.
 hit(-4.98,-3.21,0,.72,-3.35,-.27)
 hit(-4.98,-3.88,0,1.1,.78,2.82)
 hit(-4.73,-4.37,1.1,4.98,1.58,1.94)
 hit(-1.99,2.35,0,.91,-3.45,-2.45)
 hit(-1.73,.45,.91,1.72,-3.43,-2.66)
 hit(.51,1.25,0,.54,-2.04,-1.3)
 hit(4.13,4.98,0,1.91,-3.35,-1.4)
 foreground(()=>hit(-6.99,-5.37,-.76,2.23,-2.62,-.96))
 for(const [x,z] of crops)hit(x-1.39,x+1.39,-1.15,-.08,z-.52,z+.52)
 for(const [x,z,h] of trees){
   const y=ground(X+x,Z+z)
   solid(X+x-.23,X+x+.23,y-.55,y+h*.55,Z+z-.23,Z+z+.23,{tree:true})
 }
}
export function ridgeHouse(solid,k,scene){
 if(solid){boxes(solid);return}
 const B=(l,r,b,t,n,s,c,m='iron')=>k.slab(X+l,X+r,Y+b,Y+t,Z+n,Z+s,c,m)
 const F=(pts,c,m='iron')=>k.face(pts.map(p=>at(...p)),c,m)
 const P=(pts,n,s,c,m='wall')=>k.profile(pts.map(([x,y])=>[X+x,Y+y]),Z+n,Z+s,c,m)
 const L=(a,b,r,c,n=6,m='iron')=>k.beam(at(...a),at(...b),r,c,m,n,true)
 const pipe=(p,r,c,n=7)=>{for(let i=1;i<p.length;i++)L(p[i-1],p[i],r,c,n)}
 const hoop=(x,y,z,r,b,c,n=24,m='iron')=>{
   const edge=i=>[x+r*cos(i*2*PI/n),y+r*sin(i*2*PI/n),z]
   for(let i=0;i<n;i++)L(edge(i),edge(i+1),b,c,6,m)
 }
 const disc=(x,y,z,r,c,m='iron')=>L([x,y,z-.045],[x,y,z],r,c,32,m)
 const rnd=random(3919)
 k.group('ridgeHouse')
 // A plinth cast against the hill and two projecting steps with enamel nosings.
 B(-5.36,5.36,-1.12,-.14,-3.85,5.32,0x988878,'wall')
 B(-5.37,5.37,-.14,0,-3.86,5.33,0xc9bea4,'floor')
 for(let i=0;i<2;i++){
   const z=5.32+i*.47,y=-.2*(1+i)
   B(.36,3.64,-.8,y,z,z+.47,0xc1b69e,'floor')
   B(.34,3.66,y-.063,y,z+.47,z+.51,teal)
   for(const a of [.42,3.35])B(a,a+.22,y-.061,y+.006,z+.43,z+.52,mustard)
 }
 lookoutWindows(B)
 B(-5.33,-4.99,0,wallTop,-3.78,3.78,bone,'shell')
 B(-5.22,.66,0,wallTop,3.46,3.78,bone,'shell')
 B(3.34,5.22,0,wallTop,3.46,3.78,bone,'shell')
 B(.66,3.34,2.83,wallTop,3.46,3.78,bone,'shell')
 for(const side of [-1,1]){
   const a=side*5.16
   B(a-.21,a+.21,.03,.72,-3.78,3.78,teal,'wall')
   B(a-.22,a+.22,.73,.82,-3.78,3.78,red,'wall')
   for(const z of [-3.65,-1.73,1.74,3.65])B(a-.26,a+.26,0,3.34,z-.12,z+.12,patina,'wall')
 }
 // Butt the gables against the window headers. Overlapping their faces
 // at the same depth makes the strip below the sunburst flicker.
 for(const [n,s] of [[-3.78,-3.47],[3.46,3.78]])
   P([[-5.22,wallTop],[5.22,wallTop],...roof.slice(2,6).reverse()],n,s,enamel,'shell')
 // Folded standing seams wrap the station gable. The roof lifts gently
 // at the two long gutters. Red end plates protect the ceramic edges.
 for(let i=1;i<roof.length;i++){
   const [l,a]=roof[i-1],[r,b]=roof[i]
   const skin=(lo,hi,z,w,c,m)=>P([[l,a+lo],[r,b+lo],[r,b+hi],[l,a+hi]],z,w,c,m)
   skin(-.19,.092,-4.52,5.6,teal,'wall')
   for(let j=0;j<12;j++){
     const z=-4.52+j*.845
     skin(.09,.175,z,z+.846,[jade,0x46827d,0x427e78,0x397472][(j+2*i)%4],'wall')
     skin(.168,.226,z,z+.054,patina,'iron')
   }
   for(const z of [-4.65,5.6]){
     skin(-.21,.225,z,z+.147,[0xae5437,0x9f4833,0xb35639][i%3],'wall')
     skin(-.19,-.12,z-.015,z+.16,0xc88f47,'iron')
   }
   for(const z of [-3.94,-1.65,.16,1.74,3.93,5.18])skin(-.33,-.17,z,z+.126,umber,'iron')
 }
 roofRepairs(P,L)
 B(-1.48,-.58,6.37,6.55,-4.7,5.78,teal,'wall')
 // The old fan motif in the glazed sunburst over the door.
 for(const [z,d] of [[3.84,1],[-3.8,-1],[3.42,-1],[-3.42,1]]){
   const x=-1.04,y=4.58
   disc(x,y,z,1.09,charcoal)
   disc(x,y,z+d*.054,.94,honey,'window')
   hoop(x,y,z+d*.112,1.025,.084,red)
   for(let j=0;j<12;j++){
     const a=j*PI/6
     L([x,y,z+d*.114],[x+.94*cos(a),y+.94*sin(a),z+d*.114],.043,teal,4)
   }
   hoop(x,y,z+d*.134,.442,.045,teal)
   disc(x,y,z+d*.18,.333,teal)
   disc(x,y,z+d*.234,.22,glow,'window')
 }

 // Ceramic skirt and the warm gridded screens found in the city flats.
 for(const [l,r,z] of [[-5.22,.62,3.79],[3.38,5.22,3.79],[-5.22,5.22,-3.79]]){
   B(l,r,0,.74,z-.054,z+.054,teal,'wall')
   B(l,r,.74,.83,z-.062,z+.062,red)
 }
 function pane(l,r,d,side=false){
   const section=(u,v,b,t,a,c,m='iron')=>{
     if(side)B(d-a,d+a,b,t,u,v,c,m)
     else B(u,v,b,t,d-a,d+a,c,m)
   }
   section(l-.13,r+.13,.94,2.73,.035,ink)
   const n=Math.round((r-l)/.64)
   for(let j=0;j<n;j++){
     const a=l+j*(r-l)/n,b=l+(j+1)*(r-l)/n
     const shade=[0xffc979,0xeeba70,0xf8cf89,0xe7a361][j%4]
     section(a+.027,b-.027,1.04,2.64,.046,shade,'window')
     section(a+.027,b-.027,1.04,1.36,.049,0xd78043,'window')
   }
   for(const h of [1.35,2.22])section(l,r,h,h+.056,.065,teal)
   section(l-.22,r+.22,.87,.98,.16,patina,'wall')
   section(l-.22,r+.22,2.69,2.81,.14,teal,'wall')
 }
 for(const z of [3.8,3.43])pane(-4.43,-.49,z)
 for(const x of [-5.36,-4.95])pane(-1.47,1.47,x,true)
 for(const x of [.54,3.46]){
   B(x-.13,x+.13,0,2.92,3.33,3.91,teal,'wall')
   B(x-.083,x+.083,.14,2.82,3.91,3.95,red)
 }
 B(.24,3.75,2.79,3.14,3.3,3.93,teal,'wall')
 B(.82,3.18,2.87,2.98,3.94,3.98,glow,'lamp')
 // Folded sliding door, open on the right.
 for(let j=0;j<5;j++)B(3.58+j*.139,3.68+j*.139,.09,2.77,3.795,3.9,patina)
 B(.7,3.3,.003,.024,3.32,3.95,iron)
 foreground(()=>{
   for(const x of [-5.03,.17,3.86,5.03]){
     B(x-.094,x+.094,0,3.13,4.98,5.18,teal,'wall')
     B(x-.134,x+.134,.035,.38,4.95,5.21,red)
     B(x-.132,x+.132,2.77,2.9,4.95,5.21,mustard)
     L([x,2.27,5.06],[x,3.18,4.06],.11,umber,4)
   }
 })
 B(-5.38,5.39,3,3.24,4.98,5.23,teal,'wall')
 B(-5.35,5.35,3.22,3.3,5.08,5.28,red)
 for(const [l,r] of [[-5.1,.17],[3.86,5.12]]){
   for(let x=l+.23;x<r-.1;x+=.37){
     if(x> -4.2&&x< -2.48)continue
     B(x-.023,x+.023,.17,.91,5.04,5.12,teal)
   }
   for(const h of [.16,.88])B(l,r,h,h+.085,5,5.18,h>.5?red:iron)
 }
 porchRepairs(B,L,F)
 for(const x of [-4.43,-.29,4.47]){
   L([x,3.31,5.25],[x,2.59,5.29],.028,ink)
   L([x,2.18,5.29],[x,2.58,5.29],.135,glow,10,'lamp')
   for(const y of [2.17,2.57])L([x,y-.05,5.29],[x,y+.05,5.29],.161,teal,10)
 }
 // Solar ceramic tiles bolted onto the leeward slope.
 const sy=x=>6.21-(x+.64)*2.29/4.63+.315
 for(let j=0;j<3;j++){
   const z=-2.98+j*2.13
   P([[.25,sy(.25)],[3.7,sy(3.7)],[3.7,sy(3.7)+.065],[.25,sy(.25)+.065]],z,z+1.98,0xbebdb0,'iron')
   for(let u=0;u<8;u++)for(let v=0;v<4;v++){
     const x=.298+u*.42,w=x+.394,d=z+.042+v*.48
     F([[x,sy(x)+.072,d],[x,sy(x)+.072,d+.452],[w,sy(w)+.072,d+.452],[w,sy(w)+.072,d]],(u+v)%3?0x2c475e:0x385573)
   }
 }
 // The radio mast is stayed to the ridge. Two loops echo the receiver
 // down in the valley, and the lead feeds through the back wall.
 const m=-1.08
 L([m,6.35,-2.43],[m,10.65,-2.43],.082,charcoal,8)
 for(const y of [6.74,8.13,9.24,9.9])L([m,y,-2.43],[m,y+.14,-2.43],.11,red)
 for(const z of [2.55,-4.33])L([m,8.94,-2.43],[m,6.49,z],.022,ink,4)
 for(const d of [-1,1])L([m,8.75,-2.43],[m+2.57*d,d<0?4.55:5.37,-3.86],.025,iron)
 for(const r of [.81,.64])hoop(m,9.92,-2.36,r,.043,r>.7?red:mustard)
 L([m-1.83,7.94,-2.43],[m+1.84,7.94,-2.43],.048,teal)
 for(let j=0;j<7;j++){
   const x=m-1.68+j*.56
   L([x,7.55+j*.034,-3.17],[x,8.33-j*.034,-1.69],.034,iron)
 }
 // Tuck the aerial lead under the steep rake, clear of the sunburst.
 // The wall fitting is shared with the receiver lead inside.
 const [e,low]=roof[2],[peak,high]=roof[3]
 const lead=x=>high-.34+(x-peak)*(high-low)/(peak-e)
 const feed=-3.34
 pipe([[m,7.2,-2.43],[peak,6.61,-4],[peak,lead(peak),-4],
       [feed,lead(feed),-4],[feed,lead(feed),-3.39]],.038,black)
 L([feed,lead(feed),-3.95],[feed,lead(feed),-3.418],.111,iron,8)
 L([m,10.6,-2.43],[m,10.87,-2.43],.092,0xff7133,8,'lit')
 // Flued enamel stove, roof vent and a rain tank under the eave.
 L([-4.55,.83,1.76],[-4.55,5.24,1.76],.155,charcoal,10,'wall')
 for(const y of [1.38,3.89,4.72,5.17])L([-4.55,y,1.76],[-4.55,y+.1,1.76],.22,red,10)
 L([-4.55,5.24,1.76],[-4.55,5.34,1.76],.46,iron,10)
 foreground(()=>{
   L([-6.18,-.92,-1.79],[-6.18,2.13,-1.79],.82,patina,16,'wall')
   for(const y of [-.34,.1,1.67,1.98])L([-6.18,y,-1.79],[-6.18,y+.11,-1.79],.85,teal,16)
   L([-6.18,2.13,-1.79],[-6.18,2.23,-1.79],.77,bone,16)
 })
 L([-6.66,3.2,-4.5],[-6.66,3.2,5.61],.114,teal,10)
 foreground(()=>{
   pipe([[-6.66,3.25,-1.79],[-6.66,2.66,-1.79],[-6.18,2.4,-1.79],[-6.18,2.17,-1.79]],.096,umber)
   pipe([[-6.18,.12,-1.04],[-6.18,.12,-.69],[-6.18,-.05,-.69]],.055,mustard)
 })
 k.group('ridgeProps')

 // Inside, a woven floor mat and a built-in insulated sleeping berth.
 function woven(x,y,z,w,d,c,hem){
   B(x-w,x+w,y-.019,y,z-d,z+d,c)
   for(const side of [-1,1]){
     const a=x+side*(w-.135),b=z+side*(d-.125)
     for(const t of [-.048,.048]){
       B(a+t-.016,a+t+.016,y,y+.004,z-d+.06,z+d-.06,hem)
       B(x-w+.06,x+w-.06,y,y+.004,b+t-.016,b+t+.016,hem)
     }
     for(let i=0;i<11;i++){
       const u=x+(i-5)*w*.162
       B(u-.024,u+.024,y-.007,y+.001,z+side*d-.057,z+side*d+.057,hem)
     }
   }
   const count=2*Math.floor(w/.52)+1
   for(let j=0;j<count;j++){
     const a=x+.47*(j-(count-1)/2)
     for(const s of [-1,1])for(const t of [-1,1]){
       const pt=(dx,dz)=>[a+s*dx,y+.005,z+t*dz]
       const p=[pt(.214,0),pt(0,.31),pt(0,.185),pt(.133,0)]
       F(s*t>0?p.reverse():p,hem)
     }
   }
 }
 woven(.16,.025,.72,2.52,1.34,0x9d423e,0xebbc73)
 // Low alcove with a quilt and a reading lamp.
 B(-4.98,-3.21,0,.48,-3.35,-.27,teal,'wall')
 for(const z of [-2.63,-1.09]){
   B(-3.22,-3.18,.07,.38,z-.66,z+.66,patina)
   B(-3.19,-3.14,.2,.29,z-.16,z+.16,ink)
 }
 B(-4.94,-3.24,.47,.65,-3.32,-.29,enamel)
 B(-4.91,-3.26,.63,.77,-2.48,-.31,0x325775)
 B(-4.41,-3.41,.64,.86,-3.25,-2.61,cream)
 woven(-4.08,.794,-1.55,.813,.86,0x355972,0xf2cd92)
 B(-4.96,-3.27,.78,.86,-.84,-.33,red)
 B(-4.97,-4.42,2.16,2.26,-3.38,-.28,teal)
 for(let i=0;i<10;i++){
   const z=-3.28+i*.141
   B(-4.87,-4.46,2.27,rnd(2.57,2.76),z,z+.124,[red,mustard,patina,enamel][i%4])
 }
 L([-4.76,2.14,-2.8],[-4.76,1.72,-2.8],.027,iron)
 L([-4.76,1.51,-2.8],[-4.76,1.75,-2.8],.148,honey,8,'lamp')
 L([-4.76,1.73,-2.8],[-4.76,1.82,-2.8],.21,red,8)
 // A squat enamel range with a kettle on the warm plate.
 B(-4.99,-3.87,.05,1.03,.78,2.82,red,'wall')
 B(-5,-3.83,.92,1.08,.71,2.88,charcoal)
 B(-3.89,-3.82,.2,.72,1.03,2.58,ink)
 B(-3.82,-3.81,.28,.62,1.11,2.46,0xbc4932,'lit')
 for(let j=0;j<9;j++)B(-3.82,-3.78,.24,.64,1.15+j*.156,1.22+j*.156,iron)
 for(const z of [1.14,1.52,1.91,2.29])L([-3.91,.824,z],[-3.78,.824,z],.069,mustard,10)
 L([-4.37,1.07,2.31],[-4.37,1.41,2.31],.25,enamel,12)
 L([-4.37,1.4,2.31],[-4.37,1.45,2.31],.23,teal,12)
 L([-4.37,1.43,2.31],[-4.37,1.5,2.31],.073,black)
 pipe([[-4.37,1.36,2.1],[-4.37,1.72,2.17],[-4.37,1.72,2.45],[-4.37,1.36,2.52]],.028,ink)
 L([-4.19,1.19,2.31],[-3.99,1.51,2.31],.066,cream)
 // Cinna's transmitter, tally lights and oscilloscope by the north window.
 B(-1.99,2.35,.79,.91,-3.45,-2.45,patina,'wall')
 for(const a of [-1.89,2.17]){
   B(a,a+.087,.02,.8,-3.39,-2.54,iron)
   for(const h of [.13,.4,.67])B(a-.014,a+.102,h,h+.052,-3.39,-2.51,red)
 }
 B(-1.75,-.64,.91,1.72,-3.27,-2.56,ink)
 B(-1.65,-.73,.995,1.65,-2.56,-2.526,0x183e40,'lit')
 for(let j=0;j<6;j++)B(-1.63,-.755,1.054+.104*j,1.062+.104*j,-2.525,-2.518,0x29585a,'lit')
 for(let j=0;j<9;j++)B(-1.596+.104*j,-1.59+.104*j,1,1.635,-2.526,-2.517,0x29585a,'lit')
 B(-.59,.45,.91,1.52,-3.22,-2.66,teal)
 // The two cooling banks now face the open window.
 for(const [x,y,z] of [[-1.19,1.62,-3.27],[-.07,1.42,-3.22]]){
   for(let i=0;i<9;i++){
     const u=x-.42+i*.069
     B(u,u+.039,1.11,y,z-.052,z+.013,iron)
   }
   B(x+.21,x+.416,y-.136,y-.03,z-.019,z+.01,enamel)
   B(x+.21,x+.287,y-.138,y-.028,z-.023,z-.019,red)
 }
 B(-.53,.39,1.23,1.465,-2.68,-2.62,ink)
 for(let i=0;i<9;i++)B(-.486+i*.098,-.426+i*.098,1.271,1.417,-2.62,-2.604,i===7?0xc83e2a:i===8?0x464532:honey,'lit')
 for(const x of [-.38,-.12,.13,.32]){
   disc(x,1.076,-2.619,.089,black)
   const a=x*6+1.8
   L([x,1.076,-2.61],[x+.065*cos(a),1.076+.065*sin(a),-2.61],.009,cream,5)
 }
 B(.72,1.96,.915,.998,-3.04,-2.56,charcoal)
 for(let j=0;j<4;j++)for(let i=0;i<11;i++)
   B(.762+i*.106,.85+i*.106,.998,1.027,-2.999+j*.112,-2.911+j*.112,i===10?red:bone)
 L([.88,.02,-1.69],[.88,.47,-1.69],.167,teal,10)
 L([.88,.02,-1.69],[.88,.066,-1.69],.343,charcoal,10)
 L([.88,.44,-1.69],[.88,.547,-1.69],.4,red,12)
 pipe([[-1.59,1.58,-3.13],[-2.21,1.58,-3.32],[-2.21,2.86,-3.4],[feed,lead(feed),-3.39]],.032,ink)
 B(4.13,4.98,.03,1.92,-3.35,-1.4,jade,'wall')
 for(let j=0;j<4;j++){
   const y=.11+j*.438
   B(4.07,4.15,y,y+.389,-3.27,-1.51,patina)
   B(4.01,4.09,y+.16,y+.23,-2.56,-2.22,ink)
   B(4.028,4.07,y+.12,y+.24,-3.12,-2.84,enamel)
 }
 // Vented pendant, a traveller's cup and a row of hung drying herbs.
 L([-.81,3.22,.16],[-.81,6.09,.16],.03,iron)
 for(const [a,b,r,c,m] of [[3.42,3.53,.22,patina],[3.28,3.42,.43,red],[3.19,3.29,.53,teal],[3.08,3.19,.39,glow,'lamp']])
   L([-.81,a,.16],[-.81,b,.16],r,c,16,m)
 L([1.99,.91,-3.17],[1.99,1.1,-3.17],.104,bone,10)
 L([1.99,1.098,-3.17],[1.99,1.105,-3.17],.085,ink,10)
 hoop(1.88,1.01,-3.17,.048,.014,enamel,8)
 L([-4.44,2.863,3.287],[-1.1,2.863,3.287],.037,iron)
 for(let i=0;i<6;i++){
   const u=-4.23+.47*i
   L([u,2.86,3.28],[u,2.62,3.28],.013,mustard)
   for(let j=0;j<7;j++){
     const a=j*2.4,r=rnd(.09,.21)
     L([u,2.63,3.28],[u+cos(a)*r,2.13+rnd(-.15,.29),3.28+r*sin(a)],.049,[0xa2a940,0x677939,0x859340][j%3],4)
   }
   L([u,2.54,3.28],[u,2.62,3.28],.083,red)
 }


 // Rubber boots drying on a drip tray beside the door. The three
 // stripes on the service box mark the number of the relay.
 B(3.59,4.68,0,.048,2.74,3.37,teal)
 for(const x of [3.96,4.31]){
   L([x,.067,3.16],[x,.51,3.16],.132,mustard,9)
   L([x,.41,3.16],[x,.458,3.16],.135,umber,9)
   L([x,.51,3.16],[x,.516,3.16],.112,ink,9)
   L([x,.161,3.18],[x,.148,2.923],.115,mustard,8)
   B(x-.133,x+.133,.05,.117,2.873,3.3,charcoal)
 }
 B(3.78,4.56,1.18,2.06,3.25,3.47,teal,'wall')
 B(3.85,4.46,1.25,1.97,3.227,3.26,patina)
 for(let i=0;i<3;i++)B(3.97+.149*i,4.05+.149*i,1.62,1.88,3.218,3.23,enamel)
 B(4.22,4.37,1.39,1.445,3.201,3.23,honey,'lit')
 for(const a of [4,4.17])L([a,2,3.36],[a,3.59,3.36],.037,iron)
 // Cold frames and the kitchen garden, including enamel crop markers.
 const foliage=patch()
 gutterGarden(foliage)
 for(const [x,z] of crops){
   B(x-1.38,x+1.38,-1.24,-.12,z-.52,z+.52,patina,'wall')
   B(x-1.31,x+1.31,-.12,-.09,z-.46,z+.46,0x493c34)
   for(const side of [-1,1]){
     const a=z+side*.51
     B(x-1.39,x+1.39,-.17,-.08,a-.045,a+.045,enamel)
   }
   for(let j=0;j<26;j++)foliage.tuft(X+x+rnd(-1.14,1.14),Y-.11,Z+z+rnd(-.31,.31),.83,rnd(.27,.62),rnd(-2,2),6,rnd(.91,1.32))
   L([x+1,-.13,z+.28],[x+1,.43,z+.28],.025,iron)
   B(x+.86,x+1.14,.29,.45,z+.247,z+.314,jade)
   B(x+.93,x+1.07,.34,.39,z+.311,z+.32,mustard)
 }
 // Paths and lawn share the same height samples, with lower plants
 // at the rim of each bed and the two edges of the approach.
 for(let i=0;i<2020;i++){
   const dx=rnd(-13.2,13.2),dz=rnd(-12,13),x=X+dx,z=Z+dz
   const d=driveDistance(x,z),y=ground(x,z)
   if(vergeClearance(x,z)<1.68||y<60.4||y>63||d<1.39||hypot(dx,dz)>13.25||abs(dx)<5.62&&dz> -4.3&&dz<5.77)continue
   if(dx<0&&dx>-6&&dz>6.43&&dz<9.62)continue
   if(hypot(y-ground(x+.49,z),y-ground(x,z+.49))>.55)continue
   const height=rnd(.22,.71)*min(1,d*.36)
   const kind=i%4?6:Math.floor(rnd(0,5.97))
   foliage.tuft(x,y,z,height*1.86,height,rnd(-2,2),kind,rnd(.82,1.31),ground)
   if(i%32===0)foliage.poppies(x,y,z,rnd(.73,1.21),rnd,ground)
 }
 // A low meadow follows the widened shoulder back to the fern trail.
 const seed=random(9481)
 for(let i=0;i<382;i++){
   const x=seed(357,371),z=seed(-687,-678),y=ground(x,z)
   if(vergeClearance(x,z)<1.68||hypot(x-X,z-Z)<12.7||y<60.3||hypot(y-ground(x+.6,z),y-ground(x,z+.6))>.45)continue
   const h=seed(.18,.54)
   foliage.tuft(x,y,z,1.95*h,h,seed(-2,2),i%5?6:3,seed(.82,1.17),ground)
   if(i%26===0)foliage.poppies(x,y,z,seed(.7,1.1),seed,ground)
 }
 const grass=foliage.finish(scene,'Ridge · garden')
 grass.castShadow=false
 for(const [x,z,h] of trees)
   cloudPine({face:(p,c,m)=>k.face(p,c,m==='wall'?'iron':m),group(){},rootGround:ground},X+x,ground(X+x,Z+z),Z+z,h,Math.floor(x*201))
 // Wind telltales on the aerial and the trace on the old bench scope.
 function ribbon(count,color,range,point){
   const geometry=new T.BufferGeometry(),indices=[]
   const positions=new T.BufferAttribute(new Float32Array((count+1)*6),3)
   geometry.setAttribute('position',positions)
   for(let i=0;i<count*2;i+=2)indices.push(i,i+2,i+1,i+1,i+2,i+3)
   geometry.setIndex(indices)
   const strip=new T.Mesh(geometry,new T.MeshBasicMaterial({color,side:T.DoubleSide}))
   strip.position.set(X,Y,Z)
   strip.frustumCulled=false
   scene.add(strip)
   return (t,d)=>{
     strip.visible=d<range
     if(!strip.visible)return
     for(let i=0;i<=count;i++){
       const [x,y,z,h]=point(t,i/count)
       positions.setXYZ(i*2,x,y,z)
       positions.setXYZ(i*2+1,x,y+h,z)
     }
     positions.needsUpdate=true
   }
 }
 const trace=ribbon(48,0x79ffd4,36,(t,u)=>{
   const wave=sin(38*u-6*t)*(.117+.089*cos(13*u+t*3))+.028*sin(u*76-t*8)
   return [-1.61+.85*u,1.3+wave,-2.509,.027]
 })
 const ties=[0xc24632,0xf5d891].map((c,i)=>ribbon(16,c,145,(t,u)=>{
   const a=t*4.7-8*u+i*.95
   return [m+1.8+u*(2.3-.45*i),7.93+u*(.19*sin(a)-.38*i-.2),
     -2.43+u*.24*cos(a*1.3),.148-.052*u]
 }))
 return (t,cam)=>{
   const d=hypot(cam.position.x-X,cam.position.z-Z)
   trace(t,d)
   for(const tie of ties)tie(t,d)
   grass.visible=d<105
 }
}
